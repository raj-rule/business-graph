"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";

import type { ProfileThemeInput } from "@/modules/commercial-profile-theme/profile-theme";

type Visibility = "PUBLIC" | "RESTRICTED" | "PRIVATE";
type Draft = {
  revisionNumber: number;
  state: "DRAFT" | "IN_REVIEW";
  headline: string;
  summary: string;
  websiteUrl: string;
  presentationTheme: ProfileThemeInput | null;
  overviewVisibility: Visibility;
  capabilities: Array<{
    name: string;
    description: string;
    categories: string[];
    industriesServed: string[];
    capacityStatement: string;
    visibility: Visibility;
  }>;
  productsOrServices: Array<{
    type: "PRODUCT" | "SERVICE";
    name: string;
    description: string;
    category: string;
    visibility: Visibility;
  }>;
  offers: Array<{
    id?: string;
    type: string;
    description: string;
    geography: string;
    validUntil?: string;
    visibility: Visibility;
  }>;
  requirements: Array<{
    id?: string;
    type: string;
    description: string;
    geography: string;
    validUntil?: string;
    visibility: Visibility;
  }>;
};

type Props = {
  businessId: string;
  slug: string;
  publicationState: string | null;
  completenessScore: number;
  draft: Draft | null;
  currentApprovedRevision: number | null;
  revisions: Array<{ id: string; revisionNumber: number; state: string }>;
  evidenceSummary: {
    sourceCount: number;
    proposalCount: number;
    pendingProposalCount: number;
  };
};

const emptyCapability: Draft["capabilities"][number] = {
  name: "",
  description: "",
  categories: [],
  industriesServed: [],
  capacityStatement: "",
  visibility: "PRIVATE",
};
const emptyProduct: Draft["productsOrServices"][number] = {
  type: "PRODUCT",
  name: "",
  description: "",
  category: "",
  visibility: "PRIVATE",
};
const emptyIntent = {
  type: "",
  description: "",
  geography: "",
  visibility: "PRIVATE" as Visibility,
};

export function PassportWorkspace(props: Props) {
  const router = useRouter();
  const [draft, setDraft] = useState(props.draft);
  const [pending, setPending] = useState(false);
  const [message, setMessage] = useState("");

  async function call(url: string, init: RequestInit) {
    setPending(true);
    setMessage("");
    const response = await fetch(url, init);
    const result = (await response.json()) as { error?: string };
    setPending(false);
    if (!response.ok) {
      setMessage(result.error ?? "The action could not be completed");
      return false;
    }
    setMessage("Saved successfully.");
    router.refresh();
    return true;
  }

  async function startDraft() {
    if (props.currentApprovedRevision) {
      await workflow("revise");
    } else {
      await call(`/api/businesses/${props.businessId}/passport/draft`, {
        method: "POST",
      });
    }
  }

  async function save() {
    if (!draft) return;
    await call(`/api/businesses/${props.businessId}/passport/draft`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(draft),
    });
  }

  async function workflow(action: string, revisionId?: string) {
    await call(`/api/businesses/${props.businessId}/passport/workflow`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action, revisionId }),
    });
  }

  const editable = draft?.state === "DRAFT";

  return (
    <div className="space-y-6">
      <OwnerWorkflowRail {...props} />
      <section
        className="rounded-3xl border border-[var(--line)] bg-white p-6"
        id="profile-editor"
      >
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="text-xs font-semibold tracking-[0.12em] text-[var(--muted)] uppercase">
              Commercial Profile status
            </p>
            <h2 className="mt-2 text-2xl font-semibold">
              {props.publicationState?.toLowerCase().replaceAll("_", " ") ??
                "Not started"}
            </h2>
            <p className="mt-1 text-sm text-[var(--muted)]">
              {props.completenessScore}% complete · approved revision{" "}
              {props.currentApprovedRevision ?? "none"}
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            {props.publicationState === "PUBLISHED" ? (
              <Link
                className="rounded-xl border border-[var(--line)] px-4 py-2 text-sm font-semibold"
                href={`/businesses/${props.slug}`}
              >
                View public Commercial Profile
              </Link>
            ) : null}
            {!draft ? (
              <button
                className="rounded-xl bg-[var(--accent)] px-4 py-2 text-sm font-semibold text-white"
                disabled={pending}
                onClick={startDraft}
                type="button"
              >
                {props.currentApprovedRevision
                  ? "Create revision"
                  : "Start Commercial Profile"}
              </button>
            ) : null}
            {draft?.state === "DRAFT" ? (
              <>
                <button
                  className="rounded-xl border border-[var(--line)] px-4 py-2 text-sm font-semibold"
                  disabled={pending}
                  onClick={save}
                  type="button"
                >
                  Save draft
                </button>
                <button
                  className="rounded-xl bg-[var(--accent)] px-4 py-2 text-sm font-semibold text-white"
                  disabled={pending}
                  onClick={async () => {
                    if (
                      await call(
                        `/api/businesses/${props.businessId}/passport/draft`,
                        {
                          method: "PUT",
                          headers: { "Content-Type": "application/json" },
                          body: JSON.stringify(draft),
                        },
                      )
                    )
                      await workflow("submit_review");
                  }}
                  type="button"
                >
                  Submit for review
                </button>
              </>
            ) : null}
            {draft?.state === "IN_REVIEW" ? (
              <>
                <button
                  className="rounded-xl border border-[var(--line)] px-4 py-2 text-sm font-semibold"
                  disabled={pending}
                  onClick={() => workflow("return_to_draft")}
                  type="button"
                >
                  Return to draft
                </button>
                <button
                  className="rounded-xl bg-[var(--accent)] px-4 py-2 text-sm font-semibold text-white"
                  disabled={pending}
                  onClick={() => workflow("approve")}
                  type="button"
                >
                  Approve revision
                </button>
              </>
            ) : null}
            {!draft &&
            props.currentApprovedRevision &&
            props.publicationState !== "PUBLISHED" ? (
              <button
                className="rounded-xl bg-[var(--accent)] px-4 py-2 text-sm font-semibold text-white"
                disabled={pending}
                onClick={() => workflow("publish")}
                type="button"
              >
                Publish Commercial Profile
              </button>
            ) : null}
          </div>
        </div>
        <p aria-live="polite" className="mt-3 text-sm text-[var(--muted)]">
          {pending ? "Working…" : message}
        </p>
      </section>

      {draft ? (
        <fieldset
          className="space-y-6 disabled:opacity-75"
          disabled={!editable || pending}
        >
          <section className="rounded-3xl border border-[var(--line)] bg-white p-6">
            <SectionHeading
              title={`Overview · revision ${draft.revisionNumber}`}
              description="Only PUBLIC fields can appear on the shareable Commercial Profile."
            />
            <div className="mt-5 grid gap-4">
              <Field
                label="Headline"
                value={draft.headline}
                onChange={(value) => setDraft({ ...draft, headline: value })}
              />
              <label>
                <span className="text-sm font-medium">Summary</span>
                <textarea
                  className="mt-2 min-h-32 w-full rounded-xl border border-[var(--line)] px-4 py-3"
                  value={draft.summary}
                  onChange={(event) =>
                    setDraft({ ...draft, summary: event.target.value })
                  }
                />
              </label>
              <div className="grid gap-4 sm:grid-cols-[1fr_180px]">
                <Field
                  label="Website URL"
                  type="url"
                  value={draft.websiteUrl}
                  onChange={(value) =>
                    setDraft({ ...draft, websiteUrl: value })
                  }
                />
                <VisibilityField
                  value={draft.overviewVisibility}
                  onChange={(value) =>
                    setDraft({ ...draft, overviewVisibility: value })
                  }
                />
              </div>
            </div>
          </section>

          <RepeatingSection
            title="Capabilities"
            onAdd={() =>
              setDraft({
                ...draft,
                capabilities: [...draft.capabilities, { ...emptyCapability }],
              })
            }
          >
            {draft.capabilities.map((capability, index) => (
              <ItemCard
                key={index}
                onRemove={() =>
                  setDraft({
                    ...draft,
                    capabilities: draft.capabilities.filter(
                      (_, itemIndex) => itemIndex !== index,
                    ),
                  })
                }
              >
                <div className="grid gap-4 sm:grid-cols-2">
                  <Field
                    label="Capability"
                    value={capability.name}
                    onChange={(value) =>
                      update("capabilities", index, { name: value })
                    }
                  />
                  <VisibilityField
                    value={capability.visibility}
                    onChange={(value) =>
                      update("capabilities", index, { visibility: value })
                    }
                  />
                  <Field
                    label="Description"
                    value={capability.description}
                    onChange={(value) =>
                      update("capabilities", index, { description: value })
                    }
                  />
                  <Field
                    label="Capacity or scale"
                    value={capability.capacityStatement}
                    onChange={(value) =>
                      update("capabilities", index, {
                        capacityStatement: value,
                      })
                    }
                  />
                  <Field
                    label="Categories (comma separated)"
                    value={capability.categories.join(", ")}
                    onChange={(value) =>
                      update("capabilities", index, {
                        categories: commaList(value),
                      })
                    }
                  />
                  <Field
                    label="Industries served (comma separated)"
                    value={capability.industriesServed.join(", ")}
                    onChange={(value) =>
                      update("capabilities", index, {
                        industriesServed: commaList(value),
                      })
                    }
                  />
                </div>
              </ItemCard>
            ))}
          </RepeatingSection>

          <RepeatingSection
            title="Products and services"
            onAdd={() =>
              setDraft({
                ...draft,
                productsOrServices: [
                  ...draft.productsOrServices,
                  { ...emptyProduct },
                ],
              })
            }
          >
            {draft.productsOrServices.map((item, index) => (
              <ItemCard
                key={index}
                onRemove={() =>
                  setDraft({
                    ...draft,
                    productsOrServices: draft.productsOrServices.filter(
                      (_, itemIndex) => itemIndex !== index,
                    ),
                  })
                }
              >
                <div className="grid gap-4 sm:grid-cols-2">
                  <label>
                    <span className="text-sm font-medium">Type</span>
                    <select
                      className="mt-2 w-full rounded-xl border border-[var(--line)] bg-white px-4 py-3"
                      value={item.type}
                      onChange={(event) =>
                        update("productsOrServices", index, {
                          type: event.target.value as "PRODUCT" | "SERVICE",
                        })
                      }
                    >
                      <option value="PRODUCT">Product</option>
                      <option value="SERVICE">Service</option>
                    </select>
                  </label>
                  <VisibilityField
                    value={item.visibility}
                    onChange={(value) =>
                      update("productsOrServices", index, { visibility: value })
                    }
                  />
                  <Field
                    label="Name"
                    value={item.name}
                    onChange={(value) =>
                      update("productsOrServices", index, { name: value })
                    }
                  />
                  <Field
                    label="Category"
                    value={item.category}
                    onChange={(value) =>
                      update("productsOrServices", index, { category: value })
                    }
                  />
                  <div className="sm:col-span-2">
                    <Field
                      label="Description"
                      value={item.description}
                      onChange={(value) =>
                        update("productsOrServices", index, {
                          description: value,
                        })
                      }
                    />
                  </div>
                </div>
              </ItemCard>
            ))}
          </RepeatingSection>

          <IntentSection
            label="Offers"
            items={draft.offers}
            onAdd={() =>
              setDraft({
                ...draft,
                offers: [...draft.offers, { ...emptyIntent }],
              })
            }
            onChange={(items) => setDraft({ ...draft, offers: items })}
          />
          <IntentSection
            label="Requirements"
            items={draft.requirements}
            onAdd={() =>
              setDraft({
                ...draft,
                requirements: [...draft.requirements, { ...emptyIntent }],
              })
            }
            onChange={(items) => setDraft({ ...draft, requirements: items })}
          />
        </fieldset>
      ) : null}

      {props.revisions.length > 1 && !draft ? (
        <section className="rounded-3xl border border-[var(--line)] bg-white p-6">
          <SectionHeading
            title="Revision history"
            description="Rollback creates a new draft. It never mutates an old approved revision."
          />
          <ul className="mt-4 divide-y divide-[var(--line)]">
            {props.revisions.map((revision) => (
              <li
                className="flex items-center justify-between py-3"
                key={revision.id}
              >
                <span className="text-sm">
                  Revision {revision.revisionNumber} ·{" "}
                  {revision.state.toLowerCase()}
                </span>
                {revision.revisionNumber !== props.currentApprovedRevision ? (
                  <button
                    className="text-sm font-semibold text-[var(--accent)]"
                    onClick={() => workflow("rollback", revision.id)}
                    type="button"
                  >
                    Create rollback draft
                  </button>
                ) : null}
              </li>
            ))}
          </ul>
        </section>
      ) : null}
    </div>
  );

  function update<K extends "capabilities" | "productsOrServices">(
    key: K,
    index: number,
    patch: Partial<Draft[K][number]>,
  ) {
    const items = draft![key].map((item, itemIndex) =>
      itemIndex === index ? { ...item, ...patch } : item,
    ) as Draft[K];
    setDraft({ ...draft!, [key]: items });
  }
}

function OwnerWorkflowRail(props: Props) {
  const published = props.publicationState === "PUBLISHED";
  const hasDraft = Boolean(props.draft);
  const hasEvidence = props.evidenceSummary.sourceCount > 0;
  const evidenceReviewed =
    hasEvidence && props.evidenceSummary.pendingProposalCount === 0;
  const profileReady =
    props.completenessScore >= 70 || Boolean(props.currentApprovedRevision);
  const steps = [
    {
      number: "01",
      label: "Workspace",
      description: "Identity verified",
      state: "complete" as const,
      href: "#profile-editor",
    },
    {
      number: "02",
      label: "Evidence",
      description: hasEvidence
        ? `${props.evidenceSummary.sourceCount} source${props.evidenceSummary.sourceCount === 1 ? "" : "s"} · ${props.evidenceSummary.pendingProposalCount} to review`
        : "Add a website or document",
      state: evidenceReviewed ? ("complete" as const) : ("current" as const),
      href: "#evidence-review",
    },
    {
      number: "03",
      label: "Commercial Profile",
      description: hasDraft
        ? `${props.completenessScore}% complete · edit the record`
        : "Create the first private draft",
      state: profileReady ? ("complete" as const) : ("current" as const),
      href: "#profile-editor",
    },
    {
      number: "04",
      label: "Customise",
      description: "Shape the public presentation",
      state: hasDraft ? ("next" as const) : ("locked" as const),
      href: `/design/m2-5/customizer?businessId=${props.businessId}`,
    },
    {
      number: "05",
      label: "Preview",
      description: published
        ? "Open the live projection"
        : hasDraft
          ? "Review the private draft projection"
          : "Available after a draft exists",
      state: published
        ? ("complete" as const)
        : hasDraft
          ? ("next" as const)
          : ("locked" as const),
      href: published
        ? `/businesses/${props.slug}`
        : hasDraft
          ? `/design/m2-5/customizer?businessId=${props.businessId}&mode=preview`
          : undefined,
    },
    {
      number: "06",
      label: "Approve & publish",
      description: published
        ? "Profile is discoverable"
        : props.draft?.state === "IN_REVIEW"
          ? "Review the submitted revision"
          : "Owner-controlled final step",
      state: published
        ? ("complete" as const)
        : props.draft?.state === "IN_REVIEW"
          ? ("current" as const)
          : ("locked" as const),
      href: "#profile-editor",
    },
  ];
  const completed = steps.filter((step) => step.state === "complete").length;

  return (
    <section
      aria-label="Commercial Profile owner workflow"
      className="overflow-hidden rounded-3xl border border-[var(--line)] bg-[var(--ink)] text-white"
      data-owner-workflow
    >
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-white/15 px-5 py-5 sm:px-7">
        <div>
          <p className="text-[11px] font-semibold tracking-[0.16em] text-[var(--accent-soft)] uppercase">
            Gate 5 · owner path
          </p>
          <h2 className="mt-2 text-2xl font-semibold tracking-[-0.03em]">
            Turn company material into a trusted public record.
          </h2>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-white/65">
            Work privately, make the decision signal clear, then publish only
            after an authorised owner approves the complete revision.
          </p>
        </div>
        <div className="min-w-28 text-right">
          <span className="text-xs text-white/55">Path progress</span>
          <strong className="mt-1 block text-2xl">{completed}/6</strong>
        </div>
      </div>
      <ol className="grid divide-y divide-white/10 sm:grid-cols-3 sm:divide-x sm:divide-y-0 lg:grid-cols-6">
        {steps.map((step) => {
          const content = (
            <>
              <span
                className={`grid h-8 w-8 place-items-center rounded-full border text-[11px] font-bold ${
                  step.state === "complete"
                    ? "border-[var(--accent)] bg-[var(--accent)] text-white"
                    : step.state === "current" || step.state === "next"
                      ? "border-white/70 bg-white/10 text-white"
                      : "border-white/20 text-white/45"
                }`}
              >
                {step.number}
              </span>
              <span className="mt-4 block text-sm font-semibold">
                {step.label}
              </span>
              <span className="mt-1 block text-xs leading-5 text-white/55">
                {step.description}
              </span>
            </>
          );
          return (
            <li className="min-h-36 px-5 py-5 sm:px-4" key={step.number}>
              {step.href ? (
                <a
                  className="block rounded-2xl outline-offset-4 focus-visible:outline-2 focus-visible:outline-[var(--accent)]"
                  href={step.href}
                >
                  {content}
                </a>
              ) : (
                <div aria-disabled="true" className="opacity-70">
                  {content}
                </div>
              )}
            </li>
          );
        })}
      </ol>
    </section>
  );
}

function IntentSection({
  label,
  items,
  onAdd,
  onChange,
}: {
  label: string;
  items: Draft["offers"];
  onAdd: () => void;
  onChange: (items: Draft["offers"]) => void;
}) {
  function change(index: number, patch: Partial<Draft["offers"][number]>) {
    onChange(
      items.map((entry, itemIndex) =>
        itemIndex === index ? { ...entry, ...patch } : entry,
      ),
    );
  }
  return (
    <RepeatingSection title={label} onAdd={onAdd}>
      {items.map((item, index) => (
        <ItemCard
          key={item.id ?? index}
          locked={Boolean(item.id)}
          onRemove={() =>
            onChange(items.filter((_, itemIndex) => itemIndex !== index))
          }
        >
          <div className="grid gap-4 sm:grid-cols-2">
            <Field
              label="Type"
              value={item.type}
              onChange={(value) => change(index, { type: value })}
            />
            <VisibilityField
              value={item.visibility}
              onChange={(value) => change(index, { visibility: value })}
            />
            <div className="sm:col-span-2">
              <Field
                label="Commercial intent"
                value={item.description}
                onChange={(value) => change(index, { description: value })}
              />
            </div>
            <Field
              label="Geography"
              value={item.geography}
              onChange={(value) => change(index, { geography: value })}
            />
            <Field
              label="Valid until"
              type="datetime-local"
              value={item.validUntil?.slice(0, 16) ?? ""}
              onChange={(value) =>
                change(index, {
                  validUntil: value ? new Date(value).toISOString() : undefined,
                })
              }
            />
          </div>
        </ItemCard>
      ))}{" "}
    </RepeatingSection>
  );
}

function RepeatingSection({
  title,
  onAdd,
  children,
}: {
  title: string;
  onAdd: () => void;
  children: React.ReactNode;
}) {
  return (
    <section className="rounded-3xl border border-[var(--line)] bg-white p-6">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-semibold">{title}</h2>
        <button
          className="rounded-lg border border-[var(--line)] px-3 py-2 text-sm font-semibold"
          onClick={onAdd}
          type="button"
        >
          Add
        </button>
      </div>
      <div className="mt-4 space-y-4">{children}</div>
    </section>
  );
}
function ItemCard({
  children,
  onRemove,
  locked = false,
}: {
  children: React.ReactNode;
  onRemove: () => void;
  locked?: boolean;
}) {
  return (
    <div className="rounded-2xl border border-[var(--line)] bg-[var(--surface)] p-4">
      <div className="mb-3 flex justify-end">
        {locked ? (
          <span className="text-xs font-semibold text-[var(--muted)]">
            Approved intent · create a new revision to replace
          </span>
        ) : (
          <button
            className="text-xs font-semibold text-red-700"
            onClick={onRemove}
            type="button"
          >
            Remove
          </button>
        )}
      </div>
      <div className={locked ? "pointer-events-none opacity-70" : ""}>
        {children}
      </div>
    </div>
  );
}
function SectionHeading({
  title,
  description,
}: {
  title: string;
  description: string;
}) {
  return (
    <div>
      <h2 className="text-xl font-semibold">{title}</h2>
      <p className="mt-1 text-sm text-[var(--muted)]">{description}</p>
    </div>
  );
}
function Field({
  label,
  value,
  onChange,
  type = "text",
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  type?: string;
}) {
  return (
    <label className="block">
      <span className="text-sm font-medium">{label}</span>
      <input
        className="mt-2 w-full rounded-xl border border-[var(--line)] bg-white px-4 py-3"
        type={type}
        value={value}
        onChange={(event) => onChange(event.target.value)}
      />
    </label>
  );
}
function VisibilityField({
  value,
  onChange,
}: {
  value: Visibility;
  onChange: (value: Visibility) => void;
}) {
  return (
    <label className="block">
      <span className="text-sm font-medium">Visibility</span>
      <select
        className="mt-2 w-full rounded-xl border border-[var(--line)] bg-white px-4 py-3"
        value={value}
        onChange={(event) => onChange(event.target.value as Visibility)}
      >
        <option value="PUBLIC">Public</option>
        <option value="RESTRICTED">Restricted</option>
        <option value="PRIVATE">Private</option>
      </select>
    </label>
  );
}
function commaList(value: string) {
  return value
    .split(",")
    .map((part) => part.trim())
    .filter(Boolean);
}
