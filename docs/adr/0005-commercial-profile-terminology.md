# ADR 0005: Commercial Profile Terminology

Status: Accepted  
Date: 2026-07-19

## Context

The prototype originally called its permanent company object a “Business Passport”. User review found that “Passport” can imply travel, identity verification, compliance, or a document rather than the product's real purpose.

Business Graph needs language that immediately communicates a reusable, owner-controlled presentation of a company's capabilities, products and services, evidence, offers, requirements, freshness, and commercial intent.

## Decision

The canonical product term is **Commercial Profile**.

Terminology hierarchy:

| Context                         | Term                      | Meaning                                                                                                                                |
| ------------------------------- | ------------------------- | -------------------------------------------------------------------------------------------------------------------------------------- |
| Permanent business-owned object | Commercial Profile        | The reusable structured commercial identity controlled by the company.                                                                 |
| Public URL                      | Public Commercial Profile | The approved buyer-facing projection available across direct sharing, exhibitions, and marketplace discovery.                          |
| Exhibition presentation         | Digital booth             | An event presentation of approved Commercial Profile data plus typed event fields. It is not a separate company identity.              |
| Navigation device               | Profile Spine             | The consistent visual and interaction structure connecting identity, capabilities, evidence, products/services, intent, and freshness. |

“Verified Commercial Profile” is prohibited unless an explicitly defined verification process supports the precise claim. Owner approval is labelled **owner approved**, not independently verified.

## Implementation Transition

M1 and M2 shipped internal identifiers such as `BusinessPassport`, `PassportRevision`, and `PassportFieldProvenance`.

During Milestone 2.5:

1. Change all client-facing copy, metadata, analytics labels, tests, and documentation to Commercial Profile terminology.
2. Rename application/domain types and service names deliberately, with compiler-assisted changes and complete tests.
3. Preserve existing database tables and migration history with explicit ORM mappings where practical; do not perform a destructive table replacement for terminology alone.
4. Add a compatibility plan for stored job payload names, URLs, audit events, and analytics properties before renaming any persisted contract.
5. Keep stable public URLs unless a separate URL decision is approved. Terminology does not justify breaking shared links.

## Consequences

- The product is easier to explain in a first meeting.
- The term covers use before, during, and after exhibitions without making the event the root product.
- Digital booth remains useful as a contextual presentation term.
- Internal renaming requires controlled engineering work, but doing it before Milestone 3 prevents the legacy name from spreading through search, comparison, analytics, and event modules.
