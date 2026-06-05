import type { FeedPost, Profile } from '../../types';
import { supabase } from '../supabase';
import { toFeedPost } from './mappers';
import { findVerifiedSellerIds } from './profileRepository';

const POST_WITH_SELLER = `*, seller:profiles(*)`;

export async function fetchPostsForSellers(
  sellerIds: string[],
  page: number,
  limit: number,
  following: Set<string>,
  saved: Set<string>
): Promise<FeedPost[]> {
  if (sellerIds.length === 0) return [];
  const from = page * limit;
  const to = from + limit - 1;
  const { data, error } = await supabase
    .from('posts')
    .select(POST_WITH_SELLER)
    .in('seller_id', sellerIds)
    .order('created_at', { ascending: false })
    .range(from, to);
  if (error) throw error;
  return (data ?? []).map((row) => {
    const rec = row as Record<string, unknown>;
    return toFeedPost(rec, rec.seller as Record<string, unknown>, following, saved);
  });
}

export async function fetchForYouPosts(
  page: number,
  limit: number,
  following: Set<string>,
  saved: Set<string>
): Promise<FeedPost[]> {
  const sellerIds = await findVerifiedSellerIds('all');
  return fetchPostsForSellers(sellerIds, page, limit, following, saved);
}

export async function searchPostsInSellers(
  query: string,
  sellerIds: string[],
  page: number,
  limit: number,
  following: Set<string>,
  saved: Set<string>
): Promise<FeedPost[]> {
  if (sellerIds.length === 0) return [];
  const from = page * limit;
  const to = from + limit - 1;
  const { data, error } = await supabase
    .from('posts')
    .select(POST_WITH_SELLER)
    .in('seller_id', sellerIds)
    .or(`title.ilike.%${query}%,description.ilike.%${query}%`)
    .order('created_at', { ascending: false })
    .range(from, to);
  if (error) throw error;
  return (data ?? []).map((row) => {
    const rec = row as Record<string, unknown>;
    return toFeedPost(rec, rec.seller as Record<string, unknown>, following, saved);
  });
}

export async function fetchSavedPosts(
  userId: string,
  following: Set<string>,
  saved: Set<string>
): Promise<FeedPost[]> {
  const { data, error } = await supabase
    .from('saves')
    .select(`post:posts(${POST_WITH_SELLER})`)
    .eq('user_id', userId)
    .order('created_at', { ascending: false });
  if (error) throw error;
  return (data ?? [])
    .map((r) => {
      const rec = r as { post: unknown };
      const p = rec.post;
      if (!p || typeof p !== 'object' || Array.isArray(p)) return null;
      const row = p as Record<string, unknown>;
      const sellerRaw = row.seller;
      if (!sellerRaw || typeof sellerRaw !== 'object' || Array.isArray(sellerRaw)) return null;
      return toFeedPost(row, sellerRaw as Record<string, unknown>, following, saved);
    })
    .filter((p): p is FeedPost => p !== null);
}

export async function fetchPostsForCategory(
  category: Profile['business_category'] | 'all',
  page: number,
  limit: number,
  following: Set<string>,
  saved: Set<string>
): Promise<FeedPost[]> {
  const sellerIds = await findVerifiedSellerIds(category);
  return fetchPostsForSellers(sellerIds, page, limit, following, saved);
}
