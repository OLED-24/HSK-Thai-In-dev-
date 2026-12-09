/**
 * Phase 9 Settings, Offline Status, & Cloud Sync Screen (#/settings).
 * Displays IndexedDB + PWA status, clear Thai messages for offline / conflict / error states,
 * Supabase public config placeholders, Email Auth, Sync Now, and RLS setup steps.
 */

import { storage } from '../core/storage.js';
import { events } from '../core/events.js';
import { MIGRATION_MARKER_KEY } from '../core/idb-storage.js';
import {
  THEME_PRESETS,
  BG_STYLES,
  createThemeController
} from '../core/theme.js';
import { createSfxController } from '../core/sfx.js';
import {
  SUPABASE_PLACEHOLDERS,
  SYNC_STATUS_THAI,
  createCloudSyncService
} from '../core/cloud-sync.js';
import { createSettingsBackupCard } from '../ui/components/settings-backup-card.js';
import {
  createCurriculumSourceCard,
  createPrivacyPdpaCard
} from '../ui/components/settings-trust-cards.js';

export function createSettingsScreen(options = {}) {
  const syncService = options.syncService || createCloudSyncService({ storage });
  const themeController =
    options.themeController || createThemeController({ storage, eventBus: events });
  const sfxController =
    options.sfxController || createSfxController({ storage, eventBus: events });

  const root = document.createElement('section');
  root.className = 'settings-screen';
  root.dataset.screen = '/settings';

  // 0. Appearance, Custom Background & Click Sounds Card
  const appearanceCard = document.createElement('div');
  appearanceCard.className = 'settings-card';
  appearanceCard.dataset.testid = 'appearance-settings-card';

  const appHeading = document.createElement('h1');
  appHeading.className = 'settings-heading';
  appHeading.textContent = 'ธีม พื้นหลัง และเสียงคลิก';

  // System / Dark / Light mode row (HanFlow spec: default follows system, user can switch)
  const modeGroup = document.createElement('div');
  modeGroup.className = 'settings-field';
  const modeLabel = document.createElement('span');
  modeLabel.className = 'settings-label';
  modeLabel.textContent = 'โหมดสีหน้าจอ';
  const modeRow = document.createElement('div');
  modeRow.className = 'settings-btn-row settings-btn-row--three';

  const systemBtn = document.createElement('button');
  systemBtn.type = 'button';
  systemBtn.className = 'theme-choice-btn';
  systemBtn.dataset.testid = 'mode-system-btn';
  systemBtn.textContent = '◐ ตามระบบ';

  const darkBtn = document.createElement('button');
  darkBtn.type = 'button';
  darkBtn.className = 'theme-choice-btn';
  darkBtn.dataset.testid = 'mode-dark-btn';
  darkBtn.textContent = '☾ โหมดมืด';

  const lightBtn = document.createElement('button');
  lightBtn.type = 'button';
  lightBtn.className = 'theme-choice-btn';
  lightBtn.dataset.testid = 'mode-light-btn';
  lightBtn.textContent = '☀ โหมดสว่าง';

  modeRow.append(systemBtn, darkBtn, lightBtn);
  modeGroup.append(modeLabel, modeRow);

  // Accent Preset Swatches
  const presetGroup = document.createElement('div');
  presetGroup.className = 'settings-field';
  const presetLabel = document.createElement('span');
  presetLabel.className = 'settings-label';
  presetLabel.textContent = 'ชุดสีธีมหลัก (คงสีโทนเสียงชัดเจนตามมาตรฐาน WCAG AA)';
  const presetGrid = document.createElement('div');
  presetGrid.className = 'preset-grid';
  presetGrid.dataset.testid = 'theme-preset-grid';

  const presetButtons = new Map();
  for (const preset of THEME_PRESETS) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'preset-chip';
    btn.dataset.presetId = preset.id;
    btn.dataset.testid = `preset-${preset.id}`;

    const dot = document.createElement('span');
    dot.className = 'preset-swatch';
    dot.setAttribute('aria-hidden', 'true');
    dot.style.setProperty('--swatch-dark', preset.swatchDark);
    dot.style.setProperty('--swatch-light', preset.swatchLight);

    const textWrap = document.createElement('span');
    textWrap.className = 'preset-text';
    textWrap.textContent = preset.label;

    btn.append(dot, textWrap);
    btn.addEventListener('click', () => {
      themeController.setPreset(preset.id);
    });
    presetGrid.appendChild(btn);
    presetButtons.set(preset.id, btn);
  }
  presetGroup.append(presetLabel, presetGrid);

  // Background Style Picker
  const bgGroup = document.createElement('div');
  bgGroup.className = 'settings-field';
  const bgLabel = document.createElement('span');
  bgLabel.className = 'settings-label';
  bgLabel.textContent = 'สไตล์พื้นหลัง';
  const bgGrid = document.createElement('div');
  bgGrid.className = 'bg-style-grid';
  bgGrid.dataset.testid = 'bg-style-grid';

  const bgButtons = new Map();
  for (const bg of BG_STYLES) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'bg-style-chip';
    btn.dataset.bgStyle = bg.id;
    btn.dataset.testid = `bg-style-${bg.id}`;

    const preview = document.createElement('span');
    preview.className = `bg-preview bg-preview--${bg.id}`;
    preview.setAttribute('aria-hidden', 'true');

    const name = document.createElement('span');
    name.className = 'bg-style-name';
    name.textContent = bg.label;

    btn.append(preview, name);
    btn.addEventListener('click', () => {
      themeController.setBgStyle(bg.id);
    });
    bgGrid.appendChild(btn);
    bgButtons.set(bg.id, btn);
  }
  bgGroup.append(bgLabel, bgGrid);

  // Click Sound Effects Toggle Row
  const sfxRow = document.createElement('div');
  sfxRow.className = 'settings-toggle-row';

  const sfxInfo = document.createElement('div');
  sfxInfo.className = 'settings-toggle-info';
  const sfxTitle = document.createElement('span');
  sfxTitle.className = 'settings-toggle-title';
  sfxTitle.textContent = 'เสียงคลิกปุ่มและเอฟเฟกต์ (Click SFX)';
  const sfxDesc = document.createElement('span');
  sfxDesc.className = 'settings-toggle-desc';
  sfxDesc.textContent = 'เล่นเสียงคลิกนุ่มๆ เมื่อกดปุ่มและเสียงฉลองเมื่อทำสำเร็จ';
  sfxInfo.append(sfxTitle, sfxDesc);

  const sfxToggleBtn = document.createElement('button');
  sfxToggleBtn.type = 'button';
  sfxToggleBtn.className = 'sfx-toggle-pill';
  sfxToggleBtn.dataset.testid = 'sfx-toggle-btn';
  sfxToggleBtn.setAttribute('role', 'switch');

  sfxRow.append(sfxInfo, sfxToggleBtn);

  function syncAppearanceUi() {
    const activePref =
      typeof themeController.getThemePreference === 'function'
        ? themeController.getThemePreference()
        : themeController.getTheme();
    const activePreset = themeController.getPreset();
    const activeBg = themeController.getBgStyle();
    const sfxOn = sfxController.isEnabled();

    systemBtn.setAttribute('aria-pressed', String(activePref === 'system'));
    darkBtn.setAttribute('aria-pressed', String(activePref === 'dark'));
    lightBtn.setAttribute('aria-pressed', String(activePref === 'light'));

    for (const [id, btn] of presetButtons.entries()) {
      btn.setAttribute('aria-pressed', String(id === activePreset));
    }
    for (const [id, btn] of bgButtons.entries()) {
      btn.setAttribute('aria-pressed', String(id === activeBg));
    }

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

  appearanceCard.append(appHeading, modeGroup, presetGroup, bgGroup, sfxRow);

  // 1. Offline & Local Storage Status Card
  const storageCard = document.createElement('div');
  storageCard.className = 'settings-card';

  const stHeading = document.createElement('h2');
  stHeading.className = 'settings-heading';
  stHeading.textContent = 'สถานะออฟไลน์และพื้นที่เก็บข้อมูล';

  const stInfo = document.createElement('p');
  stInfo.className = 'shell-note';
  stInfo.dataset.testid = 'storage-engine-status';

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

  storageCard.append(stHeading, stInfo, syncBox, syncNowBtn);

  // 2. Account & Supabase Public Config Card
  const accountCard = document.createElement('div');
  accountCard.className = 'settings-card';

  const accHeading = document.createElement('h2');
  accHeading.className = 'settings-heading';
  accHeading.textContent = 'บัญชีผู้ใช้และตั้งค่าซิงก์ข้ามอุปกรณ์ (Supabase)';

  const urlField = createInputField(
    'Supabase Project URL (Public)',
    'text',
    SUPABASE_PLACEHOLDERS.url,
    'supabase-url-input'
  );
  const keyField = createInputField(
    'Publishable / Anon Key (ห้ามใส่ service_role secret key!)',
    'text',
    SUPABASE_PLACEHOLDERS.anonKey,
    'supabase-key-input'
  );

  const saveCfgBtn = document.createElement('button');
  saveCfgBtn.type = 'button';
  saveCfgBtn.className = 'secondary-action-btn';
  saveCfgBtn.dataset.testid = 'save-supabase-cfg-btn';
  saveCfgBtn.textContent = 'บันทึกค่าการเชื่อมต่อ';

  const authMount = document.createElement('div');
  authMount.className = 'choice-stack';

  accountCard.append(accHeading, urlField.wrap, keyField.wrap, saveCfgBtn, authMount);

  // 3. Setup Guide Card
  const guideCard = document.createElement('div');
  guideCard.className = 'settings-card';

  const guideHeading = document.createElement('h2');
  guideHeading.className = 'settings-heading';
  guideHeading.textContent = 'วิธีตั้งค่าคลาวด์ซิงก์แบบปลอดภัย (ไม่ต้องฝังคีย์ลับ)';

  const list = document.createElement('ol');
  list.className = 'setup-steps-list';
  for (const stepText of [
    'สร้างโปรเจกต์ฟรีที่ Supabase แล้วเปิดใช้งาน Email Auth ในหน้า Authentication',
    'รันคำสั่ง SQL ด้านล่างใน SQL Editor เพื่อสร้างตารางเก็บข้อมูลและเปิด Row-Level Security (RLS)',
    'คัดลอกเฉพาะ Project URL และ anon public key มาวางด้านบน (ห้ามนำ service_role key มาใส่ในโค้ดฝั่งเบราว์เซอร์เด็ดขาด)'
  ]) {
    const li = document.createElement('li');
    li.textContent = stepText;
    list.appendChild(li);
  }

  const sqlPre = document.createElement('pre');
  sqlPre.className = 'code-snippet';
  sqlPre.textContent = [
    'create table if not exists public.user_sync_snapshots (',
    '  user_id uuid primary key references auth.users(id) on delete cascade,',
    '  payload jsonb not null default \'{}\'::jsonb,',
    '  updated_at timestamptz not null default now()',
    ');',
    'alter table public.user_sync_snapshots enable row level security;',
    'create policy "Users manage own snapshot" on public.user_sync_snapshots',
    '  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);'
  ].join('\n');

  const backupCard = createSettingsBackupCard({ storage, eventBus: events });
  const sourceCard = createCurriculumSourceCard();
  const pdpaCard = createPrivacyPdpaCard({ storage });

  guideCard.append(guideHeading, list, sqlPre);
  root.append(appearanceCard, backupCard, sourceCard, pdpaCard, storageCard, accountCard, guideCard);

  let destroyed = false;
  syncAppearanceUi();

  const unsubTheme = events.on('theme:change', () => {
    if (!destroyed) syncAppearanceUi();
  });
  const unsubSfx = events.on('sfx:change', () => {
    if (!destroyed) syncAppearanceUi();
  });

  function setSyncBanner(state, messageThai) {
    syncBox.dataset.state = state;
    syncBox.textContent = messageThai;
  }

  function renderAuthControls(session) {
    authMount.replaceChildren();
    if (session?.email) {
      const signedNote = document.createElement('p');
      signedNote.className = 'shell-note';
      signedNote.textContent = `เข้าสู่ระบบในชื่อ: ${session.email}`;

      const outBtn = document.createElement('button');
      outBtn.type = 'button';
      outBtn.className = 'secondary-action-btn';
      outBtn.textContent = 'ออกจากระบบ';
      outBtn.addEventListener('click', async () => {
        await syncService.signOut();
        if (!destroyed) renderAuthControls(null);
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
    signInBtn.textContent = 'เข้าสู่ระบบ';
    signInBtn.addEventListener('click', async () => {
      try {
        const s = await syncService.signIn(emailField.input.value, passField.input.value);
        if (destroyed) return;
        renderAuthControls(s);
        const res = await syncService.syncNow();
        if (!destroyed) setSyncBanner(res.state, res.messageThai);
      } catch (err) {
        if (!destroyed) setSyncBanner('error', err.message);
      }
    });

    const signUpBtn = document.createElement('button');
    signUpBtn.type = 'button';
    signUpBtn.className = 'secondary-action-btn';
    signUpBtn.textContent = 'สมัครบัญชีใหม่';
    signUpBtn.addEventListener('click', async () => {
      try {
        const s = await syncService.signUp(emailField.input.value, passField.input.value);
        if (destroyed) return;
        renderAuthControls(s);
        setSyncBanner('synced', 'สมัครบัญชีสำเร็จ! กด "ซิงก์ข้อมูลตอนนี้" เพื่อสำรองข้อมูลได้เลย');
      } catch (err) {
        if (!destroyed) setSyncBanner('error', err.message);
      }
    });

    btnRow.append(signInBtn, signUpBtn);
    authMount.append(emailField.wrap, passField.wrap, btnRow);
  }

  saveCfgBtn.addEventListener('click', async () => {
    try {
      await syncService.saveConfig(urlField.input.value, keyField.input.value);
      setSyncBanner('synced', 'บันทึกค่า Supabase เรียบร้อยแล้ว ลงชื่อเข้าใช้เพื่อซิงก์ได้เลย');
    } catch (err) {
      setSyncBanner('error', err.message);
    }
  });

  syncNowBtn.addEventListener('click', async () => {
    setSyncBanner('syncing', SYNC_STATUS_THAI.syncing);
    const res = await syncService.syncNow();
    if (!destroyed) setSyncBanner(res.state, res.messageThai);
  });

  const unsubNet = events.on('network:change', ({ online }) => {
    if (destroyed) return;
    if (!online) {
      setSyncBanner('offline', SYNC_STATUS_THAI.offline);
    } else {
      setSyncBanner('unconfigured', 'กลับมาออนไลน์แล้ว! กด "ซิงก์ข้อมูลตอนนี้" เพื่ออัปเดตข้อมูลได้');
    }
  });

  async function init() {
    const [cfg, session, migration, lastMeta] = await Promise.all([
      syncService.getConfig(),
      syncService.getSession(),
      storage.get(MIGRATION_MARKER_KEY, null),
      syncService.getLastSyncMeta()
    ]);
    if (destroyed) return;

    urlField.input.value = cfg.url;
    keyField.input.value = cfg.anonKey;

    const backendLabel =
      storage.backend === 'indexeddb'
        ? 'IndexedDB (พร้อมใช้งานออฟไลน์เต็มรูปแบบ)'
        : 'LocalStorage';
    const migText = migration
      ? ` · โอนข้อมูลเดิมแล้ว (${migration.count} รายการ)`
      : '';
    stInfo.textContent = `ระบบจัดเก็บหลัก: ${backendLabel}${migText}`;

    renderAuthControls(session);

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
