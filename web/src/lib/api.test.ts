import { describe, expect, it } from 'vitest';
import { appName } from '../theme';

describe('web lib', () => {
  it('uses Gebeya branding in theme', () => {
    expect(appName.latin).toBe('Gebeya');
  });
});
