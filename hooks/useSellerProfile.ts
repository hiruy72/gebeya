import { useCallback, useEffect, useState } from 'react';
import type { Post, Profile } from '../types';
import { getSellerPosts, getSellerProfile } from '../lib/services/sellerService';
import { useFollowStore } from '../stores/followStore';

export function useSellerProfile(sellerId: string | undefined): {
  profile: Profile | null;
  posts: Post[];
  loading: boolean;
  error: string | null;
  reload: () => Promise<void>;
} {
  const [profile, setProfile] = useState<Profile | null>(null);
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const loadFollowingMap = useFollowStore((s) => s.actions.loadFollowingMap);
  const setLocalFollowerCount = useFollowStore((s) => s.actions.setLocalFollowerCount);

  const reload = useCallback(async () => {
    if (!sellerId) return;
    setLoading(true);
    setError(null);
    try {
      const p = await getSellerProfile(sellerId);
      setProfile(p);
      const ps = await getSellerPosts(sellerId);
      setPosts(ps);
      if (p) {
        setLocalFollowerCount(p.id, p.followers_count);
        await loadFollowingMap([p.id]);
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to load seller');
    } finally {
      setLoading(false);
    }
  }, [sellerId, loadFollowingMap, setLocalFollowerCount]);

  useEffect(() => {
    void reload();
  }, [reload]);

  return { profile, posts, loading, error, reload };
}
