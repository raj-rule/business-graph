import Link from "next/link";

const prototypeCapabilities = [
  "Create and approve one reusable Business Passport",
  "Use the same company identity across exhibitions and direct discovery",
  "Capture structured commercial intent with a reviewed processing basis",
  "Manage opportunities and preserve relationship context after events",
];

export default function HomePage() {
  return (
    <main className="min-h-screen bg-[var(--surface)] text-[var(--ink)]">
      <section className="mx-auto flex min-h-screen w-full max-w-6xl flex-col justify-between px-5 py-6 sm:px-8 sm:py-10">
        <header className="flex items-center justify-between border-b border-[var(--line)] pb-5">
          <p className="text-sm font-semibold tracking-[0.16em] uppercase">
            Business Graph
          </p>
          <Link
            className="rounded-full bg-[var(--accent)] px-4 py-2 text-xs font-semibold text-white"
            href="/login"
          >
            Sign in
          </Link>
        </header>

        <div className="grid gap-10 py-16 lg:grid-cols-[1.2fr_0.8fr] lg:items-end">
          <div>
            <p className="mb-5 text-sm font-semibold text-[var(--accent)]">
              One company profile. Every commercial context.
            </p>
            <h1 className="max-w-4xl text-5xl leading-[0.98] font-semibold tracking-[-0.045em] sm:text-7xl">
              Build the business identity that keeps working after the
              exhibition ends.
            </h1>
            <p className="mt-7 max-w-2xl text-lg leading-8 text-[var(--muted)]">
              Business Graph gives companies a reusable Passport for discovery,
              evidence, commercial intent, and relationship management before,
              during, and after events.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                className="rounded-xl bg-[var(--accent)] px-5 py-3 font-semibold text-white"
                href="/login"
              >
                Create or claim your Passport
              </Link>
              <span className="rounded-xl border border-[var(--line)] bg-white px-5 py-3 text-sm font-medium text-[var(--muted)]">
                No password required
              </span>
            </div>
          </div>

          <aside className="rounded-3xl border border-[var(--line)] bg-white p-6 shadow-[0_24px_80px_rgba(30,44,38,0.08)] sm:p-8">
            <p className="text-xs font-semibold tracking-[0.14em] text-[var(--muted)] uppercase">
              Approved prototype direction
            </p>
            <ul className="mt-6 space-y-5">
              {prototypeCapabilities.map((capability, index) => (
                <li className="flex gap-4" key={capability}>
                  <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-[var(--accent-soft)] text-xs font-bold text-[var(--accent)]">
                    {index + 1}
                  </span>
                  <span className="text-sm leading-6">{capability}</span>
                </li>
              ))}
            </ul>
          </aside>
        </div>

        <footer className="flex flex-col gap-2 border-t border-[var(--line)] pt-5 text-xs text-[var(--muted)] sm:flex-row sm:items-center sm:justify-between">
          <span>Passport-first product architecture</span>
          <span>
            Exhibitions are the GTM entry gate, not the product boundary
          </span>
        </footer>
      </section>
    </main>
  );
}
