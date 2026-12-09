/**
 * Phase 9 Cloud Sync & Supabase Auth Client (Vanilla fetch, zero secret keys in client code).
 * Uses safe public placeholders by default; rejects secret/service_role keys if entered;
 * surfaces clear Thai messages for offline, sync failure, and conflict-merged states.
 */

import { REVIEW_LOG_KEY, CARDS_MAP_KEY } from './review-log.js';
import { PROGRESSION_KEY } from './progression.js';
import { TONE_STATS_KEY } from './tone-drill.js';
import { mergeSyncPayloads } from './sync-merge.js';
import { getCloudConfig } from './cloud-config.js';

export const SYNC_CONFIG_KEY = 'sync.supabaseConfig';
export const SYNC_SESSION_KEY = 'sync.authSession';
export const SYNC_META_KEY = 'sync.lastMeta';

export const SUPABASE_PLACEHOLDERS = Object.freeze({
  url: 'https://YOUR_PROJECT_REF.supabase.co',
  anonKey: 'YOUR_SUPABASE_PUBLISHABLE_ANON_KEY'
});

export const SYNC_STATUS_THAI = Object.freeze({
  offline:
    'โหมดออฟไลน์: เรียนและทบทวนต่อได้ตามปกติ ความคืบหน้าถูกเซฟลงเครื่องไว้ครบแล้ว พอต่อเน็ตค่อยกดซิงก์ได้เลย',
  unconfigured:
    'บันทึกในเครื่องอัตโนมัติ (IndexedDB) — ซิงก์คลาวด์ยังไม่เปิดใช้งานในสภาพแวดล้อมนี้',
  syncing: 'กำลังซิงก์และรวมประวัติการทบทวนกับคลาวด์...',
  synced: 'ซิงก์ข้อมูลสำเร็จ! ข้อมูลในเครื่องและบนคลาวด์ตรงกันเรียบร้อย',
  conflict_merged:
    'พบข้อมูลการทบทวนจากอีกอุปกรณ์ — รวมประวัติเข้าด้วยกันครบทุกใบโดยไม่ทับข้อมูลเดิมแล้ว!',
  error:
    'ซิงก์ไม่สำเร็จ — ไม่ต้องห่วงนะ ข้อมูลในเครื่องยังอยู่ครบปลอดภัย ลองเช็กอินเทอร์เน็ตแล้วกดซิงก์ใหม่อีกครั้ง'
});

/**
 * Prevents accidental pasting of Supabase `service_role` or `sb_secret_` keys in client code.
 */
export function validatePublicSupabaseConfig(url, anonKey) {
  const cleanUrl = String(url || '').trim().replace(/\/+$/, '');
  const cleanKey = String(anonKey || '').trim();

  if (!cleanUrl || !cleanKey) {
    throw new Error('กรุณากรอกทั้ง Project URL และ Publishable Anon Key');
  }
  if (/service_role|sb_secret_|secret/i.test(cleanKey)) {
    throw new Error(
      'ห้ามใช้ Secret Key หรือ service_role ในเบราว์เซอร์เด็ดขาด! ให้ใช้เฉพาะ anon / publishable key เท่านั้น'
    );
  }
  if (!/^https?:\/\//i.test(cleanUrl)) {
    throw new Error('Project URL ต้องขึ้นต้นด้วย https://');
  }
  return { url: cleanUrl, anonKey: cleanKey };
}

export function isPlaceholderConfig(cfg) {
  if (!cfg || !cfg.url || !cfg.anonKey) return true;
  return (
    cfg.url === SUPABASE_PLACEHOLDERS.url ||
    cfg.anonKey === SUPABASE_PLACEHOLDERS.anonKey ||
    cfg.url.includes('YOUR_PROJECT_REF') ||
    cfg.anonKey.includes('YOUR_SUPABASE')
  );
}

/**
 * Default HTTP transport talking to Supabase GoTrue Auth + PostgREST (`user_sync_snapshots` table).
 */
export function createSupabaseHttpTransport(fetcher = globalThis.fetch) {
  async function authRequest(cfg, path, body) {
    const res = await fetcher(`${cfg.url}${path}`, {
      method: 'POST',
      headers: {
        apikey: cfg.anonKey,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(body)
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      throw new Error(data.error_description || data.msg || `HTTP ${res.status}`);
    }
    return {
      accessToken: data.access_token || data.session?.access_token || null,
      email: data.user?.email || body.email,
      userId: data.user?.id || data.session?.user?.id || null
    };
  }

  return {
    signUp: (cfg, email, password) =>
      authRequest(cfg, '/auth/v1/signup', { email, password }),
    signIn: (cfg, email, password) =>
      authRequest(cfg, '/auth/v1/token?grant_type=password', { email, password }),
    async pullSnapshot(cfg, session) {
      const url = `${cfg.url}/rest/v1/user_sync_snapshots?user_id=eq.${encodeURIComponent(
        session.userId
      )}&select=payload,updated_at`;
      const res = await fetcher(url, {
        headers: {
          apikey: cfg.anonKey,
          Authorization: `Bearer ${session.accessToken}`
        }
      });
      if (!res.ok) throw new Error(`ดึงข้อมูลคลาวด์ไม่สำเร็จ (HTTP ${res.status})`);
      const rows = await res.json();
      return Array.isArray(rows) && rows[0]?.payload ? rows[0].payload : null;
    },
    async pushSnapshot(cfg, session, snapshot) {
      const url = `${cfg.url}/rest/v1/user_sync_snapshots?on_conflict=user_id`;
      const res = await fetcher(url, {
        method: 'POST',
        headers: {
          apikey: cfg.anonKey,
          Authorization: `Bearer ${session.accessToken}`,
          'Content-Type': 'application/json',
          Prefer: 'resolution=merge-duplicates'
        },
        body: JSON.stringify({
          user_id: session.userId,
          payload: snapshot,
          updated_at: new Date().toISOString()
        })
      });
      if (!res.ok) throw new Error(`บันทึกข้อมูลขึ้นคลาวด์ไม่สำเร็จ (HTTP ${res.status})`);
      return true;
    }
  };
}

/**
 * Coordinates local storage snapshots, account session, online/offline detection, and union sync.
 */
export function createCloudSyncService({
  storage,
  transport = createSupabaseHttpTransport(),
  isOnline = () => (typeof navigator !== 'undefined' ? navigator.onLine !== false : true),
  clock = () => Date.now()
}) {
  async function getConfig() {
    const envCfg = getCloudConfig();
    if (!isPlaceholderConfig(envCfg)) {
      return envCfg;
    }
    const saved = await storage.get(SYNC_CONFIG_KEY, null);
    return saved || { url: '', anonKey: '' };
  }

  async function saveConfig(url, anonKey) {
    const valid = validatePublicSupabaseConfig(url, anonKey);
    await storage.set(SYNC_CONFIG_KEY, valid);
    return valid;
  }

  async function getSession() {
    return storage.get(SYNC_SESSION_KEY, null);
  }

  async function signUp(email, password) {
    if (!isOnline()) {
      throw new Error(SYNC_STATUS_THAI.offline);
    }
    const cfg = await getConfig();
    if (isPlaceholderConfig(cfg)) {
      throw new Error('กรุณาตั้งค่า Supabase Project URL และ Anon Key ก่อนสมัครสมาชิก');
    }
    const session = await transport.signUp(cfg, email, password);
    await storage.set(SYNC_SESSION_KEY, session);
    return session;
  }

  async function signIn(email, password) {
    if (!isOnline()) {
      throw new Error(SYNC_STATUS_THAI.offline);
    }
    const cfg = await getConfig();
    if (isPlaceholderConfig(cfg)) {
      throw new Error('กรุณาตั้งค่า Supabase Project URL และ Anon Key ก่อนเข้าสู่ระบบ');
    }
    const session = await transport.signIn(cfg, email, password);
    await storage.set(SYNC_SESSION_KEY, session);
    return session;
  }

  async function signOut() {
    await storage.set(SYNC_SESSION_KEY, null);
  }

  async function readLocalPayload() {
    const [reviewLogs, cardsMap, progress, toneStats] = await Promise.all([
      storage.get(REVIEW_LOG_KEY, []),
      storage.get(CARDS_MAP_KEY, {}),
      storage.get(PROGRESSION_KEY, null),
      storage.get(TONE_STATS_KEY, null)
    ]);
    return { reviewLogs, cardsMap, progress, toneStats };
  }

  async function writeLocalPayload(snapshot) {
    await Promise.all([
      storage.set(REVIEW_LOG_KEY, snapshot.reviewLogs),
      storage.set(CARDS_MAP_KEY, snapshot.cardsMap),
      storage.set(PROGRESSION_KEY, snapshot.progress),
      storage.set(TONE_STATS_KEY, snapshot.toneStats)
    ]);
  }

  async function syncNow() {
    if (!isOnline()) {
      return {
        state: 'offline',
        messageThai: SYNC_STATUS_THAI.offline
      };
    }

    const cfg = await getConfig();
    const session = await getSession();
    if (isPlaceholderConfig(cfg) || !session?.accessToken || !session?.userId) {
      return {
        state: 'unconfigured',
        messageThai: SYNC_STATUS_THAI.unconfigured
      };
    }

    try {
      const localPayload = await readLocalPayload();
      const remotePayload = (await transport.pullSnapshot(cfg, session)) || {};
      const { snapshot, meta } = mergeSyncPayloads(localPayload, remotePayload);

      await writeLocalPayload(snapshot);
      await transport.pushSnapshot(cfg, session, snapshot);

      const syncMeta = {
        lastSyncedAt: clock(),
        totalLogs: snapshot.reviewLogs.length,
        ...meta
      };
      await storage.set(SYNC_META_KEY, syncMeta);

      const state = meta.hadConcurrentEdits ? 'conflict_merged' : 'synced';
      return {
        state,
        messageThai: SYNC_STATUS_THAI[state],
        meta: syncMeta
      };
    } catch (err) {
      return {
        state: 'error',
        messageThai: `${SYNC_STATUS_THAI.error} (${err.message})`
      };
    }
  }

  async function getLastSyncMeta() {
    return storage.get(SYNC_META_KEY, null);
  }

  return {
    getConfig,
    saveConfig,
    getSession,
    signUp,
    signIn,
    signOut,
    syncNow,
    getLastSyncMeta
  };
}
