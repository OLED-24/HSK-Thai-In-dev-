/**
 * Phase 9 Settings, Offline Status, & Cloud Sync Screen (#/settings).
 * Displays IndexedDB + PWA status, clear Thai messages for offline / conflict / error states,
 * Supabase public config placeholders, Email Auth, Sync Now, and RLS setup steps.
 */

import { storage } from '../core/storage.js';
import { events } from '../core/events.js';
import { MIGRATION_MARKER_KEY } from '../core/idb-storage.js';
import {
  SUPABASE_PLACEHOLDERS,
  SYNC_STATUS_THAI,
  createCloudSyncService
} from '../core/cloud-sync.js';

export function createSettingsScreen(options = {}) {
  const syncService = options.syncService || createCloudSyncService({ storage });

  const root = document.createElement('section');
  root.className = 'settings-screen';
  root.dataset.screen = '/settings';

  // 1. Offline & Local Storage Status Card
  const storageCard = document.createElement('div');
  storageCard.className = 'settings-card';

  const stHeading = document.createElement('h1');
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

  guideCard.append(guideHeading, list, sqlPre);
  root.append(storageCard, accountCard, guideCard);

  let destroyed = false;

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
