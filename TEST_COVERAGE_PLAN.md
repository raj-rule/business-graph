# Business Graph Prototype Test Coverage Plan

## Purpose

This file turns the test strategy in `PROTOTYPE_DEVELOPMENT_PLAN.md` into named test artifacts and release gates. File paths are targets for scaffolding and may be adjusted only if the same ownership and coverage remain explicit.

## Coverage Shape

```text
Domain unit tests
  -> Database and SQL integration tests
    -> Provider adapter contracts
      -> API and browser journeys
        -> Security and privacy attacks
          -> Event-day device and network checks
            -> Migration, restore, load, and release rehearsal
```

## Planned Test Artifacts

### Domain and Authorization

- `src/lib/authorization/authorization.matrix.test.ts`
- `src/lib/authorization/platform-operator-grants.test.ts`
- `src/lib/authorization/platform-action-approval.test.ts`
- `src/lib/authorization/organisation-role-scope.test.ts`
- `src/modules/passports/passport-state.test.ts`
- `src/modules/opportunities/request-state.test.ts`
- `src/modules/consent/consent-policy.test.ts`
- `src/modules/consent/processing-basis-policy.test.ts`
- `src/modules/consent/contact-subject-linking.test.ts`
- `src/modules/notifications/contact-invitation-policy.test.ts`
- `src/modules/events/event-projection.test.ts`
- `src/modules/businesses/identifier-protection.test.ts`
- `src/modules/businesses/duplicate-resolution.test.ts`
- `src/modules/businesses/deletion-state.test.ts`
- `src/modules/businesses/organisation-closure-state.test.ts`
- `src/modules/consent/data-subject-request.test.ts`
- `src/lib/security/rate-limit-policy.test.ts`
- `src/modules/analytics/rollup-state.test.ts`

### Database and Search

- `tests/integration/tenant-isolation.test.ts`
- `tests/integration/passport-approval-concurrency.test.ts`
- `tests/integration/request-consent-transaction.test.ts`
- `tests/integration/job-outbox-idempotency.test.ts`
- `tests/integration/search-ranking-and-leakage.test.ts`
- `tests/integration/event-import-idempotency.test.ts`
- `tests/integration/deletion-reconciliation.test.ts`
- `tests/integration/organisation-closure-reconciliation.test.ts`
- `tests/integration/analytics-rollup-reconciliation.test.ts`
- `tests/integration/migration-compatibility.test.ts`

### Provider Contracts

- `tests/contracts/storage.contract.test.ts`
- `tests/contracts/email.contract.test.ts`
- `tests/contracts/malware-scanner.contract.test.ts`
- `tests/contracts/website-ingestion.contract.test.ts`
- `tests/contracts/text-extraction.contract.test.ts`
- `tests/contracts/structured-extraction.contract.test.ts`

Every contract runs against the local fake. Provider sandbox variants run nightly and before a field release.

### Browser Journeys

- `tests/e2e/passport-claim-review-publish.spec.ts`
- `tests/e2e/public-search-compare-request.spec.ts`
- `tests/e2e/visitor-recognition-registration-claim.spec.ts`
- `tests/e2e/staff-entry-visitor-verification.spec.ts`
- `tests/e2e/restricted-document-consent.spec.ts`
- `tests/e2e/event-import-booth-qr.spec.ts`
- `tests/e2e/offline-opportunity-sync.spec.ts`
- `tests/e2e/opportunity-inbox-relationship.spec.ts`
- `tests/e2e/cross-event-discovery.spec.ts`
- `tests/e2e/export-delete-anonymise.spec.ts`
- `tests/e2e/organisation-close-transfer-archive.spec.ts`
- `tests/e2e/organiser-scope.spec.ts`

### Security, Operations, and Field Checks

- `tests/security/tenant-and-role-escalation.test.ts`
- `tests/security/platform-operator-escalation.test.ts`
- `tests/security/data-subject-rights-and-abuse-gates.test.ts`
- `tests/security/public-projection-leakage.test.ts`
- `tests/security/upload-and-ingestion-abuse.test.ts`
- `tests/security/identifier-and-export-leakage.test.ts`
- `tests/security/offline-queue-xss-and-expiry.test.ts`
- `tests/operations/backup-restore.test.ts`
- `tests/operations/worker-recovery.test.ts`
- `tests/operations/deletion-resume.test.ts`
- `tests/performance/pilot-load.test.ts`
- `tests/performance/event-spike-and-recovery.test.ts`
- `tests/performance/mobile-throttled-lcp.test.ts`
- `tests/field/event-day-checklist.md`

## Pull Request Gate

Required on every pull request:

1. Format, lint, typecheck, and production build.
2. Domain and authorization unit tests.
3. Database integration tests using isolated PostgreSQL.
4. Fake adapter contract suite.
5. Migration from the representative previous-version fixture.
6. Selected browser smoke journeys.

## Nightly Gate

1. Full browser journey suite.
2. Provider sandbox smoke contracts.
3. Security regression suite.
4. Worker retry, lease, and dead-letter tests.
5. Migration mixed-version and backfill interruption tests.

## Field Release Gate

1. All pull request and nightly gates are green on the release commit.
2. Backup restoration completes within the recorded recovery objective.
3. Provider sandbox checks pass and credentials are valid.
4. The fixed prototype envelope passes: 25,000 Passports; 1,000 event participants; 500 concurrent public and 100 concurrent authorised users; the defined read, submission, analytics, latency, no-loss, no-duplication, job-recovery, and mobile-LCP targets.
5. Event-day checklist passes on supported Android and iOS devices under throttled connectivity.
6. No open critical or high privacy, authorization, data-loss, or duplicate-submission defect remains.

## Test Data Rules

- Use synthetic businesses and documents in local, CI, and preview environments.
- Keep provider fixtures sanitised and reviewed for secrets and personal data.
- Never copy production uploads, identifiers, contact details, consent records, or opportunity notes into test environments.
- Give every fixture a stable purpose and owner. Do not rely on test execution order.
