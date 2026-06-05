import { useCallback, useEffect, useState } from 'react';
import type { FeedPost } from '../types';
import { getFollowingFeed, getForYouFeed } from '../lib/services/feedService';
import { useFeedStore } from '../stores/feedStore';
import { useFollowStore } from '../stores/followStore';

export function useFeed(userId: string | null): {
  posts: FeedPost[];
  loading: boolean;
  error: string | null;
  refreshing: boolean;
  loadMore: () => Promise<void>;
  refresh: () => Promise<void>;
  reset: () => void;
} {
  const activeTab = useFeedStore((s) => s.activeTab);
  const [posts, setPosts] = useState<FeedPost[]>([]);
  const [page, setPage] = useState(0);
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [hasMore, setHasMore] = useState(true);
  const loadFollowingMap = useFollowStore((s) => s.actions.loadFollowingMap);

  const fetchPage = useCallback(
    async (nextPage: number, replace: boolean) => {
      const limit = 10;
      try {
        setError(null);
        const rows =
          activeTab === 'forYou'
            ? await getForYouFeed(userId, nextPage, limit)
            : userId
              ? await getFollowingFeed(userId, nextPage, limit)
              : [];
        if (rows.length < limit) setHasMore(false);
        else setHasMore(true);
        const ids = rows.map((r) => r.seller.id);
        await loadFollowingMap(ids);
        setPosts((prev) => (replace ? rows : [...prev, ...rows]));
        setPage(nextPage);
      } catch (e) {
        setError(e instanceof Error ? e.message : 'Failed to load feed');
      }
    },
    [activeTab, userId, loadFollowingMap]
  );

  useEffect(() => {
    setPosts([]);
    setPage(0);
    setHasMore(true);
    let cancelled = false;
    void (async () => {
      setLoading(true);
      await fetchPage(0, true);
      if (!cancelled) setLoading(false);
    })();
    return () => {
      cancelled = true;
    };
  }, [activeTab, userId, fetchPage]);

  const loadMore = useCallback(async () => {
    if (!hasMore || loading) return;
    setLoading(true);
    await fetchPage(page + 1, false);
    setLoading(false);
  }, [fetchPage, hasMore, loading, page]);

  const refresh = useCallback(async () => {
    setRefreshing(true);
    setHasMore(true);
    await fetchPage(0, true);
    setRefreshing(false);
  }, [fetchPage]);

  const reset = useCallback(() => {
    setPosts([]);
    setPage(0);
    setHasMore(true);
  }, []);

  return { posts, loading, error, refreshing, loadMore, refresh, reset };
}
