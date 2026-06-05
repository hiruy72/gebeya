import {
  debounce,
  formatRelativeTime,
  normalizePhoneForWhatsApp,
  parseMediaJson,
} from '../utils';

describe('utils', () => {
  beforeEach(() => {
    jest.useFakeTimers();
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  it('debounces calls', () => {
    const fn = jest.fn();
    const debounced = debounce(fn, 200);
    debounced('a');
    debounced('b');
    expect(fn).not.toHaveBeenCalled();
    jest.advanceTimersByTime(200);
    expect(fn).toHaveBeenCalledTimes(1);
    expect(fn).toHaveBeenCalledWith('b');
  });

  it('formats relative time for recent dates', () => {
    const now = new Date('2026-05-21T12:00:00Z');
    jest.setSystemTime(now);
    expect(formatRelativeTime('2026-05-21T11:59:30Z')).toBe('just now');
    expect(formatRelativeTime('2026-05-21T11:30:00Z')).toBe('30 minutes ago');
  });

  it('normalizes Ethiopian phone numbers for WhatsApp', () => {
    expect(normalizePhoneForWhatsApp('0912345678')).toBe('251912345678');
    expect(normalizePhoneForWhatsApp('912345678')).toBe('251912345678');
    expect(normalizePhoneForWhatsApp('251912345678')).toBe('251912345678');
  });

  it('parses and sorts media JSON', () => {
    const media = parseMediaJson([
      { url: 'https://a.com/2.jpg', order: 1 },
      { url: 'https://a.com/1.jpg', order: 0 },
      { bad: true },
    ]);
    expect(media).toHaveLength(2);
    expect(media[0].url).toBe('https://a.com/1.jpg');
    expect(media[1].url).toBe('https://a.com/2.jpg');
  });

  it('returns empty array for invalid media', () => {
    expect(parseMediaJson(null)).toEqual([]);
    expect(parseMediaJson('nope')).toEqual([]);
  });
});
