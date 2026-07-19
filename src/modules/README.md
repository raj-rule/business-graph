# Domain Modules

Each folder in this directory owns its schemas, policy rules, services, repository queries, and tests. Route handlers call module services and must not contain business or authorisation rules.

Planned modules:

- auth
- businesses
- passports
- ingestion
- evidence
- search
- events
- opportunities
- consent
- relationships
- analytics
- imports
- notifications

Cross-module writes require an explicit domain service. Background actions use a job or outbox row created in the same transaction as the protected state change.
