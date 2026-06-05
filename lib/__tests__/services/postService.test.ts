import * as followRepo from '../../repositories/followRepository';
import * as postRepo from '../../repositories/postRepository';
import * as saveRepo from '../../repositories/saveRepository';
import { createPost, deletePost, getPostById } from '../../services/postService';

jest.mock('../../repositories/postRepository');
jest.mock('../../repositories/followRepository');
jest.mock('../../repositories/saveRepository');

describe('postService', () => {
  beforeEach(() => jest.clearAllMocks());

  it('returns null when post missing', async () => {
    (postRepo.findPostWithSeller as jest.Mock).mockResolvedValue(null);
    expect(await getPostById('x', null)).toBeNull();
  });

  it('increments view count when post found', async () => {
    (postRepo.findPostWithSeller as jest.Mock).mockResolvedValue({
      post: { id: 'p1', seller_id: 's1', title: 'T', view_count: 3, created_at: 'x' },
      seller: { id: 's1', username: 's', display_name: 'S', created_at: 'x' },
    });
    (followRepo.getFollowingIds as jest.Mock).mockResolvedValue([]);
    (saveRepo.getSavedPostIds as jest.Mock).mockResolvedValue(new Set());
    (postRepo.findRelatedPosts as jest.Mock).mockResolvedValue([]);

    const result = await getPostById('p1', 'u1');
    expect(result?.post.view_count).toBe(4);
    expect(postRepo.incrementViewCount).toHaveBeenCalledWith('p1', 4);
  });

  it('requires title when creating post', async () => {
    await expect(
      createPost({ title: '  ', seller_id: 's1' } as Parameters<typeof createPost>[0])
    ).rejects.toThrow('Post title is required');
  });

  it('soft deletes posts', async () => {
    await deletePost('p1');
    expect(postRepo.softDeletePost).toHaveBeenCalledWith('p1');
  });
});
