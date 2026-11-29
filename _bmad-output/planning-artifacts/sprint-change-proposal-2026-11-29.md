---
title: "Sprint Change Proposal: share invite links and show when a task was last done"
date: 2026-11-29
status: approved
trigger: "Two newer Norwegian apps for shared homes, Tildel and Kollektivet. All planned stories are done and there is time for small additions."
scope: minor
rollback: none needed (additions only)
---

# Sprint Change Proposal — 2026-11-29

## 1. Issue summary

Eirik found the app Tildel in the App Store and asked what Husly could easily add; Kollektivet turned up in the same search. The review used Apple's listing data for both and Kollektivet's website. Neither app was tried.

## 2. Decisions (Eirik, 2026-11-29)

1. Add the two apps to the competitor analysis.
2. Add sharing of an invite link from the device (Story 1.11).
3. Always show when a task was last done (Story 2.7), on Task detail only, so the overview never makes a due task look done.
4. Keep the other ideas as possible later work in two groups (PRD §6): «if there is time», and those that would change an earlier decision.

Eirik approved proposals 1 and 2 one at a time and then gave Claude a mandate to work through the rest, asking when unsure. Proposal 3 and the later list follow the choices Eirik made before that.

## 3. Impact analysis

| Artifact | Change |
|---|---|
| Brief | One dated paragraph in «What Makes This Different» |
| PRD | Revision log row, one sentence in §4.5, one consequence each in FR-2 and FR-7, «Possible later» in §6 |
| Epics | Story 1.11 and Story 2.7; a dated change note on Story 2.4's decision 1 |
| Architecture | None. Story 2.7 adds one response field built by the same function as the completion note (AD-16 names) |
| UX | None beyond one button and one line of text |
| Sprint status | 1-11 and 2-7 added; epic 2 back to in-progress |

**Technical.** Story 1.11 is frontend only (Web Share API, no new dependency). Story 2.7 adds a field to the task response and one line on Task detail; no migration.

## 4. Recommended approach

Direct adjustment. Effort small, risk low. The main risk in 2.7 is that the existing `completion` field means «done» on the overview, so the new information must be a separate field.

## 5. Handoff

Developer implements one branch and PR per story, with tests. Success: the acceptance criteria are covered by tests, CI is green, and README describes both.
