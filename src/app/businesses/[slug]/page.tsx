import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { CSSProperties } from "react";

import {
  allProfileThemeCapabilities,
  compileProfileTheme,
  defaultProfileTheme,
  profileThemeInputSchema,
} from "@/modules/commercial-profile-theme/profile-theme";
import { findPublicPassportBySlug } from "@/modules/passports/public-passport-service";

export default async function PublicPassportPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const passport = await findPublicPassportBySlug(slug);
  if (!passport) notFound();
  const location = [
    passport.business.city,
    passport.business.state,
    passport.business.country,
  ]
    .filter(Boolean)
    .join(", ");
  const parsedTheme = profileThemeInputSchema.safeParse(
    passport.overview?.presentationTheme,
  );
  const compiledTheme = compileProfileTheme(
    parsedTheme.success ? parsedTheme.data : defaultProfileTheme,
    new Set(allProfileThemeCapabilities),
  );
  const publicVariables = {
    ...compiledTheme.cssVariables,
    "--accent": compiledTheme.cssVariables["--cp-brand-action"],
    "--accent-soft": compiledTheme.cssVariables["--cp-brand-soft"],
    "--surface": compiledTheme.cssVariables["--cp-canvas"],
    "--line": compiledTheme.cssVariables["--cp-line"],
    "--ink": compiledTheme.cssVariables["--cp-ink"],
  } as CSSProperties;
  return (
    <main
      className="min-h-screen bg-[var(--surface)] text-[var(--ink)]"
      data-card-shape={
        parsedTheme.success ? parsedTheme.data.cardShape : "SOFT"
      }
      style={publicVariables}
    >
      <div className="mx-auto max-w-6xl px-4 py-4 sm:px-6">
        <header className="flex items-center justify-between border-b border-[var(--line)] pb-3">
          <Link
            className="text-sm font-semibold tracking-[0.12em] uppercase"
            href="/"
          >
            Business Graph
          </Link>
          <span className="rounded-full bg-[var(--accent-soft)] px-3 py-1 text-xs font-semibold text-[var(--accent)]">
            Owner-approved Commercial Profile
          </span>
        </header>
        <section className="grid gap-6 py-8 lg:grid-cols-[1fr_240px]">
          <div>
            <p className="text-sm font-semibold text-[var(--accent)]">
              {[passport.business.businessType, passport.business.industry]
                .filter(Boolean)
                .join(" · ")}
            </p>
            <h1 className="mt-2 text-4xl font-semibold tracking-[-0.045em] sm:text-6xl">
              {passport.business.displayName}
            </h1>
            {passport.overview?.headline ? (
              <p className="mt-4 max-w-3xl text-xl leading-8">
                {passport.overview.headline}
              </p>
            ) : null}
            {passport.overview?.summary ? (
              <p className="mt-3 max-w-3xl leading-6 text-[var(--muted)]">
                {passport.overview.summary}
              </p>
            ) : null}
            <div className="mt-4 flex flex-wrap gap-2 text-sm text-[var(--muted)]">
              {location ? <span>{location}</span> : null}
              {passport.overview?.websiteUrl ? (
                <a
                  className="font-semibold text-[var(--accent)] underline"
                  href={passport.overview.websiteUrl}
                  rel="noreferrer"
                  target="_blank"
                >
                  Company website
                </a>
              ) : null}
            </div>
          </div>
          <aside className="rounded-2xl border border-[var(--line)] bg-white p-4 text-center">
            <Image
              alt={`QR code for ${passport.business.displayName}`}
              className="mx-auto"
              height={220}
              src={`/businesses/${slug}/qr`}
              unoptimized
              width={220}
            />
            <p className="mt-3 text-sm font-semibold">
              Share this Commercial Profile
            </p>
            <p className="mt-1 text-xs text-[var(--muted)]">
              Reusable during and between exhibitions
            </p>
          </aside>
        </section>
        <PublicSection
          title="Capabilities"
          empty="No public capabilities have been approved."
          hasItems={passport.capabilities.length > 0}
        >
          {passport.capabilities.map((capability) => (
            <article
              className="rounded-2xl border border-[var(--line)] bg-white p-5"
              key={capability.name}
            >
              <h3 className="text-lg font-semibold">{capability.name}</h3>
              {capability.description ? (
                <p className="mt-2 text-sm leading-6 text-[var(--muted)]">
                  {capability.description}
                </p>
              ) : null}
              {capability.capacityStatement ? (
                <p className="mt-3 text-sm font-medium">
                  Scale: {capability.capacityStatement}
                </p>
              ) : null}
            </article>
          ))}
        </PublicSection>
        <PublicSection
          title="Products and services"
          empty="No public products or services have been approved."
          hasItems={passport.productsOrServices.length > 0}
        >
          {passport.productsOrServices.map((item) => (
            <article
              className="rounded-2xl border border-[var(--line)] bg-white p-5"
              key={`${item.type}-${item.name}`}
            >
              <p className="text-xs font-semibold tracking-[0.1em] text-[var(--accent)] uppercase">
                {item.type.toLowerCase()}
              </p>
              <h3 className="mt-1 text-lg font-semibold">{item.name}</h3>
              {item.description ? (
                <p className="mt-2 text-sm leading-6 text-[var(--muted)]">
                  {item.description}
                </p>
              ) : null}
            </article>
          ))}
        </PublicSection>
        {passport.offers.length || passport.requirements.length ? (
          <section className="grid gap-8 border-t border-[var(--line)] py-10 lg:grid-cols-2">
            <IntentList title="Current offers" items={passport.offers} />
            <IntentList
              title="Current requirements"
              items={passport.requirements}
            />
          </section>
        ) : null}
        <footer className="border-t border-[var(--line)] py-6 text-xs text-[var(--muted)]">
          Last owner review:{" "}
          {passport.lastReviewedAt?.toLocaleDateString("en-IN") ??
            "not recorded"}
          . Only approved public information is shown.
        </footer>
      </div>
    </main>
  );
}

function PublicSection({
  title,
  empty,
  hasItems,
  children,
}: {
  title: string;
  empty: string;
  hasItems: boolean;
  children: React.ReactNode;
}) {
  return (
    <section className="border-t border-[var(--line)] py-7">
      <h2 className="text-xl font-semibold">{title}</h2>
      {hasItems ? (
        <div className="mt-4 grid gap-3 md:grid-cols-2">{children}</div>
      ) : (
        <p className="mt-3 text-sm text-[var(--muted)]">{empty}</p>
      )}
    </section>
  );
}

function IntentList({
  title,
  items,
}: {
  title: string;
  items: Array<{ type: string; description: string; geography: string | null }>;
}) {
  return (
    <div>
      <h2 className="text-2xl font-semibold">{title}</h2>
      <ul className="mt-4 space-y-3">
        {items.map((item, index) => (
          <li
            className="rounded-2xl border border-[var(--line)] bg-white p-5"
            key={`${item.type}-${index}`}
          >
            <p className="font-semibold">{item.type}</p>
            <p className="mt-1 text-sm text-[var(--muted)]">
              {item.description}
            </p>
            {item.geography ? (
              <p className="mt-2 text-xs">Geography: {item.geography}</p>
            ) : null}
          </li>
        ))}
      </ul>
    </div>
  );
}
