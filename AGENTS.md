# Business Graph Engineering Rules

- Preserve the product invariants in `agent.md` and the decisions in `PROTOTYPE_DEVELOPMENT_PLAN.md`.
- Keep routes thin. Domain rules belong in `src/modules`; infrastructure belongs in `src/lib`.
- Protected reads and mutations must use the typed authorisation boundary once it is implemented.
- Public projections must never select draft, restricted, private, identifier, or contact data.
- AI or document extraction creates drafts only. It never publishes claims.
- Use server components by default and client components only for browser interaction.
- Add tests with every state transition, policy rule, repository query, or background job.
- Do not introduce microservices, a generic event bus, payments, ticketing, or a full CRM during the prototype.
