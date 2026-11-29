---
title: 'Story 7.1: Welcome page with sign-in (FR-26)'
type: 'feature'
created: '2026-11-29'
status: 'done'
baseline_commit: '20137aefc1235c2d92f880de78846ea923514e04'
route: 'dispatch'
review_loop_iteration: 0
context:
  - '{project-root}/_bmad-output/implementation-artifacts/epic-7-context.md'
---

<frozen-after-approval reason="human-owned intent — do not modify unless human renegotiates">

## Intent

**Problem:** A signed-out visitor gets a bare sign-in form that says nothing about what Husly is (issue #121).

**Approach:** The sign-in page gets an introduction surface (heading, one sentence, three points) beside or above the existing form, and registration gets the same expression. Frontend only.

## Boundaries & Constraints

**Always:**
- Texts: h1 «Velkommen til Husly»; «Hold orden på oppgavene hjemme som ellers blir glemt.»; «Må og bør» / «Se hva som haster, og når det sist ble gjort.»; «Sammen eller i leie» / «Del på jobben, eller følg opp leietakere.»; «Påminnelser og KI-hjelp» / «Få varsel i tide og svar på hvordan.»
- On the sign-in page the form keeps its heading «Logg inn», as h2. Form fields, validation, error messages, `?invitasjon=` handling, redirects and Tab order are unchanged.
- One column below 1024px (introduction first); from 1024px introduction left, form right. No horizontal scrolling at 320px.
- The surface is a gradient from the primary colour to `#9A5F7C` with white text, at least 4.5:1 along the whole gradient. New colours go into DESIGN.md and `tokens.css` before use.
- Icons are inline SVG, `aria-hidden`.
- Decision (Eirik, 2026-11-29): the app header with «Husly» stays on both signed-out pages; the surface has no logo of its own.
- Decision (Eirik, 2026-11-29): registration keeps h1 «Opprett konto» and gets a short surface with only «Velkommen til Husly» (not a heading) and the sentence, without the three points.

**Never:** No backend change, new URL, new dependency, image file or illustration. No change to the signed-in pages, the menu or the header logo (Story 7.3).

## I/O & Edge-Case Matrix

| Scenario | Input / State | Expected Output / Behavior | Error Handling |
|----------|--------------|---------------------------|----------------|
| Visitor | `/logg-inn`, signed out | Introduction and sign-in form on one page | N/A |
| Protected URL | `/` signed out | Redirect to the same welcome page | N/A |
| Wrong password | Submit | The same inline error and focus as today | Unchanged |
| Invite | `/logg-inn?invitasjon=t` | Welcome page; «Opprett konto» keeps the token | Unchanged |
| Signed in | `/logg-inn` | Redirect as today, no welcome page | N/A |

</frozen-after-approval>

## Code Map

- `frontend/src/routes/SignIn.tsx`, `Register.tsx` -- render `div.auth-page` with h1, form and switch link; wrap, do not change the form logic.
- `frontend/src/routes/AuthForm.css` -- shared styles of the two pages.
- `frontend/src/components/AppShell.tsx`, `AppShell.css` -- header and `main` with `--layout-max-width: 40rem`.
- `frontend/src/routes/Portfolio.css` -- `.app-shell__main:has(.portfolio)` is the existing way to widen one page; reuse it.
- `frontend/src/styles/tokens.css`, `tokens.test.ts` -- tokens copied from the frontmatter of `ux-designs/*/DESIGN.md`; no raw colour or length in components.
- `frontend/src/App.test.tsx` -- finds the heading «Logg inn» by name; must keep passing.
- `README.md`, `docs/prov-appen.md` -- check any description of the sign-in page.

## Tasks & Acceptance

**Execution:**
- [x] `DESIGN.md`, `frontend/src/styles/tokens.css` -- add the gradient-end colour and a translucent white for icon backgrounds -- AD-13
- [x] `frontend/src/components/WelcomeIntro.tsx` + `.css` -- the surface with its texts and icons -- one place for both pages
- [x] `frontend/src/routes/SignIn.tsx`, `Register.tsx`, `AuthForm.css` -- layout around the unchanged forms, widened from 1024px
- [x] `frontend/src/routes/SignIn.test.tsx` -- matrix rows for visitor, invite and signed in; heading levels; form still after the introduction
- [x] `frontend/src/styles/contrast.test.ts` -- samples the gradient between the two tokens and requires 4.5:1 against the text token
- [x] `README.md`, `docs/prov-appen.md` -- only if they describe the old page

**Acceptance Criteria:**
- Given a phone, tablet or desktop width, when the page opens, then it follows the column rule with no horizontal scrolling.
- Given keyboard use, when tabbing, then the order is skip link, header link, e-mail, password, button, «Opprett konto», as today.

## Implementation Notes

- Implemented directly (no implementation subagent). `WelcomeIntro` is shared by both pages; the forms are unchanged apart from indentation and the sign-in heading level (h1 → h2).
- Screenshot check showed the header wordmark out of line with the widened page; `.app-shell__header-inner` is widened together with `main`.
- README and `docs/prov-appen.md` name no part of the old page that changed, so neither was edited.
- Tests guard: «introduces Husly…» the `variant="full"` block and its order; «keeps the Tab order» no focusable element added to the surface; «short introduction» the `full &&` condition and the `<p>` title; `contrast.test.ts` the two gradient tokens and the text colour in `WelcomeIntro.css`.
- Verified in headless Chrome at 320, 390 and 1280 px.

## Spec Change Log

## Review Triage Log

| Finding (layer) | Verdict | Evidence / action |
|---|---|---|
| PRD-drift: the short registration surface is only in the spec (Blind, Verification Gap) | low | True. Patched FR-26, the Revision log, epics and DESIGN.md. |
| Contrast test would pass with another text colour or an extra gradient stop (Blind, Edge) | low | True: the regex matched any indented line. Patched: exact stops, colour inside `.welcome-intro`, no other `color`/`opacity`. |
| Registration test misses the sentence and a heading below h1; point texts unasserted (Blind, Edge, Verification Gap) | low | True. Assertions added. |
| List without markers loses its semantics in Safari (Blind) | low | Known WebKit behaviour. Added `role="list"`. |
| Decorative icon box sized with the tap-target token (Blind) | low | True. Now `--space-7`. |
| Generic class `.welcome` drives shell widening (Blind) | low | No collision today; renamed to `auth-welcome`. |
| Portfolio header misaligned; width factor in two files (Blind) | low | Pre-existing; deferred to Story 7.3. |
| EXPERIENCE.md still calls the Portfolio the only two-column surface (Verification Gap) | low | True. Patched. |
| Overlay token not in DESIGN.md frontmatter (Blind) | false | Follows `--overlay-pressed`: overlays are not frontmatter colours, and DESIGN.md records it in text. |
| Browser without `:has()` gets two narrow columns (Edge) | low, rejected | Every browser the app targets supports `:has()`; the Portfolio already relies on it. A guard adds complexity. |

## Verification

**Commands:**
- `cd frontend && npm test -- --run && npm run lint && npm run build` -- expected: all green

**Manual checks (if no CLI):**
- `/logg-inn` and `/registrer` in a browser at 320px, 390px and 1280px: layout, contrast, no horizontal scrolling, wrong-password message.
