import Link from "next/link";
import { notFound, redirect } from "next/navigation";

import { PassportWorkspace } from "@/app/app/businesses/[businessId]/passport/passport-workspace";
import { currentActor } from "@/modules/auth/server-actor";
import { getPassportWorkspace } from "@/modules/passports/passport-service";

export default async function PassportPage({
  params,
}: {
  params: Promise<{ businessId: string }>;
}) {
  const actor = await currentActor();
  if (!actor) redirect("/login");
  const { businessId } = await params;
  let workspace;
  try {
    workspace = await getPassportWorkspace(actor, businessId);
  } catch {
    notFound();
  }
  const passport = workspace.passport;
  const draft = passport?.draftRevision;
  return (
    <main className="min-h-screen bg-[var(--surface)] px-5 py-6 text-[var(--ink)] sm:px-8">
      <div className="mx-auto max-w-5xl">
        <header className="mb-8 flex items-center justify-between border-b border-[var(--line)] pb-5">
          <div>
            <Link className="text-sm font-semibold" href="/app">
              ← Company workspace
            </Link>
            <h1 className="mt-2 text-3xl font-semibold tracking-[-0.03em]">
              {workspace.displayName}
            </h1>
          </div>
          <span className="rounded-full border border-[var(--line)] bg-white px-3 py-1 text-xs font-semibold">
            Owner review
          </span>
        </header>
        <PassportWorkspace
          key={`${draft?.id ?? "none"}:${draft?.state ?? "none"}:${passport?.publicationState ?? "none"}`}
          businessId={workspace.id}
          slug={workspace.slug}
          publicationState={passport?.publicationState ?? null}
          completenessScore={passport?.completenessScore ?? 0}
          currentApprovedRevision={
            passport?.currentApprovedRevision?.revisionNumber ?? null
          }
          revisions={
            passport?.revisions.map((revision) => ({
              id: revision.id,
              revisionNumber: revision.revisionNumber,
              state: revision.state,
            })) ?? []
          }
          draft={
            draft
              ? {
                  revisionNumber: draft.revisionNumber,
                  state: draft.state as "DRAFT" | "IN_REVIEW",
                  headline: draft.headline ?? "",
                  summary: draft.summary ?? "",
                  websiteUrl: draft.websiteUrl ?? "",
                  overviewVisibility: draft.overviewVisibility,
                  capabilities: draft.capabilities.map((item) => ({
                    name: item.name,
                    description: item.description ?? "",
                    categories: item.categories,
                    industriesServed: item.industriesServed,
                    capacityStatement: item.capacityStatement ?? "",
                    visibility: item.visibility,
                  })),
                  productsOrServices: draft.productsOrServices.map((item) => ({
                    type: item.type,
                    name: item.name,
                    description: item.description ?? "",
                    category: item.category ?? "",
                    visibility: item.visibility,
                  })),
                  offers: draft.selectedOffers.map(({ offer }) => ({
                    id: offer.status === "ACTIVE" ? offer.id : undefined,
                    type: offer.type,
                    description: offer.description,
                    geography: offer.geography ?? "",
                    validUntil: offer.validUntil?.toISOString(),
                    visibility: offer.visibility,
                  })),
                  requirements: draft.selectedRequirements.map(
                    ({ requirement }) => ({
                      id:
                        requirement.status === "ACTIVE"
                          ? requirement.id
                          : undefined,
                      type: requirement.type,
                      description: requirement.description,
                      geography: requirement.geography ?? "",
                      validUntil: requirement.validUntil?.toISOString(),
                      visibility: requirement.visibility,
                    }),
                  ),
                }
              : null
          }
        />
      </div>
    </main>
  );
}
