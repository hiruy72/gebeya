jest.mock('../../supabase', () => require('../../__mocks__/supabase'));

import { supabase } from '../../supabase';
import { getDashboardStats } from '../../repositories/adminRepository';

function makeCountChain(count: number) {
  const result = { count, error: null as null };
  const chain: Record<string, jest.Mock> & { then: (fn: (v: typeof result) => unknown) => Promise<unknown> } =
    {} as never;
  chain.select = jest.fn(() => chain);
  chain.eq = jest.fn(() => chain);
  chain.gte = jest.fn(() => chain);
  chain.then = (fn) => Promise.resolve(result).then(fn);
  return chain;
}

describe('adminRepository', () => {
  it('aggregates dashboard counts', async () => {
    (supabase.from as jest.Mock)
      .mockReturnValueOnce(makeCountChain(100))
      .mockReturnValueOnce(makeCountChain(20))
      .mockReturnValueOnce(makeCountChain(10))
      .mockReturnValueOnce(makeCountChain(3))
      .mockReturnValueOnce(makeCountChain(5));

    const stats = await getDashboardStats();
    expect(stats.totalUsers).toBe(100);
    expect(stats.totalSellers).toBe(20);
    expect(stats.verifiedSellers).toBe(10);
    expect(stats.pendingVerifications).toBe(3);
    expect(stats.postsToday).toBe(5);
  });
});
