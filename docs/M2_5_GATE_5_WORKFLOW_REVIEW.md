# Milestone 2.5 Gate 5: Owner and Evidence Workflow

Status: **IN PROGRESS — founder review pending**  
Date: 2026-07-23  
Live development route: [`/app`](http://localhost:3000/app)

## Purpose

Gate 5 turns the existing authenticated company workspace into a guided owner
path. The owner can see what is private, what needs review, and what remains
before a Commercial Profile becomes discoverable.

## Guided path

1. **Workspace** — verified owner enters the company workspace.
2. **Evidence** — add a website or document; extraction remains private and
   produces proposals only.
3. **Commercial Profile** — correct the structured draft and set visibility.
4. **Customise** — open the bounded Gate 4 customizer for the public
   presentation.
5. **Preview** — open the live public projection after publication.
6. **Approve & publish** — submit, approve and publish through the existing
   owner-controlled state machine.

The new workflow rail is responsive, links directly to each task, and reports
source/proposal counts, completion, and locked future steps. It does not bypass
the existing authorisation, evidence approval, or publication boundaries.

## Founder review checklist

- Can an owner understand the next action without reading the whole page?
- Is the difference between private evidence, draft content, and public content
  obvious on a phone?
- Does the customizer link feel like the next natural step after editing the
  Commercial Profile?
- Does the workflow make approval and publication feel deliberate rather than
  like a generic save button?

The owner customizer now loads and saves a typed presentation theme against the
private draft revision. Approved publication snapshots carry that theme into
the public projection without exposing private profile fields.

Remaining Gate 5 work includes a first-class preview of an unpublished revision,
media editing, and explicit empty/loading/error states across the complete path.
