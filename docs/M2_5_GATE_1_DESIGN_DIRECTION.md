# Milestone 2.5 Gate 1: UI Audit and Design Direction

Status: **APPROVED BY FOUNDER — 19 July 2026**  
Date: 2026-07-19  
Canonical product term: **Commercial Profile**

## 1. Gate 1 Decision Summary

Recommended direction: **Ares Commercial Infrastructure**

The interface should present Business Graph as commercial infrastructure for companies, not as a profile directory, lead scanner, event app, or template website builder.

The permanent object is the **Commercial Profile**. A public Commercial Profile is the company-owned digital showcase. At an exhibition, the same approved profile is presented as a digital booth.

The design combines:

- Ares-inspired atmospheric depth, warm mineral surfaces, oxide-orange signal colour, black structure, technical rhythm, and deliberate motion.
- Editorial company storytelling that makes capabilities, evidence, products/services, commercial intent, and freshness easy to evaluate.
- A stable **Profile Spine** that makes different company-themed pages remain recognisably Business Graph.
- Mobile-native interaction patterns that reduce flat scrolling without hiding information.

## 2. Evidence Captured

These screenshots record the live M2 baseline before the M2.5 redesign. They intentionally contain the former “Passport” copy because they are historical audit evidence.

| Screen              | Desktop                                         | Mobile                                       |
| ------------------- | ----------------------------------------------- | -------------------------------------------- |
| Landing page        | [View baseline](ui-audit/landing-desktop.png)   | [View baseline](ui-audit/landing-mobile.png) |
| Public company page | [View baseline](ui-audit/profile-desktop.png)   | [View baseline](ui-audit/profile-mobile.png) |
| Owner editor        | [View baseline](ui-audit/editor-desktop.png)    | [View baseline](ui-audit/editor-mobile.png)  |
| Company workspace   | [View baseline](ui-audit/workspace-desktop.png) | Not yet required for Gate 1                  |
| Sign in             | Not yet required for Gate 1                     | [View baseline](ui-audit/login-mobile.png)   |

Measured document heights at the captured viewports:

| Screen                    |  Viewport | Document height |
| ------------------------- | --------: | --------------: |
| Landing                   | 1440×1000 |         1000 px |
| Landing                   |   390×844 |         1320 px |
| Public Commercial Profile | 1440×1000 |         1172 px |
| Public Commercial Profile |   390×844 |         1554 px |
| Empty owner editor        | 1440×1000 |         1000 px |
| Empty owner editor        |   390×844 |         1294 px |

The height itself is not the defect. The defect is that mobile length is created almost entirely by stacked text and cards without useful navigation, summaries, media, or progressive detail.

## 3. Route and Experience Inventory

| Route                          | Audience                   | Current purpose                            | M2.5 treatment                                                                                                                            |
| ------------------------------ | -------------------------- | ------------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------- |
| `/`                            | Public                     | Product introduction                       | Complete Ares-inspired storytelling redesign.                                                                                             |
| `/login`                       | Business representative    | Passwordless access                        | Bring into the platform shell; improve expectations, recovery and status states.                                                          |
| `/app`                         | Authenticated company user | Company selection, claim and privacy tools | Establish task hierarchy and separate primary company work from secondary account/privacy actions.                                        |
| `/app/businesses/:id/passport` | Owner/admin/editor         | Evidence ingestion and profile lifecycle   | Retain stable route initially; redesign as Commercial Profile workspace and migrate the route only with redirects if separately approved. |
| `/businesses/:slug`            | Buyers, partners, visitors | Approved public company projection         | Rebuild as adaptive public Commercial Profile/digital booth. Stable public URLs remain unchanged.                                         |
| `/businesses/:slug/qr`         | Public                     | QR image                                   | Preserve stable output; improve its presentation context, not its data contract.                                                          |

Route names are implementation details. No URL is changed merely to replace a product term.

## 4. Prioritised Audit Findings

### P0 — blocks a professional first meeting

| ID    | Finding                                                                                    | Evidence                                                                                            | Required response                                                                                                   |
| ----- | ------------------------------------------------------------------------------------------ | --------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------- |
| P0-01 | The former “Passport” label does not explain the permanent commercial purpose.             | Every baseline screen requires interpretation of the term.                                          | Use Commercial Profile in public language; retain digital booth only for exhibition presentation.                   |
| P0-02 | The landing page states claims but does not demonstrate the product.                       | The right-hand panel is a numbered text list called “Approved prototype direction”.                 | Replace it with a persistent animated Commercial Profile object and original before/during/after visual story.      |
| P0-03 | The landing page's first impression is generic and visually empty.                         | Arial, one green accent, large unused background, default card, no illustration or product preview. | Apply Ares Commercial Infrastructure direction, custom type, meaningful illustration and restrained GSAP motion.    |
| P0-04 | The public page reads like a database projection, not a digital showcase.                  | Headline, paragraph, QR, one capability card and one product card are the full experience.          | Build identity, proof, media, capability, product, intent and freshness compositions through the Profile Spine.     |
| P0-05 | QR dominates the public page before company evidence.                                      | On mobile the QR occupies most of a viewport between the introduction and capabilities.             | Make share a compact persistent action; open QR in a focused share layer.                                           |
| P0-06 | Mobile is only a single long column.                                                       | The 390 px public page is 1554 px high despite containing almost no information.                    | Add a 20-second summary, sticky section index, product/media rail, progressive details and direct section access.   |
| P0-07 | The owner workflow begins with extraction infrastructure instead of the owner's next task. | “Evidence and extracted proposals” appears above profile state; “Start” appears near the bottom.    | Lead with current status, next action and progress. Move sources and proposals into a focused Evidence destination. |
| P0-08 | The evidence UI exposes implementation-shaped information.                                 | Proposal values render as raw JSON when evidence exists.                                            | Use field-specific before/proposed comparison with source, confidence, conflict and explicit consequence.           |
| P0-09 | No real company media or brand layer exists.                                               | All companies receive the same colours, typography, cards and empty surfaces.                       | Add approved media plus guarded theme/layout customisation.                                                         |
| P0-10 | Public/private comprehension is too abstract.                                              | Visibility is a dropdown and the owner cannot see the exact public result while editing.            | Add audience controls, exact public preview and pre-publish privacy checks.                                         |

### P1 — weakens clarity, trust or smoothness

| ID    | Finding                                                                               | Required response                                                                                  |
| ----- | ------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------- |
| P1-01 | “No password required” is styled like a disabled secondary action.                    | Replace with short supporting copy near the sign-in action.                                        |
| P1-02 | The workspace mixes company work, claims and privacy requests at equal visual weight. | Prioritise the active company's next task; place account/privacy tools in a secondary destination. |
| P1-03 | Completeness is an unexplained percentage.                                            | Break it into meaningful categories with missing-information actions.                              |
| P1-04 | Repeated white rounded cards create template-like visual monotony.                    | Establish editorial section grammar, varied structured layouts and purposeful surfaces.            |
| P1-05 | Status labels depend on small pills and internal state wording.                       | Use plain-language state, reason, next action and restrained signal treatment.                     |
| P1-06 | Source files contain broken encoded characters such as `Â·` and `Workingâ€¦`.         | Remove mojibake and add a visible-copy regression check.                                           |
| P1-07 | Sparse content looks accidental rather than intentionally incomplete.                 | Design explicit rich and sparse Commercial Profile templates.                                      |
| P1-08 | There is no content density strategy for long names, many products or missing images. | Include stress fixtures and visual regression for content extremes.                                |

## 5. Approved Naming Architecture

| Concept                                     | Display term               |
| ------------------------------------------- | -------------------------- |
| Reusable owner-controlled company object    | Commercial Profile         |
| Approved buyer-facing projection            | Public Commercial Profile  |
| Event-specific presentation                 | Digital booth              |
| Cross-section navigation and visual grammar | Profile Spine              |
| Assisted source processing                  | Evidence-assisted drafting |

The language must not call the Commercial Profile “verified” merely because an owner approved it. Use **owner approved** unless a separate, defined verification claim is true.

Implementation transition is recorded in [ADR 0005](adr/0005-commercial-profile-terminology.md).

## 6. Recommended Visual Direction

### Ares Commercial Infrastructure

Purpose: make Business Graph feel like the infrastructure through which a company's commercial identity travels and remains useful.

Emotional sequence:

1. **First three seconds:** advanced and memorable.
2. **First ten seconds:** clear and commercially relevant.
3. **First minute:** credible, controlled and trustworthy.

Visual system snapshot:

| Token group        | Gate 1 direction                                                                                                 |
| ------------------ | ---------------------------------------------------------------------------------------------------------------- |
| Dominant structure | Near-black mineral ink, not pure black across every surface.                                                     |
| Signal             | Ares oxide orange `#CB4D22`, reserved for commercial movement, key actions and active Profile Spine states.      |
| Canvas             | Warm off-white `#F4EEEA`.                                                                                        |
| Secondary surface  | Mineral sand `#EAE0D6`.                                                                                          |
| Supporting earth   | Muted brown `#7A6458`.                                                                                           |
| Company themes     | Compiled into separate semantic variables inside the public Commercial Profile boundary.                         |
| Geometry           | 8 px structural radius, thin technical rules, occasional clipped/offset media—not universal large rounded cards. |
| Texture            | Extremely subtle grain/atmospheric field in hero and selected section transitions only.                          |
| Icons              | Precise outlined set plus original SVG commercial-network diagrams.                                              |

Recommended typography study:

- **Direction A — recommended:** Bricolage Grotesque for display moments and IBM Plex Sans for body/interface text. This has editorial personality and industrial credibility without looking like a default SaaS template.
- **Direction B — constrained alternative:** Barlow Condensed for display moments and Source Sans 3 for body/interface text. This feels more like trade infrastructure and technical signage, but less premium.

Font files, language coverage, licence and real rendering must be verified before Gate 2 approval. No production interface should depend on an unverified remote font request.

Differentiation anchor:

> Business Graph is recognisable through the Profile Spine and moving commercial signal, not through a generic gradient, dashboard card kit, or repeated logo placement.

## 7. Landing-Page Storyboard

The landing page explains one idea through seven scenes. The Commercial Profile remains the same visual object throughout.

| Scene                  | Message                                                              | Primary visual                                                                         | Mild motion                                                 | Mobile behaviour                                                        | Reduced-motion state                         |
| ---------------------- | -------------------------------------------------------------------- | -------------------------------------------------------------------------------------- | ----------------------------------------------------------- | ----------------------------------------------------------------------- | -------------------------------------------- |
| 1. Signal              | Your company should not disappear when an exhibition ends.           | A single commercial signal activates a structured profile core.                        | Short masked type reveal; profile core assembles once.      | Focal object sits behind/alongside concise copy without pinning.        | Fully assembled core is visible immediately. |
| 2. Build               | Turn existing company material into a controlled Commercial Profile. | Website, brochure and catalogue fragments resolve into typed fields.                   | Fragments travel into capability/evidence/product nodes.    | Compact vertical sequence with tap-to-inspect labels.                   | Static source-to-profile diagram.            |
| 3. Control             | AI drafts; the company reviews and publishes.                        | Private draft and public projection appear as distinct layers.                         | A review line moves selected fields from private to public. | Two-state swipe/step control with visible buttons.                      | Side-by-side approved/private diagram.       |
| 4. Before/during/after | One profile works across the full commercial lifecycle.              | The profile core moves through preparation, QR booth and post-event discovery nodes.   | ScrollTrigger advances a three-step signal once.            | Natural stacked steps with a compact progress rail; no pinned viewport. | All three nodes connected in one diagram.    |
| 5. Evaluate            | Buyers see what the company can do and why it is credible.           | A real Commercial Profile preview expands capabilities, products, evidence and intent. | Sections unfold around the Profile Spine.                   | Tappable preview that opens the live demonstration.                     | Final preview shown fully composed.          |
| 6. Connect             | Commercial intent becomes structured action and durable context.     | A request signal connects two company nodes and retains provenance.                    | One line draws between nodes; supporting labels fade in.    | Simple vertical relationship timeline.                                  | Completed relationship diagram.              |
| 7. Act                 | Create, claim or explore a Commercial Profile.                       | Live demonstration card and focused primary action.                                    | Subtle hover/focus response only.                           | Full-width action with proof/reassurance beneath.                       | Identical content with no entrance delay.    |

GSAP boundary:

- GSAP core and ScrollTrigger exist only in the landing visual-story client island.
- Copy, links and diagrams remain server-rendered and understandable without animation.
- Timelines play once by default, clean up on route changes and do not normalise or hijack page scrolling.
- Mobile avoids long pins, horizontal page scrolling and continuous scrub effects.
- Below-the-fold animation and illustration code is lazy-loaded.

## 8. Commercial Profile Information Architecture

### Public mobile first viewport

```text
Company logo              Owner approved
Company name
Primary commercial headline
Industry · Location · Last reviewed

[Primary working action]  [Share]

Principal capability
Strongest proof signal
Current offer/requirement

[Profile Spine: Overview | Capabilities | Products | Proof | Intent]
```

### Public document order

1. Company identity and working actions.
2. Twenty-second commercial summary.
3. Featured capability and proof.
4. Capabilities and industries served.
5. Products and services with media/specification detail.
6. Evidence, process, capacity and freshness.
7. Current offers and requirements.
8. Company story, locations and approved external links.
9. Share/QR and review metadata.

The Profile Spine provides direct access but does not change semantic document order. Search engines, assistive technology and no-JavaScript users receive the complete meaningful document.

### Owner workspace order

1. Company and Commercial Profile state.
2. Next required action and completeness categories.
3. Exact public preview.
4. Overview.
5. Capabilities.
6. Products and services.
7. Evidence-assisted drafting.
8. Commercial intent.
9. Media and booth appearance.
10. Review and publish.
11. Revision history and settings.

## 9. Mobile Interaction Decisions

| Need                                   | Pattern                                      | Guardrail                                                                        |
| -------------------------------------- | -------------------------------------------- | -------------------------------------------------------------------------------- |
| Reach any major section quickly        | Sticky Profile Spine/scroll-spy              | Text labels remain available; not icon-only.                                     |
| Browse products visually               | Scroll-snap media rail                       | Visible previous/next controls, position, list/detail fallback and no autoplay.  |
| Read specifications without huge cards | Expandable summary plus focused detail sheet | Deep link, focus trap, back/close control and reading-position restoration.      |
| Inspect images                         | Full-screen media viewer                     | Captions, alt text, swipe plus buttons and no gesture-only actions.              |
| Understand the company immediately     | Twenty-second summary                        | Uses approved structured fields, not generated marketing filler.                 |
| Share at a booth                       | Compact sticky share action                  | QR opens on demand rather than occupying the primary narrative.                  |
| Handle sparse profiles                 | Deliberate compact template                  | Missing sections are omitted; the interface does not show a wall of empty cards. |

## 10. Adaptive Company Theme Boundary

### Business Graph always controls

- Profile Spine and semantic order.
- Trust, owner-approval, provenance, sample-data and freshness presentation.
- Accessibility, focus, touch targets, safe areas and responsive behaviour.
- Primary action placement and all error/loading/empty states.
- Public/private projection and structured data meaning.
- Performance and media delivery budgets.

### Company can control

- Approved logo, cover, product, process and evidence media.
- Accessible derived palette plus premium manual adjustments.
- Curated font pairing.
- Hero, capability, product/gallery and evidence layout variants.
- Optional section visibility and allowed section ordering.
- Featured capability/product, density, media crop, background treatment and motion intensity.

### Company cannot control

- Arbitrary HTML, CSS, JavaScript, trackers or remote embeds.
- Free-positioned layouts or custom components.
- Removal or imitation of trust/provenance labels.
- Colours or fonts that fail accessibility/licensing validation.
- Layout choices that alter the meaning or privacy of approved content.

## 11. Required Content and Media

Gate 2 wireframes can use a clearly labelled fictional industrial company. Gate 3's client-facing vertical slice requires an approved real company or explicit permission to use representative assets.

Required reference-company package:

- Logo in SVG or high-resolution transparent PNG.
- Brand colours or current website URL.
- One wide facility/process/banner image.
- Three to six product/service images.
- One process/workflow image or approved process description for a diagram.
- Capability descriptions, industries served and capacity statements.
- Evidence/certification information that can legally be displayed.
- Current offer or requirement if available.
- Location and approved external links.
- Asset ownership/source and alt-text notes.

No generated illustration may invent a product, factory, certification, customer, capacity or proof claim.

## 12. Gate 1 Approval Checklist

Approve or amend the following before Gate 2:

1. Canonical name: **Commercial Profile**.
2. Recommended visual direction: **Ares Commercial Infrastructure**.
3. Differentiation anchor: **Profile Spine plus moving commercial signal**.
4. Recommended typography study: **Bricolage Grotesque + IBM Plex Sans**.
5. Seven-scene landing story and landing-only mild GSAP boundary.
6. Public and owner information architecture.
7. Mobile interaction patterns and prohibition on endless flat-card presentation.
8. Two-layer company customisation boundary.
9. Use of a labelled fictional company through Gate 2 and approved real assets before Gate 3.

Gate 1 approval authorises Gate 2 system specifications and responsive prototypes. It does not authorise unreviewed final styling or the Gate 3 production landing page.

## 13. Gate 1 Work Completed

- Captured desktop/mobile baseline screenshots for the landing page, public profile, sign-in, company workspace and empty owner editor.
- Recorded the Commercial Profile terminology decision and safe internal migration strategy in ADR 0005.
- Replaced current client-facing “Passport” copy with Commercial Profile terminology without changing stable routes or persisted contracts.
- Updated affected end-to-end expectations.
- Fixed a hydration race discovered during the audit by keeping client-handled company create/claim forms disabled until hydration. This prevents a fast click from falling through to an unintended native GET submission.
- Verified formatting and linting.
- Verified TypeScript compilation.
- Verified all 41 unit/integration tests.
- Verified six focused desktop/mobile Playwright cases covering the landing page, company creation/review/publication and evidence-assisted drafting.
