# Business Graph

Business Graph is a Commercial Profile-first relationship platform. A company creates and controls one reusable Commercial Profile, uses it across exhibitions and direct discovery, receives structured commercial opportunities, and preserves relationship context after the event ends.

The full product definition is in `agent.md`. Engineering scope and sequencing are in `PROTOTYPE_DEVELOPMENT_PLAN.md`.

## Current State

Milestones 0 and 1 plus the local/fake-provider Milestone 2 ingestion workflow are implemented:

- Next.js App Router with TypeScript and Tailwind CSS
- PostgreSQL and Prisma 7 schema foundation
- modular `src/modules` and infrastructure `src/lib` boundaries
- liveness and database-readiness endpoints
- structured privacy-safe logger
- private filesystem storage behind a typed adapter
- leased PostgreSQL jobs with retry, backoff, and dead-letter handling
- Vitest, Playwright, ESLint, Prettier, and CI
- initial Organisation, membership, Business, protected identifier, and platform-operator schema
- generated and applied `foundation` migration with an idempotent development seed
- opaque, single-use email magic links and hashed server sessions
- database-backed authentication and claim throttling
- typed organisation and platform-operator authorisation boundaries
- corporate-domain, existing-owner, and manual-review Business claim policy
- verified user privacy-request intake
- typed Commercial Profile editor for overview, capabilities, products, services, offers, and requirements
- immutable checksummed approval revisions with separate publication
- allowlisted public Commercial Profile projection, stable URL, and generated QR code
- revision and rollback-draft workflow with protected audit events
- private website and demonstration-document intake with quotas and throttling
- HTTPS website ingestion with private-network and redirect protection
- fake malware scanning, text extraction, structured proposals, and conflict states
- field-level provenance, confidence, source excerpts, and mobile owner decisions
- draft-only proposal acceptance; extraction has no publication path

Real email delivery, production object storage/scanning/extraction providers, PDF text extraction, membership invitations, operator administration screens, search, opportunities, events, and dashboards are not implemented yet. The fake email provider exposes a development-only sign-in link in the interface. The R0 field gate remains closed until the approvals in `docs/R0_FIELD_RELEASE_CHECKLIST.md` are completed.

## Requirements

- Node.js 22 or newer
- pnpm 11.9
- Docker Desktop for local PostgreSQL

## Local Setup

```powershell
pnpm.cmd install
docker compose up -d postgres
pnpm.cmd db:generate
pnpm.cmd db:deploy
pnpm.cmd db:seed
pnpm.cmd dev
pnpm.cmd worker
```

Open `http://localhost:3000`. Liveness is at `/api/health`; database readiness is at `/api/ready`.

## Verification

```powershell
pnpm.cmd format:check
pnpm.cmd lint
pnpm.cmd typecheck
pnpm.cmd test
pnpm.cmd db:validate
pnpm.cmd build
```

Playwright browsers are installed separately when browser tests are needed:

```powershell
pnpm.cmd exec playwright install chromium
pnpm.cmd test:e2e
```

## Safety Defaults

- `.env.local` is ignored and contains development-only values.
- Private document ingestion is disabled by `ALLOW_PRODUCTION_DOCUMENTS=false`.
- Enabling real documents also requires `PROVIDER_PROCESSING_APPROVED=true`; either switch alone has no effect.
- Demonstration uploads are visibly labelled, private, and allowed to exercise the local workflow while that gate is closed.
- Email and extraction use fake providers.
- Magic-link responses never reveal whether an account already exists. The raw token is never stored.
- Public Commercial Profile queries select only approved PUBLIC fields and never load drafts, contacts, identifiers, or restricted/private content.
- No platform-operator grant is seeded.
- Dependency build scripts are deny-by-default and explicitly allowlisted in `pnpm-workspace.yaml`.
- The development seed refuses to run when `NODE_ENV=production`.

## Project Boundaries

- `src/app`: thin routes and page composition
- `src/modules`: domain schemas, policies, services, repositories, and tests
- `src/lib`: database, storage, jobs, security, email, and observability infrastructure
- `prisma`: schema, migrations, and development seed
- `tests`: integration, contract, browser, security, operations, and performance suites
