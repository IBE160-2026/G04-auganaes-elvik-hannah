---
title: 'Story 7.3 part A: House logo, menu icons, top menu on desktop and form card (FR-21)'
type: 'feature'
created: '2026-11-29'
status: 'ready-for-dev'
route: 'dispatch'
review_loop_iteration: 0
context:
  - '{project-root}/_bmad-output/implementation-artifacts/epic-7-context.md'
---

<frozen-after-approval reason="human-owned intent — do not modify unless human renegotiates">

## Intent

**Problem:** The header is a bare wordmark, the menu is text only and at the bottom also on a PC, the Portfolio widens the page but not the header, and the sign-in and register forms look loose beside the welcome surface (issue #124).

**Approach:** Part A of Story 7.3, frontend only: a house logo, menu entries with icon and text, the menu in the header from 1024px, the header following the Portfolio's width, and the two forms in a white card with a full-width button.

## Boundaries & Constraints

**Always:**
- Menu entries stay «Oppgaver», «Portefølje» (only on the server's flag) and «Innstillinger», with the same links and `aria-current` rules and the name «Hovedmeny».
- From 1024px (64em) the menu is inside the header; below that it is sticky at the bottom, after `main`. DOM and Tab order follow what is seen, so there is one `nav`, rendered in one of the two places.
- Phone: icon above text. Desktop: icon left of text, and the current entry has a pill highlight. The current entry is never marked by colour alone.
- Icons and logo mark are inline SVG, `currentColor`, `aria-hidden`. The header link's accessible name stays «Husly».
- Decision (Steffen, 2026-11-29): the header is as wide as `main` (40rem, or 64rem on welcome, registration and Portfolio), so the logo always lines up with the content, also though logo and menu then shift between narrow and wide pages.
- Design tokens only. 44px tap targets, visible focus ring, no horizontal scrolling at 320px.
- Form fields, validation, messages, focus, Tab order and invite links are unchanged.

**Never:** No change to `HomePage`, `TaskOverview`, `App.tsx` or the backend (Eirik builds Story 7.2 in parallel). No «Hjem» entry or icon. No task filter and no restyling of other pages' cards, headings or empty states (later, after 7.2). No avatar button, new dependency, image file or new colour.

## I/O & Edge-Case Matrix

| Scenario | Input / State | Expected Output / Behavior | Error Handling |
|----------|--------------|---------------------------|----------------|
| Phone | width below 1024px, signed in with a Home | Menu after `main`, outside the banner | N/A |
| Desktop | 1024px or wider | Menu inside the banner, before `main` | N/A |
| Resize | crosses 1024px | Menu moves; still exactly one | N/A |
| No menu | signed out, Homes loading or failed, no Home | Header shows the logo only, at every width | As today |
| Portfolio | two Landlord Homes | Entry with its own icon; header and `main` equally wide | N/A |

</frozen-after-approval>

## Code Map

- `frontend/src/components/AppShell.tsx`, `AppShell.css` -- header, `main`, `<TabBar />` after `main`.
- `frontend/src/components/TabBar.tsx`, `TabBar.css` -- the menu. Story 7.2 adds «Hjem» here; keep one `li` per entry so the merge stays small.
- `frontend/src/components/AppShell.test.tsx` -- shell and menu tests; asserts the menu follows `main` and compares link `textContent`.
- `frontend/src/routes/Portfolio.tsx:30-40` -- `matchMedia` with `useSyncExternalStore`; move to a shared hook and reuse for 64em.
- `frontend/src/routes/Portfolio.css:4`, `AuthForm.css:10-15` -- both widen with `calc(var(--layout-max-width) * 1.6)`; only AuthForm widens the header.
- `frontend/src/routes/AuthForm.css`, `SignIn.tsx`, `Register.tsx` -- `.auth-page` holds heading, form and switch link; CSS alone can make the card.
- `frontend/src/components/PrimaryButton.css` -- group aligns left; stretch it from `.auth-form` only.
- `frontend/src/components/WelcomeIntro.tsx` -- inline SVG pattern (24 viewBox, stroke 1.9).
- `frontend/src/styles/tokens.test.ts` -- `PILL_ALLOWED` lacks `TabBar`; DESIGN.md allows the pill for the desktop menu highlight.
- `frontend/src/test-setup.ts`, `routes/Portfolio.test.tsx:70-85` -- how `matchMedia` is faked.

## Tasks & Acceptance

**Execution:**
- [ ] `frontend/src/components/useMediaQuery.ts`, `routes/Portfolio.tsx` -- shared hook, no behaviour change
- [ ] `frontend/src/components/AppShell.tsx`, `AppShell.css` -- logo mark, menu placement by the 64em query
- [ ] `frontend/src/components/TabBar.tsx`, `TabBar.css` -- icons, phone and desktop looks; pill on the current entry (`--color-surface-base` fill)
- [ ] `frontend/src/styles/tokens.css`, `tokens.test.ts` -- one wide-layout token; allow the pill in `TabBar.css`
- [ ] `frontend/src/routes/Portfolio.css`, `AuthForm.css` -- header width per the decision; card and full-width button
- [ ] `frontend/src/components/AppShell.test.tsx` -- matrix rows: placement at both widths, resize, icons hidden, names unchanged
- [ ] `README.md`, `docs/prov-appen.md` -- «fanelinja» is at the top on a PC
- [ ] `_bmad-output/implementation-artifacts/deferred-work.md` -- close the header item; record what is left of 7.3

**Acceptance Criteria:**
- Given 320px, when a signed-in page with the Portfolio entry opens, then all entries fit without horizontal scrolling.
- Given keyboard use on desktop, when tabbing, then the order is skip link, «Husly», menu entries, page content.
- Given `/logg-inn` or `/registrer`, then heading, form and switch link stand in a white card and the button fills its width.

## Implementation Notes

## Spec Change Log

## Review Triage Log

## Design Notes

CSS `order` could move the menu visually, but Tab would then reach a top menu last. EXPERIENCE.md requires focus order to follow reading order, so the placement is chosen in React.

## Verification

**Commands:**
- `cd frontend && npm test -- --run && npm run lint && npm run build` -- expected: all green

**Manual checks (if no CLI):**
- Sign-in, registration, Oppgaver, Portefølje and Innstillinger at 320px, 390px and 1280px: layout, current entry, focus ring, no horizontal scrolling.
