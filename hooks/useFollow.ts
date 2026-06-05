import { useCallback, useState } from 'react';
import { checkIsFollowing, followSeller, unfollowSeller } from '../lib/services/sellerService';
import { supabase } from '../lib/supabase';
import { useFollowStore } from '../stores/followStore';

export function useFollow(sellerId: string, initialFollowing: boolean, initialFollowers: number): {
  isFollowing: boolean;
  followersCount: number;
  busy: boolean;
  toggle: () => Promise<void>;
  refresh: () => Promise<void>;
} {
  const map = useFollowStore((s) => s.followingMap[sellerId]);
  const countMap = useFollowStore((s) => s.followCountMap[sellerId]);
  const setLocalFollowing = useFollowStore((s) => s.actions.setLocalFollowing);
  const setLocalFollowerCount = useFollowStore((s) => s.actions.setLocalFollowerCount);

  const [busy, setBusy] = useState(false);

  const isFollowing = map ?? initialFollowing;
  const followersCount = countMap ?? initialFollowers;

  const refresh = useCallback(async () => {
    const { data } = await supabase.auth.getSession();
    const me = data.session?.user.id;
    if (!me) return;
    const ok = await checkIsFollowing(me, sellerId);
    setLocalFollowing(sellerId, ok);
  }, [sellerId, setLocalFollowing]);

  const toggle = useCallback(async () => {
    const { data } = await supabase.auth.getSession();
    const me = data.session?.user.id;
    if (!me) throw new Error('Sign in to follow');
    setBusy(true);
    const next = !isFollowing;
    const prevFollow = isFollowing;
    const prevCount = followersCount;
    setLocalFollowing(sellerId, next);
    setLocalFollowerCount(sellerId, next ? prevCount + 1 : Math.max(0, prevCount - 1));
    try {
      if (next) await followSeller(me, sellerId);
      else await unfollowSeller(me, sellerId);
    } catch {
      setLocalFollowing(sellerId, prevFollow);
      setLocalFollowerCount(sellerId, prevCount);
    } finally {
      setBusy(false);
    }
  }, [followersCount, isFollowing, sellerId, setLocalFollowerCount, setLocalFollowing]);

  return { isFollowing, followersCount, busy, toggle, refresh };
}
