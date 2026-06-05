import { describe, expect, it } from 'vitest';
import { appName, colors } from './theme';

describe('theme', () => {
  it('uses Gebeya indigo brand colors', () => {
    expect(colors.cyan).toBe('#6366F1');
    expect(appName.latin).toBe('Gebeya');
    expect(appName.amharic).toBe('ገበያ');
  });
});
