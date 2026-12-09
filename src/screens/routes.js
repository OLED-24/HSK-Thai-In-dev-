/**
 * Application route registry.
 * Clean production route specs with no dev/phase placeholder strings.
 */

import { createHomeScreen } from './home-screen.js';
import { createStudyScreen } from './study-screen.js';
import { createSpeakScreen } from './speak-screen.js';
import { createLessonScreen } from './lesson-screen.js';
import { createWritingScreen } from './writing-screen.js';
import { createSettingsScreen } from './settings-screen.js';
import { createExamScreen } from './exam-screen.js';
import { createReaderScreen } from './reader-screen.js';
import { createCoachScreen } from './coach-screen.js';
import { createDictionaryScreen } from './dictionary-screen.js';

export const PLANNED_SPECS = Object.freeze([
  { id: 'home', path: '/home', navGroup: '/home', title: 'หน้าแรก', hanziLabel: '主页' },
  { id: 'study', path: '/study', navGroup: '/study', title: 'ทบทวนคำศัพท์', hanziLabel: '复习' },
  { id: 'coach', path: '/coach', navGroup: '/coach', title: 'โค้ชสนทนา AI', hanziLabel: '对话' },
  { id: 'speak', path: '/speak', navGroup: '/speak', title: 'ฝึกโทนเสียงและออกเสียง', hanziLabel: '声调' },
  { id: 'tones', path: '/tones', navGroup: '/speak', title: 'ฝึกโทนเสียงและออกเสียง', hanziLabel: '声调', redirectTo: '/speak' },
  { id: 'reader', path: '/reader', navGroup: '/reader', title: 'อ่านจีนและรากศัพท์', hanziLabel: '阅读' },
  { id: 'lesson', path: '/lesson', navGroup: '/home', title: 'บทเรียน', hanziLabel: '课程' },
  { id: 'writing', path: '/writing', navGroup: '/home', title: 'คัดลำดับขีด', hanziLabel: '写字' },
  { id: 'exam', path: '/exam', navGroup: '/home', title: 'ข้อสอบจำลอง HSK', hanziLabel: '模考' },
  { id: 'dictionary', path: '/dictionary', navGroup: '/home', title: 'พจนานุกรม HSK 1–9', hanziLabel: '词典' },
  { id: 'settings', path: '/settings', navGroup: null, title: 'ตั้งค่า', hanziLabel: '设置' }
]);

function renderWithRedirect(targetHash, factory) {
  return (ctx) => {
    if (typeof window !== 'undefined' && window.history?.replaceState) {
      window.history.replaceState(null, '', `#${targetHash}`);
    }
    return factory(ctx);
  };
}

export function buildRouteTable(context = {}) {
  const { themeController = null, sfxController = null } = context;
  const table = {};

  for (const spec of PLANNED_SPECS) {
    let render;
    switch (spec.path) {
      case '/home':
        render = () => createHomeScreen();
        break;
      case '/study':
        render = () => createStudyScreen({ sfxController });
        break;
      case '/coach':
        render = ({ query }) => createCoachScreen({ initialTab: query?.get('tab') || 'chat' });
        break;
      case '/speak':
        render = ({ query }) => createSpeakScreen({ initialTab: query?.get('tab') || 'tones', sfxController });
        break;
      case '/tones':
        render = renderWithRedirect('/speak', () => createSpeakScreen({ initialTab: 'tones', sfxController }));
        break;
      case '/reader':
        render = () => createReaderScreen();
        break;
      case '/lesson':
        render = ({ query }) => createLessonScreen({ lessonId: query?.get('id') || null, sfxController });
        break;
      case '/writing':
        render = ({ query }) => createWritingScreen({ initialChar: query?.get('char') || null });
        break;
      case '/exam':
        render = ({ query }) => createExamScreen({ level: query?.get('level') || 1 });
        break;
      case '/dictionary':
        render = () => createDictionaryScreen();
        break;
      case '/settings':
        render = () => createSettingsScreen({ themeController, sfxController });
        break;
      default:
        render = () => createHomeScreen();
    }

    table[spec.path] = {
      title: spec.title,
      navGroup: spec.navGroup,
      render
    };
  }

  return table;
}
