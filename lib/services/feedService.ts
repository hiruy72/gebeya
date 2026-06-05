import type { FeedPost, Profile } from '../../types';
import * as feedRepo from '../repositories/feedRepository';
import * as followRepo from '../repositories/followRepository';
import * as profileRepo from '../repositories/profileRepository';
import * as saveRepo from '../repositories/saveRepository';

async function viewerContext(userId: string | null) {
  const following = userId ? new Set(await followRepo.getFollowingIds(userId)) : new Set<string>();
  const saved = userId ? await saveRepo.getSavedPostIds(userId) : new Set<string>();
  return { following, saved };
}

export async function getForYouFeed(
  userId: string | null,
  page: number,
  limit: number
): Promise<FeedPost[]> {
  const { following, saved } = await viewerContext(userId);
  return feedRepo.fetchForYouPosts(page, limit, following, saved);
}

export async function getFollowingFeed(
  userId: string,
  page: number,
  limit: number
): Promise<FeedPost[]> {
  const ids = await followRepo.getFollowingIds(userId);
  const following = new Set(ids);
  const saved = await saveRepo.getSavedPostIds(userId);
  return feedRepo.fetchPostsForSellers(ids, page, limit, following, saved);
}

export async function searchPosts(
  query: string,
  category: Profile['business_category'] | 'all',
  page: number,
  limit: number,
  viewerId: string | null
): Promise<FeedPost[]> {
  const sellerIds = await profileRepo.findVerifiedSellerIds(category);
  const { following, saved } = await viewerContext(viewerId);
  return feedRepo.searchPostsInSellers(query, sellerIds, page, limit, following, saved);
}

export async function getSavedPosts(userId: string): Promise<FeedPost[]> {
  const following = new Set(await followRepo.getFollowingIds(userId));
  const saved = await saveRepo.getSavedPostIds(userId);
  return feedRepo.fetchSavedPosts(userId, following, saved);
}
