jest.mock('../../supabase', () => require('../../__mocks__/supabase'));

import { supabase } from '../../supabase';
import { softDeletePost } from '../../repositories/postRepository';

describe('postRepository', () => {
  it('soft deletes by setting unavailable', async () => {
    const chain = {
      update: jest.fn().mockReturnThis(),
      eq: jest.fn().mockResolvedValue({ error: null }),
    };
    (supabase.from as jest.Mock).mockReturnValue(chain);

    await softDeletePost('p1');
    expect(chain.update).toHaveBeenCalledWith({ is_available: false });
    expect(chain.eq).toHaveBeenCalledWith('id', 'p1');
  });
});
