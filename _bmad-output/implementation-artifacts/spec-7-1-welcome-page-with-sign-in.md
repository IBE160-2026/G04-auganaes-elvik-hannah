---
title: 'Story 7.1: Welcome page with sign-in (FR-26)'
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
- [ ] `DESIGN.md`, `frontend/src/styles/tokens.css` -- add the gradient-end colour and a translucent white for icon backgrounds -- AD-13
- [ ] `frontend/src/components/WelcomeIntro.tsx` + `.css` -- the surface with its texts and icons -- one place for both pages
- [ ] `frontend/src/routes/SignIn.tsx`, `Register.tsx`, `AuthForm.css` -- layout around the unchanged forms, widened from 1024px
- [ ] `frontend/src/routes/SignIn.test.tsx` -- matrix rows for visitor, invite and signed in; heading levels; form still after the introduction
- [ ] `frontend/src/styles/contrast.test.ts` -- samples the gradient between the two tokens and requires 4.5:1 against the text token
- [ ] `README.md`, `docs/prov-appen.md` -- only if they describe the old page

**Acceptance Criteria:**
- Given a phone, tablet or desktop width, when the page opens, then it follows the column rule with no horizontal scrolling.
- Given keyboard use, when tabbing, then the order is skip link, header link, e-mail, password, button, «Opprett konto», as today.

## Implementation Notes

## Spec Change Log

## Review Triage Log

## Verification

**Commands:**
- `cd frontend && npm test -- --run && npm run lint && npm run build` -- expected: all green

**Manual checks (if no CLI):**
- `/logg-inn` and `/registrer` in a browser at 320px, 390px and 1280px: layout, contrast, no horizontal scrolling, wrong-password message.
