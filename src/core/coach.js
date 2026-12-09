/**
 * Phase 12 AI Conversation Coach, Daily Quota, Sentence Correction & PDPA Voice Consent.
 * Rule: Zero secret API keys in client code. All external AI calls go through /api/coach/*.
 */

import { toLocalDateKey } from './progression.js';

export const COACH_USAGE_KEY = 'coach.usage';
export const COACH_CONSENT_KEY = 'coach.pdpaConsent';
export const COACH_RECORDINGS_KEY = 'coach.recordings';

export const COACH_LIMITS = Object.freeze({
  maxDailyTurns: 20,
  maxDailyPronunciations: 15
});

export const NOTICE_VERSION = '2026-12-v1';

export const PDPA_NOTICE_THAI =
  'นโยบายความเป็นส่วนตัว (PDPA พ.ศ. 2562): เสียงพูดของคุณจะถูกบันทึกเฉพาะเมื่อคุณกดยินยอม และใช้เพื่อวิเคราะห์โทนเสียงภาษาจีนเท่านั้น คุณสามารถลบไฟล์เสียงทั้งหมดได้ทันทีทุกเมื่อ';

export const PDPA_CONSENT_BULLETS = Object.freeze([
  'อัดเสียงเฉพาะตอนคุณกดอัด เพื่อวัดโทนเสียงบนอุปกรณ์ของคุณ (และส่งไปประเมินผ่านพร็อกซีเฉพาะเมื่อเซิร์ฟเวอร์เปิดใช้ Azure Speech)',
  'พร็อกซีไม่บันทึกไฟล์เสียงลงดิสก์หรือ log และในเครื่องเก็บเฉพาะประวัติคะแนนล่าสุดไม่เกิน 20 รายการจนกว่าคุณจะลบ',
  'ถอนความยินยอมหรือลบข้อมูลเสียงทั้งหมดได้ทุกเมื่อใน ตั้งค่า > ข้อมูลเสียงและความเป็นส่วนตัว'
]);

export const COACH_SCENARIOS = Object.freeze([
  {
    id: 'ordering_food',
    titleThai: 'สั่งอาหารที่ร้าน',
    subtitleThai: 'ฝึกสั่งเมนู ถามราคา และขอเครื่องดื่ม',
    minHsk: 1,
    opener: {
      hanzi: '你好！欢迎光临，请问你想喝点什么？',
      pinyin: 'Nǐ hǎo! Huānyíng guānglín, qǐngwèn nǐ xiǎng hē diǎn shénme?',
      thai: 'สวัสดีครับ ยินดีต้อนรับ ไม่ทราบว่าอยากดื่มอะไรดีครับ?'
    },
    suggestions: ['我想喝茶。', '我要一杯水。', '请问这个多少钱？', '谢谢，太好吃了！', '买单，谢谢。'],
    turns: [
      { hanzi: '好的，没问题！请问还要吃点什么菜吗？', pinyin: 'Hǎo de, méi wèntí! Qǐngwèn hái yào chī diǎn shénme cài ma?', thai: 'ได้เลยครับ ไม่ทราบว่าจะรับอาหารอะไรเพิ่มไหมครับ?' },
      { hanzi: '好的，米饭和面条我们都有，你想吃哪一个？', pinyin: 'Hǎo de, mǐfàn hé miàntiáo wǒmen dōu yǒu, nǐ xiǎng chī nǎ yī gè?', thai: 'ครับ เรามีทั้งข้าวสวยและบะหมี่ อยากทานแบบไหนดีครับ?' },
      { hanzi: '一共三十五块钱，可以用手机支付。', pinyin: 'Yígòng sānshíwǔ kuài qián, kěyǐ yòng shǒujī zhīfù.', thai: 'ทั้งหมด 35 หยวนครับ สามารถสแกนจ่ายผ่านมือถือได้ครับ' },
      { hanzi: '菜马上就好，请稍等几分钟！', pinyin: 'Cài mǎshàng jiù hǎo, qǐng shāoděng jǐ fēnzhōng!', thai: 'อาหารกำลังจะเสร็จแล้ว รอสักครู่นะครับ!' },
      { hanzi: '不客气！祝你用餐愉快，欢迎下次再来！', pinyin: 'Bú kèqi! Zhù nǐ yòngcān yúkuài, huānyíng xià cì zài lái!', thai: 'ไม่เป็นไรครับ ขอให้ทานให้อร่อย โอกาสหน้าเชิญใหม่นะครับ!' }
    ]
  },
  {
    id: 'asking_directions',
    titleThai: 'ถามทางไปสถานีรถไฟ',
    subtitleThai: 'ฝึกถามทาง ซ้าย-ขวา และระยะเวลาเดินทาง',
    minHsk: 2,
    opener: {
      hanzi: '你好！请问你在找什么地方？我可以帮你。',
      pinyin: 'Nǐ hǎo! Qǐngwèn nǐ zài zhǎo shénme dìfang? Wǒ kěyǐ bāng nǐ.',
      thai: 'สวัสดีครับ กำลังหาที่ไหนอยู่หรือเปล่าครับ ผมช่วยบอกทางได้นะ'
    },
    suggestions: ['请问地铁站在哪儿？', '走路要多久？', '前面左转吗？', '附近有公交站吗？', '太感谢你了！'],
    turns: [
      { hanzi: '地铁站就在前面，一直走五分钟就到了。', pinyin: 'Dìtiězhàn jiù zài qiánmiàn, yìzhí zǒu wǔ fēnzhōng jiù dào le.', thai: 'สถานีรถไฟใต้ดินอยู่ข้างหน้านี่เอง เดินตรงไป 5 นาทีก็ถึงแล้วครับ' },
      { hanzi: '走到红绿灯那里向右转，你会看到一个大标志。', pinyin: 'Zǒu dào hónglǜdēng nàlǐ xiàng yòu zhuǎn, nǐ huì kàndào yí gè dà biāozhì.', thai: 'เดินไปถึงไฟแดงแล้วเลี้ยวขวา คุณจะเห็นป้ายใหญ่ๆ เลยครับ' },
      { hanzi: '不远，大约三百米，走路非常方便。', pinyin: 'Bù yuǎn, dàyuē sānbǎi mǐ, zǒulù fēicháng fāngbiàn.', thai: 'ไม่ไกลครับ ประมาณ 300 เมตร เดินไปสะดวกมาก' },
      { hanzi: '旁边也有公交站和便利店，很好找。', pinyin: 'Pángbiān yě yǒu gōngjiāozhàn hé biànlìdiàn, hěn hǎo zhǎo.', thai: 'ข้างๆ มีป้ายรถเมล์กับร้านสะดวกซื้อด้วย หาง่ายมากครับ' },
      { hanzi: '不客气，路上小心，祝你旅途顺利！', pinyin: 'Bú kèqi, lùshang xiǎoxīn, zhù nǐ lǚtú shùnlì!', thai: 'ยินดีครับ เดินทางปลอดภัย ขอให้ทริปราบรื่นนะครับ!' }
    ]
  },
  {
    id: 'job_interview',
    titleThai: 'สัมภาษณ์งานภาษาจีน',
    subtitleThai: 'แนะนำตัว พูดถึงจุดแข็ง และประสบการณ์',
    minHsk: 3,
    opener: {
      hanzi: '你好，请坐！请先用中文简单介绍一下你自己。',
      pinyin: 'Nǐ hǎo, qǐng zuò! Qǐng xiān yòng Zhōngwén jiǎndān jièshào yíxià nǐ zìjǐ.',
      thai: 'สวัสดีครับ เชิญนั่งครับ ลองแนะนำตัวเป็นภาษาจีนสั้นๆ ก่อนได้เลย'
    },
    suggestions: ['你好，我来自泰国，会说中文。', '我学习汉语两年了。', '我喜欢团队合作。', '我希望提高工作能力。', '谢谢面试官的机会！'],
    turns: [
      { hanzi: '很好！请问你为什么想申请我们公司的这个职位？', pinyin: 'Hěn hǎo! Qǐngwèn nǐ wèishénme xiǎng shēnqǐng wǒmen gōngsī de zhège zhíwèi?', thai: 'ดีมากครับ ทำไมคุณถึงสนใจสมัครตำแหน่งนี้กับบริษัทของเราครับ?' },
      { hanzi: '你觉得自己最大的优点是什么？', pinyin: 'Nǐ juéde zìjǐ zuì dà de yōudiǎn shì shénme?', thai: 'คุณคิดว่าจุดแข็งที่สุดของตัวเองคืออะไรครับ?' },
      { hanzi: '在团队合作中，如果遇到问题你会怎么解决？', pinyin: 'Zài tuánduì hézuò zhōng, rúguǒ yùdào wèntí nǐ huì zěnme jiějué?', thai: 'ในการทำงานเป็นทีม ถ้าเจอปัญหาคุณจะมีวิธีแก้ยังไงครับ?' },
      { hanzi: '你对未来三年的职业发展有什么计划？', pinyin: 'Nǐ duì wèilái sān nián de zhíyè fāzhǎn yǒu shénme jìhuà?', thai: 'คุณมีแผนพัฒนาสายอาชีพในอีก 3 ปีข้างหน้ายังไงบ้างครับ?' },
      { hanzi: '谢谢你的回答！你的中文表达很清楚，我们下周通知结果。', pinyin: 'Xièxie nǐ de huídá! Nǐ de Zhōngwén biǎodá hěn qīngchu, wǒmen xià zhōu tōngzhī jiéguǒ.', thai: 'ขอบคุณสำหรับคำตอบครับ สื่อสารภาษาจีนได้ชัดเจนมาก สัปดาห์หน้าเราจะแจ้งผลนะครับ' }
    ]
  }
]);

export function getScenarioById(id) {
  return COACH_SCENARIOS.find((s) => s.id === id) || COACH_SCENARIOS[0];
}

/**
 * Pure sentence checker giving concise Thai feedback on common Thai-learner Mandarin errors.
 */
export function evaluateLearnerSentence(text) {
  const trimmed = String(text || '').trim();
  if (!trimmed) {
    return { hasIssue: true, correctedHanzi: '', explanationThai: 'ลองพิมพ์ประโยคภาษาจีนก่อนส่งนะ' };
  }
  if (/很喜欢非常|非常很/.test(trimmed)) {
    return {
      hasIssue: true,
      correctedHanzi: trimmed.replace(/很喜欢非常|非常很/g, '非常'),
      explanationThai: 'ใช้ 很 หรือ 非常 อย่างใดอย่างหนึ่งก็พอ ไม่ต้องวางซ้อนกัน'
    };
  }
  if (/我去.+在/.test(trimmed)) {
    return {
      hasIssue: true,
      correctedHanzi: trimmed,
      explanationThai: 'ในภาษาจีนมักวางสถานที่ (在 + สถานที่) ไว้หน้าคำกริยา เช่น 我在餐厅吃饭'
    };
  }
  if (!/[\u4e00-\u9fff]/.test(trimmed)) {
    return {
      hasIssue: true,
      correctedHanzi: '你好，我想练习中文。',
      explanationThai: 'ลองพิมพ์ตัวอักษรจีน (汉字) เพื่อให้โค้ชช่วยตรวจรูปประโยคได้แม่นยำขึ้น'
    };
  }
  return {
    hasIssue: false,
    correctedHanzi: trimmed,
    explanationThai: 'รูปประโยคเป็นธรรมชาติ เข้าใจง่ายมาก!'
  };
}

export async function getCoachUsage(storage, nowMs = Date.now()) {
  const today = toLocalDateKey(nowMs);
  const raw = await storage.get(COACH_USAGE_KEY, null);
  if (!raw || raw.date !== today) {
    return { date: today, turns: 0, pronunciations: 0 };
  }
  return {
    date: today,
    turns: Number(raw.turns) || 0,
    pronunciations: Number(raw.pronunciations) || 0
  };
}

export async function consumeCoachQuota(storage, kind, nowMs = Date.now()) {
  const usage = await getCoachUsage(storage, nowMs);
  if (kind === 'turn') {
    if (usage.turns >= COACH_LIMITS.maxDailyTurns) {
      return { allowed: false, usage, error: 'ใช้สิทธิ์สนทนาครบ 20 รอบของวันนี้แล้ว พรุ่งนี้มาฝึกต่อกันนะ!' };
    }
    const next = { ...usage, turns: usage.turns + 1 };
    await storage.set(COACH_USAGE_KEY, next);
    return { allowed: true, usage: next };
  }
  if (usage.pronunciations >= COACH_LIMITS.maxDailyPronunciations) {
    return { allowed: false, usage, error: 'ใช้สิทธิ์วิเคราะห์เสียงครบ 15 ครั้งของวันนี้แล้ว' };
  }
  const next = { ...usage, pronunciations: usage.pronunciations + 1 };
  await storage.set(COACH_USAGE_KEY, next);
  return { allowed: true, usage: next };
}

/**
 * Sends a conversation turn through the server-side proxy (/api/coach/chat)
 * and falls back cleanly to the HSK-scoped local coach if the proxy has no API key or is offline.
 */
export async function sendCoachTurn({
  storage,
  scenarioId,
  hskLevel = 1,
  history = [],
  userText,
  proxyUrl = '/api/coach/chat',
  fetcher = globalThis.fetch,
  nowMs = Date.now()
}) {
  const quota = await consumeCoachQuota(storage, 'turn', nowMs);
  if (!quota.allowed) {
    throw new Error(quota.error);
  }

  const scenario = getScenarioById(scenarioId);
  const userTurnIndex = history.filter((m) => m.role === 'user').length;
  const localCorrection = evaluateLearnerSentence(userText);

  if (typeof fetcher === 'function') {
    try {
      const res = await fetcher(proxyUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          scenarioId: scenario.id,
          hskLevel,
          messages: [...history.map((m) => ({ role: m.role, content: m.hanzi })), { role: 'user', content: userText }]
        })
      });
      if (res.status === 429) {
        const errData = await res.json().catch(() => ({}));
        throw new Error(errData.error || 'เกินโควตาการใช้งานรายวัน');
      }
      if (res.ok) {
        const data = await res.json();
        if (data.mode === 'claude-proxy' && data.replyHanzi) {
          return {
            replyHanzi: data.replyHanzi,
            replyPinyin: data.replyPinyin || '',
            replyThai: data.replyThai || '',
            correction: data.correction || localCorrection,
            turnNumber: userTurnIndex + 1,
            mode: 'claude-proxy',
            usage: quota.usage
          };
        }
      }
    } catch (err) {
      if (String(err?.message || '').includes('โควตา')) throw err;
    }
  }

  const scripted = scenario.turns[Math.min(userTurnIndex, scenario.turns.length - 1)];
  return {
    replyHanzi: scripted.hanzi,
    replyPinyin: scripted.pinyin,
    replyThai: scripted.thai,
    correction: localCorrection,
    turnNumber: userTurnIndex + 1,
    mode: 'local-hsk',
    usage: quota.usage
  };
}

export async function getVoiceConsentState(storage, currentVersion = NOTICE_VERSION) {
  const val = await storage.get(COACH_CONSENT_KEY, null);
  const versionMatches = Boolean(val && val.noticeVersion === currentVersion);
  const granted = Boolean(versionMatches && val.granted === true);
  const declined = Boolean(versionMatches && val.granted === false);
  return {
    granted,
    declined,
    noticeVersion: val?.noticeVersion ?? null,
    updatedAt: val?.updatedAt ?? null,
    needsConsent: !granted
  };
}

export async function getVoiceConsent(storage, currentVersion = NOTICE_VERSION) {
  const state = await getVoiceConsentState(storage, currentVersion);
  return state.granted;
}

export async function setVoiceConsent(storage, granted, noticeVersion = NOTICE_VERSION) {
  const payload = {
    granted: Boolean(granted),
    noticeVersion,
    updatedAt: Date.now()
  };
  await storage.set(COACH_CONSENT_KEY, payload);
  return payload.granted;
}

export async function withdrawVoiceConsent(storage) {
  return setVoiceConsent(storage, false, NOTICE_VERSION);
}

export async function listVoiceRecordings(storage) {
  const list = await storage.get(COACH_RECORDINGS_KEY, []);
  return Array.isArray(list) ? list : [];
}

export async function saveVoiceRecording(storage, entry) {
  const list = await listVoiceRecordings(storage);
  const next = [entry, ...list].slice(0, 20);
  await storage.set(COACH_RECORDINGS_KEY, next);
  return next;
}

export async function deleteVoiceRecording(storage, id) {
  const list = await listVoiceRecordings(storage);
  const next = list.filter((r) => r.id !== id);
  await storage.set(COACH_RECORDINGS_KEY, next);
  return next;
}

export async function deleteAllVoiceRecordings(storage) {
  await storage.set(COACH_RECORDINGS_KEY, []);
  return [];
}
