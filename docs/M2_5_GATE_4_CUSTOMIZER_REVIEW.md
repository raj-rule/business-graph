# Milestone 2.5 Gate 4: Adaptive Commercial Profile Customizer

Status: **EXTENDED IMPLEMENTATION — founder review pending**  
Date: 2026-07-23  
Live development route: [`/design/m2-5/customizer`](http://localhost:3000/design/m2-5/customizer)

## 1. Scope

Gate 4 proves that a company can make a Commercial Profile feel owned without turning Business Graph into a freeform website builder.

The route is intentionally development-only. It demonstrates the owner flow with local preview state and does not persist theme changes, add billing, or bypass publication controls.

## 2. Owner Flow

1. **Identity** — edit company name, mark, proposition and contact details with public/restricted/private visibility.
2. **Appearance** — adjust an approved palette, opening composition, typography scale, spacing rhythm, card geometry, label style, alignment and media treatment through the typed compiler.
3. **Structure** — choose a purposeful layout variant for every core section, show or hide optional sections, and add up to three approved blocks (application gallery, contact desk, certifications, service area or working process).
4. **Review & publish** — inspect contrast, contact policy, added blocks and typed capability keys before a validated revision is ready.

The right-hand preview is the same semantic projection in phone and desktop modes. Company presentation changes; Commercial Thread, provenance, mobile behavior and publication grammar remain fixed.

## 3. Design Rules Applied

- No horizontal overflow at 390 CSS pixels.
- Touch controls meet 44px minimum targets.
- Keyboard focus rings are visible.
- Palette changes compile into semantic variables and report automatic contrast corrections.
- Premium controls are represented by typed capabilities, not scattered `free`/`premium` conditionals.
- Each section offers four or five bounded structures so owners get real composition freedom without arbitrary templates or user code.
- Added blocks come from an allowlisted catalog and are capped in the prototype; this keeps mobile comprehension and the public boundary testable.
- Identity contact details are previewed with an explicit visibility policy; restricted/private contact data is not treated as public projection data.
- Review state explains what is ready and what remains owner-controlled.
- Reduced-motion CSS is included; the customizer itself uses CSS-first interaction.

## 4. Founder Checklist

Review the customizer and approve or amend:

1. Does the Identity step make the owner proposition clear?
2. Does Appearance provide enough company freedom without changing the product grammar?
3. Is the Structure step understandable and safely constrained?
4. Does the preview look like the same Commercial Profile across phone and desktop?
5. Does Review & publish make contrast, capability and publication state trustworthy?
6. Are the premium-ready controls visible without implying billing exists?

Gate 4 approval authorises the adaptive public-booth implementation, persisted theme revisions, approved media workflow and owner-workspace integration.
