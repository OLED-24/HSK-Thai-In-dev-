/**
 * Settings > Voice Data & Privacy (PDPA) Card.
 * Allows learners to withdraw voice recording consent or delete all voice data with confirm dialog.
 */

import {
  deleteAllVoiceRecordings,
  getVoiceConsentState,
  listVoiceRecordings,
  withdrawVoiceConsent
} from '../../core/coach.js';
import { showDialog } from './dialog.js';

export function createSettingsVoiceCard({ storage, isDestroyed = () => false }) {
  const card = document.createElement('div');
  card.className = 'settings-card';
  card.dataset.testid = 'voice-privacy-card';

  const heading = document.createElement('h2');
  heading.className = 'settings-heading';
  heading.textContent = 'ข้อมูลเสียงและความเป็นส่วนตัว';

  const statusEl = document.createElement('p');
  statusEl.className = 'shell-note';
  statusEl.dataset.testid = 'voice-privacy-status';
  statusEl.setAttribute('role', 'status');

  const btnRow = document.createElement('div');
  btnRow.className = 'settings-btn-row';

  const withdrawBtn = document.createElement('button');
  withdrawBtn.type = 'button';
  withdrawBtn.className = 'secondary-action-btn';
  withdrawBtn.dataset.testid = 'withdraw-voice-consent-btn';
  withdrawBtn.textContent = 'ถอนความยินยอมบันทึกเสียง';

  const deleteBtn = document.createElement('button');
  deleteBtn.type = 'button';
  deleteBtn.className = 'secondary-action-btn';
  deleteBtn.dataset.testid = 'delete-all-voice-data-btn';
  deleteBtn.textContent = 'ลบข้อมูลเสียงทั้งหมด';

  async function refresh() {
    const [consent, recs] = await Promise.all([
      getVoiceConsentState(storage),
      listVoiceRecordings(storage)
    ]);
    if (isDestroyed()) return;
    const statusLabel = consent.granted
      ? 'อนุญาตให้บันทึกเสียงแล้ว'
      : consent.declined
        ? 'ปฏิเสธการบันทึกเสียง'
        : 'ยังไม่เคยตั้งค่าความยินยอม';
    statusEl.textContent = `สถานะ: ${statusLabel} · ประวัติการวัดโทนเสียง ${recs.length} รายการ`;
    withdrawBtn.disabled = !consent.granted;
  }

  withdrawBtn.addEventListener('click', async () => {
    await withdrawVoiceConsent(storage);
    await refresh();
  });

  deleteBtn.addEventListener('click', async () => {
    const confirmed = await showDialog({
      title: 'ลบข้อมูลเสียงทั้งหมด?',
      body: 'ประวัติการวัดโทนเสียงทั้งหมดในเครื่องจะถูกลบถาวร และถอนความยินยอมบันทึกเสียง',
      accept: 'ลบทั้งหมด',
      decline: 'ยกเลิก',
      tone: 'danger'
    });
    if (!confirmed || isDestroyed()) return;
    await deleteAllVoiceRecordings(storage);
    await withdrawVoiceConsent(storage);
    await refresh();
  });

  btnRow.append(withdrawBtn, deleteBtn);
  card.append(heading, statusEl, btnRow);

  return { element: card, refresh };
}
