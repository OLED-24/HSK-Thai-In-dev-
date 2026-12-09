/**
 * Phase 13 Social Layer & Share Cards Screen (#/leagues).
 * Features weekly leagues & friends leaderboard based on accurate-recall XP,
 * Instagram/TikTok Story (1080×1920) PNG share card generator, and privacy controls.
 */

import { storage } from '../core/storage.js';
import { triggerHaptic } from '../core/audio.js';
import { createProgressionService } from '../core/progression.js';
import { getSelectedHskLevel } from '../core/curriculum.js';
import {
  addFriend,
  buildLeaderboard,
  getSocialState,
  joinWeeklyLeague,
  removeFriend,
  updatePrivacySettings
} from '../core/social.js';
import {
  SHARE_TEMPLATES,
  buildShareCardSpec,
  renderShareCardToCanvas
} from '../core/share-card.js';

export function createLeaguesScreen() {
  const progression = createProgressionService({ storage });
  const root = document.createElement('section');
  root.className = 'leagues-screen';
  root.dataset.screen = '/leagues';

  let activeTab = 'league';
  let boardFilter = 'league';
  let shareTemplate = 'streak';
  let socialState = null;
  let progressState = null;
  let hskLevel = 1;
  let statusMsg = '';

  function renderLeagueTab(container) {
    if (!socialState.joinedLeague) {
      const joinCard = document.createElement('div');
      joinCard.className = 'league-card league-join-hero';

      const title = document.createElement('h2');
      title.className = 'league-card-title';
      title.textContent = 'เข้าร่วมลีกรายสัปดาห์ 🏆';

      const desc = document.createElement('p');
      desc.className = 'league-desc';
      desc.textContent =
        'จัดอันดับจาก XP การทบทวนที่แม่นยำจริงเท่านั้น ใช้ชื่อเล่นแทนตัวตนจริง และปิดการแสดงผลได้ทุกเมื่อ';

      const aliasInput = document.createElement('input');
      aliasInput.type = 'text';
      aliasInput.className = 'league-input';
      aliasInput.placeholder = 'ตั้งชื่อเล่นในลีก (ไม่ต้องใช้ชื่อจริง)';
      aliasInput.value = socialState.displayName;
      aliasInput.maxLength = 24;

      const joinBtn = document.createElement('button');
      joinBtn.type = 'button';
      joinBtn.className = 'league-primary-btn';
      joinBtn.dataset.testid = 'join-league-btn';
      joinBtn.textContent = 'เข้าร่วมลีกตอนนี้เลย';
      joinBtn.addEventListener('click', async () => {
        socialState = await joinWeeklyLeague(storage, aliasInput.value);
        triggerHaptic(18);
        statusMsg = 'เข้าร่วมลีกรายสัปดาห์แล้ว!';
        render();
      });

      joinCard.append(title, desc, aliasInput, joinBtn);
      container.appendChild(joinCard);
      return;
    }

    const board = buildLeaderboard({
      socialState,
      userXp: progressState.totalXp,
      userStreak: progressState.streakDays,
      filter: boardFilter
    });

    // Tier & filter header
    const tierCard = document.createElement('div');
    tierCard.className = 'league-card league-tier-bar';
    const tierTitle = document.createElement('div');
    tierTitle.className = 'league-tier-title';
    tierTitle.textContent = `${board.tier.badge} ${board.tier.nameThai}`;
    const tierSub = document.createElement('div');
    tierSub.className = 'league-tier-sub';
    tierSub.textContent = board.selfRank
      ? `อันดับของคุณ: #${board.selfRank} · ${progressState.totalXp} XP แม่นยำ`
      : 'คุณกำลังซ่อนตัวจากกระดานสาธารณะ (ตั้งค่าได้ในแท็บความเป็นส่วนตัว)';
    tierCard.append(tierTitle, tierSub);

    const filterRow = document.createElement('div');
    filterRow.className = 'league-filter-row';
    for (const [id, label] of [
      ['league', 'ลีกรายสัปดาห์'],
      ['friends', `เพื่อน (${socialState.friends.length})`]
    ]) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'league-chip';
      btn.setAttribute('aria-pressed', String(boardFilter === id));
      btn.textContent = label;
      btn.addEventListener('click', () => {
        boardFilter = id;
        render();
      });
      filterRow.appendChild(btn);
    }

    const simNotice = document.createElement('p');
    simNotice.className = 'league-desc';
    simNotice.dataset.testid = 'league-simulated-notice';
    simNotice.textContent =
      'หมายเหตุ: รายชื่อที่ติดป้าย "จำลอง" เป็นคู่ซ้อมออฟไลน์เพื่อเทียบเป้าหมาย ไม่ใช่ผู้เล่นจริงออนไลน์';

    // Leaderboard list
    const list = document.createElement('ol');
    list.className = 'league-board';
    list.dataset.testid = 'league-board';

    for (const row of board.rows) {
      const li = document.createElement('li');
      li.className = `league-row${row.isSelf ? ' is-self' : ''}${row.zone === 'promotion' ? ' is-top' : ''}`;

      const rank = document.createElement('span');
      rank.className = 'league-rank';
      rank.textContent = `#${row.rank}`;

      const name = document.createElement('span');
      name.className = 'league-name';
      name.textContent = row.isSelf
        ? `${row.displayName} (คุณ)`
        : row.isSimulated
          ? `${row.displayName} · จำลอง`
          : row.displayName;

      const xp = document.createElement('span');
      xp.className = 'league-xp';
      xp.textContent = `${row.xp} XP`;

      li.append(rank, name, xp);

      if (boardFilter === 'friends' && row.isFriend && !row.isSelf) {
        const rm = document.createElement('button');
        rm.type = 'button';
        rm.className = 'league-mini-btn';
        rm.textContent = 'ลบ';
        rm.addEventListener('click', async () => {
          socialState = await removeFriend(storage, row.id);
          render();
        });
        li.appendChild(rm);
      }

      list.appendChild(li);
    }

    // Add friend form
    const friendForm = document.createElement('form');
    friendForm.className = 'league-add-friend';
    const friendInput = document.createElement('input');
    friendInput.type = 'text';
    friendInput.className = 'league-input';
    friendInput.placeholder = `เพิ่มชื่อเล่นเพื่อน (รหัสของคุณ: ${socialState.friendCode})`;
    const addBtn = document.createElement('button');
    addBtn.type = 'submit';
    addBtn.className = 'league-secondary-btn';
    addBtn.textContent = '＋ เพิ่มเพื่อน';
    friendForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      if (!friendInput.value.trim()) return;
      const res = await addFriend(storage, { displayName: friendInput.value });
      socialState = res.state;
      statusMsg = `เพิ่ม ${res.friend.displayName} เป็นเพื่อนแล้ว!`;
      render();
    });
    friendForm.append(friendInput, addBtn);

    container.append(tierCard, filterRow, simNotice, list, friendForm);
  }

  function renderShareTab(container) {
    const board = buildLeaderboard({
      socialState,
      userXp: progressState.totalXp,
      userStreak: progressState.streakDays
    });

    const spec = buildShareCardSpec({
      template: shareTemplate,
      displayName: socialState.displayName,
      streakDays: progressState.streakDays,
      totalXp: progressState.totalXp,
      completedLessons: progressState.completedLessonIds.length,
      hskLevel,
      tierNameThai: board.tier.nameThai
    });

    const tmplRow = document.createElement('div');
    tmplRow.className = 'league-filter-row';
    for (const t of SHARE_TEMPLATES) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'league-chip';
      btn.setAttribute('aria-pressed', String(shareTemplate === t.id));
      btn.textContent = t.labelThai;
      btn.addEventListener('click', () => {
        shareTemplate = t.id;
        render();
      });
      tmplRow.appendChild(btn);
    }

    const cardBox = document.createElement('div');
    cardBox.className = 'league-card share-card-box';

    const canvas = document.createElement('canvas');
    canvas.className = 'share-preview-canvas';
    canvas.dataset.testid = 'share-card-canvas';
    const dataUrl = renderShareCardToCanvas(canvas, spec);

    const exportBtn = document.createElement('button');
    exportBtn.type = 'button';
    exportBtn.className = 'league-primary-btn';
    exportBtn.dataset.testid = 'export-share-card-btn';
    exportBtn.textContent = '⬇️ บันทึกภาพ Story (1080×1920 PNG)';
    exportBtn.addEventListener('click', () => {
      const link = document.createElement('a');
      link.download = `hsk-thai-${spec.template}-story.png`;
      link.href = dataUrl || canvas.toDataURL('image/png');
      link.click();
      triggerHaptic(16);
      statusMsg = 'ส่งออกภาพขนาด 1080×1920 สำหรับ IG / TikTok Stories เรียบร้อย!';
      render();
    });

    const note = document.createElement('p');
    note.className = 'league-desc';
    note.textContent = 'ขนาดมาตรฐาน 9:16 (1080 × 1920 px) พร้อมโพสต์ลง Instagram และ TikTok Stories ทันที';

    cardBox.append(canvas, exportBtn, note);
    container.append(tmplRow, cardBox);
  }

  function renderPrivacyTab(container) {
    const card = document.createElement('div');
    card.className = 'league-card';

    const title = document.createElement('h2');
    title.className = 'league-card-title';
    title.textContent = 'ความเป็นส่วนตัวและชื่อที่แสดง';

    const nameLabel = document.createElement('label');
    nameLabel.className = 'league-label';
    nameLabel.textContent = 'ชื่อเล่นบนกระดาน (แทนชื่อจริง)';
    const nameInput = document.createElement('input');
    nameInput.type = 'text';
    nameInput.className = 'league-input';
    nameInput.value = socialState.displayName;
    nameInput.maxLength = 24;

    const visLabel = document.createElement('span');
    visLabel.className = 'league-label';
    visLabel.textContent = 'การมองเห็นบนกระดานจัดอันดับ';

    const visGroup = document.createElement('div');
    visGroup.className = 'league-vis-group';

    let pendingVis = socialState.visibility;
    for (const [val, label] of [
      ['public', 'สาธารณะ (แสดงในลีกรายสัปดาห์และเพื่อน)'],
      ['friends', 'เฉพาะเพื่อนเท่านั้น'],
      ['hidden', 'ซ่อนตัวจากกระดานจัดอันดับทั้งหมด']
    ]) {
      const opt = document.createElement('button');
      opt.type = 'button';
      opt.className = 'league-vis-opt';
      opt.setAttribute('aria-pressed', String(pendingVis === val));
      opt.textContent = label;
      opt.addEventListener('click', () => {
        pendingVis = val;
        for (const b of visGroup.querySelectorAll('button')) {
          b.setAttribute('aria-pressed', String(b === opt));
        }
      });
      visGroup.appendChild(opt);
    }

    const saveBtn = document.createElement('button');
    saveBtn.type = 'button';
    saveBtn.className = 'league-primary-btn';
    saveBtn.textContent = 'บันทึกการตั้งค่าความเป็นส่วนตัว';
    saveBtn.addEventListener('click', async () => {
      socialState = await updatePrivacySettings(storage, {
        displayName: nameInput.value,
        visibility: pendingVis
      });
      triggerHaptic(14);
      statusMsg = 'อัปเดตการตั้งค่าความเป็นส่วนตัวแล้ว ✓';
      render();
    });

    card.append(title, nameLabel, nameInput, visLabel, visGroup, saveBtn);
    container.appendChild(card);
  }

  function render() {
    if (!socialState || !progressState) return;
    root.replaceChildren();

    const header = document.createElement('header');
    header.className = 'league-header';
    const h1 = document.createElement('h1');
    h1.className = 'league-title';
    h1.textContent = 'ลีกเพื่อน & การ์ดแชร์ผลงาน';
    header.appendChild(h1);

    const tabs = document.createElement('div');
    tabs.className = 'league-tabs';
    for (const [id, label] of [
      ['league', '🏆 ลีก & เพื่อน'],
      ['share', '🎨 การ์ดแชร์'],
      ['privacy', '🔒 ส่วนตัว']
    ]) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'league-tab-btn';
      btn.setAttribute('aria-pressed', String(activeTab === id));
      btn.textContent = label;
      btn.addEventListener('click', () => {
        activeTab = id;
        statusMsg = '';
        render();
      });
      tabs.appendChild(btn);
    }

    root.append(header, tabs);

    if (statusMsg) {
      const toast = document.createElement('div');
      toast.className = 'league-status';
      toast.setAttribute('role', 'status');
      toast.textContent = statusMsg;
      root.appendChild(toast);
    }

    const body = document.createElement('div');
    body.className = 'league-body';
    if (activeTab === 'league') renderLeagueTab(body);
    else if (activeTab === 'share') renderShareTab(body);
    else renderPrivacyTab(body);
    root.appendChild(body);
  }

  async function init() {
    [socialState, progressState, hskLevel] = await Promise.all([
      getSocialState(storage),
      progression.getState(),
      getSelectedHskLevel(storage)
    ]);
    render();
  }

  init();
  return { element: root };
}
