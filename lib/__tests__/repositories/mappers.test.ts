import { mapPost, mapProfile, toFeedPost } from '../../repositories/mappers';

describe('mappers', () => {
  it('maps profile rows', () => {
    const profile = mapProfile({
      id: 'u1',
      username: 'seller1',
      display_name: 'Seller One',
      bio: null,
      is_seller: true,
      is_admin: false,
      verification_status: 'verified',
      followers_count: 10,
      following_count: 2,
      posts_count: 5,
      created_at: '2026-01-01T00:00:00Z',
    });
    expect(profile.id).toBe('u1');
    expect(profile.followers_count).toBe(10);
    expect(profile.verification_status).toBe('verified');
  });

  it('maps post rows with defaults', () => {
    const post = mapPost({
      id: 'p1',
      seller_id: 'u1',
      title: 'Coffee',
      price: 150,
      currency: 'ETB',
      media: [],
      created_at: '2026-01-01T00:00:00Z',
    });
    expect(post.currency).toBe('ETB');
    expect(post.is_available).toBe(true);
    expect(post.view_count).toBe(0);
  });

  it('builds feed posts with flags', () => {
    const seller = { id: 'u1', username: 'a', display_name: 'A', created_at: 'x' };
    const post = { id: 'p1', seller_id: 'u1', title: 'T', created_at: 'x' };
    const feed = toFeedPost(post, seller, new Set(['u1']), new Set(['p1']));
    expect(feed.isFollowing).toBe(true);
    expect(feed.isSaved).toBe(true);
  });
});
