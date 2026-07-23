import Link from "next/link";
import { redirect } from "next/navigation";

import {
  CreateBusinessForm,
  ClaimBusinessForm,
} from "@/app/app/business-forms";
import { PrivacyRequestForm } from "@/app/app/privacy-request-form";
import { currentActor } from "@/modules/auth/server-actor";
import { listActorBusinesses } from "@/modules/businesses/business-service";

export default async function WorkspacePage() {
  const actor = await currentActor();
  if (!actor) redirect("/login");
  const businesses = await listActorBusinesses(actor);

  return (
    <main className="min-h-screen bg-[var(--surface)] px-4 py-4 text-[var(--ink)] sm:px-6">
      <div className="mx-auto max-w-6xl">
        <header className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--line)] pb-3">
          <div>
            <Link
              className="text-sm font-semibold tracking-[0.12em] uppercase"
              href="/"
            >
              Business Graph
            </Link>
            <p className="mt-1 text-xs text-[var(--muted)]">
              Signed in as {actor.email}
            </p>
          </div>
          <form action="/api/auth/logout" method="post">
            <button
              className="rounded-xl border border-[var(--line)] bg-white px-4 py-2 text-sm font-semibold"
              type="submit"
            >
              Sign out
            </button>
          </form>
        </header>

        <section className="py-7">
          <p className="text-sm font-semibold text-[var(--accent)]">
            Company workspace
          </p>
          <h1 className="mt-2 text-3xl font-semibold tracking-[-0.04em]">
            Build and control your reusable Commercial Profile.
          </h1>
          <p className="mt-3 max-w-2xl text-[var(--muted)]">
            Draft information stays private. Publishing requires a recently
            verified owner or admin.
          </p>
        </section>

        {businesses.length ? (
          <section className="grid gap-3 md:grid-cols-2">
            {businesses.map((business) => (
              <article
                className="rounded-2xl border border-[var(--line)] bg-white p-4"
                key={business.id}
              >
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <p className="text-xs font-semibold tracking-[0.12em] text-[var(--muted)] uppercase">
                      {business.industry ?? "Industry not set"}
                    </p>
                    <h2 className="mt-2 text-2xl font-semibold">
                      {business.displayName}
                    </h2>
                    <p className="mt-1 text-sm text-[var(--muted)]">
                      {business.city ?? "Location not set"}
                    </p>
                  </div>
                  <span className="rounded-full bg-[var(--accent-soft)] px-3 py-1 text-xs font-semibold text-[var(--accent)]">
                    {business.passport?.publicationState
                      .toLowerCase()
                      .replaceAll("_", " ") ?? "not started"}
                  </span>
                </div>
                <div className="mt-5 flex items-center justify-between">
                  <span className="text-sm text-[var(--muted)]">
                    {business.passport?.completenessScore ?? 0}% complete
                  </span>
                  <Link
                    className="rounded-xl bg-[var(--accent)] px-4 py-2 text-sm font-semibold text-white"
                    href={`/app/businesses/${business.id}/passport`}
                  >
                    Open Commercial Profile
                  </Link>
                </div>
              </article>
            ))}
          </section>
        ) : (
          <section className="rounded-2xl border border-[var(--line)] bg-white p-4 sm:p-6">
            <h2 className="text-2xl font-semibold">
              Create your first company workspace
            </h2>
            <p className="mt-2 mb-6 text-sm text-[var(--muted)]">
              A matching corporate-domain email can activate the first owner.
              Free or mismatched email domains enter manual review.
            </p>
            <CreateBusinessForm />
          </section>
        )}

        <section className="mt-5 rounded-2xl border border-[var(--line)] bg-white p-4">
          <h2 className="text-lg font-semibold">Claim a pre-drafted company</h2>
          <p className="mt-1 mb-4 text-sm text-[var(--muted)]">
            Use the final part of its Business Graph URL. Existing owners and
            mismatched domains require review.
          </p>
          <ClaimBusinessForm />
        </section>

        <section className="mt-5 rounded-2xl border border-[var(--line)] bg-white p-4">
          <h2 className="text-lg font-semibold">Your data rights</h2>
          <p className="mt-1 mb-4 text-sm text-[var(--muted)]">
            Create a verified access, export, correction, restriction or
            deletion request.
          </p>
          <PrivacyRequestForm />
        </section>
      </div>
    </main>
  );
}
