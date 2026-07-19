"use client";

import { useState, type FormEvent } from "react";

type Result = { error?: string; message?: string; developmentUrl?: string };

export function MagicLinkForm() {
  const [result, setResult] = useState<Result>({});
  const [pending, setPending] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPending(true);
    setResult({});
    const data = new FormData(event.currentTarget);
    const response = await fetch("/api/auth/magic-link", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: data.get("email") }),
    });
    setResult((await response.json()) as Result);
    setPending(false);
  }

  return (
    <form className="mt-8 space-y-5" onSubmit={submit}>
      <label className="block">
        <span className="text-sm font-medium">Work email</span>
        <input
          autoComplete="email"
          className="mt-2 w-full rounded-xl border border-[var(--line)] bg-white px-4 py-3 outline-none focus:border-[var(--accent)]"
          name="email"
          placeholder="you@company.com"
          required
          type="email"
        />
      </label>
      <button
        className="w-full rounded-xl bg-[var(--accent)] px-4 py-3 font-semibold text-white disabled:opacity-60"
        disabled={pending}
        type="submit"
      >
        {pending ? "Sending…" : "Send secure sign-in link"}
      </button>
      <div aria-live="polite" className="min-h-6 text-sm text-[var(--muted)]">
        {result.error ?? result.message}
      </div>
      {result.developmentUrl ? (
        <a
          className="block text-sm font-semibold text-[var(--accent)] underline"
          href={result.developmentUrl}
        >
          Open development sign-in link
        </a>
      ) : null}
    </form>
  );
}
