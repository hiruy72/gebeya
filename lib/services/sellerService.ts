import type { Profile } from '../../types';
import * as followRepo from '../repositories/followRepository';
import * as postRepo from '../repositories/postRepository';
import * as profileRepo from '../repositories/profileRepository';

export async function getSellerProfile(id: string): Promise<Profile | null> {
  return profileRepo.findProfileById(id);
}

export async function getSellerPosts(sellerId: string) {
  return postRepo.findPostsBySeller(sellerId);
}

export async function searchSellers(
  query: string,
  category: Profile['business_category'] | 'all',
  limit = 30
): Promise<Profile[]> {
  return profileRepo.searchSellerProfiles(query, category, limit);
}

export async function followSeller(followerId: string, followingId: string): Promise<void> {
  if (followerId === followingId) return;
  await followRepo.follow(followerId, followingId);
}

export async function unfollowSeller(followerId: string, followingId: string): Promise<void> {
  await followRepo.unfollow(followerId, followingId);
}

export async function checkIsFollowing(followerId: string, followingId: string): Promise<boolean> {
  return followRepo.isFollowing(followerId, followingId);
}

export async function getFollowersList(sellerId: string): Promise<Profile[]> {
  return followRepo.getFollowers(sellerId);
}

export async function getFollowingList(userId: string): Promise<Profile[]> {
  return followRepo.getFollowing(userId);
}
