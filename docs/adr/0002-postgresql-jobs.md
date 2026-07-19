# ADR 0002: PostgreSQL Jobs and Outbox

Status: Accepted

## Context

Extraction, indexing, imports, email, deletion, and reconciliation must be retryable without adding queue infrastructure before product validation.

## Decision

Persist versioned jobs in PostgreSQL in the same transaction as their triggering state change. Workers will claim rows with transactional locking, leases, bounded concurrency, retry limits, exponential backoff, and dead-letter states.

## Consequences

- Accepted state changes cannot lose their background work.
- Every job requires an idempotency key, schema version, attempt count, next attempt time, and trace reference.
- A dedicated queue is deferred until measured database contention justifies it.
