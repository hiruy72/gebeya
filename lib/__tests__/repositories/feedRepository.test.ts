jest.mock('../../supabase', () => require('../../__mocks__/supabase'));
jest.mock('../../repositories/profileRepository', () => ({
  findVerifiedSellerIds: jest.fn().mockResolvedValue([]),
}));

import { fetchForYouPosts } from '../../repositories/feedRepository';

describe('feedRepository', () => {
  it('returns empty when no verified sellers', async () => {
    const posts = await fetchForYouPosts(0, 10, new Set(), new Set());
    expect(posts).toEqual([]);
  });
});
