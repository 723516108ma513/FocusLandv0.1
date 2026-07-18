import type { Note } from './types';

const STORAGE_KEY = 'focusland-notes';
const MOJIBAKE_PATTERN = /[鏂宀绉娴閭灏锛鈥褰笨]/;
const repairedTitles = ['今日便签', '复盘摘记', '灵感池'];
const repairedContents = [
  '番茄钟结束后，记录一下分心出现在哪个时间点。',
  '记录一次走神的触发点，以及下一次如何提前避开。',
  '把临时想到的任务先放在这里，不打断当前番茄钟。',
];

export function createDefaultNotes(seedContent: string): Note[] {
  const now = Date.now();
  return [
    {
      id: `note-${now}-1`,
      title: '今日便签',
      content: seedContent || '番茄钟结束后，记录一下分心出现在哪个时间点。',
      updatedAt: now,
      isPinned: true,
    },
    {
      id: `note-${now}-2`,
      title: '复盘摘记',
      content: '记录一次走神的触发点，以及下一次如何提前避开。',
      updatedAt: now - 86400000,
      isPinned: false,
    },
    {
      id: `note-${now}-3`,
      title: '灵感池',
      content: '把临时想到的任务先放在这里，不打断当前番茄钟。',
      updatedAt: now - 172800000,
      isPinned: false,
    },
  ];
}

export function loadNotes(seedContent: string): Note[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return createDefaultNotes(seedContent);
    const parsed = JSON.parse(raw) as Note[];
    if (!Array.isArray(parsed)) return createDefaultNotes(seedContent);
    return ensureSinglePinned(
      parsed
        .filter((note) => typeof note.id === 'string')
        .map((note, index) => ({
          id: note.id,
          title: MOJIBAKE_PATTERN.test(note.title) ? repairedTitles[index] ?? '未命名记录' : note.title || '未命名记录',
          content: MOJIBAKE_PATTERN.test(note.content) ? repairedContents[index] ?? '' : note.content || '',
          updatedAt: typeof note.updatedAt === 'number' ? note.updatedAt : Date.now(),
          isPinned: Boolean(note.isPinned),
        })),
    );
  } catch {
    return createDefaultNotes(seedContent);
  }
}

export function saveNotes(notes: Note[]) {
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(notes));
}

export function ensureSinglePinned(notes: Note[]) {
  if (!notes.length) return notes;
  const pinnedIndex = notes.findIndex((note) => note.isPinned);
  return notes.map((note, index) => ({ ...note, isPinned: index === (pinnedIndex >= 0 ? pinnedIndex : 0) }));
}

export function notePreview(content: string, fallback = '还没有内容，点开写下今天的想法。') {
  const compact = content
    .split('\n')
    .map((line) => line.replace(/^[-*•\s]*/, '').trim())
    .filter(Boolean)
    .join(' ');
  return compact || fallback;
}

export function formatNoteTime(value: number) {
  const diff = Date.now() - value;
  if (diff < 60000) return '刚刚';
  if (diff < 3600000) return `${Math.max(1, Math.floor(diff / 60000))} 分钟前`;
  if (diff < 86400000) return `${Math.floor(diff / 3600000)} 小时前`;
  if (diff < 604800000) return `${Math.floor(diff / 86400000)} 天前`;
  return new Intl.DateTimeFormat('zh-CN', { month: 'numeric', day: 'numeric' }).format(value);
}
