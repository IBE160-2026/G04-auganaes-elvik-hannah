# Husly – IBE160 G04

Gruppeprosjekt i IBE160 Programmering med KI. Appen *Husly* planlegges med BMAD (`_bmad-output/planning-artifacts/`) og bygges med Claude Code.

## Vurdering styrer arbeidet

Alt arbeid vurderes etter sensorveiledningen i [`docs/sensorveiledning.md`](docs/sensorveiledning.md). Prosess og KI-styring teller mest (30 %). Sensor bedømmer både appen og *sporene av hvordan den ble laget*. Konsekvenser for hvordan du jobber:

- **Oppdater planen, ikke erstatt den.** Når krav endres, oppdaterer du brief, PRD, arkitektur og epics og skriver hvorfor (f.eks. med `bmad-correct-course`). Ikke generer dokumentene på nytt fra bunnen av.
- **Små, beskrivende commits.** Én commit per avgrenset endring, med norsk commit-melding som sier hva og hvorfor. Commit når en milepæl er nådd.
- **Én branch og én PR per story.** Branch-navn: `story/<epic>-<nr>-<kort-navn>`. PR-beskrivelsen lenker til storyen og beskriver hvordan endringen er testet og hva som ble rettet i KI-forslaget.
- **Sporbarhet.** Kode, tester og PR-er refererer til FR-/story-ID fra PRD og `epics.md`. Avvik fra planen forklares i PR eller i planleggingsdokumentet.
- **Kvalitetssikring.** Hver story skal ha automatiske tester av meningsfull logikk, f.eks. rolleregler og forfallsberegning. Feil som blir funnet i KI-generert kode, noteres i PR-en og i [`docs/ki-logg/korrigeringer.md`](docs/ki-logg/korrigeringer.md).
- **Les AC-ene på nytt ved storystart.** Før en story planlegges, leses acceptance criteria i `epics.md` mot PRD og AD-notatene (Epic 4-retro, tiltak A3): i 4.3 sto AC-ene om support-ansatte, signert URL og «Tidligere medlem» igjen fra planleggingen. Avvik rettes i samme PR, med én rad i PRD-ens Revision log.
- **KI-stories sier hva KI-en ikke skal gjøre.** Er det KI-en som skriver eller svarer for en bruker, må AC-ene si hvilke temaer den skal avvise, hva som sendes til leverandøren, og hva brukeren ser ved feil, tidsavbrudd og full dagsgrense (Epic 5-retro, tiltak D2): i 5.1 sto bare hva KI-en skulle svare på, og den svarte om alt til PR #52 begrenset den. Reviewerne sjekker det (`_bmad/custom/review-conventions.md`).
- **Kravene skal stemme med koden.** Hver review sjekker om PRD, epics og arkitektur fortsatt sier det koden gjør (se `_bmad/custom/review-conventions.md`, «Required check»). Funn merkes `PRD-drift:`. Er koden riktig og teksten gammel, rettes teksten (rene krav og én rad i PRD-ens Revision log); er det selve kravet som endres, tar vi det med `bmad-correct-course`.
- **Kjørbar for sensor.** Appen skal kunne kjøres lokalt etter README, uten gruppens kontoer eller nøkler (lokal database, seed-data og mock-modus for KI og push). README og `.env.example` oppdateres i samme PR som endringen som krever det.
- **Rent repo.** Ingen hemmeligheter, `.env`, `node_modules`, `venv` eller byggeartefakter. Ingen død kode eller utkommenterte rester fra forkastede forsøk.

## Arbeidsform i gruppa

- **Språk:** snakk norsk med oss. BMAD-dokumentene (brief, PRD, UX, arkitektur, epics) skrives på engelsk, som konfigurert. Prosessdokumentasjon for sensor i `docs/` skrives på norsk.
- **Coaching path** i BMAD-skills. Vi vil bli tatt gjennom seksjon for seksjon og utfordret på tynne svar, ikke få et ferdig utkast fullt av antagelser.
- **Reviewer gates skal kjøres**, ikke hoppes over.
- **«Er det noe vi har glemt?»** betyr at du skal sjekke artefaktet på nytt mot kildene oppstrøms (brukerreiser UJ-1..4, åpne spørsmål i PRD, tidligere dokumenter). Det er ikke nok å gjenta at skillens sjekkliste passerte. Gjør gjerne denne sjekken uoppfordret.
- **Gjenoppta arbeid fra `.memlog.md`** i hver artefaktmappe. Den har hele beslutningshistorikken og går foran `review-*.md`-filene, som er øyeblikksbilder fra utkaststadiet.

## Mac og Windows

Gruppa jobber på både Mac (Eirik, Hannah) og Windows (Steffen, med Git Bash).

- Kjør `git pull` før du starter, og `git fetch` før push. Hvis noen andre har pushet, gjør du rebase. Aldri force-push.
- Linjeskift styres av `.gitattributes`. Hvis `git status` viser mange filer som endret uten at de er redigert, må det undersøkes før commit.
- To personer skal ikke redigere samme planleggingsdokument samtidig på hver sin maskin.
- Personlige BMAD-innstillinger ligger i `_bmad/custom/config.user.toml` (gitignored).
- Skript og kommandoer skal fungere i både zsh (Mac) og Git Bash (Windows). På Windows heter Python ofte `python` i stedet for `python3`.

## Status

Epic 1–7 (33 stories) i `epics.md` er ferdige, med retrospektiv for hver epic. Det er ingen planlagte stories igjen; leveringen er 15.12.2026: faglærer tar en tag av repoet (koden skal bare ligge på GitHub), og refleksjonsrapporten leveres som en `.md`-fil i WISEflow. Tiltakene står i `_bmad-output/implementation-artifacts/sprint-status.yaml`, utsatt arbeid i `deferred-work.md` i samme mappe, og åpne punkter i `.logs/<bruker>/issues.md`. Historikken ligger i PR-ene, spec-ene, `.logs/` og [`docs/ki-logg/`](docs/ki-logg/README.md). Planendringer står i `_bmad-output/planning-artifacts/sprint-change-proposal-*.md`.

Hostet demo: <https://g04husly.vercel.app> (ett Vercel-prosjekt `g04husly`, eid av Eirik, med Vercel Services, Neon og privat Vercel Blob). Lokal kjøring med Docker (FR-22, AD-15) er hovedveien.

**Gjenstår:** testdata i Neon (C2) og sjekk av preview-greiner i Neon, prøving av hjemskjermen, filteret og menyen på fysisk telefon, og at gruppen leser gjennom refleksjonsrapporten (`docs/refleksjonsrapport.md`, PR #134) før den leveres. Valgfritt: push-påliteligheten (B2, ikke avgjort). Alt som skal med må være merget til `main` før taggen 15.12. Nettversjonen trenger ikke publiseres; sensor lager egne API-nøkler (tabellen i README). Cron-kjøringen 06:00 UTC og push er bekreftet (B1): Eirik har fått daglig varsel om forsinkede oppgaver på en iPhone siden ca. 29.11, i 10 dager til 9.12. Skjermlesersjekk er droppet og godtatt som kjent grense.

### Regler koden bygger på

- Serveren avgjør forfallsstatus; dagen er UTC-dagen via `clock.utc_today()`. Frontend leser aldri nettleserens klokke (`frontend/src/no-browser-clock.test.ts`).
- Felles utseende (overskrift, kort, tomtilstand, sekundærknapp, lenke) ligger i `frontend/src/styles/pages.css`; sidene tegner ikke sine egne.
- `require_role` leser `home_id` bare fra stien, og `tests/test_permissions.py` feiler for en rute med `{home_id}` uten den. En global 403-håndtering i `createQueryClient` henter hjem og medlemmer på nytt når tilgangen forsvinner.
- Regler som bare skal stå ett sted: ett hjem man bor i (`domain/homes.lived_in_home`), portefølje fra to utleiehjem (`domain/portfolio.MIN_HOMES`).
- KI går bare gjennom `backend/app/ai/`: 10 s frist, 20 kall per bruker per UTC-dag, og leverandøren får bare oppgavenavn, katalogtype, spørsmål og chathistorikk. Velkomstguiden sender aldri hjemmenavnet. Uten `GEMINI_API_KEY` svarer mocken; Production kaller ekte Gemini (modellen må være Gemini 3 eller nyere).
- Blob-adapteren bruker `vercel.blob.sync`. Cachen kan gi gammelt bilde i opptil 60 s (kjent grense, AD-5).

### Fallgruver

- Ikke legg repoet i en skysynkronisert mappe: iCloud fikk vitest og `tsc` til å henge. Frontend-testene går på Node 24 (CI) og 26.7.
- Service workeren registreres bare i produksjonsbygg, så push testes med `npm run build && npm run preview`.
- Kjør `alembic downgrade` mot en midlertidig database, ikke den lokale `husly`. Går ikke Docker lokalt, er CI første kjøring.
- `gh pr checks` kan vise «pending» for en ferdig jobb (les `gh run view <id> --json jobs`), og en PR med konflikt mot `main` får ingen Actions-kjøring.
- GitHub lukker bare issues på engelske nøkkelord (`Closes #N`), ikke «Lukker #N».
- Direkte push til `main` er blokkert, og en merge til `main` bygger Production.
- Etter redeploy i Vercel: sjekk at gren-aliaset peker på riktig deploy. `vercel blob create-store` overskrev `.env.local` (backend leser `.env`).
- Etter at subagenter har jobbet: sjekk `git status` og `git stash list`.

## KI-logg

Prompts fra Claude Code-økter eksporteres automatisk til `docs/ki-logg/okter/` av en Stop-hook (`.claude/settings.json` → `scripts/ki-logg/eksporter_okter.py`). Commit loggfilene sammen med arbeidet de hører til. Når en økt er ferdig, legger du til en linje om den i sammendragstabellen i [`docs/ki-logg/README.md`](docs/ki-logg/README.md).

## Faglærers tilbakemelding

Se `_bmad-output/planning-artifacts/briefs/brief-prosjektoppgave-ibe160-2026-09-12/tilbakemelding-product-brief.md`. Hovedpunktene er å dele v1 i trinn 1 og trinn 2, lage testbare suksesskriterier og legge opp til lokal kjøring.

## Sesjonslogg

Når en oppgave eller økt avsluttes, før sluttoppsummeringen, bruk `sesjonslogg`-skillen: dokumenter Oppgave + Plan + Resultat + åpne punkter i `.logs/<bruker>/`, og før åpne punkter i `.logs/<bruker>/issues.md`. Skillen committer loggfila lokalt; push gjør du selv. Gruppens egne regler for commit og språk gjelder foran dette.
