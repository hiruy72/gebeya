import type { FeedPost, Post } from '../../types';
import { toFeedPost } from '../repositories/mappers';
import * as followRepo from '../repositories/followRepository';
import * as postRepo from '../repositories/postRepository';
import * as saveRepo from '../repositories/saveRepository';

export async function getPostById(
  id: string,
  viewerId: string | null
): Promise<{ post: FeedPost; related: Post[] } | null> {
  const row = await postRepo.findPostWithSeller(id);
  if (!row) return null;
  const following = viewerId ? new Set(await followRepo.getFollowingIds(viewerId)) : new Set<string>();
  const saved = viewerId ? await saveRepo.getSavedPostIds(viewerId) : new Set<string>();
  const feedPost = toFeedPost(row.post, row.seller, following, saved);
  await postRepo.incrementViewCount(id, feedPost.view_count + 1);
  const related = await postRepo.findRelatedPosts(feedPost.seller_id, id);
  return {
    post: { ...feedPost, view_count: feedPost.view_count + 1 },
    related,
  };
}

export async function createPost(
  post: Omit<Post, 'id' | 'created_at' | 'view_count' | 'saves_count'> & { id?: string }
): Promise<string> {
  if (!post.title.trim()) {
    throw new Error('Post title is required');
  }
  return postRepo.insertPost(post);
}

export async function updatePost(
  id: string,
  patch: Parameters<typeof postRepo.updatePost>[1]
): Promise<void> {
  await postRepo.updatePost(id, patch);
}

export async function deletePost(id: string): Promise<void> {
  await postRepo.softDeletePost(id);
}

export async function toggleSave(userId: string, postId: string): Promise<boolean> {
  return saveRepo.toggleSave(userId, postId);
}
