/**
 * Build-time / runtime public cloud configuration reader.
 * Reads ONLY public Supabase URL and publishable anon key from window.__HANFLOW_CONFIG__
 * or build/test environment variables. Never stores or exposes secret/service_role keys.
 */

export const DEFAULT_CLOUD_CONFIG = Object.freeze({
  url: '',
  anonKey: ''
});

export function getCloudConfig(envOverride = null) {
  const winCfg =
    typeof globalThis !== 'undefined' && globalThis.__HANFLOW_CONFIG__
      ? globalThis.__HANFLOW_CONFIG__
      : null;

  const envCfg =
    envOverride ||
    (typeof process !== 'undefined' && process?.env ? process.env : null);

  const rawUrl = winCfg?.supabaseUrl ?? envCfg?.HANFLOW_SUPABASE_URL ?? '';
  const rawKey = winCfg?.supabaseAnonKey ?? envCfg?.HANFLOW_SUPABASE_ANON_KEY ?? '';

  return {
    url: String(rawUrl || '').trim().replace(/\/+$/, ''),
    anonKey: String(rawKey || '').trim()
  };
}
