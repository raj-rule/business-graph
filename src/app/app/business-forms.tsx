"use client";

import { useRouter } from "next/navigation";
import { useState, useSyncExternalStore, type FormEvent } from "react";

const emptySubscribe = () => () => undefined;

async function readResult(response: Response) {
  return (await response.json()) as {
    error?: string;
    businessId?: string;
    state?: string;
  };
}

export function CreateBusinessForm() {
  const router = useRouter();
  const hydrated = useHydrated();
  const [message, setMessage] = useState("");
  const [pending, setPending] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPending(true);
    const form = new FormData(event.currentTarget);
    const response = await fetch("/api/businesses", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(Object.fromEntries(form)),
    });
    const result = await readResult(response);
    setPending(false);
    if (!response.ok)
      return setMessage(result.error ?? "Unable to create company");
    if (result.businessId)
      router.push(`/app/businesses/${result.businessId}/passport`);
  }

  return (
    <form className="grid gap-4 sm:grid-cols-2" onSubmit={submit}>
      <Input label="Legal company name" name="legalName" required />
      <Input label="Display name" name="displayName" required />
      <Input
        label="Website domain"
        name="websiteDomain"
        placeholder="company.com"
        required
      />
      <Input
        label="Business type"
        name="businessType"
        placeholder="Manufacturer"
      />
      <Input
        label="Industry"
        name="industry"
        placeholder="Industrial automation"
      />
      <Input label="City" name="city" placeholder="New Delhi" />
      <Input label="State" name="state" placeholder="Delhi" />
      <div className="flex items-end">
        <button
          className="w-full rounded-xl bg-[var(--accent)] px-4 py-3 font-semibold text-white disabled:opacity-60"
          disabled={!hydrated || pending}
          type="submit"
        >
          {pending ? "Creating…" : "Create company workspace"}
        </button>
      </div>
      <p
        aria-live="polite"
        className="text-sm text-[var(--muted)] sm:col-span-2"
      >
        {message}
      </p>
    </form>
  );
}

export function ClaimBusinessForm() {
  const hydrated = useHydrated();
  const [message, setMessage] = useState("");
  const [pending, setPending] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPending(true);
    const slug = String(
      new FormData(event.currentTarget).get("slug") ?? "",
    ).trim();
    const response = await fetch(
      `/api/businesses/by-slug/${encodeURIComponent(slug)}/claim`,
      { method: "POST" },
    );
    const result = await readResult(response);
    setPending(false);
    setMessage(
      response.ok
        ? `Claim submitted: ${result.state?.toLowerCase()}`
        : (result.error ?? "Unable to submit claim"),
    );
  }

  return (
    <form className="flex flex-col gap-3 sm:flex-row" onSubmit={submit}>
      <input
        className="min-w-0 flex-1 rounded-xl border border-[var(--line)] bg-white px-4 py-3"
        name="slug"
        placeholder="Commercial Profile slug"
        required
      />
      <button
        className="rounded-xl border border-[var(--accent)] px-5 py-3 font-semibold text-[var(--accent)] disabled:opacity-60"
        disabled={!hydrated || pending}
        type="submit"
      >
        {pending ? "Submitting…" : "Claim existing company"}
      </button>
      <span
        aria-live="polite"
        className="self-center text-sm text-[var(--muted)]"
      >
        {message}
      </span>
    </form>
  );
}

function useHydrated() {
  return useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false,
  );
}

function Input({
  label,
  ...props
}: { label: string } & React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <label className="block">
      <span className="text-sm font-medium">{label}</span>
      <input
        className="mt-2 w-full rounded-xl border border-[var(--line)] bg-white px-4 py-3"
        {...props}
      />
    </label>
  );
}
