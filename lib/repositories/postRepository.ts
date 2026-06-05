import type { Post } from '../../types';
import { supabase } from '../supabase';
import { mapPost } from './mappers';

export async function findPostsBySeller(sellerId: string): Promise<Post[]> {
  const { data, error } = await supabase
    .from('posts')
    .select('*')
    .eq('seller_id', sellerId)
    .order('created_at', { ascending: false });
  if (error) throw error;
  return (data ?? []).map((r) => mapPost(r as Record<string, unknown>));
}

export async function findPostWithSeller(id: string): Promise<{
  post: Record<string, unknown>;
  seller: Record<string, unknown>;
} | null> {
  const { data, error } = await supabase
    .from('posts')
    .select(`*, seller:profiles(*)`)
    .eq('id', id)
    .maybeSingle();
  if (error) throw error;
  if (!data) return null;
  const rec = data as Record<string, unknown>;
  const seller = rec.seller as Record<string, unknown>;
  return { post: rec, seller };
}

export async function incrementViewCount(id: string, count: number): Promise<void> {
  const { error } = await supabase.from('posts').update({ view_count: count }).eq('id', id);
  if (error) throw error;
}

export async function findRelatedPosts(sellerId: string, excludeId: string, limit = 6): Promise<Post[]> {
  const { data, error } = await supabase
    .from('posts')
    .select('*')
    .eq('seller_id', sellerId)
    .neq('id', excludeId)
    .order('created_at', { ascending: false })
    .limit(limit);
  if (error) throw error;
  return (data ?? []).map((r) => mapPost(r as Record<string, unknown>));
}

export async function insertPost(
  post: Omit<Post, 'id' | 'created_at' | 'view_count' | 'saves_count'> & { id?: string }
): Promise<string> {
  const { data, error } = await supabase
    .from('posts')
    .insert({
      id: post.id,
      seller_id: post.seller_id,
      title: post.title,
      price: post.price,
      currency: post.currency,
      description: post.description,
      category: post.category,
      tags: post.tags,
      media: post.media,
      metadata: post.metadata,
      is_available: post.is_available,
    })
    .select('id')
    .single();
  if (error) throw error;
  return String((data as { id: string }).id);
}

export async function updatePost(
  id: string,
  patch: Partial<
    Pick<Post, 'title' | 'price' | 'description' | 'category' | 'tags' | 'media' | 'metadata' | 'is_available'>
  >
): Promise<void> {
  const { error } = await supabase.from('posts').update(patch).eq('id', id);
  if (error) throw error;
}

export async function softDeletePost(id: string): Promise<void> {
  const { error } = await supabase.from('posts').update({ is_available: false }).eq('id', id);
  if (error) throw error;
}
