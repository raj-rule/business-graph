# R0 Field Release Checklist

Status: **CLOSED**  
Last updated: 2026-07-19

This record is deliberately not an approval. R0 may be rehearsed with public company websites and visibly labelled demonstration documents, but it must not process real private company documents or be represented as legally cleared for field use until every required reviewer records a decision.

| Gate                           | Current state                         | Required evidence before opening                                                                                      |
| ------------------------------ | ------------------------------------- | --------------------------------------------------------------------------------------------------------------------- |
| Public-source drafting rules   | Pending qualified Indian legal review | Reviewer, decision date, approved source classes, correction path, and restrictions                                   |
| Ownership claims               | Pending qualified Indian legal review | Approved verification paths, dispute handling, and operator escalation rules                                          |
| Privacy notice                 | Pending qualified Indian legal review | Versioned notice, effective date, owner, and publication location                                                     |
| Retention and deletion         | Pending qualified Indian legal review | Retention categories, periods, legal-hold rules, and deletion runbook                                                 |
| Transactional invitations      | Pending qualified Indian legal review | Approved purpose, content, suppression, and opt-out rules                                                             |
| Production document processing | Closed                                | Counsel approval plus documented storage, scanner, extractor, subprocessors, region, retention, and incident controls |
| Provider data processing       | Closed                                | Signed processing terms and recorded provider/security review                                                         |

Runtime enforcement:

- `ALLOW_PRODUCTION_DOCUMENTS` and `PROVIDER_PROCESSING_APPROVED` must both be `true` before a non-demonstration document is accepted.
- Public website intake remains restricted to HTTPS and rejects credentials, non-standard ports, private/local DNS answers, private IP ranges, unsafe redirects, oversized responses, and unsupported content types.
- All evidence metadata, stored objects, extracted text, and proposals default to private.
- Extraction can create proposals only. An authorised person must accept a proposal into a private draft, and the existing review/approve/publish workflow remains mandatory.

Operational gaps that still block field release:

- Replace the local filesystem adapter with approved private object storage.
- Replace the fake malware scanner and fake extractor with approved provider adapters and run their sandbox contract suites.
- Add infrastructure egress controls to complement application-level website checks and prevent DNS-rebinding bypass.
- Rehearse 25 company drafts and record completion time, failure rate, operator effort, and phone-review findings.
