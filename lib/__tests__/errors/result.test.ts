import { err, ok, wrapAsync } from '../../errors/result';

describe('result helpers', () => {
  it('creates ok results', () => {
    const r = ok(42);
    expect(r.ok).toBe(true);
    if (r.ok) expect(r.value).toBe(42);
  });

  it('creates err results', () => {
    const e = new Error('boom');
    const r = err(e);
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.error).toBe(e);
  });

  it('wraps async success', async () => {
    const r = await wrapAsync(async () => 'done');
    expect(r.ok).toBe(true);
    if (r.ok) expect(r.value).toBe('done');
  });

  it('wraps async failure', async () => {
    const r = await wrapAsync(async () => {
      throw new Error('fail');
    });
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.error.message).toBe('fail');
  });
});
