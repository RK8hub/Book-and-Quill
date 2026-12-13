import {CHARS_PER_LINE, LINES_PER_PAGE} from './constants';

export function normalizePageText(raw: string): string {
  const flat = raw.replace(/[\r\n]/g, '');
  const lines: string[] = [];
  for (let i = 0; i < LINES_PER_PAGE; i += 1) {
    lines.push(flat.slice(i * CHARS_PER_LINE, (i + 1) * CHARS_PER_LINE));
  }
  return lines.join('\n');
}

export function pageToLines(text: string): string[] {
  const flat = text.replace(/[\r\n]/g, '');
  return Array.from({length: LINES_PER_PAGE}, (_, i) =>
    flat.slice(i * CHARS_PER_LINE, (i + 1) * CHARS_PER_LINE),
  );
}

export function isPageEmpty(text: string): boolean {
  return text.replace(/[\s\n]/g, '').length === 0;
}
