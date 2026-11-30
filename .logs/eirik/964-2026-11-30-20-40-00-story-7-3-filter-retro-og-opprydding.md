# Story 7.3 (filter og like sider), Epic 7-retrospektiv og opprydding

## 2026-11-30 kl. 20:40 — Eirik

### Oppgave
Fullføre resten av Story 7.3 (issue #124), prøve hele appen, oppdatere status, kjøre Epic 7-retrospektivet og rydde i `issues.md`.

### Plan
- `bmad-build` med spec, tre reviewere, hodeløs Chrome, PR og merge.
- Spec: `_bmad-output/implementation-artifacts/spec-7-3-filter-and-consistent-pages.md`.
- Retrospektiv: `_bmad-output/implementation-artifacts/epic-7-retro-2026-11-30.md`.

### Resultat
- Eirik valgte «Oppgaver» som overskrift i oppgavelista og godkjente planen.
- Filteret Alle/Må/Bør og felles utseende i `frontend/src/styles/pages.css` (`43efe99`, `975505e`). PR #127 merget med grønne sjekker, #124 lukket, CI på `main` og Vercel-bygget grønne.
- Rettet underveis: utdatert tekst om bildebevis, knapp og lenke uten stil på velkomstguiden, hjemnavn delt midt i ordet på 320 px.
- 694 frontend-tester og 1060 backend-tester grønne (88 Postgres-tester hoppet over lokalt). Hodeløs Chrome som Mari, Jonas, Kari og Anders ved 320, 390 og 1280 px. Skjermbilder i `~/Downloads/husly-skjermbilder-2026-11-30/`.
- Retrospektiv: akseptert med åpne punkter, tiltak E1–E3. Story 7.2 og 7.3 og Epic 7 satt til done; Epic 1, 3 og 4 sto fortsatt som in-progress og er rettet.
- 23 gamle punkter i `issues.md` lukket med begrunnelse. Seks av dem er Neon-grener som ikke er sjekket, bare samlet i Neon-punktet fra 22.11.
- Lokal database har fortsatt testhjemmet «Parkveien 3» for Kari. Ingenting i Vercel eller Neon er endret.

### Åpne punkter
- Eirik: prøv hjemskjermen, filteret og menyen på fysisk telefon og PC på hostet demo (retro E1, og `/logg-inn` og `/registrer` fra 7.1).
- Eirik: skriv ned leveringsdato og innleveringsmåte.
- Eirik: si om `epic-2-retro-item-6` kan settes til done (teksten til leietaker er bygget; skjermleser er godtatt grense).
- B2 push-pålitelighet er ikke avgjort (sprint-status, Epic 3-retro tiltak 22).
- Hvis tid: flytt visually-hidden og tom live-region til `pages.css` (retro E2).

## 2026-11-30 kl. 20:51 — Eirik

### Oppgave
Svare ja på de to spørsmålene om gamle retro-tiltak.

### Plan
- `sprint_status.py update --set-action-status`, egen PR siden direkte push til `main` er blokkert.

### Resultat
- `epic-2-retro-item-6` satt til done og `epic-3-retro-item-21` til in-progress. Punktet i `issues.md` er lukket.

### Åpne punkter
Ingen.
