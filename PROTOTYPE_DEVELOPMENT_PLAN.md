# Business Graph Prototype Development Plan

Status: Ready for prototype development  
Date: 2026-07-18  
Product brief: `agent.md`

## 1. Outcome

Build the complete Commercial Profile-first prototype described in `agent.md` and release it progressively to real companies.

The system must treat a company as a permanent network entity. Exhibitions are the first go-to-market channel and an event-specific activation context. They must never become the parent of the business identity.

The complete prototype is successful when a company can create or approve one reusable Commercial Profile, participate in multiple contexts without re-entering its information, remain discoverable between events, receive structured commercial opportunities, and manage the resulting relationships with clear consent and history.

### 1.1 Current Workspace State

The workspace currently contains the reviewed product brief and planning artifacts only. No application scaffold, schema, migrations, routes, provider integrations, or automated tests exist yet. Engineering starts at Milestone 0 and must not assume legacy application behavior or production data migration beyond the migration harness required for future releases.

## 2. Settled Decisions

These decisions are not open during scaffolding:

1. Product architecture is Commercial Profile-first.
2. Exhibitions are the initial go-to-market entry gate, not the product boundary.
3. Full requested scope is preserved.
4. Delivery is progressive so real users can enter before every feature is finished.
5. The application is a modular monolith.
6. The web experience is mobile-first and does not require an app installation.
7. A global `Business` record owns one reusable Commercial Profile. The M1/M2 database identifier `BusinessPassport` is a legacy implementation name; M2.5 will rename application/domain types while preserving migration safety.
8. An `EventParticipant` references a business and exposes an event projection of approved Commercial Profile data.
9. Extracted claims remain private drafts until an authorised owner approves them.
10. Uploaded documents are private by default.
11. PostgreSQL is the database and prototype search engine.
12. Private S3-compatible object storage holds uploads.
13. Email magic links are the first authentication method.
14. CSV is the only required external import format.
15. No payments, ticketing, badges, floor maps, visitor registration, full CRM, or automated WhatsApp campaigns are included.

## 3. Delivery Strategy

The work is divided into four usable releases. A release gate authorises field use; it does not remove later scope.

| Release | Purpose | Target state |
|---|---|---|
| R0: Booth Discovery | Validate the Commercial Profile conversation with exhibitors | Pre-drafted Commercial Profile, owner review, public profile, QR, and honest opportunity demonstration |
| R1: Assisted Live Trial | Process real booth interactions | Visitor intent, manual lead capture, consent, inbox, status, basic analytics, and retry-safe mobile flow |
| R2: Organiser Pilot | Onboard a complete event cohort | CSV import, business matching, event hall, exhibitor activation, organiser dashboard, team workflow, and event reporting |
| R3: Complete Prototype | Deliver every feature in `agent.md` | Full visibility, evidence, private documents, cross-event search, comparison, offers, requirements, advanced request workflow, and between-event analytics |

## 4. Primary Workflows

### 4.1 Pre-Draft and Approve a Passport

1. An operator creates or selects a provisional business record without assigning ownership.
2. The operator provides a website, brochure, catalogue, or private document.
3. The system stores the source privately and creates an extraction job.
4. Extracted fields are validated against a strict schema.
5. Every proposed field retains source provenance and extraction confidence.
6. A proposed business representative receives a magic-link invitation and completes the applicable claim-verification path.
7. The owner reviews changes as add, replace, or ignore operations.
8. The owner controls visibility and approves selected claims.
9. The system creates an immutable Passport revision and updates the public projection.
10. Search indexing runs only against approved public data.

### 4.2 Reuse a Passport in an Event

1. An organiser imports an exhibitor list or adds a participant manually.
2. The system attempts to match each row to an existing business.
3. Low-confidence matches require human review; the system must not silently merge businesses.
4. An `EventParticipant` links the event and business.
5. The event booth displays approved Passport data plus typed, allowlisted event-presentation fields.
6. Event presentation never overwrites the global Passport.
7. The business receives a stable booth URL and QR code.

### 4.3 Visitor Submits Commercial Intent

1. A visitor opens a Passport from search, direct sharing, or an event QR code.
2. The visitor selects an action: quote, sample, meeting, supplier, distributor, partnership, introduction, document, or contact access.
3. The interface explains what contact fields and intent data will be shared.
4. The visitor enters or confirms a contact channel. The response remains generic until channel control is verified so the form cannot reveal whether an account exists.
5. After verification, an existing user is prompted to sign in and a new visitor may continue through a lightweight contact subject without completing company registration.
6. The visitor consents and submits.
7. The server creates the consent record and business request against the stable contact subject in one transaction.
8. The receiving business sees the request source, context, requested action, and permitted contact information.
9. Notifications are queued after the transaction commits.

### 4.4 Exhibitor Captures a Booth Interaction

1. An authorised organisation member opens the mobile capture screen.
2. The member scans a Business Graph QR code or enters the visitor manually.
3. The member records interest, notes, priority, and follow-up action.
4. The visitor confirms disclosure when the visitor is entering their own details.
5. Staff-entered information creates or references a provisional contact subject and never records visitor consent on the visitor's behalf.
6. If policy permits a transactional follow-up, the platform sends one generic interaction invitation that asks the visitor to verify the channel, sign in if recognised, or register and link or claim their company. It does not subscribe the visitor to marketing.
7. If connectivity fails, the client encrypts the submission locally with an idempotency key and an expiry timestamp.
8. The client retries without creating duplicates.
9. The interaction appears in the opportunity inbox with its verified or provisional identity state visible.

The offline queue uses IndexedDB only for encrypted payloads. A non-exportable Web Crypto key protects the local queue, queued personal data expires within 24 hours, and successful synchronisation or logout purges it. The queue cannot contain document attachments. The interface shows pending and failed items and provides a local-data deletion action. Shared-device mode disables persistent offline storage unless an authorised user explicitly enables it after seeing the privacy warning.

### 4.5 Manage an Opportunity

1. An authorised organisation member acknowledges a request.
2. An owner or administrator assigns it.
3. The assignee changes status and records notes or next action.
4. The platform records every status transition with actor and timestamp.
5. Contact access follows the original consent and any later grant.
6. Either party may report a meeting, quote, sample, or outcome.
7. The platform never infers that a deal closed.

### 4.6 Discover a Business Between Events

1. A user searches by capability, industry, location, role, offer, requirement, evidence, or freshness.
2. Search returns only approved public information.
3. The user views, saves, or compares businesses.
4. The user submits a structured request without requiring an active event.
5. Analytics attribute the opportunity to marketplace discovery rather than an event.

## 5. Technical Architecture

```mermaid
flowchart LR
    U["Businesses, visitors, organisers"] --> W["Next.js web application"]
    W --> A["Authentication and authorisation"]
    W --> M["Domain modules"]
    M --> P[("PostgreSQL")]
    M --> S["Private S3-compatible storage"]
    M --> J["PostgreSQL-backed jobs"]
    J --> X["Extraction and indexing workers"]
    M --> E["Transactional email provider"]
    M --> O["Structured analytics and audit events"]
```

### 5.1 Application Stack

- Runtime: supported Node.js LTS.
- Package manager: pnpm.
- Framework: Next.js with TypeScript and App Router.
- Styling: Tailwind CSS with accessible component primitives.
- Runtime validation: Zod schemas at every external input boundary.
- Database: PostgreSQL.
- ORM: Prisma.
- Database extensions: `pg_trgm`; PostgreSQL full-text search configuration selected for the initial English-language corpus.
- Search query layer: a dedicated repository using reviewed Prisma TypedSQL or parameterised raw SQL; do not enable Prisma's preview PostgreSQL full-text-search client API.
- Object storage: S3-compatible private bucket with expiring signed access.
- Unit and integration tests: Vitest.
- Component tests: Testing Library where interaction logic warrants it.
- End-to-end tests: Playwright.
- Email: provider adapter behind a small application interface.
- Deployment: one application codebase and container image deployed as separate web and worker process types, plus managed PostgreSQL and private object storage.

Versions must be pinned in `pnpm-lock.yaml`. Scaffolding must use current stable releases and record the exact versions in the repository README.

### 5.2 Repository Shape

```text
src/
  app/                         Next.js routes and page composition
  modules/
    auth/
    businesses/
    passports/
    ingestion/
    evidence/
    search/
    events/
    opportunities/
    consent/
    relationships/
    analytics/
    imports/
    notifications/
  components/                  Shared presentation components only
  lib/
    authorization/
    db/
    storage/
    jobs/
    email/
    security/
    observability/
prisma/
  schema.prisma
  migrations/
tests/
  e2e/
  fixtures/
```

Each domain module owns its schemas, service functions, domain policy rules, repository queries, and tests. All protected operations pass through the shared typed authorisation contract. Route handlers may call domain services but must not contain business or authorisation rules.

### 5.3 Modular Monolith Rules

- No microservices during the prototype.
- The web and worker process types use the same repository, image, domain modules, migrations, and release version.
- The web process serves Next.js requests and creates transactional job rows; it does not execute long-running extraction, import, indexing, malware-scanning, or notification work.
- The worker claims PostgreSQL job rows using transactional row locking, bounded concurrency, leases, heartbeats for long tasks, retry limits, exponential backoff, and a dead-letter state.
- Every job payload carries a type, schema version, idempotency key, attempt count, next-attempt timestamp, and trace or source reference.
- A graceful worker shutdown stops claiming new work, completes or releases leased work within the deployment drain window, and leaves unfinished jobs retryable.
- Modules communicate through typed service functions and explicit events.
- Database tables may share one PostgreSQL instance, but cross-module writes require a domain service.
- External providers sit behind typed adapters. Every adapter has an executable behavioural contract run against both its local fake and the provider sandbox or emulator.
- Adapter contracts cover successful calls, authentication, timeouts, malformed responses, rate limits, duplicate callbacks, partial failures, idempotency, and retry classification. Sanitised provider responses may be stored as deterministic fixtures; secrets and customer data may not.
- Background actions use an outbox or job row created in the same transaction as the triggering state change.
- Do not introduce a generic event bus until at least two modules need the same event semantics.

## 6. Domain Model

### 6.1 Identity and Membership

#### `User`

- `id`
- `email`
- `name`
- `emailVerifiedAt`
- timestamps

#### `PlatformOperatorGrant`

- `userId`
- role: support, verification, privacy, platform_admin
- explicit action and geography or event scopes where applicable
- state: active, suspended, expired, revoked
- issued by, issued at, expires at, revoked by, revoked at, and reason
- last step-up authentication timestamp is evaluated from the session, not stored as permanent authority

Platform authority is separate from `OrganisationMembership`. A platform grant never silently adds the operator to a customer organisation, permits business impersonation, or grants private-document access. Support views expose only the minimum fields required for the granted action.

#### `PlatformActionApproval`

- requested action, target type and ID, safe reason, requester, and request timestamp
- required approver role and approval expiry
- state: pending, approved, rejected, expired, executed
- approver, decision timestamp, and execution audit reference

The same operator cannot both request and approve a two-person action. Business canonicalisation with ownership conflicts, manual ownership transfer, legal-hold creation or release, deletion override, and operator-grant escalation require a second qualified operator during the prototype.

#### `Organisation`

- `id`
- legal or operating name
- kind: company, association, other
- status: active, suspended, deleted
- timestamps

`Organisation` is the tenancy and membership root. Any organisation may operate events when authorised. Organiser status is a capability, not a separate polymorphic owner type. An organisation does not become publicly searchable merely because it operates an event.

#### `OrganisationMembership`

- `organisationId`
- `userId`
- state: invited, active, revoked
- invitation, activation, and revocation timestamps

#### `OrganisationRoleAssignment`

- `organisationMembershipId`
- role: owner, admin, passport_editor, opportunity_manager, event_manager, analyst, viewer
- scope type: organisation or event
- optional scope ID required for event scope
- assigned by, assigned at, expires at, revoked by, and revoked at

A user can hold multiple role assignments in one organisation. Event-scoped assignments cannot access other events. Owner and admin roles remain distinct from platform-operator grants.

#### `Business`

- `id`
- unique `organisationId`
- `legalName`
- `displayName`
- `slug`
- `websiteDomain`
- `businessType`
- `industry`
- `city`, `state`, `country`
- `status`: draft, active, suspended, deleted
- timestamps

#### `BusinessIdentifier`

Stores optional identifiers separately from the public Passport.

- `businessId`
- `type`
- `normalisationVersion`
- encrypted `valueCiphertext`
- `encryptionKeyVersion`
- keyed `lookupFingerprint`
- `verificationState`
- `visibility`

Each identifier type has one versioned normalisation function. The service normalises the submitted value, encrypts the value for authorised retrieval, and computes an HMAC fingerprint for exact matching and duplicate detection. The HMAC secret is distinct from the encryption key. Plaintext identifiers never appear in logs, analytics, URLs, exports without an explicit authorised field selection, or search indexes.

Encryption keys and HMAC secrets are versioned and rotatable. Rotation jobs are resumable and retain the old key only for the controlled migration window. Revealing a protected identifier requires current organisation membership, the relevant customer capability, recent step-up authentication, an audit event, and a response that prevents intermediary caching. Platform operators never receive plaintext identifier values.

Platform verification uses masked values, keyed fingerprints, a value freshly supplied by an authorised business representative, public-registry data, or provider verification outcomes. A manual case that genuinely requires operator plaintext access is unsupported in the prototype and must wait for a separately approved secure-review workflow.

#### `BusinessAlias`

- alias business ID and canonical business ID
- reason and reviewer
- state: proposed, active, reversed
- activated and reversed timestamps
- immutable resolution audit reference

Duplicate resolution is non-destructive during the prototype. A reviewer selects the canonical business and receives a preview of affected owners, claims, Passports, identifiers, event participation, requests, documents, relationships, URLs, search records, and analytics attribution. Conflicting ownership claims or protected identifiers block activation until resolved.

When activated, public slugs redirect to the canonical Passport, search returns only the canonical business, and new writes resolve the alias to the canonical ID. Historical records retain their original IDs plus canonical resolution so attribution remains auditable. Reversal restores routing after a conflict check; no duplicate row is physically deleted.

#### `BusinessClaim`

- `businessId`
- claimant user and email domain
- method: corporate_domain, organiser_confirmed, manual_review, existing_owner_invite
- confirming organiser organisation, authorised membership, or existing owner where applicable
- evidence references kept private
- state: requested, verification_pending, approved, rejected, disputed, revoked
- reviewer, reason, and timestamps

Claim rules:

- A website-matching corporate-domain email may request the first ownership claim.
- An authorised organiser may confirm a representative for an active exhibitor.
- Free-email addresses, domain mismatches, disputed businesses, and ownership transfers require manual review.
- Existing owners approve later owners unless the account-recovery process applies.
- Ownership transfer requires recent authentication, notice to existing owners, a cooling-off or review period appropriate to the pilot, and a permanent audit record.
- A pre-drafted unclaimed Passport is a private preview. It cannot enter public search or publish sensitive claims until a verified representative approves it.

### 6.2 Passport

#### `BusinessPassport`

- `businessId`
- current approved revision reference
- draft revision reference
- publication state
- completeness score
- last reviewed and next review dates

Only one mutable draft may exist for a Passport at a time. Enforce this with a database constraint or transactionally protected invariant, not an interface-only check.

#### `PassportRevision`

- `passportId`
- revision number
- state: draft, in_review, approved, superseded
- created by and approved by
- approval timestamp
- structured snapshot and checksum generated at approval for immutable audit and export only

Normalized revision-scoped records are the source of truth. The JSON snapshot is never used as an independently editable source and is not the source for public reads or search indexing.

#### `Capability`

- business and revision association
- normalized name and description
- categories and industries served
- capacity or scale statement where approved
- visibility
- freshness date

#### `ProductOrService`

- business and revision association
- type: product or service
- name, description, category
- media references
- visibility
- freshness date

#### `Offer` and `Requirement`

- business association
- type and structured description
- geography
- valid-from and valid-until
- status
- visibility
- optional event association without event ownership

Offers and requirements are time-bound business-owned records with their own change history because they change more frequently than the stable Passport. An approved Passport revision may select which active offers and requirements to display, but rolling back a Passport does not silently reactivate expired commercial intent. Event-specific offers attach to `EventParticipant` and do not overwrite the global records.

#### Revision Approval Transaction

Approval runs as one transaction:

1. Lock the `BusinessPassport` row.
2. Confirm that the submitted draft is still the active draft and the approver still has permission.
3. Validate every normalized revision record and visibility rule.
4. Freeze the draft records and generate the immutable checksummed snapshot.
5. Mark the previous approved revision superseded and advance the approved revision pointer.
6. Clear the active draft pointer.
7. Create the search-index and notification outbox jobs.

Rollback never changes or reactivates an old revision. It clones the selected approved revision into a new mutable draft that must pass the normal approval transaction.

#### `PassportFieldProvenance`

- target entity and field
- source document or URL
- source excerpt location
- extraction confidence
- approval state
- approved by and timestamp

### 6.3 Evidence and Access

#### `EvidenceDocument`

- business and object-storage key
- original filename, media type, size, hash
- evidence type
- malware scan state
- extraction state
- verification state
- metadata visibility
- document visibility, default private
- issued and expiry dates where applicable

#### `DocumentAccessGrant`

- document
- granting business
- recipient user or business
- purpose
- granted and expires timestamps
- revoked timestamp
- related request where applicable

#### `VisibilityRule`

Use a shared enum for entities and sensitive fields:

- `PUBLIC`
- `RESTRICTED`
- `PRIVATE`

Avoid a generic entity-attribute-value model. Typed records carry visibility columns; a small field-visibility map may be used only for stable profile fields that require independent control.

### 6.4 Events

#### `EventOrHall`

- `organiserOrganisationId`
- name, slug, industry, venue, city
- start and end dates
- state: draft, published, archived
- branding and configuration

#### `EventParticipant`

- event and business
- booth number
- participation role
- onboarding state
- event-specific offers
- activated and published timestamps

#### `EventBoothPresentation`

Typed, allowlisted fields only:

- `eventParticipantId`
- event headline and approved promotional summary
- event contact point
- pavilion, booth number, and availability
- selected media ordering
- selected event-specific offers
- field-level visibility where supported
- edit source, approval state, approved by, and timestamps

Organisers may directly edit event logistics such as pavilion and booth number. Businesses approve promotional text, contact selection, media ordering, and offers. Unknown fields are rejected. The schema cannot override global capabilities, evidence, verification state, restricted data, or any other Passport claim.

Invariant: deleting or archiving an event must not delete the business or Passport.

#### `ImportJob` and `ImportRow`

- source file
- schema mapping
- status and counts
- row-level validation errors
- proposed business match and confidence
- reviewer decision
- idempotency key

The import review may create a duplicate candidate but cannot activate a `BusinessAlias` automatically.

### 6.5 Opportunities, Consent, and Relationships

#### `ContactSubject`

- `id`
- optional linked `userId`
- state: provisional, channel_verified, linked, restricted, deleted
- source: self_entered, staff_entered, import
- created, verified, linked, restricted, and deleted timestamps

#### `ContactChannel`

- `contactSubjectId`
- type: email or phone
- normalisation version
- encrypted value and encryption-key version
- keyed lookup fingerprint
- state: unverified, verification_pending, verified, bounced, revoked
- verification and last-used timestamps

Contact matching occurs through a keyed fingerprint, but the public response remains identical whether or not a matching `User` or `ContactSubject` exists. Only after the visitor proves control of the channel may the system prompt an existing user to sign in and link the verified subject. Linking is non-destructive and retains the original request, source, and consent subject ID.

#### `ContactOrganisationAffiliation`

- `contactSubjectId`
- self-declared organisation name, domain, and role
- optional matched `businessId` or `organisationId`
- state: self_declared, verification_pending, verified, rejected
- verification method and timestamps

A staff member or unverified contact cannot claim a Business or create an organisation membership. After channel verification, the visitor may register, create an organisation, or enter the existing BusinessClaim workflow. A verified user can complete the organisation's Passport only after the required membership and claim checks succeed.

#### `ProcessingBasisRecord`

- `contactSubjectId`
- basis type: visitor_consent or staff_recorded_interaction
- source, recording organisation, recorder, event, and related request where applicable
- reviewed policy and notice version
- fields collected and permitted use
- granted or recorded timestamp, retention expiry, restriction state, and revocation or supersession timestamp
- optional linked `consentRecordId`

Every `BusinessRequest` requires one processing-basis record. Visitor-submitted requests use `visitor_consent` and a linked consent record. Staff-entered interactions use `staff_recorded_interaction` only when the active counsel-reviewed policy permits it. That basis limits the data to the recording organisation, recorded interaction, defined follow-up purpose, and retention window. It cannot authorise marketing, cross-business disclosure, or company claiming.

If no active reviewed staff-entry policy exists, the server rejects persistent staff capture. After the visitor verifies a channel, the visitor may grant consent, which creates a consent record and supersedes or extends permitted use without rewriting the original processing history.

#### `BusinessRequest`

- required sender `contactSubjectId`
- optional linked sender user, organisation, and business resolved through verified links
- recipient business
- type
- source: direct, search, QR, event, import, operator
- optional event and participant references
- subject and structured payload
- priority
- owner
- current status
- required processing-basis record
- optional consent record
- timestamps

Request types:

- quote
- sample
- meeting
- supplier
- distributor
- partnership
- introduction
- documents
- contact_access
- general_commercial

Request statuses:

- submitted
- acknowledged
- accepted
- declined
- in_progress
- action_taken
- closed
- withdrawn

Allowed transitions must be explicit and tested. A status cannot be overwritten without a `RequestStatusEvent`.

#### `ConsentRecord`

- consenting `contactSubjectId`
- receiving business
- purpose
- fields disclosed
- source and related request
- consent text version
- granted timestamp
- revoked timestamp
- expiry when applicable

Only the contact subject or a verified user linked to it can grant or revoke consent. Staff entry creates the separate reviewed `ProcessingBasisRecord`; it must not create a granted `ConsentRecord` on the visitor's behalf.

#### `ContactInvitation`

- `contactSubjectId`, source request or booth interaction, destination channel, and template version
- purpose: verify_interaction_and_register
- state: queued, sent, delivered, bounced, opened, completed, suppressed
- idempotency key, sent timestamp, expiry, and suppression reason

The invitation is a bounded transactional message tied to the recorded interaction. It uses generic wording before verification, does not reveal account existence, does not subscribe the recipient to marketing, and offers verification, sign-in, registration, organisation linking, and BusinessClaim entry after control is proven. Repeated staff entries do not create repeated invitations within the configured suppression window.

#### `BusinessRelationship`

- two business parties
- relationship types
- originating request or event
- state: prospect, active, dormant, closed
- owner on each side where available
- last activity timestamp

This record summarises an ongoing relationship. It does not replace immutable request and activity history.

### 6.6 Analytics and Audit

#### `AnalyticsEvent`

- event name and version
- actor, business, session, event, participant, and request references
- source attribution
- timestamp
- constrained JSON properties

Raw analytics events are append-only and remain the factual source. Product dashboards do not run unbounded grouping queries over this table.

#### `AnalyticsRollup`

- period: hourly or daily
- period start and timezone basis
- metric name and version
- business, event, organiser, and source dimensions where applicable
- aggregate value and contributing-event count
- processing watermark and last reconciled timestamp
- timestamps

Idempotent worker jobs increment or rebuild rollups from raw events. A processing watermark prevents double counting, and reconciliation reprocesses late events within a bounded window. Dashboard summary queries read rollups; raw events are available only through time-bounded, paginated drill-down queries. Partitioning and archival are introduced only when measured event volume or maintenance time crosses an agreed threshold.

#### `AuditLog`

- actor
- tenant/business context
- action
- target type and ID
- before and after summaries with sensitive values removed
- IP or request metadata where legally and operationally appropriate
- timestamp

Analytics answers product questions. Audit logs answer who changed protected state. They must remain separate.

#### `DataDeletionRequest`

- target business and requesting owner
- state: requested, access_revoked, retention_wait, purging, completed, blocked, failed
- requested, retention-until, started, and completed timestamps
- legal-hold state, reason, reviewer, and review timestamp
- current step, retry count, last error, and idempotency key
- deletion report reference and audit reference

Deletion is staged rather than implemented as a cascade or indefinite soft delete:

1. In one transaction, unpublish the Passport, revoke Business-scoped role assignments, document grants, and sharing links, block new requests, and archive active relationship summaries. It does not close the linked organisation or revoke unrelated organiser access; that requires `OrganisationClosureRequest`.
2. Keep the account inaccessible during the configured retention period so an authorised cancellation can be reviewed without republishing data automatically.
3. Purge uploaded documents, extracted text, contact fields, pending claims, notification destinations, and other personal data after retention expires.
4. Replace deleted business and user references with minimal tombstones where referential integrity, consent evidence, abuse prevention, alias routing, or historical attribution requires a stable identifier.
5. Pseudonymise analytics and redact audit payloads while retaining the minimum event type, timestamp, deletion reference, and security or legal evidence required by policy.
6. Run deletion as an idempotent, resumable worker job. Each step records a checkpoint and can be retried without restoring or duplicating data.
7. Produce an owner-visible completion report listing the policy categories purged, anonymised, retained, or blocked. The report must not reproduce deleted sensitive values.
8. A recorded legal hold pauses destructive steps, exposes the reason to authorised operators, and requires a separate reviewed action to release it.

Retention periods and the exact minimum legal record set remain configuration, not hard-coded constants, until qualified Indian legal counsel reviews the pilot policy.

#### `DataSubjectRequest`

- verified requester and target type: user or contact_subject
- request type: access, export, correction, restriction, deletion
- target fields or correction payload reference
- state: verification_pending, accepted, processing, completed, partially_retained, rejected, blocked, failed
- retention or legal-hold reason where applicable
- current step, idempotency key, timestamps, and completion report reference

User and contact-subject rights are independent of business deletion. A requester proves control through a verified channel or authenticated session. Completion exports only the requester's data and authorised relationship context. Deletion purges or redacts contact channels and personal fields while preserving the minimal pseudonymous consent, security, anti-abuse, and referential records permitted by the reviewed policy. Requests are resumable, audited, rate-limited, and available without requiring ownership of a Business.

#### `OrganisationClosureRequest`

- target organisation and requesting owner
- state: requested, dependency_review, transfer_required, access_revoked, retention_wait, purging, completed, blocked, failed
- optional successor organisation
- linked Business decision: transfer or staged deletion
- per-event decision: transfer, cancel_and_archive, or already_archived
- legal-hold state and reason
- current step, idempotency key, timestamps, error, completion report, and audit references

Closure begins with a dependency preview listing memberships, invitations, sessions, role assignments, linked Business, owned active and historical events, imports, integrations, requests, analytics, and legal holds. Destructive steps cannot begin while any linked Business or active or future event lacks an approved resolution.

Rules:

1. Revoke organisation memberships, invitations, organisation-scoped sessions, API access, and event assignments in one access-revocation transaction.
2. A linked Business must transfer to a verified successor organisation or complete its own `DataDeletionRequest`. Closing the organisation does not silently delete the Business or Passport.
3. Active or future events must transfer to another active organisation or be cancelled and archived. Historical events remain archived with a minimal organiser tombstone so participant, request, consent, and analytics attribution remains valid.
4. Event participation never transfers ownership of participating Businesses, and organiser closure never deletes participant Passports.
5. Organisation slugs and protected identifiers remain reserved only where required for routing, abuse prevention, or referential integrity and are otherwise redacted under the reviewed retention policy.
6. Legal holds pause destructive steps. Closure runs as an idempotent, resumable worker job and produces a report of transfers, archives, purges, redactions, tombstones, and retained records.

## 7. Authorisation Model

### 7.1 Organisation Roles

| Capability | Owner | Admin | Passport editor | Opportunity manager | Event manager | Analyst | Viewer |
|---|---:|---:|---:|---:|---:|---:|---:|
| Manage organisation ownership and deletion | Yes | No | No | No | No | No | No |
| Invite members and assign non-owner roles | Yes | Yes | No | No | No | No | No |
| Approve Passport publication | Yes | Yes | Policy-based | No | No | No | No |
| Edit Passport drafts | Yes | Yes | Yes | No | No | No | No |
| Manage opportunities | Yes | Yes | No | Yes | Event-scoped capture only | Read-only | Read-only |
| Manage assigned events | Yes | Yes | No | No | Yes | Read-only | Read-only |
| View organisation analytics | Yes | Yes | No | Policy-based | Event-scoped | Yes | Read-only |
| Grant restricted document access | Yes | Yes | No | Policy-based | No | No | No |
| View private documents | Yes | Policy-based | Policy-based | Policy-based | No | No | No |

### 7.2 Policy Enforcement

- Define a closed, typed action vocabulary such as `passport.publish`, `document.read`, `event.manage`, `opportunity.assign`, and `business.delete`. Adding a protected operation requires adding its action and policy-matrix cases in the same change.
- One server-side authorisation entry point receives the actor, active organisation, action, resource reference, and request context. It resolves current organisation membership and scoped role assignments, then delegates domain-specific decisions to the owning module.
- The shared contract returns an explicit allow or deny decision plus a safe reason code. Missing action handlers, missing resources, missing membership, and incomplete context deny by default.
- Every server mutation and protected read calls the authorisation entry point before repository access or side effects. Route handlers, React components, worker entry points, and ad hoc SQL may not implement independent role checks.
- Modules own domain rules, while the shared contract owns decision shape, deny-by-default behaviour, action registration, audit hooks, and test-matrix generation. This is not a generic user-configurable permissions engine.
- Public pages use dedicated public queries that cannot select private fields.
- Restricted document links are generated only after a grant check and expire quickly.
- Search indexes contain only approved public text.
- Organiser access derives from the event's `organiserOrganisationId` plus an active organisation or event-scoped role assignment. It does not grant access to a participating business's private Passport data.
- Protected mutations and restricted-document decisions record the action, actor, tenant, target, result reason, and policy version without copying sensitive resource values.
- A generated actor-role/action/resource-state matrix must cover every registered action and fail CI when an action has no cases.
- Tests must attempt horizontal and vertical privilege escalation and prove that UI visibility is never the enforcement boundary.

### 7.3 Platform Operator Enforcement

- Platform actions use the same typed authorisation entry point but resolve `PlatformOperatorGrant`, not organisation membership.
- Grants are deny-by-default, scoped, time-bound, revocable, and included in the generated action matrix.
- Claim review, duplicate canonicalisation, ownership transfer, legal-hold changes, deletion overrides, and operator-grant changes require recent step-up authentication.
- The highest-risk actions listed under `PlatformActionApproval` require an unexpired approval from a different qualified operator before execution.
- Every attempted protected platform action records actor, grant, scope, action, target, decision reason, policy version, approval reference when required, and timestamp without copying sensitive values.
- Operator support interfaces cannot download private documents, reveal protected identifiers, or impersonate business users. No break-glass or verification-only plaintext access is included in this prototype.

## 8. Extraction and Approval Pipeline

### 8.1 Sources

- Public website URL supplied by an authorised operator or business.
- Brochure, catalogue, or supported document upload.
- Manual structured entry.

### 8.2 Pipeline

1. Validate URL or upload.
2. Block private network addresses and unsafe redirects for website ingestion.
3. Store uploads privately.
4. Perform file-type validation, size checks, hash calculation, and malware scanning.
5. Extract text and preserve page or section locations.
6. Request structured extraction using a versioned schema.
7. Validate the result and reject unsupported fields.
8. Create a draft revision and field provenance records.
9. Show proposed changes alongside source evidence.
10. Require authorised approval.
11. Publish an immutable approved revision.
12. Queue search reindexing and notifications.

### 8.3 Failure States

- Unsupported or encrypted document.
- Empty or image-only document.
- Extraction timeout.
- Partially valid structured response.
- Conflicting claims between sources.
- Certification or financial claim without adequate source.
- Duplicate upload.
- Owner rejects every proposed change.

Failures must be visible and retryable. They must never publish partial claims automatically.

## 9. Search and Discovery

### 9.1 Search Index

Create a dedicated `BusinessSearchDocument` projection per business containing only:

- approved public business name and description
- capabilities
- public products and services
- active public offers and requirements
- industry, geography, and commercial roles
- public evidence metadata and freshness

The projection stores `businessId`, `publishedRevisionId`, normalized filter columns, weighted source text, a generated or migration-managed `tsvector`, and an `indexedAt` timestamp. Use PostgreSQL full-text search for relevance and `pg_trgm` for tolerant name matching. Add explicit B-tree and GIN indexes for filters and text search.

All search SQL lives behind the `search` module repository and uses Prisma TypedSQL or parameterised raw SQL. Do not enable Prisma's preview PostgreSQL full-text-search API. Search input is parsed into a bounded query structure; it is never interpolated into SQL.

Publishing a Passport creates an idempotent indexing job containing the approved revision ID. The worker replaces the public projection only if that revision is still current. Failed indexing leaves the previous approved projection available, records search staleness, and retries without exposing the draft. A reconciliation job detects missing or stale projections.

### 9.2 Ranking Principles

- Query relevance first.
- Exact capability and active requirement matches receive explainable boosts.
- Fresh approved information may receive a bounded boost.
- Paid presentation must not masquerade as relevance or trust.
- Every applied filter must be visible to the user.
- Ranking changes require offline test queries and regression fixtures.

### 9.3 Empty and Low-Supply Results

- Show nearby or related capabilities without pretending they are exact matches.
- Allow the user to submit an unmet requirement.
- Record the normalized unmet query for organiser and product analysis.
- Do not display fabricated or unapproved companies.

## 10. Event Projection Design

The event hall reads from a projection service:

```text
Approved public Passport
  + typed EventBoothPresentation fields
  + event-specific booth metadata
  + event-specific offers
  = Digital Booth
```

Rules:

- Event presentation is built only from the typed `EventBoothPresentation` allowlist.
- Organiser-editable logistics and business-approved commercial content have separate policy checks.
- Global capabilities and claims change only through the Passport approval workflow.
- An organiser may request a correction but cannot silently edit a company's global Passport.
- A business can participate in multiple simultaneous events.
- Archiving an event preserves analytics and request attribution.
- Event URLs may redirect to the permanent Passport after the event, while retaining an archived event-context view where appropriate.

## 11. Opportunity and Consent State Machines

### 11.1 Request Transitions

```text
submitted -> acknowledged -> accepted -> in_progress -> action_taken -> closed
         \-> declined
submitted -> withdrawn
acknowledged -> declined
accepted -> closed
in_progress -> closed
```

Every transition specifies:

- allowed actor
- required fields
- notification effect
- analytics event
- audit event
- whether contact disclosure changes

### 11.2 Consent Rules

- Consent is purpose-specific.
- `ContactSubject` is the stable consenting party even when a verified `User` is linked later.
- Public identity lookup returns a generic verification response. Existing-account recognition and sign-in prompts occur only after the contact channel is verified.
- Submitting a request does not grant unrelated marketing permission.
- Revocation stops future platform disclosure but does not pretend previously shared data was never received.
- Contact access requests remain pending until explicitly granted.
- Consent text is versioned.
- Visitor-entered booth interactions require a clear disclosure screen.
- Staff-entered business-card information must be handled under the field trial's reviewed privacy procedure before public deployment.
- Staff entry cannot grant visitor consent, claim the visitor's company, or link an existing account. A permitted transactional invitation must remain generic until verification and is rate-limited, idempotent, suppressible, and separate from marketing consent.

## 12. Analytics Plan

### 12.1 Event Naming

Use versioned names such as:

- `passport_draft_created.v1`
- `passport_review_started.v1`
- `passport_field_corrected.v1`
- `passport_approved.v1`
- `passport_published.v1`
- `search_performed.v1`
- `search_result_opened.v1`
- `business_saved.v1`
- `qr_opened.v1`
- `request_submitted.v1`
- `request_acknowledged.v1`
- `request_status_changed.v1`
- `contact_access_granted.v1`
- `event_participant_activated.v1`
- `import_row_failed.v1`

### 12.2 Decision Metrics by Stage

#### Stage 0: Booth Discovery

- Passport correction count and correction categories.
- Time to understand the Passport without explanation.
- Claim or approval commitment.
- Material supplied.
- Workflow trial commitment.
- Organiser introduction, pilot letter, deposit, or payment.

#### Stage 1: Assisted Trial

- Real interactions captured per participating exhibitor.
- Percentage with structured intent and a next action.
- Duplicate and failed submission rate.
- Time from interaction to first follow-up.
- Number of businesses that continue using the inbox after the event.

#### Stage 2: Organiser Pilot

- Import match and error rates.
- Passport activation and approval rates.
- Support time per exhibitor.
- QR and profile engagement.
- Requests and response time.
- Organiser repeat or paid commitment.

#### Stage 3: Marketplace

- Search-to-profile conversion.
- Profile-to-request conversion.
- Response and accepted-request rate.
- Between-event active businesses and requests.
- Repeat discovery and saved-business return rate.
- Unmet demand by capability and location.

### 12.3 Dashboard Performance Contract

- Business, event, and organiser summary dashboards read hourly or daily rollups rather than scanning raw events.
- Event-day rollups target no more than five minutes of freshness; daily marketplace metrics target completion by the configured reporting hour.
- A reconciliation job detects missing periods, late events, duplicate processing, and rollup totals that do not match bounded raw-event recomputation.
- Every dashboard query has a fixed date bound, explicit selected columns, deterministic pagination for drill-down, and a query-latency target included in the pilot load test.
- Raw-event retention, partitioning, and archival thresholds are configuration reviewed with the privacy retention policy. No separate analytics warehouse is part of the prototype.

### 12.4 Prototype Capacity and Latency Envelope

The complete prototype is designed and tested for this initial envelope. These are performance targets, not product or account limits:

- 25,000 searchable Business Passports.
- Up to 1,000 participating businesses in one event.
- 500 concurrent public visitors and 100 concurrent exhibitor or organiser users.
- Short bursts of 100 public read or search requests per second.
- Short bursts of 25 opportunity submissions per second.
- 1 million analytics events per month.
- A 15-minute stress interval at twice the normal expected event traffic.

Pass criteria under the agreed dataset and test environment:

- Search API p95 is below 700 milliseconds.
- Normal transactional API p95 is below 800 milliseconds, excluding asynchronous provider work.
- Dashboard summary queries from rollups have p95 below 1 second.
- No accepted opportunity submission is lost or duplicated.
- Job age returns to the normal operating range after the stress interval without manual database repair.
- Event-day mobile Largest Contentful Paint is below 3.5 seconds on the agreed throttled network and supported test device profile.

The load report records database size, index size, instance resources, test-data distribution, cache state, request mix, error rate, p50/p95/p99 latency, job backlog, and recovery time. Passing a smaller dataset does not satisfy the field-release gate.

## 13. Release Work Breakdown

### Milestone 0: Project Foundation

Estimated effort: 1 week for two engineers.

Deliverables:

- Next.js TypeScript scaffold with pnpm.
- PostgreSQL and Prisma setup.
- Local object-storage emulator or development adapter.
- Environment validation.
- Lint, typecheck, unit, integration, and end-to-end test commands.
- CI pipeline for lint, typecheck, tests, migration validation, and production build.
- Base logging, error boundaries, request IDs, health endpoint, and seed data.
- Architecture decision records for authentication, storage, jobs, and deployment.
- Platform-operator grant foundation, scoped action vocabulary, step-up session state, two-person approval record, and mandatory operator audit hooks.
- Shared throttling and abuse-control foundation with trusted proxy configuration, privacy-safe keys, per-route policies, retry guidance, metrics, and test overrides.
- Privacy configuration for notice versions, retention categories, legal-review status, provider data-processing status, and field-release gates.

Exit gate:

- Clean checkout can install, migrate, seed, test, build, and run using documented commands.

### Milestone 1: Identity, Business, and Passport Core

Estimated effort: 2 weeks.

Deliverables:

- Email magic-link authentication.
- User, Organisation, OrganisationMembership, OrganisationRoleAssignment, and Business models.
- PlatformOperatorGrant and PlatformActionApproval enforcement for provisional businesses, claims, duplicate review, ownership transfer, legal holds, and deletion overrides.
- BusinessClaim workflow for corporate-domain, organiser-confirmed, existing-owner, and manual-review verification.
- Create and select business flows.
- Owner and admin authorisation.
- User access, export, correction, restriction, and deletion request workflow with verified requester identity.
- Rate limits for magic links, step-up authentication, ownership claims, account recovery, and operator actions.
- Typed Passport editing for overview, capabilities, products/services, offers, and requirements.
- Draft, review, approve, publish, and revise lifecycle.
- Public profile route and stable slug.
- QR code generation.
- Audit trail for protected changes.

Exit gate:

- A verified owner can create, approve, publish, update, and roll back a Passport without exposing draft or private data; an unverified invitee cannot publish or assume ownership.

### Milestone 2: Ingestion and Pre-Drafting

Estimated effort: 2 weeks.

Deliverables:

- Private upload flow.
- Upload and website-ingestion throttling, per-organisation quotas, provider-processing approval checks, and a production-document kill switch.
- Website ingestion with network protections.
- Document validation and malware-scanning adapter.
- Text extraction.
- Structured draft extraction.
- Per-field provenance and owner comparison UI.
- Retryable background jobs.
- Extraction failure and conflict handling.

R0 Booth Discovery gate:

- Operator can prepare 25 company drafts.
- A business can review a draft on a phone.
- No extracted field can reach the public profile without explicit approval.
- Demonstration data is visibly labelled as sample data.
- Baseline counsel-reviewed rules are recorded for public-source drafting, ownership claims, privacy notices, retention, corrections, deletion, and transactional invitations.
- Until the production-document gate is approved, R0 uses public corporate sources and demonstration documents only; it does not accept private company documents into production storage.
- Authentication, claim, invitation, upload, and ingestion throttles pass abuse tests.

### Milestone 2.5: Frontend, Digital Booth, and UX Refinement

Estimated effort: 22 to 28 working days for one experienced full-stack engineer, including founder review gates.

The detailed, approval-gated plan is in [`FRONTEND_UI_UX_REFINEMENT_PLAN.md`](FRONTEND_UI_UX_REFINEMENT_PLAN.md). Milestone 3 does not start until this corrective milestone passes.

Deliverables:

- An intentional Ares Commercial Infrastructure design direction, token system, typography, responsive grid, component states, and public/authenticated product shells.
- An Ares-inspired landing page with original illustrations and mild, landing-only GSAP storytelling that clearly explains the permanent Commercial Profile and presents exhibitions as the go-to-market entry gate.
- A client-ready public Commercial Profile/digital booth with real approved business media, structured-data visuals, clear evidence/freshness, coherent rich and sparse states, and a stable Business Graph interaction grammar.
- A guarded company-brand layer with safe theme derivation from approved logos/websites, curated fonts, layout variants, section ordering, density, media treatments, and motion choices.
- A typed, versioned booth-theme schema and feature-key boundary for future premium customisation without adding payments or billing.
- A guided mobile-first owner workspace with public preview, understandable visibility controls, media editing, review/publish safety, and task-focused navigation.
- Mobile-first interactive booth patterns including the Profile Spine index, semantic product/media rails, detail sheets, accessible media viewer, compact summaries, and direct section access instead of an endless flat-card page.
- Human-readable evidence proposal comparison that replaces raw JSON while preserving provenance and draft-only extraction.
- Purposeful CSS-first product motion with isolated landing-page GSAP, complete loading/empty/error/success states, reduced-motion support, keyboard access, and responsive verification.
- Minimal authorised business-media support with private-by-default upload, explicit approval, alt text, attribution, validation, scanning, retention, and public-projection tests.
- Visual-regression coverage and a seven-minute client/booth demonstration rehearsal using realistic approved content.

Exit gate:

- Founder approval gates 1–6 and every measurable criterion in the detailed refinement plan pass on mobile and desktop. The product communicates the reusable Commercial Profile within the first viewport, the public digital booth is presentation-ready and meaningfully company-branded, and the full owner path from evidence review through customisation, publish, and share can be demonstrated without operator explanation or privacy ambiguity.

### Milestone 3: Discovery, Search, and Comparison

Estimated effort: 2 weeks.

Deliverables:

- Public search projection.
- Full-text and tolerant name search.
- Industry, location, business type, capability, role, offer, requirement, evidence, and freshness filters.
- Search result explanations for exact and related matches.
- Saved businesses.
- Side-by-side comparison of selected public fields.
- Unmet-demand capture.

Exit gate:

- Restricted and private text cannot appear in search, snippets, filters, analytics properties, or comparison.

### Milestone 4: Requests, Consent, and Opportunity Inbox

Estimated effort: 2 weeks.

Deliverables:

- All required request types.
- Visitor contact and intent form.
- ContactSubject, protected ContactChannel, channel verification, safe existing-account recognition, non-destructive user linking, and provisional staff-entry identity.
- Transactional interaction invitation that can lead a verified visitor to sign in, register, create or link an organisation, and enter the BusinessClaim workflow.
- Contact-subject access, export, correction, restriction, and deletion workflow.
- Consent creation and versioning.
- Contact-access grant flow.
- Request inbox, details, assignment, priority, notes, follow-up date, and status transitions.
- Relationship summary creation.
- Email notifications through a retryable job.
- Idempotent submission endpoint.
- Public request, channel-verification, staff-entry, and transactional-invitation throttling, suppression, and abuse monitoring.
- Mobile capture workflow with local retry queue for failed submissions.
- Encrypted IndexedDB queue, non-exportable device key, 24-hour maximum lifetime, purge after sync or logout, shared-device default-off policy, pending-item display, and manual local-data deletion.

R1 Assisted Live Trial gate:

- At least five test businesses can process real interactions.
- A temporary network loss does not lose or duplicate a submission.
- Offline personal data is encrypted, bounded by expiry, removable by the user, and absent after successful synchronisation or logout.
- Every disclosed contact field has a consent or access basis recorded.
- Every status change is authorised and auditable.
- Counsel-reviewed visitor consent, staff-entry, business-card, disclosure, offline-storage, retention, deletion, and transactional-invitation rules are recorded and implemented.
- Provider data-processing checks, incident contacts, suppression handling, contact-subject rights, and privacy/security release tests are complete before real visitor information is accepted.

### Milestone 5: Event and Organiser Workflows

Estimated effort: 2 weeks.

Deliverables:

- Event and hall creation.
- EventParticipant projection.
- Event-specific booth presentation and offers.
- CSV upload, mapping, validation, row errors, and idempotent re-import.
- Existing-business match review.
- Exhibitor invitation and activation tracking.
- Event hall search and filters.
- Event QR attribution.
- Organiser-scoped dashboard.

Exit gate:

- Importing, updating, archiving, or deleting an event never duplicates or deletes a global Passport.

### Milestone 6: Evidence, Visibility, Team Workflow, and Trust

Estimated effort: 2 weeks.

Deliverables:

- Public, restricted, and private visibility controls.
- Evidence metadata, type, freshness, expiry, and verification state.
- Private document access requests and expiring grants.
- Team invitation, roles, assignment, and revocation.
- Self-declared, document-supported, identity-checked, and organiser-confirmed labels.
- Deletion, export, retention, and revocation operations required for the pilot.
- Staged deletion with immediate unpublishing and access revocation, configurable retention, legal holds, resumable purge jobs, minimal tombstones, pseudonymised analytics, redacted audit records, and a deletion completion report.
- Organisation closure with dependency preview, membership and session revocation, linked-Business transfer or deletion, owned-event transfer or archive, historical organiser tombstones, legal holds, resumable jobs, and a completion report.

Exit gate:

- Permission-matrix and data-leakage tests pass for every visibility state and role.

### Milestone 7: Analytics and Organiser Pilot Reporting

Estimated effort: 1.5 weeks.

Deliverables:

- Versioned analytics events.
- Business dashboard for views, saves, QR opens, requests, response time, and reported actions.
- Organiser dashboard for onboarding, activation, engagement, requests, response, and unmet demand.
- CSV export with role-based field filtering.
- Event and between-event source attribution.
- Analytics data-quality checks.
- Hourly and daily PostgreSQL rollups, late-event reconciliation, processing watermarks, bounded raw-event drill-down, and dashboard freshness monitoring.

R2 Organiser Pilot gate:

- An organiser can onboard a cohort, monitor activation, and export a report without seeing unrelated private business data.

### Milestone 8: Complete Prototype Hardening

Estimated effort: 1.5 to 2 weeks.

Deliverables:

- Accessibility audit and keyboard fixes.
- Mobile device and slow-network testing.
- Load and stress tests against the fixed prototype envelope in Section 12.4, including post-spike worker recovery and mobile page performance.
- Backup and restoration rehearsal.
- Capacity and adversarial tuning of the rate limits and abuse controls already required by earlier release gates.
- Security review of authentication, tenant isolation, uploads, signed URLs, consent, and exports.
- Operational runbook and incident contacts.
- Field-support dashboard for failed imports, jobs, and notifications.
- Legal and privacy review findings addressed for the public pilot.

R3 Complete Prototype gate:

- Every feature in the scope matrix is complete.
- All critical end-to-end journeys pass.
- No known severity-one or severity-two security, privacy, data-loss, or authorisation defects remain.

## 14. Full Scope Traceability Matrix

| Requested feature | Milestone | Field release |
|---|---:|---:|
| Email authentication | M1 | R0 |
| Organisation account, membership, and scoped team access | M1, M6 | R0, R2 |
| Passport creation and editing | M1 | R0 |
| Public, restricted, private controls | M6 | R3 |
| Website and document ingestion | M2 | R0 |
| Structured draft extraction | M2 | R0 |
| Owner approval before publication | M1, M2 | R0 |
| Capabilities, products, services, offers, requirements | M1 | R0 |
| Professional design system and client-ready Commercial Profile/digital booth | M2.5 | R0 |
| Approved business images and structured-data visuals | M2.5 | R0 |
| Guarded company booth theming and layout customisation | M2.5 | R0 foundation; premium packaging later |
| Animated public product explanation | M2.5 | R0 |
| Evidence and freshness | M6 | R3 |
| Shareable URL and QR | M1 | R0 |
| Curated exhibition hall | M5 | R2 |
| Search and filters | M3, M5 | R1, R2 |
| Structured requests | M4 | R1 |
| Consent-based contact disclosure | M4 | R1 |
| Request inbox and statuses | M4 | R1 |
| Organiser dashboard | M5, M7 | R2 |
| CSV import and export | M5, M7 | R2 |
| Business and event analytics | M7 | R2, R3 |
| Mobile-first responsive interface | M2.5 foundation, then every feature milestone | All |
| Cross-event marketplace discovery | M3, M4, M7 | R3 |
| Commercial relationship history | M4 | R1 onward |

Nothing in the original scope is omitted.

## 15. Test Strategy

### 15.1 Unit Tests

- Generated authorisation action matrix, deny-by-default behaviour, missing membership and resource handling, organisation and event scope, cross-tenant targets, multiple role assignments, revoked roles, scoped and expired platform grants, two-person platform approvals, policy-version audit reasons, and every visibility/access decision.
- Passport state transitions.
- Request state transitions.
- Consent expiry and revocation.
- Processing-basis selection, required-basis enforcement, staff-entry field and purpose restrictions, retention expiry, consent supersession, and rejection when no reviewed policy is active.
- Contact-subject state, channel verification, account-enumeration resistance, user linking, organisation affiliation, invitation suppression, and staff-entry no-consent rules.
- Data-subject request identity verification, access/export field selection, correction rules, restriction, deletion checkpoints, minimal tombstones, legal holds, and business-independent requests.
- Organisation-closure dependency resolution, successor validation, membership revocation, linked-Business transfer-or-delete enforcement, event transfer/archive rules, participant preservation, legal holds, checkpoints, and tombstones.
- Rate-limit policy selection, privacy-safe keys, retry responses, trusted proxy handling, suppression windows, and kill-switch decisions.
- Event projection merge rules.
- Event presentation allowlist, organiser-versus-business edit permissions, unknown-field rejection, and approval enforcement.
- Search projection field selection.
- Search query parsing, parameterisation, ranking weights, stale-revision rejection, and indexing reconciliation.
- Import matching and idempotency.
- Identifier normalisation fixtures by type, HMAC equality and separation across types, ciphertext round trips, key-version rotation, duplicate detection, and rejection of malformed values.
- Duplicate-candidate creation, canonicalisation preview, conflict blocking, alias resolution, slug redirect, search collapse, historical attribution, and safe reversal.
- Extraction schema validation.
- Analytics event validation.
- Rollup metric-version validation, watermark movement, duplicate-event protection, late-event reconciliation, timezone boundaries, and rebuild equivalence.

### 15.2 Database Integration Tests

- Tenant-scoped queries invoked only after a successful authorisation decision, dedicated public-query field projections, and rejection of protected repository calls without an authorisation context.
- Concurrent approval attempts.
- Two-tab stale draft edits, single-active-draft enforcement, snapshot checksum generation, and rollback-by-cloning rather than historical mutation.
- Transactional request plus processing-basis creation, including consent creation for visitor-submitted requests and no fabricated consent for staff entry.
- Contact-subject matching by fingerprint, concurrent channel verification, non-destructive existing-user linking, duplicate staff entries, and idempotent transactional invitations.
- User and contact-subject export isolation, correction concurrency, restriction enforcement, deletion reconciliation, retained-record redaction, and legal-hold release.
- Concurrent organisation closure, incomplete dependency rejection, successor transfer, active-event cancellation, historical-event preservation, access-revocation atomicity, restart recovery, and reconciliation.
- Outbox or job creation in the same transaction.
- Duplicate idempotency keys.
- Search indexes and filters.
- Search SQL injection attempts, empty queries, very long queries, typo matching, relevance fixtures, and deterministic pagination.
- Document grant expiry.
- Event archive behaviour.
- Import retries and row-level rollback rules.
- Raw-event versus rollup reconciliation, concurrent rollup workers, interrupted rebuild recovery, bounded dashboard queries, and deterministic analytics drill-down pagination.
- Every meaningful migration against a representative, sanitised previous-version database fixture containing realistic approved revisions, jobs, consents, event participation, aliases, and deletion states.
- Mixed-version compatibility: previous web and worker release against the expanded schema, current release against pre-backfill and post-backfill data, and queued payloads created by the previous release.
- Resumable and idempotent backfills, including interruption, retry, checkpoint corruption detection, and reconciliation before contract migrations.

### 15.3 Adapter Contract Tests

- Run the same behavioural contract against fake and sandbox implementations for email, object storage, malware scanning, website ingestion, document extraction, and structured extraction.
- Prove the adapter maps provider-specific errors into stable domain outcomes: retryable, terminal, authentication, rate-limited, invalid input, and unknown.
- Cover timeout, cancellation, malformed payload, duplicate callback, partial upload, retry idempotency, signed URL expiry, and provider response-schema drift.
- Keep sanitised deterministic fixtures under version control and add a fixture review that rejects credentials, contact data, or customer documents.
- Run fake contracts on every pull request. Run provider smoke contracts nightly and before every field release. A failing storage, email, or extraction smoke contract blocks release until explicitly resolved.

### 15.4 End-to-End Journeys

1. Operator pre-drafts Passport, owner corrects and publishes.
2. Public visitor sees only approved public data.
3. Restricted document request is granted, accessed, expired, and revoked.
4. Organiser imports an existing and a new business without duplicate creation.
5. Reviewer canonicalises two confirmed duplicates, verifies one search result and redirected URLs, then safely reverses the operation.
6. Business joins two events using the same Passport.
7. Visitor scans QR and submits a meeting request with consent.
8. A recognised visitor verifies their channel, receives a generic response before verification, signs in after verification, and keeps one contact subject and request history.
9. A new visitor verifies their channel, submits without a full account, later registers an organisation, completes BusinessClaim, and starts its Passport without rewriting the original request.
10. Staff enters a visitor, the record remains provisional with no fabricated consent, one transactional invitation is sent, and the visitor later verifies and links it.
11. Staff capture is rejected when the reviewed staff-entry basis is disabled; when enabled, the opportunity is immediately manageable only by the recording organisation and later gains visitor consent without rewriting history.
12. Exhibitor loses connectivity, captures an interaction, reconnects, and sees one request.
13. Organisation member processes a request through allowed statuses.
14. Unauthorised user attempts cross-business access and receives no protected data.
15. Archived event retains attribution while the global Passport remains searchable.
16. User discovers and contacts a company when no event is active.
17. Business exports and deletes data according to the implemented pilot policy.
18. A deletion job fails after document purge, resumes from its checkpoint, completes without duplicate side effects, and leaves only policy-approved tombstones and redacted records.
19. A legal hold prevents destructive deletion, records the reason, and resumes only after an authorised release.
20. An organiser-only association closes after transferring one active event and archiving another; all memberships are revoked, historical attribution remains, and participating Businesses remain unchanged.
21. An organisation with a linked Business cannot close until the Business transfers to a verified successor or its staged deletion completes.

### 15.5 Security and Privacy Tests

- Horizontal privilege escalation.
- Role escalation.
- Insecure direct-object references.
- Signed URL reuse and expiry.
- Search-index leakage.
- Export leakage.
- Identifier plaintext in application logs, worker errors, analytics, URLs, browser caches, search projections, CSV exports, and unauthorised API responses; step-up authentication expiry; key-rotation interruption and recovery.
- Upload content-type spoofing.
- Malicious filenames and archive bombs where archive formats are accepted.
- Website-ingestion SSRF and redirect attacks.
- Formula injection in CSV import and export.
- Stored script injection in Passport content.
- Deletion requests from non-owners, repeated deletion requests, retention cancellation, legal-hold bypass, partially completed purge retries, deleted-data search leakage, object-storage residue, analytics re-identification, and deletion-report leakage.
- Script injection attempts against pages that can access the offline queue, including verification that the content-security policy blocks unapproved script execution.
- Authentication token replay and expiry.
- Account enumeration through contact verification, unverified subject-to-user linking, channel takeover, fingerprint collision handling, staff-created consent, repeated invitation abuse, invitation content leakage, company-claim escalation, and transactional-to-marketing purpose drift.
- First-owner impersonation, free-email claim, domain mismatch, disputed claim, additional-owner invitation, and ownership-transfer takeover attempts.
- Operator self-approval, expired or geographically mismatched grants, revoked operator sessions, business-role-to-platform privilege escalation, support-view overfetching, private-document or plaintext-identifier access, forged approval references, and audit omission.
- Rate-limit bypass on public and authentication endpoints.
- Proxy-header spoofing, distributed verification abuse, invitation amplification, repeated staff entry, upload quota bypass, production-document kill-switch bypass, and data-subject request enumeration.
- Organisation-closure requests from non-owners, successor-organisation takeover, event-transfer scope escalation, participant deletion, access surviving closure, tombstone leakage, legal-hold bypass, and repeated closure jobs.

### 15.6 Event-Day Tests

- Common Android and iOS browser sizes.
- Poor connectivity and reconnect.
- Duplicate taps and impatient retries.
- Browser restart with queued encrypted data, expired queue entries, lost device key, logout purge, manual purge, and shared-device persistence disabled.
- Camera permission denied.
- Long company and product names.
- Zero search results.
- Expired QR or invalid event context.
- Staff switching between businesses or events.
- High-contrast outdoor display and large touch targets.

## 16. CI/CD and Environments

### 16.1 Pull Request Checks

- dependency install from lockfile
- formatting check
- lint
- typecheck
- unit and integration tests
- migration validation against a temporary PostgreSQL database
- previous-version fixture migration, mixed-version compatibility, and backfill restart tests
- production build
- selected Playwright smoke tests
- fake adapter contract suite

### 16.2 Environments

- Local: seeded PostgreSQL, storage emulator, fake email, fake extraction provider.
- Preview: isolated deployment with synthetic data only.
- Staging: production-like services and approved test documents.
- Production pilot: real users, private data controls, backups, monitoring, and incident procedure.

Never copy production documents into preview or local environments.

Nightly staging checks run provider-sandbox smoke contracts. The field-release checklist reruns them and records provider, adapter version, timestamp, and result.

### 16.3 Deployment Order

1. Apply an expand-only, backward-compatible database migration.
2. Verify the previous web and worker release remains compatible with the expanded schema.
3. Deploy the web and worker process types from the same new image and release version.
4. Run resumable, observable, idempotent backfills where required.
5. Reconcile old and new representations and prove queued jobs from the previous payload version still execute or migrate safely.
6. Apply a later contract migration only after the old release can no longer run and reconciliation is clean.
7. Run health, authentication, storage, database, provider, and field-workflow smoke tests using a dedicated test business.

Database rollback is not the default recovery after a destructive or partially completed migration. Prefer a tested forward fix and restore from backup only when the incident runbook's explicit data-loss criteria are met.

## 17. Observability and Operations

- Structured logs with request ID, actor ID, business ID, and event ID where safe.
- Error tracking with sensitive fields removed.
- Metrics for request rate, error rate, latency, job depth, job age, extraction failures, email failures, import failures, and storage errors.
- Performance dashboards and alerts compare live search, transactional, rollup, job-age, and mobile indicators with the Section 12.4 targets.
- Alerts for authentication failure spikes, job backlog, elevated 5xx rate, and database/storage unavailability.
- Admin support views for job retry, import errors, invitation state, and failed notifications.
- Daily database backups and a timed restoration rehearsal before every field release and the organiser pilot.
- Document-storage lifecycle and deletion jobs.
- Deletion-job checkpoints, age, retries, blocked legal holds, purge failures, and reconciliation between database records, search projections, caches, and object storage.

## 18. Estimates and Staffing

These are planning ranges, not promises.

### Two experienced full-time engineers

- R0 Booth Discovery: approximately 7 to 9 weeks.
- R1 Assisted Live Trial: approximately 10 to 13 weeks cumulative.
- R2 Organiser Pilot: approximately 14 to 17 weeks cumulative.
- R3 Complete Prototype: approximately 17 to 22 weeks cumulative.

### One experienced full-time engineer

- Complete prototype: approximately 25 to 33 weeks.

### Three engineers with product/design support

- Complete prototype: approximately 13 to 18 weeks, assuming clear decisions and no customer-specific expansion.

The largest schedule risks are extraction quality, field-level authorisation, event-day offline behaviour, duplicate-business resolution, private-document handling, access to credible approved company media, booth-theme complexity, landing-animation performance, and late visual-direction changes after the Milestone 2.5 vertical-slice gates.

## 19. Risk Register

| Risk | Probability | Impact | Mitigation |
|---|---|---|---|
| Exhibitors praise the demo but do not claim profiles | High | High | Count only behavioural commitments; predefine Stage 0 gate |
| Product is mistaken for a lead scanner | High | High | Lead every demonstration with reusable Passport and between-event value |
| First-meeting interface appears generic or unfinished | High | High | Complete M2.5 before M3; approve a distinctive design direction, realistic digital booth, measurable UI quality gates, and client rehearsal |
| Company booth customisation breaks consistency or accessibility | Medium | High | Two-layer design system, versioned theme schema, semantic token compiler, contrast enforcement, locked trust/interaction layer, and publication preview |
| Landing animation harms mobile performance or comprehension | Medium | High | Isolate and lazy-load GSAP, avoid scroll hijacking/mobile pinning, preserve server-rendered content, provide reduced/static states, and enforce budgets |
| Duplicate business identities accumulate | High | High | Match review queue, reversible canonical aliases, conflict checks, and no automatic activation |
| Private data leaks through search or exports | Medium | Critical | Dedicated public projections, policy service, adversarial tests |
| Extraction publishes false claims | Medium | Critical | Draft-only extraction, provenance, explicit approval |
| Event connectivity causes lost interactions | High | High | Local retry queue, idempotency keys, field tests |
| Organisers demand ticketing or badge systems | High | Medium | Maintain explicit exclusions; integrate later only after validation |
| Scope expands through custom pilot requests | High | High | Require reusable validation value and written scope decision |
| Marketplace remains empty between events | High | High | Concentrate one vertical and geography before horizontal expansion |
| Businesses do not maintain freshness | High | Medium | Review reminders, freshness indicators, event reactivation workflow |
| Manual onboarding cost is too high | Medium | High | Track operator minutes by stage and standardise pre-drafting |
| Consent or document handling is legally inadequate | Medium | Critical | Block each real-data type until its counsel-reviewed release gate passes; minimise collected data |
| Real data enters a release before its policy gate | Medium | Critical | Runtime kill switches, recorded legal-review status, provider approval checks, and release-gate tests |

## 20. Product Validation Gates

### Gate A: Continue from Booth Discovery

Continue when the Stage 0 commitments in `agent.md` are met and the strongest reason for claiming a Passport is recorded in the companies' own words.

Redesign when companies like the presentation but refuse to claim, correct, provide material, test, pay, or introduce an organiser.

### Gate B: Continue from Assisted Trial

Continue when participating businesses use the workflow with real interactions, retain structured context, and perform follow-up without constant operator intervention.

Redesign when the workflow is slower than cards, spreadsheets, or existing tools, or when businesses abandon the inbox after the event.

### Gate C: Continue from Organiser Pilot

Continue when an organiser sees measurable exhibitor value, onboarding can be standardised, and a repeat or paid deployment is requested.

Redesign when organisers only value excluded features such as registration, ticketing, floor maps, or badges.

### Gate D: Expand Marketplace

Expand only after one vertical has enough approved, fresh Passports to return useful results and businesses respond to non-event opportunities.

Do not use total profile count as the gate. Use relevant supply density and response behaviour.

## 21. Definition of Done

A feature is done only when:

1. The user workflow works on mobile and desktop.
2. Server-side authorisation is enforced.
3. Loading, empty, invalid, denied, retry, and failure states are implemented.
4. Analytics and audit requirements are implemented.
5. Relevant unit and integration tests pass.
6. At least one end-to-end path covers the feature where user-visible risk warrants it.
7. Accessibility basics are verified.
8. Operational support and retry behaviour are documented.
9. No private data appears in logs, search, analytics, or exports without policy.
10. Acceptance criteria are demonstrated with realistic data.
11. User-visible work follows the approved design system and includes deliberate responsive, loading, empty, error, success, and reduced-motion states.
12. Client-facing screens contain no raw JSON, broken characters, unexplained internal enums, placeholder claims, or non-working future actions.

The full prototype is done only when the traceability matrix has no incomplete row.

## 22. Immediate Engineering Sequence

Milestones 0–2 established the functional foundation. The next implementation sequence is:

1. Obtain founder approval of the Milestone 2.5 scope, quality bar, effort, and review gates.
2. Audit the live routes, components, content, states, and responsive behaviour; record annotated defects.
3. Produce the Ares Commercial Infrastructure visual direction, constrained alternative, typography and colour studies, original landing storyboard, and Profile Spine concept.
4. Approve the content hierarchy and mobile/desktop flows for the landing page, public Commercial Profile, owner workspace, and evidence review.
5. Implement design tokens, fonts, product shells, responsive primitives, and complete component states.
6. Build and review the animated landing-page vertical slice, including static/reduced-motion states and performance evidence.
7. Build the adaptive public Commercial Profile vertical slice, guarded booth customiser, and mobile interaction system with realistic approved company media.
8. Implement the guided owner editor, exact public preview, visibility safety, media controls, and structured evidence comparison.
9. Verify accessibility, reduced motion, responsive layouts, theme safety, public-projection safety, performance, and visual regression; rehearse the seven-minute client path and close every P0 defect.
10. Begin Milestone 3 search and comparison using the approved design foundation.

Do not start Milestone 3, event, marketplace, or analytics screens before the Milestone 2.5 exit gate and existing Business/Passport invariant tests pass.

## 23. Required Non-Code Work

Engineering alone cannot validate this product.

Before R0 field use:

- Select one exhibition and one focused industry.
- Build a list of at least 25 relevant exhibiting companies.
- Collect public material for pre-drafting.
- Complete qualified Indian legal review of public-source drafting, company claims, privacy notices, retention categories, user rights, and the bounded transactional invitation.
- Publish the pilot privacy notice and data-subject contact channel.
- Approve provider data-processing terms before enabling any provider for real data.
- Keep production private-document ingestion disabled; use public corporate sources and demonstration documents until its separate approval gate passes.
- Write the seven-minute booth conversation script.
- Define what counts as claim, trial, pilot, deposit, and organiser introduction.
- Prepare a correction and observation worksheet.
- Decide who will conduct booth conversations and who will record evidence.

Before R1:

- Complete qualified Indian legal review of visitor consent, staff-entered contacts, business cards, contact disclosure, offline storage, retention, data-subject rights, and transactional follow-up.
- Approve production-document handling and required provider terms before accepting private business documents.
- Publish the incident procedure, privacy escalation contact, invitation suppression process, and visitor access/export/correction/restriction/deletion instructions.
- Recruit at least five assisted-trial companies.
- Define support hours and escalation contacts.

Before R2:

- Secure organiser or association cooperation.
- Agree on import data, participant communications, and reporting boundaries.
- Record organiser data-sharing responsibilities, import retention, participant communications, and reporting access in the pilot agreement.

## 24. The Founder's Next Assignment

Choose one Delhi NCR exhibition and one industry. Create a list of 25 exhibitors and collect public source material for the first five Passport drafts.

The output should be a spreadsheet with:

- company name
- website
- booth number if known
- industry and capability
- why this company is a strong initial user
- public source material available
- likely person to approach at the booth
- current lead-capture method if known

This is the fastest way to test whether the Passport-first GTM strategy survives contact with real companies.

## 25. Kickoff Decisions That Do Not Block Scaffolding

These decisions can be made during engineering kickoff. Scaffolding uses the defined adapters, local fakes, and configuration boundaries until a provider or exhibition is selected:

1. Exact initial exhibition and industry.
2. Hosting provider and object-storage vendor.
3. Transactional email provider.
4. Extraction model/provider and cost ceiling.
5. Pilot data-retention periods after legal review.
6. Whether the first organiser pilot is paid by the organiser, sponsored, or sold to individual exhibitors.

None of these decisions changes the Passport-first architecture.

## GSTACK REVIEW REPORT

| Review | Trigger | Why | Runs | Status | Findings |
|--------|---------|-----|------|--------|----------|
| CEO Review | `/plan-ceo-review` | Scope and strategy | 0 | NOT RUN | Product strategy was reviewed through gstack office hours instead |
| Codex Review | `/codex review` | Independent second opinion | 3 | CLEAR | 7 outside findings resolved; final focused re-check returned CLEAR |
| Eng Review | `/plan-eng-review` | Architecture and tests | 1 | CLEAR | 14 findings resolved: architecture 8, code quality 2, tests 2, performance 2 |
| Design Review | `/plan-design-review` | UI and UX gaps | 0 | REQUIRED BEFORE M3 | Live M2 rehearsal exposed visual identity, hierarchy, evidence-review, visibility-comprehension, media, and client-presentation gaps; M2.5 now contains the corrective review gates |
| DX Review | `/plan-devex-review` | Developer-experience gaps | 0 | NOT RUN | Run after the application scaffold exists |

**ENG SUMMARY:** Full scope accepted as-is. Test coverage diagram and named test artifact produced. Explicit exclusions, current workspace state, failure modes, operational gates, and non-code work are written. No TODO deferrals, unresolved decisions, or critical gaps remain.

**CODEX:** The outside review hardened platform-operator authority, organisation tenancy and closure, visitor identity, staff-entry processing basis, privacy sequencing, and data-subject controls.

**CROSS-MODEL:** The internal and outside reviews converged after every outside finding was approved, incorporated, and re-checked.

**VERDICT:** ENG + CODEX CLEARED FOR THE FUNCTIONAL FOUNDATION. MILESTONE 2.5 DESIGN APPROVAL IS REQUIRED BEFORE M3.

NO UNRESOLVED DECISIONS
