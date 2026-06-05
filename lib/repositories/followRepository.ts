import type { Profile } from '../../types';
import { supabase } from '../supabase';
import { mapProfile } from './mappers';

export async function getFollowingIds(userId: string): Promise<string[]> {
  const { data, error } = await supabase
    .from('follows')
    .select('following_id')
    .eq('follower_id', userId);
  if (error) throw error;
  return (data ?? []).map((r) => String((r as { following_id: string }).following_id));
}

export async function follow(followerId: string, followingId: string): Promise<void> {
  const { error } = await supabase
    .from('follows')
    .insert({ follower_id: followerId, following_id: followingId });
  if (error) throw error;
}

export async function unfollow(followerId: string, followingId: string): Promise<void> {
  const { error } = await supabase
    .from('follows')
    .delete()
    .eq('follower_id', followerId)
    .eq('following_id', followingId);
  if (error) throw error;
}

export async function isFollowing(followerId: string, followingId: string): Promise<boolean> {
  const { data, error } = await supabase
    .from('follows')
    .select('id')
    .eq('follower_id', followerId)
    .eq('following_id', followingId)
    .maybeSingle();
  if (error) throw error;
  return Boolean(data);
}

export async function getFollowers(sellerId: string): Promise<Profile[]> {
  const { data, error } = await supabase
    .from('follows')
    .select('follower:profiles!follows_follower_id_fkey(*)')
    .eq('following_id', sellerId);
  if (error) throw error;
  return (data ?? [])
    .map((r) => {
      const rec = r as { follower: unknown };
      const f = rec.follower;
      if (!f || typeof f !== 'object' || Array.isArray(f)) return null;
      return mapProfile(f as Record<string, unknown>);
    })
    .filter((p): p is Profile => p !== null);
}

export async function getFollowing(userId: string): Promise<Profile[]> {
  const { data, error } = await supabase
    .from('follows')
    .select('following:profiles!follows_following_id_fkey(*)')
    .eq('follower_id', userId);
  if (error) throw error;
  return (data ?? [])
    .map((r) => {
      const rec = r as { following: unknown };
      const f = rec.following;
      if (!f || typeof f !== 'object' || Array.isArray(f)) return null;
      return mapProfile(f as Record<string, unknown>);
    })
    .filter((p): p is Profile => p !== null);
}
