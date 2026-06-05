import { Link, useLocation } from 'react-router-dom';
import { appName } from '../theme';

const links = [
  { to: '/', label: 'Home' },
  { to: '/feed', label: 'Browse' },
  { to: '/login', label: 'Sign in' },
];

export function Nav() {
  const { pathname } = useLocation();

  return (
    <header className="sticky top-0 z-50 border-b border-border bg-card/95 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4 md:px-8">
        <Link to="/" className="flex items-baseline gap-2">
          <span className="text-xl font-bold text-text">{appName.latin}</span>
          <span className="text-sm text-cyan">{appName.amharic}</span>
        </Link>
        <nav className="flex items-center gap-6">
          {links.map((l) => (
            <Link
              key={l.to}
              to={l.to}
              className={`text-sm font-semibold transition-colors ${
                pathname === l.to ? 'text-cyan' : 'text-textMuted hover:text-text'
              }`}
            >
              {l.label}
            </Link>
          ))}
        </nav>
      </div>
    </header>
  );
}
