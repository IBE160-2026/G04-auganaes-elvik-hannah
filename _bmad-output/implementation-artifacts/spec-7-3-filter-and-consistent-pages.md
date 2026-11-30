---
title: 'Story 7.3 part B: Task filter and consistent pages (FR-6, FR-21)'
type: 'feature'
created: '2026-11-30'
status: 'done'
baseline_commit: 'c7533fd5ef66d75f0eb4ce74691c09db5d481b05'
route: 'dispatch'
review_loop_iteration: 0
context:
  - '{project-root}/_bmad-output/implementation-artifacts/epic-7-context.md'
---

<frozen-after-approval reason="human-owned intent — do not modify unless human renegotiates">

## Intent

**Problem:** Task Overview cannot be narrowed to Må or Bør, and pages look different from each other: some sit in white cards, others are loose text on the background, and empty states, secondary buttons and links vary (issue #124).

**Approach:** Frontend only. Add the filter «Alle / Må / Bør» to Task Overview, and give every signed-in page the same heading block, white cards, spacing, empty state, secondary button and link look.

## Boundaries & Constraints

**Always:**
- The filter only hides Tasks. The server's order is unchanged (Må first). It is not saved: plain component state, reset when the page is left or the Home changes, kept across «Oppdater» and refetch.
- Filter: three buttons with `aria-pressed` in a group named «Vis oppgaver», pill shape, 44px, above the list; shown only when the Home has at least one Task.
- The «nothing due» line is judged on all Tasks, not on the visible ones.
- «Neste opp» is not filtered; the Task card keeps the badge inline with the name (DESIGN.md, EXPERIENCE.md).
- Design tokens only; focus ring, 44px targets, no horizontal scrolling at 320px.
- Functions, links, accessible names, focus order and Tab order stay.
- Decision (Eirik, 2026-11-30): Task Overview's heading is «Oppgaver», with «<Home name> · <Role>» below.

**Never:** No grouping «Haster / Senere / Gjort», no sorting in the frontend, no storage, no backend or API change, no new colour, dependency or image, no change to the welcome page, the menu or the focus ring.

## I/O & Edge-Case Matrix

| Scenario | Input / State | Expected Output / Behavior | Error Handling |
|----------|--------------|---------------------------|----------------|
| Default | Tasks loaded | «Alle» pressed, every Task listed | N/A |
| Bør chosen | Må and Bør Tasks | Only Bør, in server order | N/A |
| Nothing of a kind | «Bør», Home has only Må | «Ingen Bør-oppgaver.» in an empty card; never the «no tasks yet» text | N/A |
| Hidden urgent Task | «Bør», an overdue Må, no urgent Bør | No «nothing due» line | N/A |
| Leave and return | «Må», open a Task, go back | «Alle» again, nothing stored | N/A |
| No list | loading, load failed, zero Tasks | No filter | As today |
| Refused tick | filter on | Message under the card as today | As today |

</frozen-after-approval>

## Code Map

- `frontend/src/routes/TaskOverview.tsx`, `.css`, `.test.tsx` -- `Header`, `TaskListBody` (filter `views` with `.filter` only), skeleton, `.task-overview__empty`. `Overview` is keyed by `home.id`.
- `frontend/src/components/TaskCard.tsx`, `.css` -- shared with «Neste opp»; keep markup and behaviour.
- `frontend/src/routes/HomePage.css` -- the reference look: cards, `__empty`, `__subtitle`, `__retry`.
- `frontend/src/routes/{Settings,MembersPage,TaskDetail,LandlordAdmin,AddTask,TaskSetup,CreateHome,InvitePage,Portfolio,GuidePage}.{tsx,css}` -- per-page duplicates of title, subtitle, secondary button and link.
- `GuidePage.tsx` -- retry button and back link have no class: browser default look (blue link).
- `MembersPage.css`, `LandlordAdmin.css` -- inputs filled `surface-base` (TextField uses `surface-raised`); empty and loading texts are plain grey lines.
- `LandlordAdmin.tsx:217` -- stale text: says the Tenant is only stopped once photo upload exists (shipped in Story 4.2).
- `frontend/src/styles/tokens.test.ts:15` -- `PILL_ALLOWED`; `layout-width.test.ts` reads CSS sources.
- Tests query by role and text; class names asserted: `task-card__*`, `portfolio__columns`.

## Tasks & Acceptance

**Execution:**
- [x] `frontend/src/components/TaskFilter.tsx`, `.css` -- the filter control
- [x] `frontend/src/routes/TaskOverview.tsx`, `.css`, `.test.tsx` -- filter state, filtered-empty text, matrix tests
- [x] `frontend/src/styles/pages.css` -- shared classes: page, header, title, subtitle, card, empty, secondary button, link
- [x] The pages in the Code Map -- use them; delete the duplicated rules
- [x] `frontend/src/styles/pages.test.ts` -- every route file uses the shared title; no page CSS redefines it
- [x] `frontend/src/routes/LandlordAdmin.tsx` -- «Leietakeren må da laste opp et bilde for å fullføre oppgaven.»
- [x] `tokens.test.ts` -- allow the pill in `TaskFilter.css`
- [x] PRD (FR-6 consequence, Revision log), `epics.md`, `deferred-work.md`, `README.md`, `docs/prov-appen.md`

**Acceptance Criteria:**
- Given any signed-in page, when it opens, then its heading has the same size and gap to the line below, and its sections stand in white cards on the background.
- Given 320px, 390px and 1280px as each seed user, then no page scrolls horizontally.
- Given a failed load or an empty list on any page, then the retry button and the empty state look the same.

## Implementation Notes

- Implemented by the orchestrator, not a subagent (Eirik allowed three reviewers; no separate implementer).
- Shared classes are in `styles/pages.css`: `page__header/title/subtitle/lead`, `card`, `empty`, `button-secondary`, `text-link`. `toggle`, `confirm-action` and the text-only «dismiss» buttons keep their own looks.
- Cards: content blocks (Settings sections, invite, Task Detail form and facts, photo sections, admin sections, Add Task form, invite page) and list rows (Members). Sections that are lists of cards stay plain, as do Create Home and Task Setup, whose choices are already bordered cards.
- Also fixed: the stale «Bildebevis» text, the unstyled retry and back link on the guide page, and the empty notice line that added space on top of Create Home and Task Setup.
- Task Overview tests find the Home by the line under «Oppgaver» (`test-utils/overview.ts`).
- After the review: 694 tests (two timed out once under load and passed on rerun), lint and build green.
- Verified 2026-11-30: 694 tests, lint and build green; headless Chrome against the local backend as the four seed users at 320, 390 and 1280px: no horizontal scrolling, no exceptions.

What each new test guards:

- «starts on Alle»: `useState('all')` and `aria-pressed` and the group name in `TaskFilter`.
- «only hides»: `hides` in `TaskListBody` (a sort or an inverted condition fails it).
- «no Bør tasks»: the `views.every(hides)` line.
- «refused tick»: `hidden={hides(task)}` (unmounting the card would lose the message).
- «nothing due»: `views.every`, not `shown.every`.
- «across Oppdater»: the choice surviving a refetch (nothing resets it).
- «not saved»: no storage or URL write; state is lost with the page.
- «is not shown»: `!!views?.length`.
- `pages.test.ts`: the class on each heading, no own title sizes in page CSS, and the import order in `main.tsx`.

## Spec Change Log

## Review Triage Log

| Finding (layer) | Verdict | Evidence / action |
|---|---|---|
| Four «Prøv igjen» after a failed load still filled primary buttons (Blind, Edge, Verification Gap) | medium | True. Patched to `button-secondary`. |
| A refused tick loses its message when the filter hides the card (Edge, Verification Gap) | medium | True: the mutation lives in the card. Cards are now hidden, not unmounted; test added. |
| `InvitePage.css` empty but imported (all three) | low | True. Deleted. |
| `:empty { display: none }` on two notice live regions (Blind, Edge, Verification Gap) | low | True of the two rules added here. Replaced by `position: absolute`. The same older pattern on HomePage and Task Overview is left. |
| Heading guard misses `Heading` in the guide and tags with arrow functions; whole files exempt (Blind, Edge, Verification Gap) | low | True. Regex fixed, selectors asserted, guide classes asserted. |
| Level-1 guide subheading keeps its small label look (Verification Gap) | low, rejected | Intended: a label inside the card, as before. |
| Tab order text in `docs/prov-appen.md` stale (Blind, Verification Gap) | low | True. Patched. |
| Leave button lost its separator line; classless wrapper (Blind, Edge) | low | Separator rejected: the invite card above separates. Wrapper removed. |
| `noOverdue` and `noMust` lines not boxed (Edge, Verification Gap) | low, rejected | They are lines inside a block, not an empty list. |
| No spoken feedback when the filter changes (Blind) | low, rejected | `aria-pressed` says the choice; a live region adds state. |
| Two boxes when «Bør» hides all and nothing is due (Blind) | low, rejected | Both true; avoiding it adds a branch. |
| «Across Oppdater» does not pin where the state lives; Home change untested (Blind) | low, rejected | Behaviour is what matters; leaving a Home's page unmounts it. |
| `findOverview` waits where a sync check stood (Blind) | low, rejected | The following assertions still check the page. |
| PRD-drift: «nothing due» basis, pages without cards, Story 7.3 without FR-6, EXPERIENCE.md (Blind) | low | True. Patched epics and EXPERIENCE.md. |
| Comment, duplicate rule, old modifier name, chat rule in `pages.css` (Blind) | low | True. Patched. |
| Rental name broken mid-word at 320px (own browser check, from Story 7.2) | low | Seen on a screenshot. Name got a flex basis. |

## Design Notes

Shared classes in one stylesheet, not new wrapper components: the markup, and so the tests and screen reader order, stay as they are.

## Verification

**Commands:**
- `cd frontend && npm test -- --run && npm run lint && npm run build` -- expected: all green

**Manual checks:**
- Headless Chrome against the real local backend as Mari, Jonas, Kari and Anders at 320, 390 and 1280px, also Storgata 12's Task Overview and Task Detail.
