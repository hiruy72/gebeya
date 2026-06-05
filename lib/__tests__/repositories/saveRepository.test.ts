jest.mock('../../supabase', () => require('../../__mocks__/supabase'));

import { supabase } from '../../supabase';
import { getSavedPostIds, toggleSave } from '../../repositories/saveRepository';

describe('saveRepository', () => {
  it('collects saved post ids', async () => {
    const chain = {
      select: jest.fn().mockReturnThis(),
      eq: jest.fn().mockResolvedValue({
        data: [{ post_id: 'p1' }, { post_id: 'p2' }],
        error: null,
      }),
    };
    (supabase.from as jest.Mock).mockReturnValue(chain);

    const ids = await getSavedPostIds('u1');
    expect(ids.has('p1')).toBe(true);
    expect(ids.has('p2')).toBe(true);
  });

  it('inserts save when not saved', async () => {
    const selectChain = {
      select: jest.fn().mockReturnThis(),
      eq: jest.fn().mockReturnThis(),
      maybeSingle: jest.fn().mockResolvedValue({ data: null, error: null }),
    };
    const insertChain = {
      insert: jest.fn().mockResolvedValue({ error: null }),
    };
    (supabase.from as jest.Mock)
      .mockReturnValueOnce(selectChain)
      .mockReturnValueOnce(insertChain);

    const saved = await toggleSave('u1', 'p1');
    expect(saved).toBe(true);
  });
});
