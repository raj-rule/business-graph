import Link from "next/link";

import { MagicLinkForm } from "@/app/login/magic-link-form";

export default function LoginPage() {
  return (
    <main className="min-h-screen bg-[var(--surface)] px-5 py-8 text-[var(--ink)]">
      <div className="mx-auto max-w-md">
        <Link className="text-sm font-semibold" href="/">
          ← Business Graph
        </Link>
        <section className="mt-12 rounded-3xl border border-[var(--line)] bg-white p-7 shadow-[0_24px_80px_rgba(30,44,38,0.08)]">
          <p className="text-xs font-semibold tracking-[0.14em] text-[var(--accent)] uppercase">
            Passwordless access
          </p>
          <h1 className="mt-3 text-3xl font-semibold tracking-[-0.03em]">
            Sign in to your company workspace
          </h1>
          <p className="mt-3 text-sm leading-6 text-[var(--muted)]">
            We send a one-time link that expires in 15 minutes. New verified
            addresses can create a company or claim an existing profile.
          </p>
          <MagicLinkForm />
        </section>
      </div>
    </main>
  );
}
