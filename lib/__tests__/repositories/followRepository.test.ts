jest.mock('../../supabase', () => require('../../__mocks__/supabase'));

import { supabase } from '../../supabase';
import { getFollowingIds, isFollowing } from '../../repositories/followRepository';

describe('followRepository', () => {
  it('returns following ids', async () => {
    const chain = {
      select: jest.fn().mockReturnThis(),
      eq: jest.fn().mockResolvedValue({
        data: [{ following_id: 's1' }, { following_id: 's2' }],
        error: null,
      }),
    };
    (supabase.from as jest.Mock).mockReturnValue(chain);

    const ids = await getFollowingIds('u1');
    expect(ids).toEqual(['s1', 's2']);
  });

  it('checks follow relationship', async () => {
    const chain = {
      select: jest.fn().mockReturnThis(),
      eq: jest.fn().mockReturnThis(),
      maybeSingle: jest.fn().mockResolvedValue({ data: { id: '1' }, error: null }),
    };
    (supabase.from as jest.Mock).mockReturnValue(chain);

    expect(await isFollowing('u1', 's1')).toBe(true);
  });
});
