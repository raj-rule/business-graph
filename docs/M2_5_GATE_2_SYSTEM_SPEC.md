# Milestone 2.5 Gate 2: System and Responsive Prototype

Status: **APPROVED BY FOUNDER — 21 July 2026**  
Date: 2026-07-19  
Live development route: [`/design/m2-5`](http://localhost:3000/design/m2-5)

## 1. Purpose

Gate 2 converts the approved Ares Commercial Infrastructure direction into buildable rules before the production landing page or public Commercial Profile is replaced.

The deliverable proves:

- Business Graph can retain one recognisable interaction grammar while two companies look materially different.
- Company colours can be corrected into accessible semantic roles.
- Premium customisation can be expressed through typed capabilities without adding billing.
- The public Commercial Profile can work as a mobile-first interactive document instead of an endless flat-card page.
- Design ambition can remain isolated from protected data and publication rules.
- The Commercial Profile can operate as a commercial decision graph rather than imitating the company's existing website.

The live route is intentionally unavailable when `NODE_ENV=production`.

## 1.1 Architecture correction: not a company website

The first Gate 2 prototype still used a familiar corporate-site sequence: large identity hero, section navigation, capability feature, product cards, proof and company copy. Strong styling did not make that architecture unique. It risked reducing Business Graph to a second website builder.

Revision 2 replaces that sequence with a **Commercial Decision Graph**:

1. The visitor selects a commercial lens: buyer, supplier, or partner.
2. The opening relationship map answers a visitor-specific commercial question.
3. A Commercial Thread connects capability → application → deliverable → evidence.
4. An Evidence Ledger exposes claim type, scope, ownership, and freshness.
5. Live Intent explains what the company offers, needs, or wants to build now.
6. The relationship dock preserves the selected context for Milestone 4's structured request workflow.
7. The permanent business record shows how the same identity projects into direct sharing, exhibitions, marketplace discovery, and relationship history.

The company can personalise the presentation, but it cannot replace these semantics with About/Services/Gallery pages, promotional carousels, a blog, arbitrary blocks, or custom code. The Profile Spine remains navigation; the Commercial Thread is the primary differentiation anchor.

## 2. Design System Tokens

### 2.1 Platform tokens

| Role                | Token                 | Gate 2 value/rule                                          |
| ------------------- | --------------------- | ---------------------------------------------------------- |
| Platform ink        | `--bg-ink`            | Near black mineral structure.                              |
| Platform signal     | `--bg-signal`         | Ares oxide orange `#CB4D22`.                               |
| Platform canvas     | `--bg-canvas`         | Warm neutral `#F4EEEA`.                                    |
| Platform surface    | `--bg-surface`        | Mineral sand `#EAE0D6`.                                    |
| Display type        | `--font-display`      | Self-hosted Bricolage Grotesque Variable.                  |
| Body/interface type | `--font-body`         | Self-hosted IBM Plex Sans Variable.                        |
| Base spacing        | `--space-unit`        | 8 px, with optical exceptions documented per component.    |
| Structural radius   | `--radius-structural` | 5–8 px; pills only for compact status/filter semantics.    |
| Focus               | `--focus-ring`        | 3 px company accent or platform signal with 2–3 px offset. |
| Control motion      | `--motion-control`    | 120–240 ms.                                                |
| Section motion      | `--motion-section`    | 240–480 ms, landing-only exceptions documented separately. |

### 2.2 Compiled company tokens

Every public Commercial Profile receives validated CSS variables from the theme compiler:

| Token               | Source/rule                                                                                     |
| ------------------- | ----------------------------------------------------------------------------------------------- |
| `--cp-brand`        | Approved raw company primary colour. It may be decorative even when it is not readable as text. |
| `--cp-brand-action` | Company primary adjusted when required to reach 4.5:1 against the selected canvas.              |
| `--cp-on-brand`     | Black or white selected for the strongest contrast on the raw brand colour.                     |
| `--cp-secondary`    | Approved secondary brand colour.                                                                |
| `--cp-accent`       | Approved supporting accent used for focus and restrained emphasis.                              |
| `--cp-canvas`       | Company canvas colour.                                                                          |
| `--cp-surface`      | Company secondary surface.                                                                      |
| `--cp-ink`          | Automatically selected black/white foreground for the canvas.                                   |
| `--cp-surface-ink`  | Automatically selected foreground for secondary surfaces.                                       |
| `--cp-muted`        | Derived from canvas and ink.                                                                    |
| `--cp-line`         | Derived low-emphasis structural rule.                                                           |
| `--cp-brand-soft`   | Brand/canvas mixture for non-text emphasis.                                                     |

Raw company colours never directly become text, focus, border or action colours without compilation.

## 3. Typography Decision

Gate 2 uses self-hosted packages:

- **Bricolage Grotesque Variable** — expressive display moments, company names, section statements and memorable numbers.
- **IBM Plex Sans Variable** — body copy, controls, technical metadata and dense commercial information.

Why this pairing:

- Bricolage supplies the editorial character missing from the existing generic interface.
- IBM Plex Sans remains legible in technical specifications and small mobile metadata.
- Both are loaded locally through project dependencies, avoiding production dependence on a remote font request.
- Company premium font selection will choose from curated local pairings; arbitrary uploaded font files remain prohibited.

## 4. Responsive Grid and Density

| Context                      | Grid                                        | Behaviour                                                                                 |
| ---------------------------- | ------------------------------------------- | ----------------------------------------------------------------------------------------- |
| Landing/public desktop ≥1280 | 12 columns, max content 1440–1480 px        | Asymmetric editorial splits and deliberate negative space.                                |
| Desktop/tablet 768–1279      | 8 columns                                   | Preserve section hierarchy; collapse secondary visual columns before text becomes narrow. |
| Mobile 360–767               | 4 columns plus 44 px icon rail              | One focused section and one poster frame at a time; no internal horizontal scrollbars.    |
| Compact profile              | Reduced vertical section rhythm             | Does not reduce touch targets, type legibility or proof visibility.                       |
| Spacious profile             | Increased section rhythm and media presence | Does not hide content below animation or empty visual space.                              |

Commercial Profile templates use container queries so a phone preview behaves like a phone even inside the desktop customiser.

## 5. Component State Inventory

Every production component must specify:

1. Default
2. Hover, where a hover-capable pointer exists
3. Keyboard focus-visible
4. Active/selected
5. Disabled with a visible reason where consequential
6. Loading or pending
7. Success confirmation
8. Warning requiring review
9. Validation error
10. System failure with retry/recovery
11. Empty/sparse state
12. Read-only/owner-review state
13. Reduced-motion state

The prototype explicitly demonstrates focus, selected controls, sparse-safe section grammar, contrast correction and a focused product detail layer. Loading and mutation states are implemented in later owner-workspace work because the design lab does not mutate persisted data.

## 6. Versioned Theme Contract

Implementation: [`src/modules/commercial-profile-theme/profile-theme.ts`](../src/modules/commercial-profile-theme/profile-theme.ts)

Theme schema version 1 includes:

- Palette source and five raw brand roles.
- Curated font pair.
- Hero, product and capability layout variants.
- Compact, balanced and spacious density.
- Off, mild and expressive-within-budget motion levels.
- None, signal-grid and material-field decorative systems.
- Complete validated section ordering.
- Optional section hiding except the required overview.
- Featured capability and product identifiers.

Compiler invariants:

- Reject malformed colours.
- Reject duplicate/missing section order values.
- Prevent the overview from being hidden.
- Select safe foreground colours.
- Correct action colour contrast to at least 4.5:1 against the canvas.
- Report every automatic correction to the owner preview.
- Reject premium configuration when the required capability key is absent.

### 6.1 Premium capability keys

| Capability                              | Controls                                      |
| --------------------------------------- | --------------------------------------------- |
| `profile.theme.manual_palette`          | Manual palette adjustment.                    |
| `profile.theme.font_pair`               | Curated type pairing.                         |
| `profile.layout.variants`               | Hero, product and capability layout variants. |
| `profile.layout.section_order`          | Reordering and optional section hiding.       |
| `profile.presentation.density`          | Compact or spacious density.                  |
| `profile.presentation.decorative`       | Background/material treatment.                |
| `profile.presentation.featured_content` | Featured capability/product.                  |
| `profile.presentation.motion`           | Off or enhanced motion.                       |

Free baseline remains logo/media, accessible auto-generated palette and the default responsive layout. No payment or checkout logic is introduced.

## 7. Mobile and Desktop Wireframes

### 7.1 Landing page

```text
Desktop
┌──────────────────────────────────────────────────────────────────┐
│ Brand/navigation                                Sign in · Create │
├────────────────────────────┬─────────────────────────────────────┤
│ Commercial proposition     │ Persistent Commercial Profile core │
│ concise proof + action     │ and animated commercial signal      │
├────────────────────────────┴─────────────────────────────────────┤
│ Source → Review → Publish → Event → Discovery → Relationship     │
├──────────────────────────────────────────────────────────────────┤
│ Live Commercial Profile preview · trust boundary · action        │
└──────────────────────────────────────────────────────────────────┘

Mobile
┌─────────────────────────────┐
│ Brand                Sign in│
│ Commercial proposition     │
│ [Profile core illustration]│
│ [Primary action]           │
├─────────────────────────────┤
│ Natural seven-step story   │
│ with compact progress rail │
├─────────────────────────────┤
│ Live profile preview       │
└─────────────────────────────┘
```

### 7.2 Public Commercial Profile — revision 2

The current prototype uses this decision architecture:

```text
PERMANENT RECORD BAR: identity · owner approval · freshness
        ↓
VISITOR LENS: buyer | supplier | partner
        ↓
COMMERCIAL DECISION GRAPH
company ↔ relevant capability ↔ strongest proof ↔ live intent
        ↓
COMMERCIAL THREADS
capability → application → deliverable → evidence → inspect record
        ↓
EVIDENCE LEDGER → LIVE INTENT → REUSABLE BUSINESS RECORD
        ↓
PERSISTENT RELATIONSHIP CONTEXT (structured action arrives in M4)
```

On mobile, the same semantics become focused, button-controlled poster screens. The visitor can change lens, reach a principal section, move between records with previous/next controls, or inspect a connected record without traversing a promotional home-page sequence or swiping an internal horizontal rail.

The original Gate 2 website-like baseline is retained below only as the rejected comparison that motivated Revision 2; it is not approved for implementation.

```text
Desktop
┌──────────────────────────────────────────────────────────────────┐
│ Business Graph                            Owner approved · Fresh │
├──────────────────────────────┬───────────────────────────────────┤
│ Company identity, statement  │ Brand/profile signal or media     │
│ and working actions          │                                   │
├──────────────────────────────────────────────────────────────────┤
│ Profile Spine: Overview · Capabilities · Products · Proof · ... │
├──────────────────────────────────────────────────────────────────┤
│ 20-second summary: capability · proof · intent                  │
├──────────────────────────────────────────────────────────────────┤
│ Editorial sections and company-selected layout variants         │
└──────────────────────────────────────────────────────────────────┘

Mobile
┌─────────────────────────────┐
│ Brand       Owner approved  │
│ Logo                        │
│ Company name                │
│ Headline                    │
│ [Explore] [Share]           │
├─────────────────────────────┤
│ Profile Spine (scroll-snap) │
├─────────────────────────────┤
│ 20-second summary rail      │
├─────────────────────────────┤
│ Featured capability        │
│ Product media rail         │
│ Focused detail sheet       │
│ Proof · Intent · Company   │
└─────────────────────────────┘
```

### 7.3 Owner workspace

```text
Desktop: task navigation | focused editor | exact public preview
Mobile:  profile state → next action → section task → sticky save/preview

Evidence, media, appearance, review/publish and history are destinations,
not a single uninterrupted form.
```

### 7.4 Evidence review

```text
Source and processing state
┌─────────────────────────────┐
│ Field: Commercial headline │
│ Current value              │
│ Proposed value             │
│ Source excerpt · location  │
│ Confidence · conflict      │
│ [Accept to private draft]  │
│ [Ignore]                   │
└─────────────────────────────┘
```

## 8. Media Model Proposal

M2.5D requires a bounded media model, not a general asset manager.

### `BusinessMedia`

| Field                                                         | Rule                                                                           |
| ------------------------------------------------------------- | ------------------------------------------------------------------------------ |
| `id`, `businessId`                                            | Stable ownership and authorisation scope.                                      |
| `role`                                                        | Logo, cover, product, service, facility, process, evidence or infographic.     |
| `storageKey`                                                  | Private object-storage key; never a trusted public URL supplied by the client. |
| `originalFilename`, `mimeType`, `byteSize`                    | Validation and audit metadata.                                                 |
| `width`, `height`, `checksum`                                 | Rendition safety, layout stability and duplicate detection.                    |
| `altText`, `caption`                                          | Required before public use according to media role.                            |
| `sourceType`, `sourceUrl`, `attribution`, `rightsConfirmedAt` | Ownership/licensing record.                                                    |
| `focalPointX`, `focalPointY`                                  | Controlled crop across company-selected layouts.                               |
| `visibility`                                                  | Private, restricted or public; private by default.                             |
| `approvalState`                                               | Draft, in review, approved or rejected.                                        |
| `scanState`                                                   | Existing malware-scanning boundary.                                            |
| `sortOrder`, `createdAt`, `updatedAt`                         | Stable presentation and audit.                                                 |

### Publication flow

1. Upload to private storage.
2. Validate MIME signature, dimensions, byte size and configured quota.
3. Scan before extracting metadata or producing renditions.
4. Record source/rights, alt text, caption, role and focal point.
5. Owner selects public visibility and submits the profile revision.
6. Approval snapshots explicit media identifiers and presentation order.
7. Public projection selects approved public media only.
8. CDN/public rendition URLs are derived server-side and remain revocable.

Theme configuration never changes media visibility or approval state.

## 9. Theme Draft and Publication Proposal

### `CommercialProfileThemeRevision`

- Belongs to the same Business/Commercial Profile boundary.
- Stores `schemaVersion`, validated JSON configuration, state, creator, reviewer, timestamps and checksum.
- Has only one mutable draft at a time.
- Publishes independently of text editing only when the referenced media and Commercial Profile revision remain valid.
- Public projection receives compiled semantic tokens and allowlisted variants, never raw custom code.
- Rollback creates a new draft from a prior approved configuration; it does not mutate audit history.

Recommended state sequence:

```text
DRAFT → IN_REVIEW → APPROVED → PUBLISHED
  ↑         │
  └─────────┘ return to draft

PUBLISHED → SUPERSEDED after a later approved theme is published
```

## 10. Motion Map

| Context           | Trigger                          |            Duration | Method                | Reduced motion                      |
| ----------------- | -------------------------------- | ------------------: | --------------------- | ----------------------------------- |
| Landing hero      | First meaningful paint/hydration |          420–700 ms | Gate 3 GSAP timeline  | Final composed state immediately.   |
| Landing lifecycle | Section enters viewport once     | 320–600 ms per step | Gate 3 ScrollTrigger  | Static connected lifecycle diagram. |
| Profile signal    | Profile header visible           |  2.8 s subtle pulse | CSS transform/opacity | No pulse.                           |
| Profile Spine     | Section navigation               |          140–220 ms | Native scroll/CSS     | Immediate jump or browser default.  |
| Product rail      | Direct touch/button input        |              Native | CSS scroll snap       | Same behaviour; no autoplay.        |
| Product detail    | Explicit open/close              |          180–260 ms | CSS opacity/transform | Immediate layer transition.         |
| Save/status       | State change                     |          140–220 ms | CSS                   | Text/icon state remains.            |

No scroll normalisation, scroll hijacking, autoplay carousel, continuous parallax or essential animation is allowed.

## 11. Live Prototype Controls

The development route demonstrates:

- Ares Foundry and Blue Current company palettes.
- Phone and desktop container-query previews.
- Relationship-map, evidence-first and offer-first opening compositions.
- Connected-thread, decision-ledger and focused-trace offer variants.
- Compact, balanced and spacious density.
- Automatic action contrast and correction messaging.
- Buyer, supplier, and partner visitor lenses.
- Fixed owner approval, a scroll-reactive mobile timeline, Commercial Thread semantics and Business Graph trust grammar.
- An opening company proposition beyond name and metadata.
- Button-controlled mobile poster carousels for decision signals, Commercial Threads and evidence.
- An application gallery of original process-line, process-skid and service-network visuals tied to commercial context.
- Zero page-level or profile-level horizontal overflow at the Pixel 7 test size.

The prototype contains clearly labelled demonstration data and does not read or publish production data.

## 12. Gate 2 Acceptance Checklist

Founder should test `/design/m2-5` and approve or amend:

1. Bricolage Grotesque + IBM Plex Sans typography.
2. Commercial Decision Graph, Commercial Threads, and Profile Spine navigation.
3. Ares Foundry as the Business Graph-led default.
4. Blue Current as evidence that company theming creates a genuinely different identity.
5. Opening-composition freedom without reverting to website architecture.
6. Connected offer-detail freedom.
7. Compact/balanced/spacious density choices.
8. Mobile visitor lenses, scroll-reactive timeline, poster carousels, application visuals and product-detail behaviour.
9. Locked platform layer versus company-controlled presentation.
10. Theme schema and premium capability boundary.
11. Media model and private-to-public approval flow.
12. Motion map and reduced-motion behaviour.
13. Clear separation from a corporate website, catalogue, directory listing, or generic digital booth.
14. No mobile horizontal scrollbars or swipe-only access to essential profile information.

Gate 2 approval authorises Gate 3 implementation of the production landing page and its original Ares-inspired visual story.
