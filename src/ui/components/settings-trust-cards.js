/**
 * Settings Trust & Compliance Cards:
 * 1. Vocabulary Curriculum Source & Per-Level Review Confidence Card (Items 2 & 4)
 * 2. Privacy, PDPA & Terms of Use Card with Export + Delete All Data (Item 19)
 */

import { HSK_LEVELS, VOCAB_SOURCE_METADATA } from '../../core/curriculum.js';
import { exportProgressSnapshot } from '../../core/backup.js';

export function createCurriculumSourceCard() {
  const card = document.createElement('div');
  card.className = 'shell-card settings-card';
  card.dataset.testid = 'curriculum-source-card';

  const title = document.createElement('h2');
  title.className = 'settings-card-title';
  title.textContent = 'แหล่งที่มาคำศัพท์และความน่าเชื่อถือเนื้อหา';

  const metaP = document.createElement('p');
  metaP.className = 'shell-note';
  metaP.textContent = `${VOCAB_SOURCE_METADATA.datasetName} · ${VOCAB_SOURCE_METADATA.referenceStandard}`;

  const disclaimerP = document.createElement('p');
  disclaimerP.className = 'shell-note';
  disclaimerP.textContent = VOCAB_SOURCE_METADATA.disclaimerThai;

  const list = document.createElement('ul');
  list.className = 'settings-source-list';
  for (const lvl of HSK_LEVELS) {
    const li = document.createElement('li');
    li.className = 'settings-source-item';
    li.textContent = `${lvl.code}: ${lvl.wordCount.toLocaleString()} คำ (มาตรฐาน 2021: ${lvl.officialHsk3WordCount.toLocaleString()} คำ) · ${lvl.confidenceLabelThai}`;
    list.appendChild(li);
  }

  card.append(title, metaP, disclaimerP, list);
  return card;
}

export function createPrivacyPdpaCard({ storage }) {
  const card = document.createElement('div');
  card.className = 'shell-card settings-card';
  card.dataset.testid = 'privacy-pdpa-card';

  const title = document.createElement('h2');
  title.className = 'settings-card-title';
  title.textContent = 'ความเป็นส่วนตัว, PDPA และเงื่อนไขการใช้งาน';

  const pdpaP = document.createElement('p');
  pdpaP.className = 'shell-note';
  pdpaP.textContent =
    'ข้อมูลความคืบหน้าและประวัติทบทวนทั้งหมดถูกเก็บไว้ในเครื่องของคุณ (IndexedDB/LocalStorage) โดยค่าเริ่มต้น หากเปิดใช้ไมโครโฟนหรือโค้ช AI เสียงและข้อความจะถูกส่งไปประมวลผลชั่วคราวผ่านเซิร์ฟเวอร์พร็อกซีเพื่อประเมินผลเท่านั้น และไม่ถูกบันทึกถาวรโดยไม่ได้รับความยินยอม';

  const termsP = document.createElement('p');
  termsP.className = 'shell-note';
  termsP.textContent =
    'เงื่อนไขการใช้งาน: HanFlow เป็นสื่อช่วยฝึกภาษาจีนด้วยตนเอง ผลคะแนนข้อสอบจำลองและคำแนะนำจาก AI ใช้เพื่อการฝึกฝนเท่านั้น ไม่ใช่เอกสารรับรองผลสอบ HSK อย่างเป็นทางการ';

  const statusEl = document.createElement('p');
  statusEl.className = 'shell-note';
  statusEl.setAttribute('role', 'status');

  const btnRow = document.createElement('div');
  btnRow.className = 'settings-btn-row';

  const exportBtn = document.createElement('button');
  exportBtn.type = 'button';
  exportBtn.className = 'secondary-action-btn';
  exportBtn.dataset.testid = 'pdpa-export-btn';
  exportBtn.textContent = 'ส่งออกข้อมูลส่วนตัว (JSON)';
  exportBtn.addEventListener('click', async () => {
    try {
      const snap = await exportProgressSnapshot(storage);
      const blob = new Blob([JSON.stringify(snap, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `hanflow-pdpa-export-${new Date().toISOString().slice(0, 10)}.json`;
      a.click();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
      statusEl.textContent = `ส่งออกข้อมูลเรียบร้อยแล้ว (${snap.keyCount} รายการ)`;
    } catch {
      statusEl.textContent = 'ไม่สามารถส่งออกข้อมูลได้ในขณะนี้';
    }
  });

  const deleteBtn = document.createElement('button');
  deleteBtn.type = 'button';
  deleteBtn.className = 'secondary-action-btn';
  deleteBtn.dataset.testid = 'pdpa-delete-all-btn';
  deleteBtn.textContent = 'ลบข้อมูลทั้งหมดในเครื่อง';
  let confirmArmed = false;

  deleteBtn.addEventListener('click', async () => {
    if (!confirmArmed) {
      confirmArmed = true;
      deleteBtn.textContent = 'ยืนยันลบข้อมูลทั้งหมดถาวร? (กดอีกครั้ง)';
      statusEl.textContent = 'คำเตือน: การลบข้อมูลจะล้างประวัติการเรียน สตรีค และการตั้งค่าทั้งหมดในเครื่องนี้';
      return;
    }
    try {
      const keys = await storage.list('');
      for (const k of keys) {
        if (typeof storage.remove === 'function') {
          await storage.remove(k);
        } else {
          await storage.set(k, null);
        }
      }
      if (typeof localStorage !== 'undefined') localStorage.clear();
      if (typeof sessionStorage !== 'undefined') sessionStorage.clear();
      confirmArmed = false;
      deleteBtn.textContent = 'ลบข้อมูลทั้งหมดแล้ว';
      statusEl.textContent = 'ลบข้อมูลทั้งหมดในเครื่องตามสิทธิ์ PDPA เรียบร้อยแล้ว กรุณารีเฟรชหน้าเพื่อเริ่มต้นใหม่';
    } catch {
      statusEl.textContent = 'เกิดข้อผิดพลาดระหว่างลบข้อมูล';
    }
  });

  btnRow.append(exportBtn, deleteBtn);
  card.append(title, pdpaP, termsP, btnRow, statusEl);
  return card;
}
