jest.mock('../../supabase', () => require('../../__mocks__/supabase'));

import { supabase } from '../../supabase';
import { isUsernameAvailable } from '../../repositories/profileRepository';

describe('profileRepository', () => {
  it('returns true when username not taken', async () => {
    const chain = {
      select: jest.fn().mockReturnThis(),
      eq: jest.fn().mockReturnThis(),
      maybeSingle: jest.fn().mockResolvedValue({ data: null, error: null }),
    };
    (supabase.from as jest.Mock).mockReturnValue(chain);

    expect(await isUsernameAvailable('newuser')).toBe(true);
    expect(supabase.from).toHaveBeenCalledWith('profiles');
  });
});
