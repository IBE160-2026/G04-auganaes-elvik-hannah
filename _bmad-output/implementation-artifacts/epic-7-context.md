# Epic 7 Context: A Clearer First Impression and a Home Screen

<!-- Compiled from planning artifacts. Edit freely. Regenerate with compile-epic-context if planning docs change. -->

## Goal

A visitor sees what Husly is before signing in, and a signed-in Member lands on an overview of what needs attention. Added after all earlier stories were done; about two weeks remain. Story 7.3 is cut first if time runs out.

## Stories

- Story 7.1: Welcome page with sign-in
- Story 7.2: Home screen
- Story 7.3: Visual lift and top menu on desktop

## Requirements & Constraints

- A signed-out visitor sees a heading «Velkommen til Husly», a short explanation, three points about the app and the sign-in form on one page. Sign-in, error messages, focus order and invite links behave as before.
- The home screen becomes the start page; all existing URLs stay, so notification links keep working.
- Must Tasks stay before Should Tasks everywhere.
- UI text is Norwegian. No new libraries, fonts, dark mode or illustrations.
- 320px width and 400% zoom without horizontal scrolling; visible focus ring; 44px tap targets; text contrast at least 4.5:1.

## Technical Decisions

- Colours, lengths and shadows in components come only from design tokens; the tokens are copied from the design document's frontmatter and a test checks both the copy and the usage.
- Rules (counts, status) are computed on the server in domain modules; the frontend follows server flags and never reads the browser clock.

## UX & Interaction Patterns

- Phone first: one column. From 1024px the welcome page has the explanation left and the form right, and the home screen has two columns. Task Overview stays one column.
- A large colour surface is allowed only on the welcome page's introduction and the home screen's status card: a gradient from the primary lavender to a darker mauve (#9A5F7C) with white text.
- Icons are inline SVG in currentColor, with a text label: below the icon under 1024px, beside it from 1024px.
- Task Overview has the filter «Alle / Må / Bør»: it only hides Tasks, keeps the order and is not saved. Cards, headings, spacing and empty states are alike on all pages.
- Approved mock-ups: `ux-designs/…/mockups/home-2026-11-29-*`, with a note on where they differ from the decisions.

## Cross-Story Dependencies

- 7.1 stands alone. 7.2 needs a new read route and moves the onboarding card, push note and leave notice off Task Overview. 7.3 builds on both (menu, header logo, task filter).
