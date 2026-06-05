import { create } from 'zustand';
import {
  checkIsFollowing,
  followSeller,
  unfollowSeller,
} from '../lib/services/sellerService';
import { supabase } from '../lib/supabase';

interface FollowStoreState {
  followingMap: Record<string, boolean>;
  followCountMap: Record<string, number>;
  actions: {
    follow: (sellerId: string) => Promise<void>;
    unfollow: (sellerId: string) => Promise<void>;
    checkIsFollowing: (sellerId: string) => Promise<void>;
    loadFollowingMap: (sellerIds: string[]) => Promise<void>;
    setLocalFollowing: (sellerId: string, value: boolean) => void;
    setLocalFollowerCount: (sellerId: string, count: number) => void;
  };
}

async function currentUserId(): Promise<string | null> {
  const { data } = await supabase.auth.getSession();
  return data.session?.user.id ?? null;
}

export const useFollowStore = create<FollowStoreState>((set, get) => ({
  followingMap: {},
  followCountMap: {},
  actions: {
    follow: async (sellerId: string) => {
      const me = await currentUserId();
      if (!me) throw new Error('Not signed in');
      await followSeller(me, sellerId);
      set((s) => ({
        followingMap: { ...s.followingMap, [sellerId]: true },
        followCountMap: {
          ...s.followCountMap,
          [sellerId]: (s.followCountMap[sellerId] ?? 0) + 1,
        },
      }));
    },
    unfollow: async (sellerId: string) => {
      const me = await currentUserId();
      if (!me) throw new Error('Not signed in');
      await unfollowSeller(me, sellerId);
      set((s) => ({
        followingMap: { ...s.followingMap, [sellerId]: false },
        followCountMap: {
          ...s.followCountMap,
          [sellerId]: Math.max(0, (s.followCountMap[sellerId] ?? 1) - 1),
        },
      }));
    },
    checkIsFollowing: async (sellerId: string) => {
      const me = await currentUserId();
      if (!me) return;
      const ok = await checkIsFollowing(me, sellerId);
      set((s) => ({ followingMap: { ...s.followingMap, [sellerId]: ok } }));
    },
    loadFollowingMap: async (sellerIds: string[]) => {
      const me = await currentUserId();
      if (!me || sellerIds.length === 0) return;
      const entries = await Promise.all(
        sellerIds.map(async (id) => [id, await checkIsFollowing(me, id)] as const)
      );
      const map: Record<string, boolean> = { ...get().followingMap };
      for (const [id, v] of entries) map[id] = v;
      set({ followingMap: map });
    },
    setLocalFollowing: (sellerId, value) =>
      set((s) => ({ followingMap: { ...s.followingMap, [sellerId]: value } })),
    setLocalFollowerCount: (sellerId, count) =>
      set((s) => ({ followCountMap: { ...s.followCountMap, [sellerId]: count } })),
  },
}));
