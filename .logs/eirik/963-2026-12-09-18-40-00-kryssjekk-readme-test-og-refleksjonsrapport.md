# Kryssjekk mot sensorveiledningen, README-test og refleksjonsrapport

## 2026-12-09 kl. 18:40 — Eirik

### Oppgave
Eirik ville nærme seg mål: kryssjekke arbeidet mot sensorveiledningen, prøve README på en ren maskin (Mac og Windows) og få ferdig refleksjonsrapporten (del 2) til innlevering 15.12.2026 via Wiseflow. Han bekreftet også at cron og push virker: daglig varsel om forsinkede oppgaver på iPhone siden ca. 29.11.

### Plan
- Kryssjekk mot de sju kriteriene i `docs/sensorveiledning.md` med mekaniske sjekker (historikk, hemmeligheter, README, tester, KI-logg, repo).
- Rette det som ble funnet, én PR per endring.
- README-test: ren klone på Mac med tom cache (Claude), og en prompt for Steffens Windows-maskin.
- Refleksjonsrapport: utkastet fra 29.11 flyttes inn i repoet og ferdigstilles i et intervju, ett spørsmål om gangen, med svar fra Eirik og Steffen.

### Resultat
- **Kryssjekk:** sterk på alle kriterier. Funnet om at 12 øktfiler manglet i KI-loggens tabell var overdrevet: radene fantes, men lenket ikke til filene. Lenker lagt inn i PR #130 (merge `5742c98`).
- **README:** mappeoversikten forklarer `docs/`, `_bmad-output/`, `.logs/` og `scripts/` (PR #131, `e536229`). Ventetid for backend, Node-testing og `npm audit` (PR #132, `59a368e`). `uv run python -m pytest` og to rader i feilsøkingen om Smart App Control (os error 4551) og «ø» som «�» (PR #133, `38b255c`).
- **README på ren klone, Mac (Claude):** `docker compose`, `uv sync`, seed, `npm ci`, tester og innloggingsflyten (steg 1–5) gikk uten feil. Backend 1060 bestått og 88 hoppet over, frontend 693 av 694. Den ene feilet fordi klonen hadde endret proxy-porten.
- **README på Windows 11 (Steffen, commit `e536229`):** alt grønt, bortsett fra at `pytest.exe` ble blokkert av Smart App Control. `uv run python -m pytest` ga 1060 bestått og 88 hoppet over, og Postgres-testene 88 bestått.
- **Refleksjonsrapport:** `docs/refleksjonsrapport.md` med vedlegg i `docs/rapport-vedlegg/` (seks skjermbilder), PR #134. Alle merker besvart. 7.4 står i Eiriks og Steffens egne ord, Hannah har en kort merknad. Mandatavsnittet er tatt ut av 2.2, 4.2 og 7.2, men Eiriks 7.4 nevner at KI fikk bestemme hele stories. Rapporten er ikke merget.
- **Status:** `epic-3-retro-item-21` satt til `done` (cron og push bekreftet), `CLAUDE.md` «Gjenstår» og leveringsdato oppdatert, rad for økta i `docs/ki-logg/README.md`.
- **Opprydding:** testservere stoppet og midlertidig database `husly_rapport` slettet. Utviklingsdatabasen `husly` er urørt. Ingenting endret i Vercel eller Neon.

### Åpne punkter
- Gruppen leser gjennom hele rapporten; Steffen leser særlig 2.2, 3.2, 4.2 og 7.4. Deretter merges PR #134 før 15.12.
- Eirik: slett C2-testbrukeren i Neon (rapporten sier at den ligger der).
- Winget- og brew-kommandoene i README «Forutsetninger» er fortsatt ikke kjørt på en maskin uten verktøyene.
- Test hjemskjermen, filteret og menyen på fysisk telefon og PC på hostet demo (retro E1).
- Levere rapporten og lenke til repoet i Wiseflow 15.12.

## 2026-12-09 kl. 18:55 — Eirik (fri-flyt-eksperiment, forkastet)

### Oppgave
Eirik limte inn en designtilbakemelding på Hjem, Oppgaver og Innstillinger og ba om en test med fri flyt på en egen gren, med et tilbakerullingspunkt.

### Plan
- Tagg `rollback/for-ui-fri-flyt` på `main` (38b255c) og gren `eksperiment/ui-fri-flyt`.
- Sammenligne tilbakemeldingen med dagens app, bygge det som fortsatt stemte, og la ting som bryter tidligere beslutninger ligge.

### Resultat
- Eksperimentet ga commit `d32e099`: knapper i stedet for lenker, ny token `card-border`, ikoner i lys firkant, pil på utleierrader, «Ingen leietakere ennå», initialer som profilmerke, forklaring av Må/Bør og fjernet Oppdater-knapp med automatisk oppdatering. 701 frontend-tester grønne, ingen sidelengs scrolling ved 320 px.
- Bevisst ikke gjort: gruppering etter tid (bryter Må først og beslutningen 30.11), rød Må-merking, sidemeny på PC og redigering av navn og e-post.
- **Eirik valgte å forkaste eksperimentet og beholde appen som den er.** Ingenting er merget. Grenen og taggen ligger igjen på GitHub; arbeidskopien er tilbake på `main`.

### Åpne punkter
- Eirik: slett grenen `eksperiment/ui-fri-flyt` og taggen `rollback/for-ui-fri-flyt` på GitHub hvis de ikke trengs.

