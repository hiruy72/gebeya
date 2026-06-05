import { useCallback, useEffect, useState } from 'react';
import type { FeedPost, Post } from '../types';
import { getPostById } from '../lib/services/postService';
import { useFollowStore } from '../stores/followStore';

export function usePost(postId: string | undefined, viewerId: string | null): {
  post: FeedPost | null;
  related: Post[];
  loading: boolean;
  error: string | null;
  reload: () => Promise<void>;
} {
  const [post, setPost] = useState<FeedPost | null>(null);
  const [related, setRelated] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const loadFollowingMap = useFollowStore((s) => s.actions.loadFollowingMap);

  const reload = useCallback(async () => {
    if (!postId) return;
    setLoading(true);
    setError(null);
    try {
      const res = await getPostById(postId, viewerId);
      if (!res) {
        setPost(null);
        setRelated([]);
      } else {
        setPost(res.post);
        setRelated(res.related);
        await loadFollowingMap([res.post.seller.id]);
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to load post');
    } finally {
      setLoading(false);
    }
  }, [postId, viewerId, loadFollowingMap]);

  useEffect(() => {
    void reload();
  }, [reload]);

  return { post, related, loading, error, reload };
}
