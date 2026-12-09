/**
 * Registry of all planned routes across Phases 0–13.
 * Later phases replace individual renderers with real screens.
 */

import { createEmptyScreen } from './empty-screen.js';
import { createHomeScreen } from './home-screen.js';
import { createStudyScreen } from './study-screen.js';
import { createTonesScreen } from './tones-screen.js';
import { createLessonScreen } from './lesson-screen.js';
import { createWritingScreen } from './writing-screen.js';
import { createSettingsScreen } from './settings-screen.js';
import { createExamScreen } from './exam-screen.js';
import { createReaderScreen } from './reader-screen.js';
import { createCoachScreen } from './coach-screen.js';
import { createLeaguesScreen } from './leagues-screen.js';
import { createDictionaryScreen } from './dictionary-screen.js';

export const PLANNED_SPECS = Object.freeze([
  {
    id: 'home',
    path: '/home',
    navGroup: '/home',
    phase: '7',
    title: 'หน้าแรก',
    hanziLabel: '主页',
    note: 'โครงหน้าจอพร้อมใช้งาน — แผนที่บทเรียน XP และสถิติต่อเนื่องจะเชื่อมต่อในเฟส 7',
    subRoutes: [
      { path: '/lesson', label: 'บทเรียน (เฟส 5)' },
      { path: '/writing', label: 'คัดตัวจีน (เฟส 6)' },
      { path: '/dictionary', label: 'พจนานุกรม HSK 1–9' },
      { path: '/exam', label: 'สอบจำลอง (เฟส 10)' },
      { path: '/coach', label: 'โค้ช AI (เฟส 12)' }
    ]
  },
  {
    id: 'study',
    path: '/study',
    navGroup: '/study',
    phase: '3',
    title: 'ทบทวนคำศัพท์',
    hanziLabel: '复习',
    note: 'โครงหน้าจอพร้อมใช้งาน — ระบบแฟลชการ์ดและตารางทบทวนจะเชื่อมต่อในเฟส 3'
  },
  {
    id: 'tones',
    path: '/tones',
    navGroup: '/tones',
    phase: '4',
    title: 'ฝึกโทนเสียง',
    hanziLabel: '声调',
    note: 'โครงหน้าจอพร้อมใช้งาน — กราฟระดับเสียงและแบบฝึกฟังแยกโทนจะเชื่อมต่อในเฟส 4'
  },
  {
    id: 'lesson',
    path: '/lesson',
    navGroup: '/home',
    phase: '5',
    title: 'บทเรียน',
    hanziLabel: '课程',
    note: 'โครงหน้าจอพร้อมใช้งาน — เครื่องเล่นบทเรียนและแบบฝึกหัดจะเชื่อมต่อในเฟส 5'
  },
  {
    id: 'writing',
    path: '/writing',
    navGroup: '/home',
    phase: '6',
    title: 'คัดลำดับขีด',
    hanziLabel: '写字',
    note: 'โครงหน้าจอพร้อมใช้งาน — ตารางฝึกลำดับขีดตัวอักษรจีนจะเชื่อมต่อในเฟส 6'
  },
  {
    id: 'reader',
    path: '/reader',
    navGroup: '/reader',
    phase: '11',
    title: 'อ่านจีนและรากศัพท์',
    hanziLabel: '阅读',
    note: 'โครงหน้าจอพร้อมใช้งาน — บทอ่านตามระดับและคำอธิบายรากศัพท์จะเชื่อมต่อในเฟส 11'
  },
  {
    id: 'exam',
    path: '/exam',
    navGroup: '/home',
    phase: '10',
    title: 'ข้อสอบจำลอง HSK',
    hanziLabel: '模考',
    note: 'โครงหน้าจอพร้อมใช้งาน — ระบบสอบจำลองจับเวลาจะเชื่อมต่อในเฟส 10'
  },
  {
    id: 'coach',
    path: '/coach',
    navGroup: '/home',
    phase: '12',
    title: 'โค้ชสนทนา AI',
    hanziLabel: '对话',
    note: 'โครงหน้าจอพร้อมใช้งาน — บทสนทนาและวิเคราะห์การออกเสียงจะเชื่อมต่อในเฟส 12'
  },
  {
    id: 'leagues',
    path: '/leagues',
    navGroup: '/leagues',
    phase: '13',
    title: 'ลีกและการ์ดแชร์',
    hanziLabel: '排行',
    note: 'โครงหน้าจอพร้อมใช้งาน — ลีกรายสัปดาห์และการ์ดแชร์ผลงานจะเชื่อมต่อในเฟส 13'
  },
  {
    id: 'dictionary',
    path: '/dictionary',
    navGroup: '/home',
    phase: '17',
    title: 'พจนานุกรม HSK 1–9',
    hanziLabel: '词典',
    note: 'ค้นหาคำศัพท์ HSK 1–9 ทั้งหมด 11,000 คำ พร้อมรากศัพท์และเสียงอ่าน'
  },
  {
    id: 'settings',
    path: '/settings',
    navGroup: null,
    phase: '9',
    title: 'ตั้งค่าและซิงก์ข้อมูล',
    hanziLabel: '设置',
    note: 'โครงหน้าจอพร้อมใช้งาน — โหมดออฟไลน์และการซิงก์ข้ามอุปกรณ์จะเชื่อมต่อในเฟส 9'
  }
]);

export function buildRouteTable(context = {}) {
  const { themeController = null, sfxController = null } = context;
  /** @type {Record<string, { title: string, navGroup: string | null, render: () => HTMLElement }>} */
  const table = {};
  for (const spec of PLANNED_SPECS) {
    table[spec.path] = {
      title: spec.title,
      navGroup: spec.navGroup,
      render:
        spec.path === '/home'
          ? () => createHomeScreen()
          : spec.path === '/study'
            ? () => createStudyScreen({ sfxController })
            : spec.path === '/tones'
              ? () => createTonesScreen({ sfxController })
              : spec.path === '/lesson'
                ? ({ query }) => createLessonScreen({ lessonId: query?.get('id') || null, sfxController })
                : spec.path === '/writing'
                  ? ({ query }) => createWritingScreen({ initialChar: query?.get('char') || null })
                  : spec.path === '/settings'
                    ? () => createSettingsScreen({ themeController, sfxController })
                    : spec.path === '/exam'
                      ? ({ query }) => createExamScreen({ level: query?.get('level') || 1 })
                      : spec.path === '/reader'
                        ? () => createReaderScreen()
                        : spec.path === '/coach'
                          ? () => createCoachScreen()
                          : spec.path === '/leagues'
                            ? () => createLeaguesScreen()
                            : spec.path === '/dictionary'
                              ? () => createDictionaryScreen()
                              : () => createEmptyScreen(spec)
    };
  }
  return table;
}
