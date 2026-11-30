---
title: 'Story 7.3 part A: House logo, menu icons, top menu on desktop and form card (FR-21)'
type: 'feature'
created: '2026-11-29'
status: 'done'
route: 'dispatch'
baseline_commit: 'e321b0539a25cfb43d492bd98b577fce858e0915'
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
- [x] `frontend/src/components/useMediaQuery.ts`, `routes/Portfolio.tsx` -- shared hook, no behaviour change
- [x] `frontend/src/components/AppShell.tsx`, `AppShell.css` -- logo mark, menu placement by the 64em query
- [x] `frontend/src/components/TabBar.tsx`, `TabBar.css` -- icons, phone and desktop looks; pill on the current entry (`--color-surface-base` fill)
- [x] `frontend/src/styles/tokens.css`, `tokens.test.ts` -- one wide-layout token; allow the pill in `TabBar.css`
- [x] `frontend/src/routes/Portfolio.css`, `AuthForm.css` -- header width per the decision; card and full-width button
- [x] `frontend/src/components/AppShell.test.tsx` -- matrix rows: placement at both widths, resize, icons hidden, names unchanged
- [x] `README.md`, `docs/prov-appen.md` -- «fanelinja» is at the top on a PC
- [x] `_bmad-output/implementation-artifacts/deferred-work.md` -- close the header item; record what is left of 7.3

**Acceptance Criteria:**
- Given 320px, when a signed-in page with the Portfolio entry opens, then all entries fit without horizontal scrolling.
- Given keyboard use on desktop, when tabbing, then the order is skip link, «Husly», menu entries, page content.
- Given `/logg-inn` or `/registrer`, then heading, form and switch link stand in a white card and the button fills its width.

## Implementation Notes

- The inline SVG wrapper is `components/Icon.tsx`, used by the logo, the menu and (unchanged output) `WelcomeIntro`.
- The card and the full-width button are scoped under `.auth-welcome`, since other pages share `.auth-page` and `.auth-form`.
- The wide token is `--layout-wide-max-width: 64rem`. Phone menu text is meta size; the underline is kept there.
- Verified 2026-11-29 on Node 24.22.3: 640 tests, lint and build green. Headless Chrome against the dev server with a throwaway fake API at 320, 390, 1024 and 1280px: no horizontal overflow, header and `main` share position and width.
- Review fix: the desktop entries have a transparent 1px border, primary on the current one. Forced colours draws every border, so the current entry also keeps its underline there (not seen in a browser).
- Review fix: `--chat-page-chrome` went from 31rem to 32.25rem, since the stacked menu is 62.5px (about 17px more). At 390x756 the input was not covered in the browser even at 31rem with the names tried; the raise keeps the earlier clearance.
- Known limit: keyboard focus on a menu link is lost when the width crosses 1024px (also by zoom), since the menu is rendered anew in its other place.

What each new test guards:

- `AppShell.test.tsx`, placement at both widths and resize: the `{desktop && <TabBar />}` and `{!desktop && <TabBar />}` lines in `AppShell.tsx`, and the `change` subscription in `useMediaQuery.ts`.
- `AppShell.test.tsx`, Tab order: `TabBar` standing inside the header before `main` on desktop.
- `AppShell.test.tsx`, logo only (signed out, Homes loading or failed, no Home): the early `return null` lines in `TabBar.tsx` at the header placement.
- `AppShell.test.tsx`, icons: one distinct `Icon` per entry and on the logo, `aria-hidden` in `Icon.tsx`, and unchanged link names.
- `tokens.test.ts`, pill allowed: `TabBar` in `PILL_ALLOWED`.
- `layout-width.test.ts`, wide pages: the `.app-shell:has(...) .app-shell__header-inner` selector and wide `max-width` in `Portfolio.css` and `AuthForm.css`.
- `layout-width.test.ts`, card and button: `background`, `box-shadow` and `padding` in `.auth-welcome .auth-page`, and `align-items: stretch` on its button group.
- `layout-width.test.ts`, menu breakpoint: `DESKTOP_EM` in `AppShell.tsx` equals the `@media` width in `TabBar.css`.
- `layout-width.test.ts`, forced colours: `text-decoration: underline` in the forced-colours block of `TabBar.css`.
- After the review fixes (Node 26.7.0): 646 tests, lint and build green.

## Spec Change Log

## Review Triage Log

| Finding (layer) | Verdict | Evidence / action |
|---|---|---|
| Desktop highlight pill nearly invisible, gone in forced colours (Blind, Edge) | medium | True: #FAF8FF on white. Patched with a primary border, and the underline in forced colours. |
| `--chat-page-chrome` not raised for the taller phone menu (Blind, Edge) | medium | Menu grew about 17px; no overlap measured at 390x756, but the earlier clearance was gone. Raised to 32.25rem. |
| Desktop chat stream shorter than needed without a bottom menu (Blind) | low, rejected | True, about one line of messages; a second budget per width adds complexity. |
| Menu focus lost when the width crosses 1024px (Blind, Edge, Verification Gap) | low, rejected | True, but needs focus on a menu link during resize or zoom; restoring it adds state. Recorded as a known limit. |
| PRD-drift: «icons with text below» (Blind, Edge, Verification Gap) | low | True. Patched epics and added a Revision log row. |
| PRD-drift: pill reserved for three roles in UX-DR3, Story 1.1, DESIGN.md and tokens.css (Blind, Edge, Verification Gap) | low | True. All patched. |
| No test guards the card and full-width button (Blind) | low | True. Assertions added. |
| 64em written twice with nothing tying them (Blind) | low | True. Test added. |
| «Logo only» tests sleep 20 ms, so failed and no-Home rows may only see loading (Blind) | low, rejected | True of the pattern already used in this file; waiting on a settled state needs a new probe component. |
| Notes do not say which line each test guards (Blind) | false | The finding's fix is to this spec; the notes were added anyway. |
| Split of 7.3 only in spec and deferred-work (Blind) | low | True. Dated note added in epics; 7.3 must not be set to done on merge. |

## Design Notes

CSS `order` could move the menu visually, but Tab would then reach a top menu last. EXPERIENCE.md requires focus order to follow reading order, so the placement is chosen in React.

## Verification

**Commands:**
- `cd frontend && npm test -- --run && npm run lint && npm run build` -- expected: all green

**Manual checks (if no CLI):**
- Sign-in, registration, Oppgaver, Portefølje and Innstillinger at 320px, 390px and 1280px: layout, current entry, focus ring, no horizontal scrolling.
