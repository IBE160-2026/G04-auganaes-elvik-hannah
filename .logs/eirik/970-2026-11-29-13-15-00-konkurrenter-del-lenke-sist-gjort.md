# Konkurrentanalyse, «Del lenke» og «Sist gjort»

## 2026-11-29 kl. 13:15 — Eirik

### Oppgave
Analysere de nye appene Tildel og Kollektivet og legge inn det Husly enkelt kan ta etter: konkurrentanalyse, deling av invitasjon og «Sist gjort». Øvrige ideer lagres som mulig senere.

### Plan
- Lese Apples søkedata for begge appene og Kollektivets nettside (appene er ikke prøvd).
- `bmad-correct-course`: forslag 1 og 2 godkjent enkeltvis, deretter mandat til å jobbe videre. Se `_bmad-output/planning-artifacts/sprint-change-proposal-2026-11-29.md`.
- Én branch og PR for planen og én per story.

### Resultat
- PR #111 (plan: Story 1.11 og 2.7, FR-2/FR-7, §6 «Possible later»), PR #114 (Story 1.11, issue #112), PR #115 (Story 2.7, issue #113). Ingen er merget.
- Tester: 1.11: 615/615 frontend, tsc og eslint. 2.7: 1046 backend (89 hoppet over), 614/614 frontend, tsc, eslint, ruff.
- Rettet i KI-forslaget (1.11): `instanceof Error` ga feilmelding når delingsarket ble lukket (DOMException); testen fanget det.
- **Funn:** prosjektet ligger i `~/Desktop`, og iCloud hadde flyttet filer ut av maskinen (minst 2692 «dataless» i `node_modules`). Vitest og `tsc` hang lokalt. I en kopi utenfor `Desktop` gikk alt på sekunder, også på Node 26.7. Påstanden i README/`CLAUDE.md` om at vitest henger på Node 26.7 kan derfor ha en annen årsak (ikke bekreftet).

### Åpne punkter
- Merge #111, #114, #115 (i den rekkefølgen), og sett deretter 1-11 og 2-7 til `done` og epic 2 til `done` i `sprint-status.yaml`.
- Prøv «Del lenke» på en ekte telefon, og «Sist gjort» i nettleser.
- Flytt prosjektet ut av iCloud-synkronisert mappe, eller slå av «Optimaliser Mac-lagring».
- Avklar påstanden om Node 26.7 og vitest (se funnet).
- Mulig senere arbeid står i PRD §6.

## 2026-11-29 kl. 13:30 — Eirik

### Oppgave
Merge PR-ene og flytte prosjektet ut av iCloud-mappen.

### Plan
- Merge #111, #114, #115 og #116, sette storyene til `done`, deretter klone til `~/Prosjekter` og kopiere lokale filer.

### Resultat
- Merget: #111, #114, #115, #116 (#110 fulgte med). Lukket issue #108, #112 og #113. Sprint-status: 1-11, 2-7 og epic 2 `done`.
- Ny klone: `~/Prosjekter/G04-auganaes-elvik-hannah`, med `.env.local`, `.vercel/`, BMAD-brukerkonfig, Claude-minnet og de gamle lokale grenene som `gammel/*`. Den gamle mappen er ikke slettet.
- I den nye mappen: 618/618 frontend og `tsc`, 1047 backend (88 hoppet over), på Node 26.7. Det støtter at vitest-hengen skyldtes iCloud, ikke Node-versjonen.
- Systeminnstillingene (iCloud) er ikke endret.

### Åpne punkter
- Rett Node 26.7-påstanden i README og `CLAUDE.md`, og før den feilaktige diagnosen i `korrigeringer.md`.
- Slett den gamle mappen senere.

## 2026-11-29 kl. 13:40 — Eirik

### Oppgave
Rette den feilaktige påstanden om at vitest henger på Node 26.7.

### Plan
- Rette README, `CLAUDE.md` og planen for 22.11, og føre feilen i `korrigeringer.md`.

### Resultat
- Rettet på grenen `docs/node-26-diagnose`. README sier nå at Node 24 anbefales, og feilsøkingsraden peker på skysynkroniserte mapper. Retrospektivet for Epic 3 er ikke endret.

### Åpne punkter
- Ingen nye.
