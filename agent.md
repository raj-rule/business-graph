# Business Graph

## Product Goal

Build and validate a reusable Commercial Profile and commercial relationship platform for Indian companies.

A company creates and controls its Commercial Profile once. The Commercial Profile remains useful before, during, and after exhibitions, and when the company is not participating in an event. Other companies can discover it, evaluate capabilities and commercial intent, submit structured opportunities, exchange information with consent, and manage the resulting relationship.

The product succeeds when it creates more commercial value than static websites, catalogues, directories, exchanged business cards, or event-only lead scanners.

## Core Product Thesis

Business Graph is not primarily an exhibition platform or lead-tracking application.

- The permanent object is the business and its reusable Commercial Profile.
- A digital exhibition booth is an event-specific projection of that Commercial Profile.
- Exhibitions are the initial go-to-market entry gate because they concentrate companies that are actively investing in visibility, partnerships, and lead generation.
- Search and opportunity workflows remain available between events.
- Lead capture and tracking support the commercial relationship workflow; they are not the product's main differentiation.

The intended lifecycle is:

1. Create or pre-draft a Commercial Profile from existing company material.
2. Let the business correct, approve, and control what is published.
3. Reuse the Commercial Profile across events, direct sharing, and marketplace discovery.
4. Capture structured commercial intent rather than only contact details.
5. Retain consent, context, ownership, and status as the opportunity develops.
6. Build a durable graph of business capabilities, needs, interactions, and relationships.

## Initial Market

- Geography: Delhi NCR.
- Entry channel: B2B exhibitions, associations, industrial communities, and recurring business events.
- Initial users: companies already spending money to exhibit and actively seeking customers, suppliers, distributors, service providers, technology partners, logistics partners, or strategic relationships.
- Initial vertical: one focused industry or recurring exhibition must be selected before field validation.
- A business may act in multiple roles at the same time.

Exhibitions are the first scalable acquisition and activation channel, not the product boundary.

## Market Position

Business Graph is not:

- An IndiaMART or TradeIndia clone centred on product listings and distributor transactions.
- A website, catalogue, or digital business-card builder.
- A general social network.
- A complete CRM.
- A complete exhibition-management, ticketing, registration, or badge platform.
- A public company-rating platform.
- An event-only lead scanner.

Websites explain a company. Directories list a company. Event scanners capture a contact. Business Graph helps another company evaluate the business, understand its capabilities and current intent, request a specific commercial action, and retain the relationship context after the event or introduction ends.

## Primary Users

### Businesses

- Create and control a reusable Commercial Profile.
- Publish capabilities, products, services, evidence, offers, and requirements.
- Mark information public, restricted, or private.
- Reuse the Commercial Profile across events and direct sharing.
- Discover relevant companies and commercial requirements.
- Receive, qualify, assign, and manage structured opportunities.
- Preserve the context and consent behind each relationship.

### Buyers, Partners, and Visitors

- Search businesses by capability, industry, location, business type, evidence, and current intent.
- Compare relevant businesses.
- Request quotes, samples, meetings, introductions, documents, partnerships, supplier discussions, distributor discussions, or contact access.
- Save and revisit businesses after an event.
- Control the information shared with a business.

### Organisers and Associations

- Import exhibitor data and connect it to reusable Commercial Profiles.
- Publish event-specific digital halls without creating duplicate company identities.
- Reduce repeated exhibitor onboarding.
- Provide QR-enabled discovery and consent-based lead capture.
- Access event engagement, exhibitor adoption, and unmet-demand analytics.
- Offer exhibitors value before, during, and after an event.

## Product Invariants

These rules must not be broken by implementation shortcuts:

1. `Business` is global and permanent. It must not be owned by an event.
2. `CommercialProfile` is reusable. An event booth references it and adds only typed, allowlisted event-presentation fields; it does not duplicate or generically override the full profile. The current M1/M2 database identifier `BusinessPassport` is a legacy implementation name to be migrated deliberately during Milestone 2.5.
3. A business can hold multiple commercial roles.
4. AI-extracted content is always a draft until an authorised business owner approves it.
5. Uploaded documents are private by default.
6. Restricted information requires an explicit access record, visitor consent, or another reviewed processing basis that permits the exact use.
7. Contact details are never forced public.
8. Every opportunity retains source, intent, a reviewed processing basis, any applicable consent, owner, and status history.
9. Trust cannot be purchased as a decorative badge. Paid verification must fund real verification work.
10. Search ranking must not disguise paid placement as trust or relevance.

## Full Prototype Objective

Deliver the complete stated prototype progressively. Early field use begins when the core workflow is reliable; remaining features continue toward a full pilot-ready v1.

The complete prototype must allow real users to:

- Create, approve, and reuse a Commercial Profile.
- Participate in an event without recreating company information.
- Discover and evaluate businesses.
- Capture or submit structured commercial intent.
- Manage opportunities and consent.
- Measure engagement and follow-up.

The project is complete only when every feature in the Prototype Scope is implemented and passes its acceptance criteria. Progressive releases change sequencing, not final scope.

## Prototype Scope

### Identity and Access

- Email magic-link authentication.
- Organisation accounts for companies, event organisers, and associations.
- A searchable Business and Commercial Profile link to one organisation account without forcing organiser-only accounts into public search.
- Organisation membership, invitations, scoped role assignments, and access control.
- Low-friction visitor contact subjects that can later link to a verified user and organisation without rewriting request or consent history.
- Server-enforced authorisation for every private operation.

### Commercial Profile

- Commercial Profile creation and editing.
- Public, restricted, and private visibility controls.
- Website, brochure, catalogue, and document upload.
- Assisted extraction into a structured draft.
- Mandatory owner review and approval before publication.
- Capabilities, products, services, offers, and requirements.
- Evidence documents, evidence type, verification state, and freshness indicators.
- Shareable Commercial Profile URL and QR code.
- Commercial Profile revision and audit history.

### Discovery and Marketplace

- Public company and capability search.
- Practical filters for industry, location, business type, capability, commercial role, evidence, offer, requirement, and freshness.
- Business comparison and saved businesses.
- Discovery outside event participation.
- One curated digital exhibition hall built as a view of reusable Commercial Profiles.

### Commercial Opportunities

- Structured requests for quote, sample, meeting, supplier discussion, distributor discussion, partnership, documents, introduction, and contact access.
- Booth lead capture through QR, manual entry, or visitor-submitted intent.
- Qualification fields, notes, priority, ownership, and follow-up date.
- Business request inbox and status history.
- Consent-based contact disclosure.
- Relationship history that remains available after the event.

### Organiser Operations

- CSV exhibitor import and export.
- Match imported exhibitors to existing businesses before creating new ones.
- Event participation and digital booth configuration.
- Basic organiser dashboard.
- Exhibitor onboarding, Commercial Profile approval, engagement, request, and response analytics.

### Experience and Reliability

- Mobile-first responsive interface.
- Fast booth workflow suitable for poor event connectivity.
- Retry-safe form submission and lead capture.
- Clear loading, empty, offline, error, restricted, and success states.
- Audit logging for profile, visibility, consent, document-access, and request-status changes.

## Explicit Exclusions

Do not build during this prototype:

- Native mobile applications.
- Ticketing, badges, floor maps, or visitor registration.
- Payments, escrow, credit, insurance, financing, or logistics execution.
- Full CRM functionality.
- Automated WhatsApp campaigns.
- Public reviews or negative ratings.
- Financial statement publishing.
- Compliance or legal advisory services.
- Opaque or autonomous matchmaking.
- Large third-party integration libraries.
- Customer-specific features without reusable validation value.

## Go-To-Market and Validation Sequence

### Stage 0: Booth Discovery

Before visiting a selected exhibition:

- Pre-draft Commercial Profiles from public company material.
- Prepare working digital booth pages and QR codes.
- Prepare an honest demonstration using clearly labelled sample opportunity data.

At each booth:

1. Show the company its pre-drafted Commercial Profile.
2. Ask what is wrong, missing, sensitive, or outdated.
3. Observe how the company currently captures visitors and follows up.
4. Demonstrate how structured intent and relationship context are retained.
5. Ask for a real commitment: claim the Commercial Profile, provide corrections, test the workflow, share permitted material, introduce the organiser, or pay for a pilot.

Proposed Stage 0 gate:

- Visit 25 relevant booths.
- Complete at least 15 full conversations.
- At least 10 companies confirm that the Commercial Profile becomes accurate after minor corrections.
- At least eight agree to claim or approve a Commercial Profile.
- At least five agree to test the workflow with real event interactions.
- At least three provide material or access for a follow-up trial.
- At least one pays, deposits, signs a pilot letter, or introduces an organiser.

Polite comments such as “interesting” or “good idea” do not count as demand evidence.

### Stage 1: Assisted Live Trial

- Use participating exhibitors' actual booth traffic.
- Let visitors scan a QR code, view the Commercial Profile, and submit contact information and intent with consent.
- Let exhibitors record manual or scanned contacts when visitor registration data is unavailable.
- Require exhibitors to qualify and follow up on real opportunities.
- Observe usage without coaching wherever possible.

### Stage 2: Organiser Pilot

- Import a complete exhibitor group.
- Reuse existing Commercial Profiles and pre-draft missing ones.
- Launch the event hall, organiser dashboard, and event analytics.
- Measure onboarding effort, exhibitor adoption, engagement, requests, response time, and post-event continuation.
- Seek a paid repeat deployment or formal pilot commitment.

### Stage 3: Marketplace Validation

Marketplace conversion is evaluated only after enough relevant supply exists in one geography and industry, or an organiser provides meaningful visitor distribution.

- Measure search-to-profile conversion.
- Measure profile-to-request conversion.
- Measure response and relationship progression.
- Measure discovery and requests when no event is active.
- Measure repeat company and buyer usage between events.

## Analytics

Track events that support a product or commercial decision:

- Commercial Profile draft created, reviewed, corrected, approved, published, and refreshed.
- Time and support effort required for each onboarding stage.
- Search appearance, search click, profile view, comparison, save, and QR scan.
- Capability, evidence, product, offer, and requirement engagement.
- Opportunity type, source, event, consent, owner, acceptance, response time, status, and reported outcome.
- Event participation, booth activation, exhibitor adoption, and organiser import errors.
- Unmet search demand and frequently requested capabilities.
- Usage and relationship activity between events.

Do not claim that a deal closed unless a participant reports it. Do not present vanity metrics without the decision they inform.

## Trust, Privacy, and Contact Policy

- Businesses own and control their information.
- Platform operators use separate scoped, expiring grants. Platform authority never comes from customer organisation membership and never grants silent access to private business documents.
- Show when information was updated and who approved it.
- Distinguish self-declared, document-supported, identity-checked, and organiser-confirmed claims.
- Do not publish unapproved revenue, financial, certification, or compliance claims.
- Use private object storage and expiring links for restricted documents.
- Store protected business identifiers as encrypted values with separate keyed lookup fingerprints; never expose their plaintext through logs, analytics, URLs, or search.
- Keep consent purpose, parties, fields disclosed, source, timestamp, and revocation state.
- Verify a visitor-controlled channel before linking an existing account. Staff-entered contact data remains provisional and cannot create consent, claim a company, or authorise marketing.
- Provide deletion, export, retention, and access-revocation controls through a staged deletion process.
- A deletion request immediately unpublishes the business, revokes access, blocks new requests, and archives active relationships.
- Purge uploaded documents, extracted text, contact details, and other personal data after the configured retention period unless a recorded legal hold applies.
- Preserve only minimal tombstone identifiers, anonymised relationship references, and redacted security or consent events required to keep historical records consistent.
- Deletion must be resumable, idempotent, auditable, and produce a completion report. Final retention periods require qualified Indian legal review.
- Organisation closure is separate from Business deletion: owned events must transfer or archive, linked Businesses must transfer or complete staged deletion, and participating companies are never deleted with the organiser.
- Users may continue conversations through phone, email, or WhatsApp while Business Graph retains the original opportunity context, reviewed processing basis, and any applicable consent record.
- Obtain qualified Indian legal review in stages: baseline public-source, claim, retention, privacy-notice, and transactional-invitation rules before R0 field use; production-document and visitor-data rules before those data types enter R1 or later releases.

## Commercial Boundaries

### Free

- Basic Commercial Profile.
- Basic event participation.
- Public search visibility.
- QR and shareable profile.
- Limited structured requests.
- Basic opportunity inbox.
- Permission-based contact handoff.

### Paid

- Team workflow and assignments.
- Advanced opportunity management and analytics.
- Private document rooms and controlled disclosure.
- Additional media, capabilities, and presentation options.
- Human verification work.
- Integrations and exports.
- Event and association administration.
- Premium presentation that does not manipulate trust or organic relevance.

Pricing remains a validation question. The field trial must test whether the first payer is an exhibitor, organiser, association, or sponsor.

## Architecture Direction

- Package manager: pnpm only.
- Application: Next.js with TypeScript.
- Architecture: modular monolith.
- Database: PostgreSQL.
- ORM: Prisma, with SQL migrations for PostgreSQL search indexes and database features that are not represented cleanly by the ORM.
- File storage: private S3-compatible object storage.
- Search: PostgreSQL full-text search plus trigram indexes for the prototype.
- Background processing: PostgreSQL-backed jobs before adding an external queue.
- Authentication: email magic links.
- Deployment: one application codebase and container image with separate web and worker process types, one PostgreSQL database, and private object storage.
- Initial imports: CSV only.

The detailed module boundaries, data model, releases, tests, and acceptance gates are defined in `PROTOTYPE_DEVELOPMENT_PLAN.md`.

## Engineering Rules

- Connect every feature to a prototype assumption or required product invariant.
- Read existing code and documentation before editing.
- Follow established repository patterns.
- Do not create generic abstractions without proven duplication.
- Never publish extracted claims without authorised approval.
- Enforce authorisation and visibility on the server, not only in the interface.
- Treat uploads and extracted text as private by default.
- Validate all external input.
- Make CSV imports and background jobs retry-safe and idempotent.
- Add tests for permissions, consent, visibility, document access, extraction approval, event projection, and opportunity status changes.
- Preserve user changes and unrelated work.
- Use `apply_patch` for manual source edits.
- Do not add a second package manager.

## Required Commands After Scaffolding

- Lint a file: `pnpm exec eslint <file>`
- Test a file: `pnpm exec vitest run <test-file>`
- Typecheck project: `pnpm typecheck`
- Run development server: `pnpm dev`
- Run full validation: `pnpm lint && pnpm typecheck && pnpm test`

Update this section if the scaffold defines different scripts.

## Commit Attribution

Commits created by an automated coding agent must include:

`Co-Authored-By: <agent model name and attribution byline>`

## Current Priority

Build the Commercial Profile-first foundation and a reliable booth-discovery demonstration without turning the event into the root product entity.

The immediate objective is to obtain behavioural evidence from real exhibiting companies while preserving the architecture required for a permanent cross-event business network.
