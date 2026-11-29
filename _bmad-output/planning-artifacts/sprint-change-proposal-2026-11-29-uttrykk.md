---
title: "Sprint Change Proposal: welcome page, home screen and a visual lift"
date: 2026-11-29
status: approved
trigger: "All planned stories are done and two weeks remain. Eirik wants the app to look better, a welcome page with sign-in, and a home screen after sign-in."
scope: moderate
rollback: none needed (additions; no URL or data model changes)
---

# Sprint Change Proposal — 2026-11-29 (look and home screen)

The file name has a suffix because `sprint-change-proposal-2026-11-29.md` (Tildel/Kollektivet) is already approved and must not be overwritten.

## 1. Issue summary

A new wish from the team, not a defect. A signed-out visitor gets a bare sign-in form with nothing about what Husly is, a signed-in Member lands straight on one Home's task list, and the visual expression is plain. Mock-ups for phone and PC were made and approved by Eirik on 2026-11-29 before any change to the plan.

## 2. Decisions (Eirik, 2026-11-29)

1. **Must first stays** (FR-6, SM-3 unchanged). The mock-up's grouping «Haster / Senere / Gjort» is rejected, because an overdue Should Task would have appeared above a Must Task. A filter «Alle / Må / Bør» is added instead.
2. **The home screen shows all the numbers** in the mock-up (overdue, due soon, done, tasks, Members, Tenants).
3. **The home screen becomes the landing page** at `/`.
4. **DESIGN.md is changed** to allow large colour surfaces on the welcome page and the status card.
5. Three proposals approved one at a time: Stories 7.1, 7.2 and 7.3.

## 3. Impact analysis

| Artifact | Change |
|---|---|
| PRD | New FR-26 (welcome page) and FR-27 (home screen); FR-21 gets the top menu on desktop; §6 lists them after Trinn 2; Revision log rows |
| Epics | New Epic 7 with Stories 7.1–7.3; FR coverage map; dated note in Story 2.2 (`/` now shows the home screen); UX-DR14 and UX-DR45 |
| UX (EXPERIENCE.md) | IA table gets Welcome and Home; Task Overview is no longer the landing surface; tab set; where the onboarding card, push note and leave notice sit |
| UX (DESIGN.md) | New colour token, colour-surface exception, pill shape for filter and menu highlight |
| UX mock-ups | The two approved images and their HTML sources are added under `mockups/`, with a note on the rejected grouping |
| Architecture | One read route for a Home's summary, rules in one domain module (AD-1). No new decision, table or dependency |
| Sprint status | Epic 7 and three stories, `backlog` |
| README, `docs/prov-appen.md` | Updated in the story that changes what the reader sees |

**Unchanged:** all existing URLs (`/hjem/<id>` stays Task Overview, so notification links and the service worker work as before), the data model, permissions, and FR-6.

**MVP:** not affected. Everything is added after Trinn 2.

## 4. Path forward

**Direct adjustment** (new epic). Rollback and scope reduction were considered and are not relevant: nothing built is wrong. Effort: medium. Risk: medium, mainly Story 7.2, which moves three things from Task Overview and changes where users land.

**Order and time (two weeks):** days 1–2 Story 7.1, days 3–6 Story 7.2, days 7–8 Story 7.3, days 9–14 testing on phone and PC, README, the reflection report and buffer. **Cut line:** Story 7.3 can be dropped without affecting the other two.

## 5. Detailed changes

### 5.1 New requirements

**FR-26: Welcome page with sign-in.** A signed-out visitor sees what Husly is and can sign in or go to registration on the same page. Realizes UJ-1, UJ-2.

Consequences (testable):
- `/logg-inn` shows the heading «Velkommen til Husly», a short explanation, three points about the app and the sign-in form.
- Sign-in, error messages, focus order and invite links behave as before.

**FR-27: Home screen.** A signed-in Member lands on an overview of what needs attention. Realizes UJ-1, UJ-2, UJ-4.

Consequences (testable):
- `/` shows the home screen of the most recently used Home; a user without a Home is sent to Create Home.
- For Household Members and Tenants it shows the number of open Tasks that are overdue, the number due soon, the completions in the last 7 days (today and the six days before, UTC, counted by the server, for Tasks that are not archived), the number of Tasks and the number of current Members.
- «Neste opp» lists at most two Tasks that are overdue or due soon, in Task Overview order (Must first), and they can be completed there under the same rules, including Photo Evidence.
- A Landlord sees every Landlord Home with its status and number of current Tenants. The status uses the same rule as the Portfolio (FR-20), also with only one Home.
- A user who has no access to a Home gets nothing about it.

**FR-21 (addition):** from 1024 px the main menu is at the top of the page; below that it is at the bottom.

### 5.2 Epic 7: A clearer first impression and a home screen

**Stage:** After Trinn 2

#### Story 7.1: Welcome Page with Sign-In (FR-26)

As a new visitor,
I want to see what Husly is before I sign in,
So that I know what I am signing up for.

- Given a signed-out visitor, when `/logg-inn` opens, then «Velkommen til Husly», a short explanation, three points and the sign-in form show on one page.
- Given «Opprett konto», then registration has the same expression.
- Given a phone, then everything is one column; from 1024 px the explanation is left and the form right.
- Given 320 px or 400 % zoom, then there is no horizontal scrolling.
- Sign-in, error messages, focus order, keyboard order and invite links work as before.
- All text on a colour surface has at least 4.5:1 contrast.

#### Story 7.2: Home Screen (FR-27, FR-7, FR-17, FR-20)

As a Member,
I want to see what needs attention when I open the app,
So that I know what to do without reading the whole list.

Household Members and Tenants:
- Given a signed-in user with a Home, when `/` opens, then the home screen greets them by the first word of their display name and names the Home.
- A status card shows overdue, due soon and «gjort siste 7 dager».
- «Neste opp» follows FR-27; with nothing urgent it says «Ingen haster akkurat nå».
- Shortcuts: Oppgaver (with the number of Tasks), Medlemmer (with the number of Members), Innstillinger, and either «Ny oppgave» (when the server says the user may adjust Tasks) or «Velkomstguide» (when the server says the user may view it and may not add Tasks).
- Given a Home without Tasks and a user who may set them up, then «Sett opp oppgaver» shows.

Landlord:
- All Landlord Homes show with status («Forsinket», «Alt i orden», «Ikke satt opp») and number of Tenants; choosing one opens its Task Overview.
- Shortcuts «Send melding», «Medlemmer» and «Administrer» apply to one Home, the most recently used Landlord Home, and its name stands above them. «Portefølje» shows only when the server says the user has one.

Both:
- Given more Homes than the one shown (other than the Landlord's list), then «Dine andre hjem» lists them.
- The onboarding guide card (UX-DR16), the push-blocked note (UX-DR31) and the notice after leaving a Home (Story 1.8) move from Task Overview to the home screen.
- The menu is Hjem, Oppgaver, Portefølje (only with a portfolio) and Innstillinger, usable at 320 px with all four.
- From 1024 px the home screen has two columns.
- Loading shows placeholders, a failed load offers a retry, and a lost membership (403) behaves as elsewhere.
- Notification links are unchanged.

Technical: one home-scoped read route with `require_role` for all Roles; the counting rules in one domain module; shortcuts follow server flags, never a role check repeated in the frontend.

#### Story 7.3: Visual Lift and Top Menu on Desktop (FR-21)

As a Member,
I want a tidy and consistent look,
So that the app is pleasant to use.

- The header has a house logo, and the menu has icons with text below.
- From 1024 px the menu is at the top; below that at the bottom.
- Task Overview has the filter «Alle / Må / Bør». It only hides Tasks, the order is unchanged, and the choice is not saved.
- Cards, headings, spacing and empty states are alike on all pages.
- Focus ring, 44 px tap targets and 320 px without horizontal scrolling hold as before.
- Icons are inline SVG without new libraries and hidden from screen readers, since text stands beside them.

### 5.3 DESIGN.md

- **Do's and Don'ts.** OLD: «Use saturated color as a large background wash» is a Don't, without exception. NEW: the same, except the welcome page's introduction surface and the home screen's status card.
- **New token** for the end of the welcome gradient, `#9A5F7C` (white text 4.88:1). The mock-up used `{colors.secondary}` `#B67F98`, where white text has 3.24:1 and fails.
- **Shapes.** OLD: pill shape for primary buttons, badges and status tags only. NEW: also the Task filter and the highlighted entry in the desktop menu.

### 5.4 Left out

Dark mode, new fonts, illustrations, a new installed app icon, an initial-in-a-circle button in the header (a second way to Settings), grouping of the Task list.

## 6. Handoff

**Scope: moderate** (a new epic). Developer: update PRD, epics, UX and sprint status in one planning PR, then one issue, branch and PR per story with automatic tests of the counting rules, permissions and navigation. Eirik: approve, review each PR, and try the result on phone and PC.

**Success:** the three stories are merged with green CI, README and `docs/prov-appen.md` match what the app shows, and the pages are checked by eye at 320 px, phone and PC widths.
