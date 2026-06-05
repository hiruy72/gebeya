import * as profileRepo from '../../repositories/profileRepository';
import { checkUsernameAvailable, createProfile } from '../../services/authService';
import type { Profile } from '../../../types';

jest.mock('../../repositories/profileRepository');

const mockProfile = profileRepo as jest.Mocked<typeof profileRepo>;

describe('authService', () => {
  beforeEach(() => jest.clearAllMocks());

  it('rejects short usernames', async () => {
    expect(await checkUsernameAvailable('ab')).toBe(false);
    expect(mockProfile.isUsernameAvailable).not.toHaveBeenCalled();
  });

  it('checks username availability', async () => {
    mockProfile.isUsernameAvailable.mockResolvedValue(true);
    expect(await checkUsernameAvailable('validuser')).toBe(true);
    expect(mockProfile.isUsernameAvailable).toHaveBeenCalledWith('validuser');
  });

  it('creates profile via repository', async () => {
    const profile = { id: '1', username: 'u' } as Profile;
    await createProfile(profile);
    expect(mockProfile.insertProfile).toHaveBeenCalledWith(profile);
  });
});
