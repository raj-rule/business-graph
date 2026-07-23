# Milestone 2.5: Frontend, Digital Booth, and UX Refinement

Status: **IN PROGRESS — Gates 1 and 2 approved; Gate 3 implementation underway**

Sequence: **Milestone 2 complete → Milestone 2.5 → Milestone 3**

Estimated effort: **22–28 working days for one experienced full-stack engineer**, assuming review feedback is returned within one working day. The Ares-inspired animated landing page and guarded booth-customisation system make this a substantial product milestone, not a cosmetic pass.

## 1. Outcome

Milestone 2.5 will turn the working Commercial Profile foundation into a credible client-facing product demonstration. The interface must make Business Graph's actual value obvious:

> A company creates and controls one reusable Commercial Profile that presents the company, its capabilities, evidence, and commercial intent before, during, and after exhibitions.

The public Commercial Profile is the company's permanent digital showcase. A digital booth is its exhibition presentation. Exhibition use is the initial go-to-market entry point, not the product boundary. Lead management remains a supporting workflow and must not dominate the information architecture or visual story.

No Milestone 3–8 product capability is removed. This milestone establishes the experience foundation those capabilities will extend.

## 2. Honest Current-State Audit

The current interface proves the workflow but is not ready for a first client meeting.

| Area                      | Current problem                                                                                                               | Required correction                                                                                                                        |
| ------------------------- | ----------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------ |
| Visual identity           | Arial, a generic green palette, repeated white cards, and default Tailwind-like composition make the product feel unfinished. | Establish a recognisable brand direction, typography, tokens, composition rules, and a reusable shell.                                     |
| Public Commercial Profile | The page is text-heavy and reads like a database projection rather than a high-quality digital showcase.                      | Make company identity, capabilities, proof, imagery, intent, freshness, and next actions scannable and visually persuasive.                |
| Owner workspace           | Evidence intake, profile editing, workflow state, and privacy controls compete on one long page.                              | Create clear navigation, progressive disclosure, persistent status, preview, and task-focused steps.                                       |
| Evidence review           | Proposed values are rendered as raw JSON.                                                                                     | Use human-readable field comparisons, source context, confidence, conflict states, and explicit accept/ignore actions.                     |
| Visibility safety         | Owners cannot easily understand the final public result; private item names can still be repeated inside a public summary.    | Add exact public preview, visibility explanations, and a pre-publish overlap warning for private/restricted terms repeated in public text. |
| Visual content            | There is no proper logo, cover, product/process gallery, infographic, or capability visualisation.                            | Add controlled business media and accessible data-driven visuals; do not use decorative filler.                                            |
| Interaction quality       | Feedback is mostly plain text, motion is absent, and loading/empty/error/success states lack polish.                          | Add purposeful feedback, skeletons, transitions, focus management, optimistic interaction only where safe, and reduced-motion support.     |
| Responsive quality        | Pages technically shrink, but key workflows have not been deliberately designed for booth-side phone use.                     | Design and verify mobile hierarchy, sticky actions, touch targets, forms, previews, and QR sharing at defined viewport sizes.              |

## 3. Design Direction

### 3.1 Aesthetic thesis

**Ares Commercial Infrastructure** — editorial clarity combined with restrained industrial precision and an atmospheric sense of connected commercial infrastructure.

- The experience should feel trustworthy, established, commercially intelligent, and quietly advanced.
- The public Commercial Profile is a commercial decision interface, not a company website, SaaS dashboard, catalogue, or sequence of promotional sections. Its job is to let another company trace relevance, capability, evidence, current intent, and a relationship action.
- The owner workspace should feel like a calm publishing studio: structured, guided, and safe.
- The Business Graph platform uses the Ares reference's black, oxide-orange, mineral-brown, and warm-neutral colour roles. Public booths inherit the interaction grammar but apply company-controlled brand tokens within accessibility guardrails.
- Typography must combine one distinctive display face with one highly readable text face. Arial, Inter, Roboto, and unmodified system stacks are excluded from the final direction.

### 3.2 Differentiation anchor: the Commercial Thread

A recognisable Commercial Thread links the facts another company needs to evaluate:

1. Visitor's commercial purpose or lens.
2. Relevant company capability.
3. Applicable industry problem or use case.
4. Concrete deliverable, product, or service.
5. Evidence with source, scope, ownership, and freshness.
6. Current offer, requirement, or relationship intent.
7. A structured next action.

The Commercial Thread appears as a relationship map in the opening view and as traceable rows through the profile. The Profile Spine remains a compact navigation and completeness device, but it is no longer the main differentiation claim. Company themes may change colour, emphasis, density, and approved layout variants; they may not break the Commercial Thread semantics. A screenshot without the Business Graph logo should still be recognisable through these connected commercial records.

This explicitly prevents general website architecture. There is no promotional home-page hero, About/Services/Gallery section stack, testimonial carousel, blog pattern, or arbitrary page-builder canvas inside a Commercial Profile.

### 3.3 Ares reference: what is adopted and what is not

[`ares-infra-DESIGN.md`](ares-infra-DESIGN.md) is an input to the Business Graph landing-page direction, not a complete application design system.

Adopt:

- The `#CB4D22` oxide-orange signal colour, black structure, warm `#F4EEEA`/`#EAE0D6` surfaces, technical labels, compact geometry, atmospheric depth, masked reveals, and deliberate first-screen focal object.
- The industrial-infrastructure metaphor, reinterpreted as a network of reusable company identities and commercial relationships.
- Strong hierarchy, asymmetric editorial composition, restrained border language, and visual layers behind—not over—content.

Adapt:

- Replace the Martian-habitat story with Business Graph's actual lifecycle: company material → reviewed Commercial Profile → exhibition/direct sharing → marketplace discovery → commercial relationship.
- Replace Inter with a more distinctive, licensed and performance-safe display/body pairing selected at Gate 1. The label style may retain a restrained technical character without requiring a third font.
- Rebuild original illustrations and motion for Business Graph. Do not copy source assets, source code, trademarked material, or an unverified template implementation.

Known limitation:

- The Ares document refers to an attached HTML source, but no HTML reference exists in the workspace. Gate 1 can use the written composition, tokens and motion guidance; exact source fidelity is neither possible nor required unless a licensed reference is later provided.

### 3.4 Two-layer booth design system

The public digital booth combines a stable Business Graph brain with a company-controlled brand layer.

**Locked platform layer:** information semantics, Profile Spine, accessibility, responsive behaviour, trust/provenance labels, owner-approved state, privacy boundaries, action placement, structured-data rules, error states, and performance budgets.

**Customisable company layer:** approved logo/media, colour theme, curated font pair, hero treatment, section order, section visibility, content density, product/gallery presentation, card geometry, background treatment, highlight style, and motion intensity.

Company colours are not copied blindly. A theme compiler maps them into semantic roles, checks contrast, derives safe shades, and falls back to accessible values when the logo or website palette cannot support readable text and controls.

### 3.5 Design Feasibility and Impact Index

| Dimension                  | Score | Reason                                                                                                                                              |
| -------------------------- | ----: | --------------------------------------------------------------------------------------------------------------------------------------------------- |
| Aesthetic impact           |   5/5 | The Ares atmosphere, animated commercial graph, Profile Spine, and adaptive booths can be highly memorable.                                         |
| Context fit                |   5/5 | It supports trust, evaluation, evidence, and technical company information.                                                                         |
| Implementation feasibility |   3/5 | The token compiler and bounded layout variants are feasible; unrestricted page building is not.                                                     |
| Performance safety         |   4/5 | Landing-only GSAP, lazy visual layers, CSS booth motion, and optimised media can stay within budget.                                                |
| Consistency risk           |   5/5 | Company customisation creates serious drift risk and therefore requires locked structure, schema validation, previews, and accessibility fallbacks. |

**DFII: 12 — strong, but execute only through the two-layer system and fixed quality gates.**

## 4. Experience Principles

1. **Commercial Profile first.** The permanent company identity and commercial relationship value lead every screen. Exhibition context is presented as one use case.
2. **Trust before decoration.** Ownership, review date, evidence, provenance, visibility, and sample-data status are understandable at a glance.
3. **Progressive disclosure.** Show the right level of detail for the task. Long forms and technical evidence open in focused layers or steps.
4. **Visuals carry information.** Images, diagrams, timelines, and infographics must explain the company or workflow. Filler stock imagery and fake company photography are prohibited.
5. **Mobile is a primary context.** A company representative must be able to review, correct, preview, approve, and share a Commercial Profile from a phone at a booth.
6. **Motion explains state.** Animation communicates navigation, progress, disclosure, confirmation, and change. It never delays reading or becomes the product's personality.
7. **No fake future capability.** Search, requests, opportunity management, and event halls are added in their planned milestones. M2.5 may design extension points but must not present non-working controls as live features.

## 5. Scope

### 5.1 Design foundation

- Brand and interface moodboard with one recommended direction and one constrained alternative.
- Design tokens for colour, typography, spacing, radius, border, elevation, layout, icon sizing, focus, motion, and data visualisation.
- Responsive grid and density rules for marketing, public Commercial Profile, and authenticated workspace contexts.
- Component states for default, hover, focus, active, disabled, loading, success, warning, error, empty, and read-only.
- Iconography and illustration rules. Use one coherent icon family plus custom SVG diagrams where necessary.
- Content style guide for headings, field help, safety messages, commercial language, dates, numbers, status names, and empty states.

### 5.2 Navigation and product shell

- Replace isolated page headers with a consistent public shell and authenticated workspace shell.
- Establish breadcrumbs, page titles, status context, primary actions, and responsive navigation.
- Separate profile building, evidence review, public preview, revision history, and settings into understandable destinations while preserving thin routes and existing authorisation boundaries.
- Provide a mobile bottom action area only for the current task's essential actions.

### 5.3 Landing page

- State the one-time Commercial Profile proposition in the first viewport.
- Translate the Ares atmosphere into a custom “commercial infrastructure” hero: one company signal assembles into an owner-approved Commercial Profile and connects to exhibition, direct-sharing, discovery, and relationship nodes.
- Use a custom before/during/after lifecycle illustration to show the Commercial Profile's permanence and exhibitions as the entry gate.
- Show a realistic, animated Commercial Profile preview rather than a list of prototype claims.
- Explain the workflow visually: pre-draft → owner review → publish once → reuse and remain discoverable. The same Commercial Profile object should visibly persist through every scene.
- Build original SVG/canvas illustrations for business identity, evidence, discovery, commercial intent, and relationship continuity. Use WebGL only if the SVG/canvas direction cannot achieve the approved result within the performance budget.
- Use mild GSAP timelines and ScrollTrigger for the hero reveal, lifecycle progression, visual hand-offs, and a limited number of section entrances. Animation should run once by default and must never be required to understand the content.
- Permit one short sticky narrative section on larger screens. On mobile it becomes a natural stacked sequence with progress indication—no scroll-jacking, long pinned viewport, or sideways page scrolling.
- Give exhibitors and organisers separate but concise relevance paths without repositioning the product as exhibition software.
- Use one clear primary action and one credible demonstration path.

Landing-page story order:

1. **One company, one Commercial Profile.** A company signal becomes a structured, owner-controlled commercial identity.
2. **Before the event.** Public material becomes a private pre-draft and the owner reviews every claim.
3. **During the event.** The same Commercial Profile becomes a high-quality digital booth reached by QR or direct link.
4. **After the event.** The Commercial Profile remains discoverable and retains commercial context instead of disappearing with the exhibition.
5. **What the Commercial Profile contains.** Capabilities, products/services, evidence, offers, requirements, and freshness are shown through a visual system rather than a text feature grid.
6. **Trust boundary.** Extraction drafts; owners approve; visibility is controlled.
7. **Working demonstration.** Open a realistic public Commercial Profile or begin creating/claiming one.

### 5.4 Public Commercial Profile / digital booth

- Create a company-themed, photography-led identity header with company name, industry, location, ownership state, review freshness, and a concise commercial headline.
- Provide a sticky section navigator based on the Profile Spine.
- Add capability summaries, product/service media, industries served, scale/capacity, evidence indicators, current offers/requirements, and company overview using varied but consistent editorial layouts.
- Add an accessible capability map and company/process timeline only when the underlying structured data exists.
- Keep QR sharing useful but subordinate; it must not occupy the primary storytelling area.
- Design both rich and sparse Commercial Profiles so companies with limited approved data still look deliberate rather than broken.
- Make “owner approved”, “sample data”, “source”, “last reviewed”, and visibility boundaries legible without overwhelming the buyer.
- Reserve a real extension point for Milestone 4's structured request action; before M4, use only actions that actually work, such as website and share/QR.
- Render every booth through a validated theme-and-layout configuration so customisation never bypasses the public Commercial Profile projection.
- Provide preview widths and safe-area simulation for common mobile devices inside the booth editor.

### 5.5 Owner workspace and Commercial Profile editor

- Introduce a guided setup/checklist with meaningful completeness categories rather than a single unexplained percentage.
- Add a live public-preview mode that uses the same public projection as the real Commercial Profile.
- Divide editing into Overview, Capabilities, Products & Services, Commercial Intent, Media, and Review & Publish.
- Use repeatable item editors with collapsed summaries, clear add/reorder/remove actions, validation, and mobile-friendly controls.
- Replace visibility dropdowns with understandable audience controls and concise consequences.
- Show unsaved/saving/saved/failed status and protect against accidental navigation with pending changes.
- Keep workflow actions persistent and explain why an action is unavailable.
- Add a pre-publish review containing public content, missing critical information, sample-data labels, freshness, and privacy warnings.
- Add a deterministic high-risk overlap check for private/restricted item names appearing in public overview text. This warns and blocks accidental oversight until the owner acknowledges or edits it; it does not claim to understand every semantic privacy leak.

### 5.6 Evidence and assisted pre-drafting

- Separate source intake, processing status, and proposal review into a clear workflow.
- Replace raw JSON with field-specific, human-readable before/proposed comparisons.
- Show source excerpt, location, extraction confidence, conflict reason, and sample-data state in a consistent provenance panel.
- Provide batch navigation and clear accepted/ignored/conflict outcomes without allowing extraction to publish directly.
- Use progress feedback for queued/scanning/extracting/ready/failed states and explain recoverable next actions.
- Preserve the draft-only extraction invariant and all production-document gates.

### 5.7 Business media and informative visuals

The digital booth cannot reach the required quality using text alone. M2.5 therefore includes the smallest supporting media capability required by the public Commercial Profile:

- Logo, cover image, product/service image, facility/process image, evidence image, and diagram/infographic roles.
- Private upload first; public display only after explicit owner approval and public visibility selection.
- Alt text, caption, source/attribution, sort order, focal point, file type, dimensions, and file-size metadata.
- Existing storage validation, malware scanning, authorisation, and retention rules apply.
- Responsive formats and sizes are generated or selected to prevent layout shift and oversized downloads.
- A media library remains intentionally small; this is not a general-purpose digital asset manager.

Visual rules:

- Prefer real, owner-supplied or properly licensed company material.
- Never invent certifications, facilities, products, clients, capacity, or evidence through generated imagery.
- Brand diagrams and abstract explanatory art may be custom SVG or generated under human review, but must be recorded in an asset register.
- Infographics must be produced from approved structured fields and include an equivalent text representation.
- Do not create a chart merely to fill space. A visual is included only when it makes comparison, process, hierarchy, scale, or timing easier to understand.

### 5.8 Motion and interaction system

- Use GSAP core and ScrollTrigger only in the landing-page visual-story island. Keep the rest of the application CSS-first unless a reviewed interaction proves otherwise.
- Register animations inside a React-safe scoped lifecycle and remove triggers/timelines during cleanup and route changes.
- Load the landing animation code after meaningful first content and keep all server-rendered copy and actions usable before it arrives.
- Use 120–240 ms for controls and 240–480 ms for page-level reveals, with consistent easing tokens.
- Permit one restrained orchestrated entrance on the landing page and public Commercial Profile header.
- Animate section changes, progress, disclosure, save confirmation, and comparison changes with opacity/transform where possible.
- Do not use scroll hijacking, cursor gimmicks, continuous parallax, autoplay video, or animation that hides information.
- Honour `prefers-reduced-motion`; the reduced experience must remain complete and polished.

### 5.9 Guarded booth customisation and premium path

The prototype will implement broad controlled customisation, not a freeform website builder.

Customisation controls:

- Automatically suggest a palette from an approved logo and public company website, then require owner confirmation before applying it.
- Choose or manually adjust primary, secondary, accent, surface, and text intent; derived shades and contrast-safe fallbacks are system-generated.
- Choose from curated, licensed font pairings with known language coverage and performance characteristics.
- Select from at least three hero variants, three product/gallery variants, two capability/evidence visual styles, and compact or spacious density.
- Reorder allowed sections, hide optional sections, pin a featured capability/product, and choose section background/media treatments.
- Configure card geometry, image crop/focal point, banner treatment, decorative pattern intensity, and motion level (`off`, `mild`, or `expressive within budget`).
- Preview rich, sparse, desktop, phone, reduced-motion, and contrast-warning states before saving.
- Save draft theme changes separately from the published booth and explicitly publish a validated theme revision.
- Reset individual options or the complete booth to the accessible Business Graph default.

Premium preparation:

- Store customisation capabilities as typed feature keys and theme-schema versions so advanced options can later be entitlement-gated.
- Every company receives basic personalisation: logo, approved media, an accessible auto-generated brand palette, and the default responsive layout.
- Advanced manual palette control, font pairing, hero/layout variants, section ordering, density, decorative treatments, featured-content controls, and enhanced motion are tagged as premium capabilities from the first schema version.
- During the prototype, premium options are enabled for demonstration accounts through configuration; no payment, subscription checkout, or billing system is added.
- Exact pricing and packaging remain later product decisions. Components consume capability keys instead of containing scattered `free`/`premium` conditions.

Prohibited customisation:

- Arbitrary HTML, CSS, JavaScript, tracking scripts, remote embeds, or unreviewed font files.
- Drag-anything freeform canvases, per-pixel positioning, inaccessible colour overrides, removal of Business Graph trust/provenance, or layout changes that alter information meaning.
- Company theme values entering search snippets, logs, or public records outside the validated public theme projection.

### 5.10 Mobile-first interactive information architecture

Mobile is the primary public-booth and owner-review experience. The design must avoid both a desktop page squeezed into 390 pixels and an endless sequence of flat cards.

- Open with a compact “company in 20 seconds” story containing identity, principal capability, strongest proof, current intent, and primary working action.
- Use a translucent, icon-only vertical Profile Spine on phone and desktop. Mobile icons remain visually small but receive clear selected state, accessible names, and keyboard focus; activating one replaces the focused content panel instead of extending the page.
- Use controlled poster/screen carousels with previous/next buttons and position indicators for mobile decision signals, Commercial Threads, evidence, and approved media. Do not introduce internal horizontal scrollbars, automatic movement, or gesture-only navigation. No essential information may exist only inside a carousel.
- Use expandable summaries and bottom sheets for secondary detail while keeping shareable deep links and semantic document order.
- Use a full-screen, swipeable media viewer for approved product/process images with captions and a clear close/back behaviour.
- Use comparison-friendly capability stacks, structured spec rows, and compact evidence/freshness signals instead of paragraphs embedded in identical cards.
- Preserve reading position when a detail layer closes and preserve selected section when the device orientation changes.
- Avoid nested scrolling, hover-only controls, undersized touch targets, automatic carousel movement, gesture-only navigation, and long pinned animation sections.
- Server-render the meaningful content in semantic order. Interactive cards, sheets, rails, and animation are progressive enhancements rather than the only way to access information.
- Lazy-load below-the-fold media and interaction code; preload only the hero asset needed for the first viewport.

## 6. Screen Priority and Acceptance Intent

| Priority | Screen                                    | The user must understand or complete                                                                                                        |
| -------- | ----------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------- |
| P0       | Public Commercial Profile / digital booth | Who the company is, what it can do, why it is credible, what it currently wants/offers, and the next working action within five seconds.    |
| P0       | Owner Commercial Profile workspace        | Current status, next task, public visibility, completeness, and how to preview/review/publish.                                              |
| P0       | Evidence proposal review                  | What the source proposed, where it came from, what will change, and that acceptance remains private.                                        |
| P0       | Landing page                              | One reusable Commercial Profile, its before/during/after value, and why exhibitions are the entry channel rather than the product boundary. |
| P1       | Sign in and magic-link states             | What will happen, which email to use, and recovery when the link is delayed, invalid, or expired.                                           |
| P1       | Company workspace                         | Which businesses the actor controls, each Commercial Profile's health, and the next action.                                                 |
| P1       | Create/claim business                     | The difference between creating and claiming, verification expectations, and manual-review outcomes.                                        |
| P1       | QR/share presentation                     | How to share the permanent Commercial Profile at a booth and how it appears on a visitor's phone.                                           |
| P2       | Privacy request                           | A trustworthy, accessible workflow consistent with the new shell without competing with primary workspace tasks.                            |

## 7. Delivery Work Packages and Founder Gates

No production UI implementation begins until Gate 1 is approved.

### 2.5A — UX audit, content architecture, and Ares translation (2–3 days)

Status: **APPROVED — Gate 1 direction accepted on 19 July 2026**

Review package: [`docs/M2_5_GATE_1_DESIGN_DIRECTION.md`](docs/M2_5_GATE_1_DESIGN_DIRECTION.md)

Deliverables:

- Route, component, state, and content inventory.
- Annotated screenshots of the existing experience and prioritised defects.
- Public Commercial Profile and owner-workspace task flows.
- Recommended Ares Commercial Infrastructure moodboard, constrained alternative, typography candidates, Ares adaptation map, and initial Profile Spine study.
- Landing-page storyboard showing copy, illustration, focal object, animation trigger, mobile fallback, and reduced-motion equivalent for every scene.
- Realistic seed-company content and required media list for design verification.

**Gate 1 — founder direction approval:** approve the aesthetic direction, Ares adaptation, landing story, content hierarchy, priority screens, and reference company. No application styling is changed before this gate.

### 2.5B — Platform system, booth-theme architecture, and responsive prototypes (3–4 days)

Deliverables:

- Token specification and component-state inventory.
- Mobile and desktop wireframes for all P0 screens and P1 navigation.
- Media model/interface proposal and privacy/publication flow.
- Motion map describing purpose, trigger, duration, reduced-motion behaviour, and implementation method.
- Versioned booth-theme schema, token compiler, accessible fallback rules, layout-variant grammar, draft/publish states, and future entitlement keys.
- Interactive mobile prototype for summary, Profile Spine navigation, product rail, detail sheet, media viewer, and sparse-content fallback.

**Gate 2 — founder flow and freedom approval:** verify that the landing story, booth customisation range, mobile interactions, owner workflow, and content placement provide enough freedom without becoming a freeform website builder.

### 2.5C — Animated landing-page vertical slice (4–5 days)

Status: **EXTENDED IMPLEMENTATION — founder review pending**

Review package: [`docs/M2_5_GATE_3_LANDING_REVIEW.md`](docs/M2_5_GATE_3_LANDING_REVIEW.md)

Deliverables:

- Global tokens, fonts, public/authenticated shells, and core primitives.
- Redesigned Ares-inspired landing page with original illustrations, meaningful server-rendered content, mild GSAP/ScrollTrigger enhancement, and reduced-motion parity.
- Performance instrumentation and lazy animation loading.
- One transition from the landing narrative into a realistic public Commercial Profile.

**Gate 3 — landing-page approval:** review the working landing page on phone and desktop. Approve clarity, visual impact, illustration quality, animation restraint, and performance before the visual direction is frozen.

### 2.5D — Adaptive digital booth and customiser (6–7 days)

Status: **IMPLEMENTED — founder review pending**

Review package: [`docs/M2_5_GATE_4_CUSTOMIZER_REVIEW.md`](docs/M2_5_GATE_4_CUSTOMIZER_REVIEW.md)

Deliverables:

- Rich and sparse public Commercial Profile variants rendered through the stable Business Graph platform layer.
- Minimal approved business-media support required by those screens.
- Theme suggestions from logo/website, semantic token compiler, contrast correction, per-section layout variants, section ordering, approved custom sections, identity contact visibility, typography/spacing/geometry/media controls, previews, and theme revision publishing.
- Mobile Profile Spine, product/media rails, detail sheets, media viewer, responsive QR/share, and non-interactive fallbacks.
- Prototype feature-key boundary for future premium customisation without billing.

**Gate 4 — booth freedom approval:** configure two visually different companies, verify that both feel owned by the company while remaining recognisably Business Graph, and complete the mobile five-second comprehension test.

### 2.5E — Owner and evidence experience (4–5 days)

Status: **IN PROGRESS — guided workflow rail and persisted presentation draft implemented; founder review pending**

Deliverables:

- Company workspace, create/claim flows, and Commercial Profile task navigation.
- Responsive owner workflow rail connecting workspace, evidence review, profile editing, customisation, preview, and publication states.
- Typed presentation theme loads from and saves to the private Commercial Profile draft; approved revisions carry the theme into the public projection.
- Guided editor, visibility controls, media editing, live public preview, and review/publish experience.
- Structured evidence proposal comparison and source-processing states.
- Login, magic-link, privacy, empty, loading, error, denied, retry, and success states.

**Gate 5 — workflow approval:** complete the full owner path on a phone: sign in → open company → review evidence → correct Commercial Profile → customise booth → preview public result → approve/publish → open/share public profile.

### 2.5F — Quality hardening and client rehearsal (3–4 days)

Deliverables:

- Accessibility, keyboard, responsive, reduced-motion, and browser verification.
- Performance and image-delivery tuning.
- Visual-regression baselines for P0 screens and critical states.
- Copy and sample-data review.
- Seven-minute booth demonstration rehearsal using a realistic company.
- Recorded defects and final acceptance evidence.

**Gate 6 — Milestone 2.5 exit:** all measurable acceptance criteria pass before Milestone 3 begins.

## 8. Measurable Exit Criteria

### Product communication

- In an unassisted five-second review of the public Commercial Profile, a reviewer can identify the company, principal capability, credibility signal, and one working next action.
- The landing page communicates “create once, reuse before/during/after events” before it discusses lead handling.
- Every animated landing section has a clear communication job, an accessible static state, and a direct relationship to a real product capability.
- No active interface presents Business Graph primarily as a lead tracker or exhibition-management system.
- No unavailable future feature is presented as a working action.

### Visual and content quality

- The final interface has a documented aesthetic direction, token system, two-font hierarchy, and recognisable Profile Spine.
- P0 screens contain no raw JSON, placeholder copy, broken characters, unexplained internal enums, or generic demo claims.
- A rich Commercial Profile includes at least one real logo, cover/process image, product/service visual, and one approved-data visualisation; a sparse Commercial Profile remains coherent without them.
- Every non-decorative image has alt text and every business asset has recorded provenance/ownership status.
- Public preview and published output use the same projection and layout rules.
- At least two seeded companies with strongly different logos/palettes produce visibly distinct booths without losing the Profile Spine, trust indicators, content semantics, or Business Graph interaction grammar.
- Owners can preview, publish, revise, and reset booth themes without changing approved business claims or accidentally publishing draft theme values.

### Responsive and interaction quality

- Critical paths pass at 360, 390, 430, 768, 1024, 1280, and 1440 CSS-pixel widths with no unintended horizontal scrolling.
- Touch targets are at least 44×44 CSS pixels for primary booth-side interactions.
- All critical actions have visible pending, success, failure, and retry feedback.
- Keyboard focus is visible and logical; dialogs, disclosures, menus, and validation are operable without a pointer.
- Reduced-motion mode removes non-essential movement without removing information or feedback.
- Mobile visitors can reach any principal Commercial Profile section in two interactions or fewer from the first viewport.
- Product rails and detail sheets have visible controls, semantic fallbacks, preserved focus/reading position, and no automatic movement.

### Accessibility and performance

- P0 flows meet WCAG 2.2 AA checks for semantics, contrast, labels, focus, keyboard use, zoom, and reduced motion.
- On the agreed seeded public Commercial Profile and production build, Lighthouse mobile targets are performance ≥85, accessibility ≥95, best practices ≥90, and SEO ≥90. Any exception requires a recorded reason and remediation issue.
- Cumulative Layout Shift is below 0.1 and responsive images do not download the original asset when a smaller approved rendition is sufficient.
- Motion uses transform/opacity where possible and does not create a persistent main-thread performance problem on the supported test profile.
- GSAP and landing illustration code are excluded from public-booth and authenticated-workspace bundles unless those routes directly use them.
- The landing page remains readable and actionable when JavaScript, animation, or the visual effect layer fails to load.

### Safety and engineering

- Public pages continue to use the dedicated public projection and never select draft, restricted, private, identifier, or contact data.
- AI/document extraction continues to create proposals and drafts only; redesigned controls cannot bypass review and publication state transitions.
- Media reads and mutations use the typed authorisation boundary, storage validation, malware scanning, retention, and audit rules.
- Unit/integration tests cover media visibility, public projection, publish warnings, and any new state transition.
- Unit/integration tests cover theme token validation, contrast fallback, schema versioning, draft/published theme separation, unsafe-value rejection, and entitlement-key behaviour.
- Playwright covers the P0 owner workflow, rich and sparse public Commercial Profile, public/private visibility, responsive navigation, and keyboard-critical path.
- Visual-regression checks cover the landing page, digital booth, editor, evidence comparison, and their important loading/empty/error states.
- Visual-regression checks cover default, two contrasting company themes, sparse content, reduced motion, long company names, missing imagery, and all defined mobile widths.

## 9. Explicit Non-Goals

Milestone 2.5 does not build:

- Marketplace search, comparison, or saved businesses from Milestone 3.
- Visitor identity, structured requests, opportunity inbox, or follow-up from Milestone 4.
- Event halls, exhibitor import, organiser dashboards, registration, ticketing, badges, or floor maps.
- A freeform website builder, drag-anything canvas, arbitrary custom code, unrestricted font/asset loading, or unbounded layout creation. Broad schema-controlled customisation is explicitly in scope.
- 3D effects, cinematic scroll experiences, decorative dashboards, or animation-heavy spectacle.
- Invented company claims, fake proof, fake client logos, fake facilities, or generated product evidence.

## 10. Risks and Controls

| Risk                                                               | Control                                                                                                                                                                         |
| ------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Visual ambition delays the product roadmap                         | Freeze the direction at Gate 3; use a constrained component system; changes after the gate require a demonstrated usability, accessibility, or product-positioning problem.     |
| The redesign becomes marketing polish without workflow improvement | P0 acceptance includes the full owner review/publish path and evidence comparison, not screenshots alone.                                                                       |
| Real company imagery is unavailable                                | Design a deliberate sparse Commercial Profile and secure permission for one representative company's assets; do not substitute fake proof.                                      |
| Editorial layouts become inconsistent as M3–M8 expand              | Encode tokens, templates, section grammar, and documented extension rules before adding later screens.                                                                          |
| Company brand colours make text or controls inaccessible           | Compile raw colours into semantic roles, test contrast, generate safe shades, warn in preview, and enforce accessible fallbacks at publication.                                 |
| Customisation becomes a full website builder                       | Allow high-value theme and layout decisions through a versioned schema; prohibit arbitrary code, free placement, and semantic restructuring.                                    |
| GSAP storytelling becomes slow or distracting on mobile            | Keep GSAP on the landing island, prefer one-shot triggers, avoid mobile pinning/scroll hijacking, lazy-load it, provide reduced/static states, and enforce performance budgets. |
| Ares reference creates licensing or imitation risk                 | Use its supplied tokens and conceptual direction only; create original Business Graph assets/code and verify rights before using any external source asset.                     |
| Media creates privacy/security exposure                            | Keep uploads private by default and require explicit owner approval, visibility, provenance, validation, and public-projection tests.                                           |
| Motion damages performance or accessibility                        | CSS-first motion, explicit budgets, reduced-motion parity, performance testing, and no scroll hijacking.                                                                        |
| Public prose repeats a private fact                                | Exact-term overlap warning, exact public preview, owner acknowledgement, and tests; continue treating owners as responsible for semantic review.                                |

## 11. Approval Required

Before implementation, the founder should verify:

1. Milestone 2.5 is correctly placed before Milestone 3.
2. “Ares Commercial Infrastructure” matches the desired first-meeting impression.
3. The Profile Spine is the correct distinctive anchor.
4. The screen priorities and full owner workflow are complete.
5. Minimal business-media support belongs in this milestone.
6. Guarded booth freedom is accepted instead of arbitrary HTML/CSS/JavaScript or a freeform canvas.
7. Prototype premium preparation uses feature keys only and does not add billing.
8. The 22–28 working-day investment is accepted.

Approval of this document authorises Gate 1 work only. Each subsequent gate remains reviewable before the next work package proceeds.
