# ADR 0004: Email Magic-Link Authentication

Status: Accepted

## Context

The first users are business representatives approached through exhibition and operator-assisted workflows. Password recovery would add scope without improving the initial validation.

## Decision

Use email magic links as the first authentication method. Tokens are single-use, expire after 15 minutes, are HMAC-hashed at rest, and are rate-limited without logging the address or token. Successful verification creates a random, hashed, revocable server session in an HTTP-only, SameSite cookie. Sensitive actions require a recently verified session.

## Consequences

- Password storage and reset flows are excluded.
- Email delivery becomes a release dependency with fake and provider contract tests.
- Account-recognition responses must not reveal whether an email already exists before channel verification.
- The fake provider may return the link only outside production. A real transactional email adapter is required before field release.
