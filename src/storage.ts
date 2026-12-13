import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  CHARS_PER_PAGE,
  LINES_PER_PAGE,
  STORAGE_KEY,
  STORAGE_KEY_TOTAL_PAGES,
  TOTAL_PAGES,
} from './constants';

const PAGE_TEXT_MAX = CHARS_PER_PAGE + LINES_PER_PAGE - 1;

export function emptyPages(): string[] {
  return Array.from({length: TOTAL_PAGES}, () => '');
}

export async function loadPages(): Promise<string[]> {
  const raw = await AsyncStorage.getItem(STORAGE_KEY);
  const pages = emptyPages();
  if (!raw) {
    return pages;
  }
  const saved: unknown = JSON.parse(raw);
  if (!Array.isArray(saved)) {
    return pages;
  }
  for (let i = 0; i < TOTAL_PAGES; i += 1) {
    const page = saved[i];
    if (typeof page === 'string') {
      pages[i] = page.slice(0, PAGE_TEXT_MAX);
    }
  }
  return pages;
}

export async function savePages(pages: string[]): Promise<void> {
  await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(pages));
}

export async function loadTotalPages(): Promise<number> {
  const raw = await AsyncStorage.getItem(STORAGE_KEY_TOTAL_PAGES);
  const parsed = raw ? Number(raw) : 1;
  if (!Number.isFinite(parsed)) {
    return 1;
  }
  return Math.min(TOTAL_PAGES, Math.max(1, Math.round(parsed)));
}

export async function saveTotalPages(total: number): Promise<void> {
  await AsyncStorage.setItem(STORAGE_KEY_TOTAL_PAGES, String(total));
}
