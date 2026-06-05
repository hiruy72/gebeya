import * as feedRepo from '../../repositories/feedRepository';
import * as followRepo from '../../repositories/followRepository';
import * as profileRepo from '../../repositories/profileRepository';
import * as saveRepo from '../../repositories/saveRepository';
import { getForYouFeed, getFollowingFeed, searchPosts } from '../../services/feedService';

jest.mock('../../repositories/feedRepository');
jest.mock('../../repositories/followRepository');
jest.mock('../../repositories/profileRepository');
jest.mock('../../repositories/saveRepository');

describe('feedService', () => {
  beforeEach(() => jest.clearAllMocks());

  it('loads for-you feed with viewer context', async () => {
    (followRepo.getFollowingIds as jest.Mock).mockResolvedValue(['s1']);
    (saveRepo.getSavedPostIds as jest.Mock).mockResolvedValue(new Set(['p1']));
    (feedRepo.fetchForYouPosts as jest.Mock).mockResolvedValue([]);

    await getForYouFeed('u1', 0, 10);

    expect(feedRepo.fetchForYouPosts).toHaveBeenCalledWith(
      0,
      10,
      new Set(['s1']),
      new Set(['p1'])
    );
  });

  it('loads following feed for seller ids', async () => {
    (followRepo.getFollowingIds as jest.Mock).mockResolvedValue(['s1', 's2']);
    (saveRepo.getSavedPostIds as jest.Mock).mockResolvedValue(new Set());
    (feedRepo.fetchPostsForSellers as jest.Mock).mockResolvedValue([]);

    await getFollowingFeed('u1', 1, 5);

    expect(feedRepo.fetchPostsForSellers).toHaveBeenCalledWith(
      ['s1', 's2'],
      1,
      5,
      new Set(['s1', 's2']),
      new Set()
    );
  });

  it('searches posts via verified sellers', async () => {
    (profileRepo.findVerifiedSellerIds as jest.Mock).mockResolvedValue(['s1']);
    (followRepo.getFollowingIds as jest.Mock).mockResolvedValue([]);
    (saveRepo.getSavedPostIds as jest.Mock).mockResolvedValue(new Set());
    (feedRepo.searchPostsInSellers as jest.Mock).mockResolvedValue([]);

    await searchPosts('coffee', 'all', 0, 10, null);

    expect(profileRepo.findVerifiedSellerIds).toHaveBeenCalledWith('all');
    expect(feedRepo.searchPostsInSellers).toHaveBeenCalled();
  });
});
