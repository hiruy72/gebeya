import * as followRepo from '../../repositories/followRepository';
import * as profileRepo from '../../repositories/profileRepository';
import { followSeller, getSellerProfile, unfollowSeller } from '../../services/sellerService';

jest.mock('../../repositories/followRepository');
jest.mock('../../repositories/profileRepository');
jest.mock('../../repositories/postRepository');

describe('sellerService', () => {
  beforeEach(() => jest.clearAllMocks());

  it('prevents self-follow', async () => {
    await followSeller('u1', 'u1');
    expect(followRepo.follow).not.toHaveBeenCalled();
  });

  it('follows another seller', async () => {
    await followSeller('u1', 'u2');
    expect(followRepo.follow).toHaveBeenCalledWith('u1', 'u2');
  });

  it('unfollows seller', async () => {
    await unfollowSeller('u1', 'u2');
    expect(followRepo.unfollow).toHaveBeenCalledWith('u1', 'u2');
  });

  it('loads seller profile', async () => {
    (profileRepo.findProfileById as jest.Mock).mockResolvedValue({ id: 's1' });
    const p = await getSellerProfile('s1');
    expect(p?.id).toBe('s1');
  });
});
