/**
 * Phase 13 Social Layer: Friends, Weekly Leagues, Accurate-Recall XP Leaderboard & Privacy Controls.
 * Uses display names/aliases instead of real identities and supports leaderboard visibility toggles.
 */

export const SOCIAL_STATE_KEY = 'social.state';

export const VISIBILITY_MODES = Object.freeze(['public', 'friends', 'hidden']);

export const LEAGUE_TIERS = Object.freeze([
  { id: 'bronze', nameThai: 'ลีกทองแดง', minXp: 0, badge: '🥉' },
  { id: 'silver', nameThai: 'ลีกเงิน', minXp: 150, badge: '🥈' },
  { id: 'gold', nameThai: 'ลีกทองคำ', minXp: 400, badge: '🥇' },
  { id: 'jade', nameThai: 'ลีกหยกเขียว', minXp: 800, badge: '💚' },
  { id: 'dragon', nameThai: 'ลีกมังกร', minXp: 1500, badge: '🐉' }
]);

// Offline simulated practice peers — always tagged with isSimulated: true so UI discloses them honestly
const DEFAULT_LEAGUE_PEERS = Object.freeze([
  { id: 'peer-1', displayName: 'MochiCN', xp: 480, streakDays: 9, isFriend: false, isSimulated: true },
  { id: 'peer-2', displayName: 'BobaPinyin', xp: 340, streakDays: 6, isFriend: false, isSimulated: true },
  { id: 'peer-3', displayName: 'KhaoPadTone3', xp: 210, streakDays: 4, isFriend: false, isSimulated: true },
  { id: 'peer-4', displayName: 'NongHanzi', xp: 120, streakDays: 3, isFriend: false, isSimulated: true },
  { id: 'peer-5', displayName: 'TeaLover99', xp: 60, streakDays: 2, isFriend: false, isSimulated: true }
]);

export function getTierForXp(xp = 0) {
  let active = LEAGUE_TIERS[0];
  for (const tier of LEAGUE_TIERS) {
    if (xp >= tier.minXp) active = tier;
  }
  return active;
}

export function createInitialSocialState() {
  return {
    joinedLeague: false,
    displayName: 'ผู้เรียนสายลุย',
    visibility: 'public',
    friendCode: 'HSK-8824',
    friends: [
      { id: 'friend-demo-1', displayName: 'PloyHSK', xp: 260, streakDays: 5, isFriend: true, isSimulated: true },
      { id: 'friend-demo-2', displayName: 'TonklaCN', xp: 95, streakDays: 2, isFriend: true, isSimulated: true }
    ]
  };
}

export function sanitizeSocialState(raw) {
  const base = createInitialSocialState();
  if (!raw || typeof raw !== 'object') return base;
  return {
    ...base,
    ...raw,
    displayName: String(raw.displayName || base.displayName).trim().slice(0, 24) || base.displayName,
    visibility: VISIBILITY_MODES.includes(raw.visibility) ? raw.visibility : 'public',
    friends: Array.isArray(raw.friends) ? raw.friends : base.friends
  };
}

export async function getSocialState(storage) {
  const raw = await storage.get(SOCIAL_STATE_KEY, null);
  return sanitizeSocialState(raw);
}

export async function joinWeeklyLeague(storage, displayName = null) {
  const current = await getSocialState(storage);
  const next = sanitizeSocialState({
    ...current,
    joinedLeague: true,
    displayName: displayName ? String(displayName).trim() : current.displayName
  });
  await storage.set(SOCIAL_STATE_KEY, next);
  return next;
}

export async function updatePrivacySettings(storage, { displayName, visibility }) {
  const current = await getSocialState(storage);
  const next = sanitizeSocialState({
    ...current,
    displayName: displayName !== undefined ? displayName : current.displayName,
    visibility: visibility !== undefined ? visibility : current.visibility
  });
  await storage.set(SOCIAL_STATE_KEY, next);
  return next;
}

export async function addFriend(storage, { displayName, xp = 80, streakDays = 1 }) {
  const cleanName = String(displayName || '').trim().slice(0, 24);
  if (!cleanName) {
    throw new Error('กรุณาใส่ชื่อเล่นหรือรหัสเพื่อน');
  }
  const current = await getSocialState(storage);
  const friend = {
    id: `friend_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
    displayName: cleanName,
    xp: Math.max(0, Math.round(Number(xp) || 0)),
    streakDays: Math.max(0, Math.round(Number(streakDays) || 0)),
    isFriend: true
  };
  const next = {
    ...current,
    friends: [friend, ...current.friends]
  };
  await storage.set(SOCIAL_STATE_KEY, next);
  return { state: next, friend };
}

export async function removeFriend(storage, friendId) {
  const current = await getSocialState(storage);
  const next = {
    ...current,
    friends: current.friends.filter((f) => f.id !== friendId)
  };
  await storage.set(SOCIAL_STATE_KEY, next);
  return next;
}

/**
 * Pure leaderboard builder sorted by accurate-recall XP descending.
 * Respects privacy visibility: when `hidden`, the learner is omitted from public standings.
 */
export function buildLeaderboard({
  socialState,
  userXp = 0,
  userStreak = 0,
  filter = 'league'
}) {
  const state = sanitizeSocialState(socialState);
  const pool =
    filter === 'friends'
      ? [...state.friends]
      : [...DEFAULT_LEAGUE_PEERS, ...state.friends];

  const includeSelf =
    state.joinedLeague &&
    (state.visibility === 'public' ||
      (state.visibility === 'friends' && filter === 'friends'));

  if (includeSelf) {
    pool.push({
      id: 'self',
      displayName: state.displayName,
      xp: Math.max(0, Math.round(Number(userXp) || 0)),
      streakDays: Math.max(0, Math.round(Number(userStreak) || 0)),
      isSelf: true
    });
  }

  pool.sort((a, b) => {
    if (b.xp !== a.xp) return b.xp - a.xp;
    return a.displayName.localeCompare(b.displayName);
  });

  const rows = pool.map((entry, idx) => ({
    ...entry,
    rank: idx + 1,
    zone: idx < 3 ? 'promotion' : 'safe'
  }));

  const selfRow = rows.find((r) => r.isSelf) || null;
  return {
    tier: getTierForXp(userXp),
    rows,
    selfRank: selfRow ? selfRow.rank : null,
    isHidden: state.visibility === 'hidden'
  };
}
