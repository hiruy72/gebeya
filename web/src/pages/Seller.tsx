import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { BadgeCheck } from 'lucide-react';
import { fetchSellerByUsername, fetchSellerPosts } from '../lib/api';
import type { WebPost, WebProfile } from '../lib/types';
import { PostCard } from '../components/PostCard';

export function Seller() {
  const { username } = useParams<{ username: string }>();
  const [profile, setProfile] = useState<WebProfile | null>(null);
  const [posts, setPosts] = useState<WebPost[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!username) return;
    let cancelled = false;
    void (async () => {
      setLoading(true);
      setError(null);
      try {
        const p = await fetchSellerByUsername(username);
        if (cancelled) return;
        setProfile(p);
        if (p) {
          const list = await fetchSellerPosts(p.id);
          if (!cancelled) setPosts(list);
        }
      } catch (e) {
        if (!cancelled) setError(e instanceof Error ? e.message : 'Failed to load seller');
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [username]);

  if (loading) {
    return <p className="mx-auto max-w-6xl px-4 py-16 text-textMuted md:px-8">Loading seller…</p>;
  }

  if (error || !profile) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-16 md:px-8">
        <p className="text-textMuted">{error ?? 'Seller not found.'}</p>
        <Link to="/feed" className="mt-4 inline-block text-cyan font-semibold">
          ← Back to feed
        </Link>
      </div>
    );
  }

  const verified = profile.verification_status === 'verified';

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 md:px-8">
      <div className="flex flex-col gap-4 rounded-2xl border border-border bg-card p-6 md:flex-row md:items-center">
        <div className="flex h-20 w-20 items-center justify-center rounded-full bg-cyanSubtle text-2xl font-bold text-cyan">
          {profile.display_name.slice(0, 2).toUpperCase()}
        </div>
        <div className="flex-1">
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-bold text-text">{profile.display_name}</h1>
            {verified ? <BadgeCheck className="h-5 w-5 text-success" /> : null}
          </div>
          <p className="text-textMuted">@{profile.username}</p>
          {profile.business_category ? (
            <p className="mt-1 text-sm capitalize text-textMuted">{profile.business_category}</p>
          ) : null}
          {profile.bio ? <p className="mt-2 text-sm text-text">{profile.bio}</p> : null}
          <p className="mt-2 text-xs text-textFaint">
            {profile.followers_count} followers · {profile.posts_count} posts
          </p>
        </div>
        {(profile.whatsapp || profile.phone) && (
          <div className="flex gap-2">
            {profile.phone ? (
              <a
                href={`tel:${profile.phone}`}
                className="rounded-xl bg-cyan px-4 py-2 text-sm font-bold text-white"
              >
                Call
              </a>
            ) : null}
            {profile.whatsapp ? (
              <a
                href={`https://wa.me/${profile.whatsapp.replace(/\D/g, '')}`}
                target="_blank"
                rel="noreferrer"
                className="rounded-xl border border-cyan px-4 py-2 text-sm font-bold text-cyan"
              >
                WhatsApp
              </a>
            ) : null}
          </div>
        )}
      </div>

      <h2 className="mt-10 text-xl font-bold text-text">Listings</h2>
      <div className="mt-6 grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
        {posts.map((post) => (
          <PostCard key={post.id} post={post} />
        ))}
      </div>
      {posts.length === 0 ? <p className="mt-6 text-textMuted">No active listings.</p> : null}
    </div>
  );
}
