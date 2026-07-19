"use client";

import { useState, type FormEvent } from "react";

export function PrivacyRequestForm() {
  const [message, setMessage] = useState("");
  const [pending, setPending] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPending(true);
    const form = new FormData(event.currentTarget);
    const response = await fetch("/api/privacy/requests", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ type: form.get("type"), note: form.get("note") }),
    });
    const result = (await response.json()) as {
      error?: string;
      requestId?: string;
    };
    setPending(false);
    setMessage(
      response.ok
        ? `Request recorded: ${result.requestId}`
        : (result.error ?? "Request failed"),
    );
  }

  return (
    <form
      className="grid gap-3 sm:grid-cols-[180px_1fr_auto]"
      onSubmit={submit}
    >
      <select
        className="rounded-xl border border-[var(--line)] bg-white px-4 py-3"
        name="type"
      >
        <option value="ACCESS">Access</option>
        <option value="EXPORT">Export</option>
        <option value="CORRECTION">Correction</option>
        <option value="RESTRICTION">Restriction</option>
        <option value="DELETION">Deletion</option>
      </select>
      <input
        className="rounded-xl border border-[var(--line)] bg-white px-4 py-3"
        maxLength={1000}
        name="note"
        placeholder="Optional details"
      />
      <button
        className="rounded-xl bg-[var(--ink)] px-5 py-3 font-semibold text-white disabled:opacity-60"
        disabled={pending}
        type="submit"
      >
        {pending ? "Recording…" : "Record request"}
      </button>
      <p
        aria-live="polite"
        className="text-xs text-[var(--muted)] sm:col-span-3"
      >
        {message}
      </p>
    </form>
  );
}
