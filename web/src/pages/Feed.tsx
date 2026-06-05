import { useFeedWeb } from '../hooks/useFeedWeb';
import { PostCard } from '../components/PostCard';

export function Feed() {
  const { posts, loading, error, loadMore } = useFeedWeb();

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 md:px-8">
      <h1 className="text-3xl font-bold text-text">Browse listings</h1>
      <p className="mt-2 text-textMuted">Verified sellers across Ethiopia — read-only web browse.</p>

      {error ? (
        <p className="mt-6 rounded-xl border border-error bg-errorSubtle px-4 py-3 text-sm text-error">
          {error}. Check VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY in web/.env
        </p>
      ) : null}

      {loading && posts.length === 0 ? (
        <p className="mt-10 text-textMuted">Loading feed…</p>
      ) : null}

      {!loading && posts.length === 0 && !error ? (
        <p className="mt-10 text-textMuted">No listings yet. Apply schema and seed data in Supabase.</p>
      ) : null}

      <div className="mt-8 grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
        {posts.map((post) => (
          <PostCard key={post.id} post={post} />
        ))}
      </div>

      {posts.length > 0 ? (
        <div className="mt-10 flex justify-center">
          <button
            type="button"
            onClick={loadMore}
            disabled={loading}
            className="rounded-2xl border border-border bg-card px-6 py-3 font-semibold text-text hover:border-cyan disabled:opacity-50"
          >
            {loading ? 'Loading…' : 'Load more'}
          </button>
        </div>
      ) : null}
    </div>
  );
}
