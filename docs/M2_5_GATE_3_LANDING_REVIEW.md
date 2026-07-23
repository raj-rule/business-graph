# Milestone 2.5 Gate 3: Landing Page Review

Status: **IMPLEMENTED — founder review pending**  
Date: 2026-07-23  
Live route: [`/`](http://localhost:3000/)

## 1. Approved Direction Applied

The production landing route now uses the **Ares Commercial Infrastructure** direction approved at Gates 1 and 2.

Its recognition anchor is one persistent company signal moving through:

1. Private pre-draft.
2. Owner review.
3. Approved publication.
4. Exhibition projection.
5. Marketplace and direct discovery.
6. Ongoing commercial relationship context.

The page explains Business Graph as a Commercial Profile and relationship platform. It does not position the product as exhibition management or lead tracking.

## 2. Implemented Story

- First viewport: one company profile, working everywhere.
- Original company-signal illustration connecting pre-draft, exhibition, discovery and relationship contexts.
- Clear statement of the difference between websites, directories, scanners and Business Graph.
- Before/review/during/after lifecycle with a persistent profile signal.
- Realistic Commercial Profile decision-interface preview using labelled demonstration data.
- Draft → owner review → controlled publication trust boundary.
- Exhibition-as-acquisition-gate explanation.
- Exhibitor/company and organiser relevance without changing the product boundary.
- Final create-or-claim action with passwordless and owner-review expectations.

## 3. Motion Contract

GSAP and ScrollTrigger are isolated in `src/app/landing-motion.tsx`.

| Moment | Purpose | Behaviour |
| --- | --- | --- |
| Hero entrance | Establish hierarchy | One 720–950 ms opacity/translate composition. |
| Section reveal | Support reading progression | Runs once when meaningful content enters the viewport. |
| Lifecycle line | Show one persistent object | Progresses with the lifecycle section; no scroll-jacking. |
| Lifecycle emphasis | Identify current phase | Restrained opacity change only. |

All meaningful content is server rendered before enhancement. `prefers-reduced-motion` skips the animation runtime and leaves the complete composed state visible.

## 4. Responsive Contract

- Desktop uses an asymmetric copy/illustration hero and full relationship diagrams.
- Mobile becomes a natural vertical story with no pinned viewport or sideways page scrolling.
- Principle records stack on mobile rather than becoming a hidden horizontal rail.
- Complex profile graph connections become a readable vertical trace.
- Trust stages and audience paths become single-column records.
- All primary actions remain at least 44 CSS pixels tall.

## 5. Gate 3 Founder Checklist

Review `/` on phone and desktop and approve or amend:

1. The first viewport clearly communicates one reusable Commercial Profile.
2. The page makes exhibitions an entry gate rather than the main product.
3. The company-signal illustration feels original and commercially relevant.
4. The lifecycle is understandable without animation.
5. The profile demonstration looks different from a company website.
6. Owner approval and extraction boundaries are credible and legible.
7. Copy is concise enough for a client conversation.
8. Mobile spacing, typography and interaction remain comfortable.
9. Animation is restrained and does not delay understanding.
10. The final action is credible for the current prototype.

Gate 3 approval freezes the public landing direction and authorises Gate 4 production work on the adaptive Commercial Profile and customiser.
