/**
 * Settings card for Local JSON Backup (Export / Import) and HSK 2-6 Offline Vocab Packs.
 */

import {
  exportProgressSnapshot,
  importProgressSnapshot,
  getCachedOfflinePacks,
  downloadOfflineVocabPacks
} from '../../core/backup.js';
import { createInkProgress } from './hanflow-brand.js';
import { showDialog } from './dialog.js';
import { setIconLabel } from './icons.js';

export function createSettingsBackupCard({ storage, eventBus = null }) {
  const card = document.createElement('div');
  card.className = 'settings-card';
  card.dataset.testid = 'backup-offline-card';

  const heading = document.createElement('h2');
  heading.className = 'settings-heading';
  heading.textContent = 'สำรองข้อมูลในเครื่อง & แพ็กออฟไลน์ HSK 2–9';

  const desc = document.createElement('p');
  desc.className = 'settings-desc';
  desc.textContent =
    'ส่งออก/นำเข้าความคืบหน้าเป็นไฟล์ .json ได้ทันทีโดยไม่ต้องสมัครบัญชี และดาวน์โหลดคำศัพท์ HSK 2–9 เก็บไว้ใช้งานตอนไม่มีเน็ต';

  const statusText = document.createElement('p');
  statusText.className = 'settings-status-line';
  statusText.dataset.testid = 'backup-status';
  statusText.setAttribute('role', 'status');
  statusText.textContent = 'กำลังตรวจสอบสถานะแพ็กคำศัพท์ออฟไลน์...';

  const btnRow = document.createElement('div');
  btnRow.className = 'settings-btn-row';

  const exportBtn = document.createElement('button');
  exportBtn.type = 'button';
  exportBtn.className = 'secondary-btn';
  exportBtn.dataset.testid = 'export-backup-btn';
  setIconLabel(exportBtn, 'download', 'ส่งออกไฟล์ .json');

  const importInput = document.createElement('input');
  importInput.type = 'file';
  importInput.accept = 'application/json,.json';
  importInput.hidden = true;
  importInput.dataset.testid = 'import-backup-input';

  const importBtn = document.createElement('button');
  importBtn.type = 'button';
  importBtn.className = 'secondary-btn';
  importBtn.dataset.testid = 'import-backup-btn';
  setIconLabel(importBtn, 'upload', 'นำเข้าไฟล์ .json');

  const offlineBtn = document.createElement('button');
  offlineBtn.type = 'button';
  offlineBtn.className = 'primary-action-btn';
  offlineBtn.dataset.testid = 'download-offline-packs-btn';
  setIconLabel(offlineBtn, 'package', 'ดาวน์โหลดคำศัพท์ HSK 2–9 ไว้ออฟไลน์');

  async function refreshOfflineStatus() {
    try {
      const packs = await getCachedOfflinePacks();
      const ready = packs.filter((p) => p.cached).map((p) => p.code);
      if (ready.length === packs.length) {
        statusText.textContent = `แพ็กออฟไลน์พร้อมครบแล้ว (${ready.join(', ')})`;
        offlineBtn.textContent = '✓ อัปเดตแพ็กออฟไลน์ HSK 2–9 อีกครั้ง';
      } else if (ready.length > 0) {
        statusText.textContent = `แคชออฟไลน์แล้ว: ${ready.join(', ')} (${ready.length}/${packs.length} ระดับ)`;
      } else {
        statusText.textContent = 'HSK 1 พร้อมใช้งานออฟไลน์แล้ว · แตะปุ่มด้านล่างเพื่อโหลด HSK 2–9';
      }
    } catch {
      statusText.textContent = 'พร้อมส่งออก/นำเข้าข้อมูลสำรองเป็นไฟล์ .json';
    }
  }

  exportBtn.addEventListener('click', async () => {
    try {
      const snapshot = await exportProgressSnapshot(storage);
      const blob = new Blob([JSON.stringify(snapshot, null, 2)], {
        type: 'application/json;charset=utf-8'
      });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `hsk-thai-backup-${new Date().toISOString().slice(0, 10)}.json`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
      statusText.textContent = `ส่งออกข้อมูลสำเร็จ (${snapshot.keyCount} รายการ)`;
    } catch (err) {
      statusText.textContent = `ส่งออกไม่สำเร็จ: ${err.message}`;
    }
  });

  importBtn.addEventListener('click', () => {
    importInput.value = '';
    importInput.click();
  });

  importInput.addEventListener('change', async () => {
    const file = importInput.files && importInput.files[0];
    if (!file) return;
    const confirmed = await showDialog({
      title: 'นำเข้าข้อมูลสำรอง?',
      body: 'การนำเข้าจะเขียนทับการตั้งค่าปัจจุบันและรวมประวัติการทบทวนจากไฟล์ที่เลือก',
      accept: 'นำเข้าข้อมูล',
      decline: 'ยกเลิก',
      tone: 'danger'
    });
    if (!confirmed) {
      importInput.value = '';
      return;
    }
    try {
      const text = await file.text();
      const result = await importProgressSnapshot(storage, text);
      statusText.textContent = `นำเข้าข้อมูลสำเร็จ (${result.restoredKeys} รายการ) · รีเฟรชเพื่ออัปเดตทุกหน้า`;
      if (eventBus) eventBus.emit('deck:updated', { imported: true });
    } catch (err) {
      statusText.textContent = `นำเข้าไม่สำเร็จ: ${err.message}`;
    }
  });

  const inkProgress = createInkProgress({ value: 0, label: 'พร้อมดาวน์โหลดแพ็กออฟไลน์' });
  inkProgress.element.hidden = true;

  offlineBtn.addEventListener('click', async () => {
    offlineBtn.disabled = true;
    offlineBtn.textContent = 'กำลังดาวน์โหลด HSK 2–9...';
    inkProgress.element.hidden = false;
    inkProgress.setValue(12, 'กำลังดาวน์โหลดแพ็กคำศัพท์ HSK 2–9...');
    let fakeTick = 12;
    const progressTimer = setInterval(() => {
      fakeTick = Math.min(88, fakeTick + 14);
      inkProgress.setValue(fakeTick);
    }, 240);
    try {
      const downloaded = await downloadOfflineVocabPacks();
      clearInterval(progressTimer);
      inkProgress.setValue(100, 'ดาวน์โหลดครบแล้ว!');
      statusText.textContent = `ดาวน์โหลดและแคชออฟไลน์สำเร็จ: ${downloaded.join(', ')}`;
      offlineBtn.textContent = '✓ แพ็กออฟไลน์ HSK 2–9 พร้อมใช้งาน';
    } catch (err) {
      clearInterval(progressTimer);
      inkProgress.element.hidden = true;
      statusText.textContent = `ดาวน์โหลดไม่สำเร็จ: ${err.message}`;
      setIconLabel(offlineBtn, 'package', 'ลองดาวน์โหลดแพ็กออฟไลน์อีกครั้ง');
    } finally {
      offlineBtn.disabled = false;
    }
  });

  btnRow.append(exportBtn, importBtn);
  card.append(heading, desc, statusText, inkProgress.element, btnRow, offlineBtn, importInput);
  refreshOfflineStatus();
  return card;
}
