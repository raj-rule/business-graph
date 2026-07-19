# ADR 0001: Modular Monolith

Status: Accepted

## Context

The prototype covers identity, Passports, search, events, opportunities, consent, analytics, and imports. These workflows share transactions and are not proven to need independent deployment.

## Decision

Use one Next.js codebase and container image with separate web and worker process types. Domain code is isolated under `src/modules`; infrastructure is under `src/lib`. PostgreSQL is the transactional database and initial search engine.

## Consequences

- Domain boundaries remain explicit without distributed transactions.
- Web and worker releases use the same schema and job payload versions.
- No microservice or generic event bus is introduced during the prototype.
