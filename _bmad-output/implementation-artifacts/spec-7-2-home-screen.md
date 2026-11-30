---
title: 'Story 7.2: Home screen (FR-27)'
type: 'feature'
created: '2026-11-29'
status: 'done'
baseline_commit: '9bed705ca85be0457a599c49bc8778d52037777d'
route: 'dispatch'
review_loop_iteration: 1
context:
  - '{project-root}/_bmad-output/implementation-artifacts/epic-7-context.md'
---

<frozen-after-approval reason="human-owned intent — do not modify unless human renegotiates">

## Intent

**Problem:** After sign-in a Member lands straight on one Home's task list and gets no overview (issue #123).

**Approach:** `/` shows a home screen instead of redirecting: counts and the next urgent Tasks for Household Members and Tenants, the Landlord Homes with status for a Landlord, and shortcuts. One new read route gives the counts.

## Boundaries & Constraints

**Always:**
- `/` shows the Home that `pickHome` chooses today; that Home's Role picks the view. No Home → `/nytt-hjem`. Opening `/` records nothing; `/hjem/<id>` still records the last used Home and is otherwise the same page at the same address.
- Greeting «Hei, <first word of the display name>» as h1, the Home's name below.
- **Household Member / Tenant:** status card «Trenger oppmerksomhet» with overdue, due soon, «gjort siste 7 dager»; «Neste opp» = the first two Tasks that are overdue or due soon in the server's order, with the same checkbox, photo rule, retry and error behaviour as on Task Overview; none → «Ingen haster akkurat nå». Shortcuts: «Oppgaver» (number of Tasks), «Medlemmer» (number of Members), «Innstillinger», and «Ny oppgave» when `can_adjust_tasks`, else «Velkomstguide» when `can_view_guide`.
- A Home without Tasks: no card or list; «Sett opp oppgaver» when `can_set_up_tasks`, else the Tenant's waiting text.
- «Dine andre hjem» links the other Homes to their Task Overview.
- **Landlord:** every Landlord Home with status («Forsinket», «Alt i orden», «Ikke satt opp») and number of Tenants, linking to its Task Overview. Below, «Snarveier for <name>» for the chosen Home: «Send melding» (`can_broadcast`), «Medlemmer», «Administrer» (`can_broadcast`), and «Portefølje» when `has_portfolio`. «Dine andre hjem» lists non-Landlord Homes.
- The onboarding card, the push-blocked note and the leave notice are shown on the home screen and no longer on Task Overview. Task add/remove notices stay on Task Overview.
- Counts are computed on the server (UTC day, active Tasks, current Members): `done_last_7_days` = completions dated today or the six days before. The status uses the Portfolio's rule from one shared function.
- Loading shows placeholders, a failed load offers «Prøv igjen», a 403 is left to the global handler, which also refetches the summary. A completion refetches the summary.
- Decision (Eirik, 2026-11-29): a Task ticked in «Neste opp» stays there, shown as completed («Fullført i dag»), until the page is left or reloaded.
- Decision (Eirik, 2026-11-30): a notification about several tasks opens the Task Overview of the first named task's Home. This replaces «no change to push links» below for that one link.
- Decision (Eirik, 2026-11-30): joining through an invite link lands on the home screen of the joined Home.
- From 1024px two columns; no horizontal scrolling at 320px. The status card is the only new colour surface and uses the welcome gradient.
- «Hjem» is added to the menu, first, linking to `/`, only after Story 7.3 part A (Steffen) is merged; the header logo already links there.

**Never:** No migration or new dependency. No change to Must-first ordering, push links, permissions or existing URLs. No change to the header, menu icons or menu placement (7.3). No frontend Role rule where a server flag exists.

## I/O & Edge-Case Matrix

| Scenario | Input / State | Expected Output / Behavior | Error Handling |
|----------|--------------|---------------------------|----------------|
| Counts | Overdue, due soon, later and archived Tasks; completions today, 6 and 7 days ago | Overdue and soon exclude later and archived; done counts today and day 6, not day 7 or archived | N/A |
| Former Member | A Member has left | Not counted; their completions are | N/A |
| Not a Member | Summary of another Home | 403 | As other Home routes |
| Nothing urgent | All Tasks later | «Ingen haster akkurat nå» | N/A |
| Tenant, photo Task | Urgent, requires evidence | «Last opp bilde», no checkbox | N/A |
| No Home | Signed in, empty list | Redirect to `/nytt-hjem` | N/A |
| Summary fails | 500 | Message and «Prøv igjen»; shortcuts still work | Retry refetches |

</frozen-after-approval>

## Code Map

- `backend/app/domain/portfolio.py` -- `portfolio_of` decides «behind / on_track / not_set_up»; extract that decision so the summary shares it.
- `backend/app/domain/tasks.py` -- `due_status`, `is_open`, `is_active`, `has_tasks`; `domain/homes.members_of` for current Members; `clock.utc_today`.
- `backend/app/routes/deps.py` -- `AnyMember`, `SessionDep`; `routes/portfolio.py` as route example; `tests/test_permissions.py` finds the new route.
- `frontend/openapi.json`, `src/api/schema.d.ts` -- regenerate with `uv run python -m app.export_openapi` and `npm run gen:api`.
- `frontend/src/routes/HomePage.tsx` -- today only redirects; becomes the home screen. `HomePage.test.tsx`, `App.test.tsx`, `CreateHome`, `Settings`, `MembersPage`, `LandlordAdmin` tests open `/`.
- `frontend/src/routes/TaskOverview.tsx` -- `TaskRow` (move to a shared component with its CSS), `GuideCard`, `DeniedPushNote`, `PendingNotice` (leave notice moves; keep the notice for add/remove).
- `frontend/src/api/queries.ts` -- `createQueryClient` 403 handler, `useCompleteTask`, `useTasksWithPending`; `api/lastHome.ts` `pickHome`.
- `frontend/src/components/TabBar.tsx` -- add «Hjem» last, after 7.3 part A.
- `README.md` (first sign-in), `docs/prov-appen.md` (Story 2.2 and others describe `/`).

## Tasks & Acceptance

**Execution:**
- [x] `backend/app/domain/home_summary.py`, `domain/portfolio.py` -- counts and shared status rule
- [x] `backend/app/routes/summary.py`, `main.py` -- `GET /api/homes/{home_id}/summary` for any Member
- [x] `backend/tests/test_home_summary.py` -- counts matrix, former Member, 403, status
- [x] `frontend/src/components/TaskCard.tsx` -- the shared task card
- [x] `frontend/src/routes/HomePage.tsx` + `.css`, `api/summary.ts`, `api/queries.ts` -- the two views
- [x] `frontend/src/routes/TaskOverview.tsx` -- remove the moved card and note
- [x] `frontend/src/routes/HomePage.test.tsx` and affected tests -- both views, shortcuts by flag, moved items, matrix rows
- [x] `README.md`, `docs/prov-appen.md` -- what `/` shows now
- [x] `frontend/src/components/TabBar.tsx` -- «Hjem», added after part A was merged (PR #125, 2026-11-30)

**Acceptance Criteria:**
- Given a notification link, when opened, then it lands on the Task Detail for one task, and on a Task Overview for several tasks or a broadcast.
- Given keyboard use, then each card keeps checkbox and row as two focus stops and focus starts on the heading.

## Implementation Notes

- Checked in headless Chrome as Jonas, Anders and Kari at 320, 390 and 1280 px: no horizontal scrolling.
- Tests guard: the counts tests each window edge and filter in `summary_of`; «keeps a ticked Task in place» the summary invalidation in `useCompleteTask`; «at most two» the `NEXT_UP` slice and the `later` filter; the flag tests each `can_*` condition on a shortcut.

- Implemented directly (no implementation subagent).
- `TaskRow` moved to `components/TaskCard.tsx`; the guide card and push note moved to their own components.
- The Story 1.9 guard (one-home rule stated once) rejected a `!== 'landlord'` filter. «Dine andre hjem» is now the complement of what the view already shows; the guard is unchanged.
- «Send melding» opens the admin page at `#melding`, which focuses the message form, so it differs from «Administrer».
- Tests that opened `/` expecting a Task Overview now expect the home screen, or open `/hjem/<id>` where they test the overview. The home screen records no last Home, so two assertions about recording changed.

## Spec Change Log

## Review Triage Log

Second pass (2026-11-30), on the changes made after the first pass:

| Finding (layer) | Verdict | Evidence / action |
|---|---|---|
| Cards removed elsewhere leave «Ingen haster» though others are urgent (Blind, Edge) | low | Patched: the urgent ones show again. Test. |
| A very long one-word Home name could overflow (Blind, Edge) | low | `max-width: 100%` added. |
| Restarted Homes fetch, re-sorted cards, refused tick, tick during first load, loading text and joined Home unguarded (all three) | medium | Tests added, each naming its line: `onForbidden` default `cancelRefetch`; `frozen.flatMap`; the two summary lines in `useCompleteTask`; `!summaries[index].isError`. |
| Stale comments on who records the last Home and on the menu (all three) | low | Patched. |
| UJ-1, UJ-2, Story 5.3 and the push text in EXPERIENCE are stale (Blind, Verification Gap) | low | Notes added; Revision log row. |
| A failed Homes refetch after a 403 leaves the lost Home on screen (Edge) | low | Pre-existing behaviour; a later focus or navigation retries. Not changed. |
| A rental with failed numbers shows only its name (Blind) | low, rejected | The message and retry below cover it. |


| Finding (layer) | Verdict | Evidence / action |
|---|---|---|
| 403 on both summary and tasks refetches for ever (Edge) | high | Reproduced: the test worker aborts without the guard. Patched in `onForbidden`, with a test. |
| Several-task push opens the home screen, FR-10 says Task Overview (Edge, Verification Gap) | medium, intent | Eirik 2026-11-30: link to the first named task's Home. Patched with tests. |
| A Tenant who joins lands on the overview without the guide card (Edge, Verification Gap) | medium, intent | Eirik 2026-11-30: go to the home screen after joining. Patched. |
| Ticked card moves or a third appears after a refetch (Edge, Verification Gap) | medium | The shown cards are frozen from the first tick; test with three urgent Tasks. |
| Summary not refetched on a refused tick, or stale from a first load (Blind, Edge) | low | Patched in `useCompleteTask`. |
| Unguarded Home filters, `is_open`, all-archived status, roles on the route (all three) | medium | Tests added. |
| Push-note, loading, failure and name tests missing (Blind, Edge, Verification Gap) | low | Tests added; the two push-note cases restored. |
| Landlord view without loading text; setup link names no Home (Blind) | low | Patched. |
| Retry buttons' accessible names do not start with the visible text (Blind) | low | Patched. |
| Stale text in PRD, epics, EXPERIENCE, guide and comments (all three) | low | Patched. |
| Push note only looks at the shown Home (Blind, Edge) | low | Deferred. |
| «Hjem» not in the menu yet (all three) | known | Added after 7.3 part A was merged (PR #125). |

## Verification

**Commands:**
- `cd backend && uv run pytest && uv run ruff check .` -- expected: green
- `cd frontend && npx vitest run && npm run lint && npm run build` -- expected: green

**Manual checks (if no CLI):**
- `/` as Jonas, Anders and Kari at 320px, 390px and 1280px.
