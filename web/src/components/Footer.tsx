import { appName } from '../theme';

export function Footer() {
  return (
    <footer className="mt-auto border-t border-border bg-surface px-4 py-10 md:px-8">
      <div className="mx-auto flex max-w-6xl flex-col gap-2 md:flex-row md:items-center md:justify-between">
        <div>
          <p className="font-bold text-text">
            {appName.latin} <span className="text-cyan">{appName.amharic}</span>
          </p>
          <p className="text-sm text-textMuted">{appName.tagline}</p>
        </div>
        <p className="text-xs text-textFaint">Ethiopian social-commerce · Shared Supabase backend with mobile app</p>
      </div>
    </footer>
  );
}
