import test from 'node:test';
import assert from 'node:assert/strict';
import { createStorage, createMemoryStorageAdapter } from '../src/core/storage.js';
import {
  addFriend,
  buildLeaderboard,
  getSocialState,
  joinWeeklyLeague,
  removeFriend,
  updatePrivacySettings
} from '../src/core/social.js';
import {
  STORY_HEIGHT,
  STORY_WIDTH,
  buildShareCardSpec,
  renderShareCardToCanvas
} from '../src/core/share-card.js';

test('phase13 leagues: join league, accurate-recall XP updates rank, and manage friends', async () => {
  const storage = createStorage(createMemoryStorageAdapter());

  const initial = await getSocialState(storage);
  assert.equal(initial.joinedLeague, false);
  assert.equal(initial.friends.length, 0);
  assert.equal(initial.friendCode, undefined);

  const joined = await joinWeeklyLeague(storage, 'PimGenZ');
  assert.equal(joined.joinedLeague, true);
  assert.equal(joined.displayName, 'PimGenZ');

  const added = await addFriend(storage, { displayName: 'BestieCN', xp: 300 });
  assert.ok(added.state.friends.some((f) => f.displayName === 'BestieCN'));

  const boardLow = buildLeaderboard({ socialState: added.state, userXp: 100, userStreak: 2 });
  const boardHigh = buildLeaderboard({ socialState: added.state, userXp: 600, userStreak: 10 });
  assert.ok(boardLow.selfRank > boardHigh.selfRank, 'Higher accurate-recall XP should improve rank');
  assert.equal(boardHigh.selfRank, 1);

  const afterRemove = await removeFriend(storage, added.friend.id);
  assert.equal(afterRemove.friends.some((f) => f.id === added.friend.id), false);
});

test('phase13 privacy: display name alias and leaderboard visibility controls work', async () => {
  const storage = createStorage(createMemoryStorageAdapter());
  await joinWeeklyLeague(storage, 'Alias01');

  const friendsOnly = await updatePrivacySettings(storage, {
    displayName: 'ShadowPanda',
    visibility: 'friends'
  });
  const pubBoard = buildLeaderboard({ socialState: friendsOnly, userXp: 500, filter: 'league' });
  const frBoard = buildLeaderboard({ socialState: friendsOnly, userXp: 500, filter: 'friends' });
  assert.equal(pubBoard.selfRank, null, 'Friends-only user should be hidden from public league');
  assert.equal(frBoard.selfRank, 1, 'Friends-only user should appear on friends board');

  const hidden = await updatePrivacySettings(storage, { visibility: 'hidden' });
  const hiddenBoard = buildLeaderboard({ socialState: hidden, userXp: 999, filter: 'friends' });
  assert.equal(hiddenBoard.selfRank, null);
  assert.equal(hiddenBoard.isHidden, true);
});

test('phase13 share cards: builds 1080x1920 IG/TikTok Story spec and exports PNG data URL', () => {
  const spec = buildShareCardSpec({
    template: 'streak',
    displayName: 'PimGenZ',
    streakDays: 14,
    totalXp: 420,
    completedLessons: 8,
    hskLevel: 2
  });

  assert.equal(spec.width, STORY_WIDTH);
  assert.equal(spec.height, STORY_HEIGHT);
  assert.equal(spec.width, 1080);
  assert.equal(spec.height, 1920);
  assert.equal(spec.aspectRatio, '9:16');
  assert.ok(spec.headline.includes('14'));

  // Mock Canvas 2D context to verify export flow deterministically in Node/Bun
  const calls = [];
  const fakeCanvas = {
    width: 0,
    height: 0,
    getContext() {
      return {
        createLinearGradient: () => ({ addColorStop() {} }),
        createRadialGradient: () => ({ addColorStop() {} }),
        fillRect: (...a) => calls.push(['fillRect', ...a]),
        strokeRect: (...a) => calls.push(['strokeRect', ...a]),
        fillText: (...a) => calls.push(['fillText', ...a])
      };
    },
    toDataURL(mime) {
      return `data:${mime};base64,MOCKSTORYPNG`;
    }
  };

  const url = renderShareCardToCanvas(fakeCanvas, spec);
  assert.equal(fakeCanvas.width, 1080);
  assert.equal(fakeCanvas.height, 1920);
  assert.ok(url.startsWith('data:image/png;base64,'));
  assert.ok(calls.some((c) => c[0] === 'fillText' && String(c[1]).includes('PimGenZ')));
});
