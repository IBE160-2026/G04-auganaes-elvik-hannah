# Rydding før levering

## 2026-11-29 kl. 13:49 — Eirik

### Oppgave
Ta de seks ryddepunktene fra gjennomgangen av hva som står igjen: lukke ferdige issues, rette sensorveiledningen og `epics.md`, korte ned statusen i `CLAUDE.md`, oppdatere `issues.md` og føre skjermlesersjekken som kjent grense.

### Plan
- Én branch (`docs/rydding-for-levering`), én commit per punkt, PR, og spørre før merge.
- Lukke bare punkter med belegg. Ikke røre Neon eller Vercel.

### Resultat
- Lukket issue #82, #84 og #103 (`4c6df4d` og de andre commitene ligger i grenen).
- `docs/sensorveiledning.md`: lenker til testene (`6b3a6a2`).
- `epics.md`: Story 1.10 sto inne i Epic List; flyttet til Epic 1, overskriften for Epic 2 i lista rettet, FR-25 lagt til (`4c6df4d`). 30 stories.
- `CLAUDE.md`: status kortet ned, fil fra ca. 25 KB til ca. 8 KB; regler og fallgruver som punktlister (`db62856`).
- Skjermlesersjekk ført som godtatt kjent grense i `deferred-work.md` (4 punkter), `sprint-status.yaml` og sjekklista; Windows-testen satt til done (`eec86a4`).
- `issues.md`: 18 punkter lukket med begrunnelse.
- Ingen kode er endret, og ingen tester er kjørt lokalt. YAML-fila ble lest inn uten feil.

### Åpne punkter
- Vurdere en `.mailmap` (valgfritt).
- Refleksjonsrapporten (del 2): ikke funnet noe utkast i repoet, og leveringsfristen er ikke oppgitt.
