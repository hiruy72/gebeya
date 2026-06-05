import { Link } from 'react-router-dom';
import { appName } from '../theme';
import heroImg from '../assets/hero.png';

const VALUE_PROPS = [
  {
    title: 'Scroll & discover',
    body: 'Browse a beautiful feed of local offers from verified Ethiopian sellers.',
  },
  {
    title: 'Verified sellers',
    body: 'Businesses earn a verified badge after review — trust who stands behind every listing.',
  },
  {
    title: 'Connect in one tap',
    body: 'Call or message on WhatsApp directly. Shop local with confidence.',
  },
];

export function Home() {
  return (
    <div>
      <section className="mx-auto grid max-w-6xl gap-10 px-4 py-16 md:grid-cols-2 md:px-8 md:py-24">
        <div className="flex flex-col justify-center">
          <p className="mb-2 text-sm font-semibold uppercase tracking-wide text-cyan">
            {appName.amharic} · Ethiopian marketplace
          </p>
          <h1 className="text-4xl font-extrabold leading-tight text-text md:text-5xl">
            Welcome to {appName.latin}
          </h1>
          <p className="mt-4 text-lg text-textMuted">{appName.tagline}</p>
          <p className="mt-4 text-textMuted">
            Your neighborhood marketplace — discover restaurants, shops, and services run by people you
            can trust.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link
              to="/feed"
              className="rounded-2xl bg-cyan px-6 py-3 font-bold text-white shadow-md hover:bg-cyanDim"
            >
              Browse listings
            </Link>
            <Link
              to="/login"
              className="rounded-2xl border border-border bg-card px-6 py-3 font-bold text-text hover:border-cyan"
            >
              Seller sign in
            </Link>
          </div>
        </div>
        <div className="overflow-hidden rounded-3xl border border-border bg-surface shadow-sm">
          <img src={heroImg} alt="Gebeya marketplace" className="h-full w-full object-cover" />
        </div>
      </section>

      <section className="border-t border-border bg-surface px-4 py-16 md:px-8">
        <div className="mx-auto max-w-6xl">
          <h2 className="text-2xl font-bold text-text">Why Gebeya?</h2>
          <div className="mt-8 grid gap-6 md:grid-cols-3">
            {VALUE_PROPS.map((item) => (
              <div key={item.title} className="rounded-2xl border border-border bg-card p-6">
                <h3 className="font-bold text-text">{item.title}</h3>
                <p className="mt-2 text-sm text-textMuted">{item.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
