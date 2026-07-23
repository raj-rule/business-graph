"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

type Proposal = {
  id: string;
  targetField: string;
  operation: string;
  proposedValue: unknown;
  sourceExcerpt: string;
  sourceLocation: string;
  extractionConfidence: number;
  approvalState: string;
};

type EvidenceSource = {
  id: string;
  sourceKind: string;
  sourceUrl: string | null;
  originalFilename: string | null;
  evidenceType: string;
  isDemonstration: boolean;
  malwareScanState: string;
  extractionState: string;
  failureCode: string | null;
  createdAt: string;
  provenance: Proposal[];
};

export function EvidenceWorkspace({
  businessId,
  sources,
}: {
  businessId: string;
  sources: EvidenceSource[];
}) {
  const router = useRouter();
  const [pending, setPending] = useState(false);
  const [message, setMessage] = useState("");

  async function submit(request: Promise<Response>, successMessage: string) {
    setPending(true);
    setMessage("");
    const response = await request;
    const result = (await response.json()) as { error?: string };
    setPending(false);
    if (!response.ok) {
      setMessage(result.error ?? "The source could not be processed");
      return;
    }
    setMessage(successMessage);
    router.refresh();
  }

  return (
    <section className="rounded-3xl border border-[var(--line)] bg-white p-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-xs font-semibold tracking-[0.12em] text-[var(--accent)] uppercase">
            Assisted pre-drafting
          </p>
          <h2 className="mt-2 text-xl font-semibold">
            Evidence and extracted proposals
          </h2>
          <p className="mt-1 max-w-2xl text-sm text-[var(--muted)]">
            Sources and extracted text stay private. Accepting a proposal only
            adds it to a private draft; publishing still requires the normal
            owner approval.
          </p>
        </div>
        <button
          className="rounded-xl border border-[var(--line)] px-4 py-2 text-sm font-semibold"
          disabled={pending}
          onClick={() => router.refresh()}
          type="button"
        >
          Refresh status
        </button>
      </div>

      <div className="mt-5 grid gap-4 lg:grid-cols-2">
        <form
          className="rounded-2xl border border-[var(--line)] p-4"
          onSubmit={(event) => {
            event.preventDefault();
            const form = new FormData(event.currentTarget);
            void submit(
              fetch(`/api/businesses/${businessId}/evidence`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ url: form.get("url") }),
              }),
              "Website queued for private extraction. Refresh after the worker runs.",
            );
          }}
        >
          <h3 className="font-semibold">Public company website</h3>
          <p className="mt-1 text-xs text-[var(--muted)]">
            HTTPS only. Private networks and unsafe redirects are blocked.
          </p>
          <input
            className="mt-3 w-full rounded-xl border border-[var(--line)] px-4 py-3"
            name="url"
            placeholder="https://company.example"
            required
            type="url"
          />
          <button
            className="mt-3 rounded-xl bg-[var(--ink)] px-4 py-2 text-sm font-semibold text-white"
            disabled={pending}
            type="submit"
          >
            Queue website
          </button>
        </form>

        <form
          className="rounded-2xl border border-[var(--line)] p-4"
          onSubmit={(event) => {
            event.preventDefault();
            const form = new FormData(event.currentTarget);
            form.set(
              "isDemonstration",
              String(form.get("isDemonstration") === "on"),
            );
            void submit(
              fetch(`/api/businesses/${businessId}/evidence`, {
                method: "POST",
                body: form,
              }),
              "Document queued for private scanning. Refresh after the worker runs.",
            );
          }}
        >
          <h3 className="font-semibold">Demonstration document</h3>
          <p className="mt-1 text-xs text-[var(--muted)]">
            Text, Markdown, HTML, or PDF up to 5 MB. The local fake extracts
            text formats; PDF parsing awaits the production provider.
          </p>
          <input
            aria-label="Demonstration document"
            className="mt-3 block w-full text-sm"
            name="document"
            required
            type="file"
            accept=".txt,.md,.html,.pdf,text/plain,text/markdown,text/html,application/pdf"
          />
          <div className="mt-3 grid gap-3 sm:grid-cols-2">
            <select
              className="rounded-xl border border-[var(--line)] bg-white px-3 py-2 text-sm"
              name="evidenceType"
              defaultValue="COMPANY_PROFILE"
            >
              <option value="COMPANY_PROFILE">Company profile</option>
              <option value="BROCHURE">Brochure</option>
              <option value="CATALOGUE">Catalogue</option>
              <option value="OTHER">Other</option>
            </select>
            <label className="flex items-center gap-2 text-sm">
              <input defaultChecked name="isDemonstration" type="checkbox" />
              Label as sample data
            </label>
          </div>
          <button
            className="mt-3 rounded-xl bg-[var(--ink)] px-4 py-2 text-sm font-semibold text-white"
            disabled={pending}
            type="submit"
          >
            Upload privately
          </button>
        </form>
      </div>
      <p aria-live="polite" className="mt-3 text-sm text-[var(--muted)]">
        {pending ? "Working…" : message}
      </p>

      <div className="mt-5 space-y-4">
        {sources.length === 0 ? (
          <p className="rounded-2xl bg-[var(--surface)] p-4 text-sm text-[var(--muted)]">
            No evidence sources yet.
          </p>
        ) : (
          sources.map((source) => (
            <article
              className="rounded-2xl border border-[var(--line)] p-4"
              key={source.id}
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="font-semibold">
                      {source.originalFilename ?? source.sourceUrl}
                    </h3>
                    {source.isDemonstration ? (
                      <span className="rounded-full bg-amber-100 px-2 py-1 text-[11px] font-bold text-amber-900">
                        SAMPLE DATA
                      </span>
                    ) : null}
                  </div>
                  <p className="mt-1 text-xs text-[var(--muted)]">
                    {source.evidenceType.toLowerCase().replaceAll("_", " ")} ·
                    added {source.createdAt.slice(0, 10)}
                  </p>
                </div>
                <span className="rounded-full border border-[var(--line)] px-3 py-1 text-xs font-semibold">
                  {source.extractionState.toLowerCase()}
                </span>
              </div>
              {source.failureCode ? (
                <p className="mt-3 rounded-xl bg-red-50 p-3 text-sm text-red-800">
                  Extraction stopped:{" "}
                  {source.failureCode.toLowerCase().replaceAll("_", " ")}
                </p>
              ) : null}
              {source.provenance.length ? (
                <div className="mt-4 space-y-3">
                  {source.provenance.map((proposal) => (
                    <div
                      className="rounded-xl bg-[var(--surface)] p-4"
                      key={proposal.id}
                    >
                      <div className="flex flex-wrap justify-between gap-2">
                        <p className="text-sm font-semibold">
                          {proposal.operation.toLowerCase()}{" "}
                          {proposal.targetField.replaceAll(".", " → ")}
                        </p>
                        <span className="text-xs font-semibold">
                          {Math.round(proposal.extractionConfidence * 100)}%
                          confidence · {proposal.approvalState.toLowerCase()}
                        </span>
                      </div>
                      <pre className="mt-2 overflow-x-auto whitespace-pre-wrap text-sm">
                        {JSON.stringify(proposal.proposedValue, null, 2)}
                      </pre>
                      <details className="mt-2 text-xs text-[var(--muted)]">
                        <summary>Source evidence</summary>
                        <p className="mt-2">
                          {proposal.sourceLocation}: {proposal.sourceExcerpt}
                        </p>
                      </details>
                      {new Set(["PROPOSED", "CONFLICT"]).has(
                        proposal.approvalState,
                      ) ? (
                        <div className="mt-3 flex gap-2">
                          <button
                            className="rounded-lg bg-[var(--accent)] px-3 py-2 text-xs font-semibold text-white"
                            disabled={pending}
                            onClick={() =>
                              void submit(
                                fetch(
                                  `/api/businesses/${businessId}/evidence/proposals/${proposal.id}`,
                                  {
                                    method: "POST",
                                    headers: {
                                      "Content-Type": "application/json",
                                    },
                                    body: JSON.stringify({
                                      decision: "accept",
                                    }),
                                  },
                                ),
                                "Proposal accepted into the private Commercial Profile draft.",
                              )
                            }
                            type="button"
                          >
                            Accept into private draft
                          </button>
                          <button
                            className="rounded-lg border border-[var(--line)] px-3 py-2 text-xs font-semibold"
                            disabled={pending}
                            onClick={() =>
                              void submit(
                                fetch(
                                  `/api/businesses/${businessId}/evidence/proposals/${proposal.id}`,
                                  {
                                    method: "POST",
                                    headers: {
                                      "Content-Type": "application/json",
                                    },
                                    body: JSON.stringify({
                                      decision: "ignore",
                                    }),
                                  },
                                ),
                                "Proposal ignored.",
                              )
                            }
                            type="button"
                          >
                            Ignore
                          </button>
                        </div>
                      ) : null}
                    </div>
                  ))}
                </div>
              ) : null}
            </article>
          ))
        )}
      </div>
    </section>
  );
}
