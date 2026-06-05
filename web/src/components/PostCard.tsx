import { Link } from 'react-router-dom';
import { BadgeCheck } from 'lucide-react';
import type { WebPost } from '../lib/types';

export function PostCard({ post }: { post: WebPost }) {
  const image = post.media[0]?.url;
  const verified = post.seller.verification_status === 'verified';

  return (
    <article className="group overflow-hidden rounded-2xl border border-border bg-card shadow-sm transition hover:shadow-md">
      <Link to={`/seller/${post.seller.username}`} className="block">
        <div className="aspect-square overflow-hidden bg-surface">
          {image ? (
            <img
              src={image}
              alt={post.title}
              className="h-full w-full object-cover transition group-hover:scale-105"
            />
          ) : (
            <div className="flex h-full items-center justify-center text-textMuted">No image</div>
          )}
        </div>
      </Link>
      <div className="p-4">
        <Link
          to={`/seller/${post.seller.username}`}
          className="mb-1 flex items-center gap-1 text-xs font-medium text-textMuted hover:text-cyan"
        >
          {post.seller.display_name}
          {verified ? <BadgeCheck className="h-3.5 w-3.5 text-success" /> : null}
        </Link>
        <h3 className="line-clamp-2 font-semibold text-text">{post.title}</h3>
        {post.price != null ? (
          <p className="mt-1 text-sm font-bold text-cyan">
            {post.price.toLocaleString()} {post.currency}
          </p>
        ) : null}
      </div>
    </article>
  );
}
