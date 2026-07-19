# ADR 0003: Private Object Storage Adapter

Status: Accepted

## Context

Business documents may contain restricted claims and identifiers. Development and tests must not depend on production storage.

## Decision

Use a typed private-object-storage adapter. Local development starts with an in-memory fake. Production will use private S3-compatible storage with short-lived signed access after an authorisation decision.

## Consequences

- Uploaded objects are private by default.
- Application modules do not depend directly on a storage vendor SDK.
- Production document ingestion remains disabled until its legal and provider gate passes.
