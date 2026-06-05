import { useCallback, useEffect, useState } from 'react';
import { fetchPublicFeed } from '../lib/api';
import type { WebPost } from '../lib/types';

export function useFeedWeb() {
  const [posts, setPosts] = useState<WebPost[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [page, setPage] = useState(0);

  const load = useCallback(async (pageNum: number, append = false) => {
    setLoading(true);
    setError(null);
    try {
      const batch = await fetchPublicFeed(pageNum, 24);
      setPosts((prev) => (append ? [...prev, ...batch] : batch));
      setPage(pageNum);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to load feed');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load(0);
  }, [load]);

  const loadMore = () => void load(page + 1, true);

  return { posts, loading, error, loadMore, reload: () => load(0) };
}
