import {isPageEmpty, normalizePageText, pageToLines} from '../src/textGrid';
import {CHARS_PER_LINE, LINES_PER_PAGE} from '../src/constants';

describe('textGrid', () => {
  it('wraps text into exactly 14 lines of 19 characters', () => {
    const text = 'a'.repeat(CHARS_PER_LINE * 2 + 3);
    const lines = pageToLines(text);
    expect(lines).toHaveLength(LINES_PER_PAGE);
    expect(lines[0]).toHaveLength(CHARS_PER_LINE);
    expect(lines[1]).toHaveLength(CHARS_PER_LINE);
    expect(lines[2]).toBe('aaa');
    expect(lines[3]).toBe('');
  });

  it('strips newlines and truncates to a single page', () => {
    const normalized = normalizePageText('x'.repeat(CHARS_PER_LINE * 20));
    expect(normalized.split('\n')).toHaveLength(LINES_PER_PAGE);
    expect(normalized.replace(/\n/g, '')).toHaveLength(
      CHARS_PER_LINE * LINES_PER_PAGE,
    );
  });

  it('detects empty pages', () => {
    expect(isPageEmpty('   \n  ')).toBe(true);
    expect(isPageEmpty('hola')).toBe(false);
  });
});
