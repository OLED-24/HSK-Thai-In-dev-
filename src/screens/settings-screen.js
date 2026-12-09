/**
 * Settings Screen (#/settings).
 * Shows: Theme mode (+ SFX), Back up / Restore, Cloud Sync (Sign in / Sign out + Sync now),
 * and Voice Data & Privacy (PDPA).
 */

import { storage } from '../core/storage.js';
import { events } from '../core/events.js';
import { createThemeController } from '../core/theme.js';
import { createSfxController } from '../core/sfx.js';
import {
  SYNC_STATUS_THAI,
  createCloudSyncService,
  isPlaceholderConfig
} from '../core/cloud-sync.js';
import { createSettingsBackupCard } from '../ui/components/settings-backup-card.js';
import { createSettingsVoiceCard } from '../ui/components/settings-voice-card.js';
import { showDialog } from '../ui/components/dialog.js';

export function createSettingsScreen(options = {}) {
  const syncService = options.syncService || createCloudSyncService({ storage });
  const themeController =
    options.themeController || createThemeController({ storage, eventBus: events });
  const sfxController =
    options.sfxController || createSfxController({ storage, eventBus: events });

  const root = document.createElement('section');
  root.className = 'settings-screen';
  root.dataset.screen = '/settings';

  let destroyed = false;

  // 1. Theme mode card
  const appearanceCard = document.createElement('div');
  appearanceCard.className = 'settings-card';
  appearanceCard.dataset.testid = 'appearance-settings-card';

  const appHeading = document.createElement('h1');
  appHeading.className = 'settings-heading';
  appHeading.textContent = 'โหมดสีหน้าจอ';

  const modeRow = document.createElement('div');
  modeRow.className = 'settings-btn-row settings-btn-row--three';
  const systemBtn = createModeBtn('mode-system-btn', 'ตามระบบ');
  const darkBtn = createModeBtn('mode-dark-btn', 'โหมดมืด');
  const lightBtn = createModeBtn('mode-light-btn', 'โหมดสว่าง');
  modeRow.append(systemBtn, darkBtn, lightBtn);

  const sfxRow = document.createElement('div');
  sfxRow.className = 'settings-toggle-row';
  const sfxTitle = document.createElement('span');
  sfxTitle.className = 'settings-toggle-title';
  sfxTitle.textContent = 'เสียงคลิกปุ่ม (SFX)';
  const sfxToggleBtn = document.createElement('button');
  sfxToggleBtn.type = 'button';
  sfxToggleBtn.className = 'sfx-toggle-pill';
  sfxToggleBtn.dataset.testid = 'sfx-toggle-btn';
  sfxToggleBtn.setAttribute('role', 'switch');
  sfxRow.append(sfxTitle, sfxToggleBtn);

  appearanceCard.append(appHeading, modeRow, sfxRow);

  // 2. Back up / Restore card
  const backupCard = createSettingsBackupCard({ storage, eventBus: events });

  // 3. Cloud Sync & Account card
  const syncCard = document.createElement('div');
  syncCard.className = 'settings-card';
  syncCard.dataset.testid = 'cloud-sync-card';

  const syncHeading = document.createElement('h2');
  syncHeading.className = 'settings-heading';
  syncHeading.textContent = 'บัญชีและซิงก์ข้ามอุปกรณ์';

  const syncBox = document.createElement('div');
  syncBox.className = 'sync-state-box';
  syncBox.dataset.testid = 'sync-state-box';
  syncBox.setAttribute('role', 'status');
  syncBox.setAttribute('aria-live', 'polite');

  const syncNowBtn = document.createElement('button');
  syncNowBtn.type = 'button';
  syncNowBtn.className = 'primary-action-btn';
  syncNowBtn.dataset.testid = 'sync-now-btn';
  syncNowBtn.textContent = 'ซิงก์ข้อมูลตอนนี้';

  const authMount = document.createElement('div');
  authMount.className = 'choice-stack';
  syncCard.append(syncHeading, syncBox, syncNowBtn, authMount);

  // 4. Voice Data & Privacy card
  const voiceCard = createSettingsVoiceCard({
    storage,
    isDestroyed: () => destroyed
  });

  root.append(appearanceCard, backupCard, syncCard, voiceCard.element);

  function syncAppearanceUi() {
    const activePref =
      typeof themeController.getThemePreference === 'function'
        ? themeController.getThemePreference()
        : themeController.getTheme();
    const sfxOn = sfxController.isEnabled();
    systemBtn.setAttribute('aria-pressed', String(activePref === 'system'));
    darkBtn.setAttribute('aria-pressed', String(activePref === 'dark'));
    lightBtn.setAttribute('aria-pressed', String(activePref === 'light'));
    sfxToggleBtn.setAttribute('aria-checked', String(sfxOn));
    sfxToggleBtn.textContent = sfxOn ? 'เปิดอยู่' : 'ปิดอยู่';
  }

  systemBtn.addEventListener('click', () => themeController.setTheme('system'));
  darkBtn.addEventListener('click', () => themeController.setTheme('dark'));
  lightBtn.addEventListener('click', () => themeController.setTheme('light'));
  sfxToggleBtn.addEventListener('click', async () => {
    await sfxController.setEnabled(!sfxController.isEnabled());
    if (!destroyed) syncAppearanceUi();
  });

  syncAppearanceUi();
  const unsubTheme = events.on('theme:change', () => { if (!destroyed) syncAppearanceUi(); });
  const unsubSfx = events.on('sfx:change', () => { if (!destroyed) syncAppearanceUi(); });

  function setSyncBanner(state, messageThai) {
    syncBox.dataset.state = state;
    syncBox.textContent = messageThai;
  }

  function renderAuthControls(session, cloudReady) {
    authMount.replaceChildren();
    if (!cloudReady) {
      const note = document.createElement('p');
      note.className = 'shell-note';
      note.textContent = 'ซิงก์คลาวด์ยังไม่เปิดใช้งาน ใช้สำรอง/กู้คืนไฟล์ .json ด้านบนแทนได้เลย';
      authMount.appendChild(note);
      return;
    }

    if (session?.email) {
      const signedNote = document.createElement('p');
      signedNote.className = 'shell-note';
      signedNote.textContent = `เข้าสู่ระบบในชื่อ: ${session.email}`;

      const outBtn = document.createElement('button');
      outBtn.type = 'button';
      outBtn.className = 'secondary-action-btn';
      outBtn.dataset.testid = 'sign-out-btn';
      outBtn.textContent = 'ออกจากระบบ';
      outBtn.addEventListener('click', async () => {
        const confirmed = await showDialog({
          title: 'ออกจากระบบ?',
          body: 'ข้อมูลการเรียนในเครื่องจะยังอยู่ครบ แต่จะหยุดซิงก์ข้ามอุปกรณ์จนกว่าจะเข้าสู่ระบบใหม่',
          accept: 'ออกจากระบบ',
          decline: 'ยกเลิก',
          tone: 'danger'
        });
        if (!confirmed || destroyed) return;
        await syncService.signOut();
        if (!destroyed) renderAuthControls(null, cloudReady);
      });
      authMount.append(signedNote, outBtn);
      return;
    }

    const emailField = createInputField('อีเมลสำหรับซิงก์', 'email', 'you@example.com', 'sync-email-input');
    const passField = createInputField('รหัสผ่าน', 'password', 'อย่างน้อย 6 ตัวอักษร', 'sync-pass-input');

    const btnRow = document.createElement('div');
    btnRow.className = 'settings-btn-row';

    const signInBtn = document.createElement('button');
    signInBtn.type = 'button';
    signInBtn.className = 'primary-action-btn';
    signInBtn.dataset.testid = 'sign-in-btn';
    signInBtn.textContent = 'เข้าสู่ระบบ';
    signInBtn.addEventListener('click', async () => {
      try {
        const s = await syncService.signIn(emailField.input.value, passField.input.value);
        if (destroyed) return;
        renderAuthControls(s, cloudReady);
        const res = await syncService.syncNow();
        if (!destroyed) setSyncBanner(res.state, res.messageThai);
      } catch (err) {
        if (!destroyed) setSyncBanner('error', err.message);
      }
    });

    const signUpBtn = document.createElement('button');
    signUpBtn.type = 'button';
    signUpBtn.className = 'secondary-action-btn';
    signUpBtn.dataset.testid = 'sign-up-btn';
    signUpBtn.textContent = 'สมัครบัญชีใหม่';
    signUpBtn.addEventListener('click', async () => {
      try {
        const s = await syncService.signUp(emailField.input.value, passField.input.value);
        if (destroyed) return;
        renderAuthControls(s, cloudReady);
        setSyncBanner('synced', 'สมัครบัญชีสำเร็จ! กด "ซิงก์ข้อมูลตอนนี้" เพื่อสำรองข้อมูลได้เลย');
      } catch (err) {
        if (!destroyed) setSyncBanner('error', err.message);
      }
    });

    btnRow.append(signInBtn, signUpBtn);
    authMount.append(emailField.wrap, passField.wrap, btnRow);
  }

  syncNowBtn.addEventListener('click', async () => {
    setSyncBanner('syncing', SYNC_STATUS_THAI.syncing);
    const res = await syncService.syncNow();
    if (!destroyed) setSyncBanner(res.state, res.messageThai);
  });

  const unsubNet = events.on('network:change', ({ online }) => {
    if (destroyed) return;
    setSyncBanner(
      online ? 'unconfigured' : 'offline',
      online ? 'กลับมาออนไลน์แล้ว! กด "ซิงก์ข้อมูลตอนนี้" เพื่ออัปเดตข้อมูลได้' : SYNC_STATUS_THAI.offline
    );
  });

  async function init() {
    const [cfg, session, lastMeta] = await Promise.all([
      syncService.getConfig(),
      syncService.getSession(),
      syncService.getLastSyncMeta()
    ]);
    if (destroyed) return;
    renderAuthControls(session, !isPlaceholderConfig(cfg));
    await voiceCard.refresh();

    if (typeof navigator !== 'undefined' && navigator.onLine === false) {
      setSyncBanner('offline', SYNC_STATUS_THAI.offline);
    } else if (lastMeta) {
      setSyncBanner('synced', `${SYNC_STATUS_THAI.synced} (รวม ${lastMeta.totalLogs} รายการทบทวน)`);
    } else {
      setSyncBanner('unconfigured', SYNC_STATUS_THAI.unconfigured);
    }
  }

  init();

  return {
    element: root,
    cleanup() {
      destroyed = true;
      unsubNet();
      unsubTheme();
      unsubSfx();
    }
  };
}

function createModeBtn(testId, label) {
  const btn = document.createElement('button');
  btn.type = 'button';
  btn.className = 'theme-choice-btn';
  btn.dataset.testid = testId;
  btn.textContent = label;
  return btn;
}

function createInputField(labelText, type, placeholder, testId) {
  const wrap = document.createElement('label');
  wrap.className = 'settings-field';
  const span = document.createElement('span');
  span.className = 'settings-label';
  span.textContent = labelText;
  const input = document.createElement('input');
  input.type = type;
  input.className = 'settings-input';
  input.placeholder = placeholder;
  input.dataset.testid = testId;
  input.autocomplete = 'off';
  wrap.append(span, input);
  return { wrap, input };
}
