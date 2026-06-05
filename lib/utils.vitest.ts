import { describe, expect, it } from 'vitest';
import { normalizePhoneForWhatsApp, parseMediaJson } from './utils';

describe('utils (vitest)', () => {
  it('parses media in node environment', () => {
    expect(parseMediaJson([{ url: 'https://x.com/a.jpg', order: 0 }])).toHaveLength(1);
  });

  it('normalizes phones without RN', () => {
    expect(normalizePhoneForWhatsApp('0911223344')).toBe('251911223344');
  });
});
