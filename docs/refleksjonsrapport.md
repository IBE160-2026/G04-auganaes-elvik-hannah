# Refleksjonsrapport - Programmering med KI

## 1. Gruppeinformasjon

**Gruppenavn:** G04 – G04-auganaes-elvik-hannah

**Gruppemedlemmer:**
- Eirik Auganæs (student ID: 
- Steffen Elvik
- Hannah Linnea Elvestad Mattsson (har avsluttet studiet)

**Dato:** 15.12.2026

---

## 2. Utviklingsprosessen

### 2.1 Oversikt over prosjektet

Vi har utviklet **Husly**, en nettapp som hjelper husstander og utleiere med å holde orden på uregelmessige oppgaver, som å rense sluket, avkalke vannkokeren eller vaske bak kjøleskapet. Slike oppgaver har ingen fast rytme og blir lett glemt, til noen blir irritert eller det dukker opp mugg. Appen er laget for dem som deler en husstand, og for utleiere med leietakere.

Hovedmålet var en felles oversikt der alle ser hva som må gjøres, hva som bare bør gjøres, og når det sist ble gjort. Hvert hjem har en liste med oppgaver merket **Må** eller **Bør**, hver med en hyppighet. Når en oppgave krysses av, regnes neste frist fra dagen den faktisk ble gjort, ikke fra den opprinnelige fristen.

Rollemodellen skiller Husly fra en vanlig gjøremålsliste. I et utleiehjem setter og låser utleier Må-oppgavene. Leietaker kan krysse av, men ikke endre det utleier har bestemt. Reglene håndheves på serveren.

I tillegg har appen push-varsler, utleiermeldinger og en påminnelse som går til den som ikke har gjort sin del. Den har også bildebevis på utvalgte oppgaver, en porteføljeoversikt for utleiere med flere hjem og KI-hjelp på hver oppgave (kort svar, chat og velkomstguide for leietakere). Appen kan kjøres lokalt uten kontoer eller nøkler, og den finnes også som nettversjon på Vercel.

### 2.2 Arbeidsmetodikk

**Fordeling av oppgaver.** Vi startet som tre. Hannah deltok i den tidlige planleggingen, blant annet i arkitekturøkten 4. oktober, og avsluttet studiet senere i oktober.

Eirik og Steffen har programmert sammen, i hovedsak fra Eiriks Mac på ukentlige samlinger. Det var flere grunner til det. I starten hadde vi problemer med å få verktøyene installert på Steffens Windows-PC, og det var enklere å sitte samlet ved én maskin. Vi byttet på å styre og å følge med.

Derfor står mange av commitene til begge under Eirik, og git-historikken gir ikke et riktig bilde av hvem som bidro. Steffen står blant annet bak kursendringen etter faglærers tilbakemelding (11.10), testen på Windows (22.11), del A av Story 7.3 (29.11) og en ny gjennomgang av README på en ren Windows-maskin (09.12). Under eget navn har han 25 commits.

Arbeidet fulgte et fast mønster: Claude la fram forslag etter å ha gått gjennom epics og stories som skulle bygges, vi ble sammen enige om hva vi skulle godkjenne, og så kodet vi via Claude fra Eiriks Mac. Steffens Windows-PC brukte vi til å dobbeltsjekke at alt virket på begge operativsystemer.

**Samarbeidsverktøy.** Vi brukte Git og GitHub med én branch og én pull request per story, issues for det som skulle gjøres, og GitHub Actions som kjørte testene på både Ubuntu og Windows. Direkte push til `main` ble etter hvert blokkert, så alt måtte gå via PR. Vi møttes en til to ganger i uken for å ta valg og jobbe med faget. I perioder jobbet vi hjemmefra og fulgte hverandre opp i Teams og på telefon.

Samarbeidet mellom Mac og Windows krevde noen faste regler:

- Alle kommandoer skulle virke i både zsh og Git Bash.
- Linjeskift ble styrt av `.gitattributes`.
- To personer skulle ikke redigere samme planleggingsdokument samtidig.

**Bruk av KI.** Claude Code var det gjennomgående verktøyet, både til planlegging, koding, testing og gjennomgang. Vi styrte det på fire måter:

1. **En instruksfil i repoet** (`CLAUDE.md`) med reglene for arbeidet, som KI-en leser i hver økt.
2. **BMAD-metoden** med egne ferdigheter for product brief, PRD, UX, arkitektur, epics, implementering, gjennomgang og retrospektiv.
3. **Menneskelige beslutningspunkter**, der KI-en måtte legge fram valg og vente på svar før den gikk videre.
4. **Sporbarhet:** alle prompts ble eksportert automatisk til `docs/ki-logg/`, og feil og avviste forslag ble ført i `korrigeringer.md`.

Kort sagt brukte vi KI som kodeverktøy og sparringspartner innenfor disse reglene. KI-en gjorde kodejobben, og vi tok beslutningene.

### 2.3 Teknologi og verktøy

- **Frontend:** React med TypeScript og Vite, TanStack Query, React Router, egen CSS med designtokens, service worker og PWA-manifest
- **Backend:** Python med FastAPI, SQLModel og Alembic, Argon2 for passord og JWT for innlogging
- **Database:** PostgreSQL 18 (Docker lokalt, Neon i nettversjonen)
- **Fillagring:** privat Vercel Blob i nettversjonen, lokal mappe ellers
- **KI i utviklingen:** Claude Code (Claude Sonnet og Opus). Vi brukte ikke andre KI-verktøy til utvikling og koding.
- **KI i appen:** Google Gemini, med en mock-modus når det ikke finnes nøkkel
- **Testing:** pytest, Vitest, Testing Library, ruff, ESLint og GitHub Actions
- **Andre verktøy:** BMAD, Git, GitHub, Docker Desktop, uv, Vercel (hosting og daglig cron-jobb)

### 2.4 Utviklingsfaser

#### Fase 1: Planlegging (7. september – midten av oktober)

**Hva vi gjorde, steg for steg:**

1. **Oppstart og idé (07.09).** Vi installerte BMAD og brainstormet med en fasilitator-agent ut fra faglærers liste over prosjektforslag. Vi kom fram til kjerneproblemet: oppgaver «uten fast rytme» glemmes.
2. **Product brief (12.09).** I «coaching»-modus beskrev vi problemet, brukersegmentene, Må/Bør-skillet, utleierrollene og KI-hjelperen. Betaling og integrasjon med utleieplattformer ble satt utenfor første versjon.
3. **PRD og UX (29.09).** Vi skrev brukerreiser med navngitte personer og presiserte forfallsregelen, personvern for bildebevis og forbehold på KI-svar om kjemikalier. Vi avviste de første fargepalettene og ba om lysere farger. En tilgjengelighetsgjennomgang fant kontrastfeil som ble rettet.
4. **Arkitektur (04.10).** Vi låste teknologivalgene. En kritisk gjennomgang fant 2 kritiske og 5 høye funn, som alle ble rettet.
5. **Epics og stories (04.10).** Seks epics og 20 stories.
6. **Kursendring (11.10).** Faglærer mente omfanget var stort, at suksesskriteriene ikke kunne testes, og at sensor ikke kunne kjøre appen. Vi delte arbeidet i to trinn, gjorde husstanden til primærbruker og byttet til lokal Postgres i Docker med mock-modus. Så kom sprint planning.

**Hvordan vi brukte KI.** KI-en intervjuet oss seksjon for seksjon og utfordret tynne svar. Det viktigste var at vi bestemte reglene. Da det var uklart hvordan neste forfallsdato skulle regnes når en oppgave gjøres for sent, fastsatte vi at hele intervallet teller fra utført dato. Da KI-en foreslo SQLite som lokal database for sensor, spurte vi om ikke Docker var mer naturlig, siden faget har lært oss det for arbeid på tvers av maskiner. Vi valgte Postgres i Docker.

Planen ble ikke generert én gang og så lagt bort. Fram til slutten av november oppdaterte vi den gjennom syv daterte endringsforslag (`sprint-change-proposal-*.md`) ved hjelp av sprint change proposal i BMAD. Eksempler var da Vercel ble nevnt som mulig hostingplatform (01.11), da vi oppdaget at man ikke kunne forlate et hjem (08.11), og etter faglærers tilbakemelding på PRD-en (12.11). Det åttende kom 29.11 (se Fase 2).

Alle prompts er lagret ordrett i `docs/ki-logg/okter/`, med en oversiktstabell i `docs/ki-logg/README.md`.

#### Fase 2: Utvikling (25. oktober – 30. november)

**Hva vi gjorde.** Vi bygde appen story for story. Trinn 1 (hjem, invitasjon, roller, oppgaver, avkrysning, omplanlegging og KI-svar) var ferdig 12. november. Trinn 2 (varsler, bildebevis, chat, velkomstguide og portefølje) var ferdig 21. november. Deretter kom kontosletting, testing på ekte enheter, forbedringer av README og to små funksjoner etter en sammenligning med nye konkurrentapper (deling av invitasjonslenke og «Sist gjort»).

Den 29. november ba Eirik om et penere uttrykk, en velkomstside og en hjemskjerm. Vi kjørte en ny kursendring (det åttende endringsforslaget), la til Epic 7 med tre stories, og delte den siste mellom Eirik og Steffen så de kunne bygge samtidig. Filteret Alle/Må/Bør og like kort, overskrifter og tomtilstander på alle sider kom 30. november.

**Fast flyt per story:**

1. Issue i GitHub.
2. Akseptansekriteriene leses på nytt mot PRD og arkitektur (innført etter retrospektivet for Epic 4).
3. KI-en skriver en spesifikasjon med åpne spørsmål, og vi svarer.
4. Spesifikasjonen gjennomgås før godkjenning.
5. Implementering med automatiske tester.
6. Tre uavhengige KI-reviewere: en «blind» gjennomgang, en som leter etter grensetilfeller, og en som sjekker at testene faktisk beviser noe.
7. Funnene sorteres: rettes, utsettes eller avvises med begrunnelse.
8. Pull request, CI på to operativsystemer og merge.
9. Retrospektiv etter hver epic, med tiltak.

**Omfang i tall (09.12):** 578 commits, 92 mergede pull requests, 38 lagrede KI-økter, 1060 backend-testtilfeller (og 88 Postgres-tester som kjøres når en database er tilgjengelig) og 694 frontend-testtilfeller. Planen har åtte daterte endringsforslag, 8 retrospektiver og 153 rader i `korrigeringer.md`.

#### Fase 3: Ferdigstilling (30. november – levering)

**Hva vi gjorde.** Vi kjørte en kryssjekk av arbeidet mot sensorveiledningen og rettet det den fant: lenker fra oversiktstabellen i KI-loggen til hver øktfil, og en forklaring av mappene `docs/`, `_bmad-output/`, `.logs/` og `scripts/` i README.

Deretter prøvde vi README slik sensor vil gjøre det. Eirik fulgte den på en ren klone på Mac med tom cache, og Steffen i en ren mappe på Windows 11. Begge kom fra klon til innlogging og til grønne tester. Steffens test fant at `uv run pytest` blokkeres av Windows Smart App Control (`pytest.exe` er usignert). README bruker nå `uv run python -m pytest`, og feilsøkingstabellen har en rad om det. Testen fant også at backend kan bruke opptil 30 sekunder på å bli klar, og at «ø» kan vises som «�» i Git Bash. Begge deler er dokumentert.

**Hvordan vi brukte KI.** KI-en skrev det meste av koden og testene. Vår jobb var å bestemme regler, svare på spørsmål, prøve appen og avvise det som var feil. Spesifikasjonsgjennomgangen viste seg å være verdifull, fordi feil ble funnet før det fantes kode. I Story 1.3 ville KI-ens første forslag for eksempel gjort det umulig å legge til en leietaker senere.

---

## 3. Utfordringer og løsninger

### 3.1 Tekniske utfordringer

**Utfordring 1: Bilder som aldri ble lagret**
- **Problem:** I Story 4.2 skrev KI-en en kobling mot Vercel Blob som kalte asynkrone funksjoner uten `await`. Ingenting ble lagret, ingenting feilet, og opplastingen svarte at alt gikk bra. Testene byttet ut funksjonene med falske og kunne derfor ikke se det. En annen test som skulle vokte at ingen rute viste bildet, fant ingen ruter i det hele tatt, og besto av den grunn.
- **Løsning:** Under planleggingen av neste story leste KI-en kildekoden til biblioteket og fant feilen. Koblingen ble byttet til den synkrone varianten, med en test av kallemåten. Vi la inn to regler for senere gjennomganger: eksterne bibliotek skal ha en test på hvordan de kalles og bekreftes ved å lese tilbake det lagrede, og en test som teller opp noe, må bevise at den fant noe.
- **KI-ens rolle:** KI laget feilen, KI-reviewerne fanget den ikke, og KI fant den senere. Grønne tester ga falsk trygghet, og det var litt skummelt å innse hvor lenge feilen kunne ha levd videre hvis vi ikke hadde trengt koden igjen.

**Utfordring 2: Tester som hang, og en feil diagnose**
- **Problem:** Frontend-testene hang på Eiriks Mac. KI-en konkluderte med at testverktøyet ikke virket med Node-versjon 26.7, og skrev det inn i README, instruksfilen og et retrospektiv.
- **Løsning:** Steffen kjørte de samme testene på 26.7 uten problemer. Senere hang også en urelatert fil og typesjekken. Den virkelige årsaken var at prosjektet lå på skrivebordet, som synkroniseres med iCloud. Minst 2692 filer lå bare i iCloud og var ikke lastet ned lokalt, så verktøyene hang når de prøvde å lese dem. Prosjektet ble flyttet, og dokumentasjonen rettet.
- **KI-ens rolle:** Vi trodde på Node-forklaringen i over en uke. Den hørtes så sikker ut at ingen av oss tenkte på å sjekke den. Det var først da Steffen kjørte testene uten problemer at vi skjønte at noe ikke stemte. KI-en fant også den riktige årsaken, men først da ny informasjon motsa den gamle.

**Utfordring 3: Hengende KI-kall som sperret for andre**
- **Problem:** KI-svar i appen skulle ha en grense på 10 sekunder. Første versjon brukte en pulje med fire tråder. Fire hengende kall ville fått senere kall til å gå ut på tid uten at leverandøren var spurt, og de ville likevel telt mot brukerens daglige grense.
- **Løsning:** Én egen tråd per kall, med en test der åtte kall henger og ett skal gå raskt.
- **KI-ens rolle:** To av KI-reviewerne fant feilen før koden ble merget. Her virket gjennomgangen etter hensikten.

### 3.2 Samarbeidsutfordringer

**Et medlem sluttet.** Hannah var med i planleggingen i begynnelsen og avsluttet studiet i oktober. Hun bidro i hovedsak i planleggingsfasen, og programmeringen var allerede fordelt mellom Eirik og Steffen. Vi reduserte derfor ikke omfanget da hun sluttet. Kursendringen 11.10 kom av faglærers tilbakemelding, ikke av at vi ble færre.

**Ferie midt i en story.** Steffen var borte da Story 1.6 skulle testes på Windows. Vi merget med en begrunnelse i PR-en og flyttet testen til en egen issue. Den ble gjort 22.11 og fant en feil i hvordan æøå ble vist i Windows-konsollen.

**Felles maskin.** Det var enklere å kode fra Eiriks Mac, og det fungerte godt når vi satt sammen og byttet på å styre. Ulempen er at commit-historikken ikke viser Steffens bidrag riktig, siden mye ble committet under Eirik. Vi brukte Co-authored-by for Claude, men tenkte ikke på at vi kunne bruke den for hverandre. Dersom vi skal utføre lignende prosjekt i senere tid vil dette benyttes samt at vi vil prøve å jobbe på begge maskinene samtidig for å spare tid og tokens.

Det at vi hadde både Mac og Windows, var derimot en fordel ved testing. Felles kommandoregler, CI på begge systemer og en egen Windows-test gjorde at vi fant feil vi ellers ikke ville sett.

**Møter og kommunikasjon.** Vi hadde en til to samlinger i uken, og brukte Teams og telefon når vi jobbet hjemmefra. Oppfølging på avstand fungerte bra for oss, siden vi begge er vant til å jobbe slik fra jobb.

**Kombinajson med jobb.** Det mest krevende med faget var å finne tid da begge er i fulltidsjobb og tar studiet ved siden av dette. Vi fant raskt ut at KI er en av hovedbidragsyterne som gjorde dette mulig. Det gjorde det enkelt å se over hva som ble gjort slik at vi raskt kan «sette» oss inn i faget igjen neste gang vi jobbet med det.

### 3.3 KI-spesifikke utfordringer

**Oppdiktede forutsetninger.** KI-en skrev et krav om velkomstguiden som bygde på en «boligtype» som ikke fantes i datamodellen. Vi leste ikke kravet mot koden før faglærer pekte på det.

**Tester som ikke tester noe.** Dette gikk igjen i flere stories. En test som skulle bevise at hjemmenavnet ikke sendes til KI-tjenesten, opprettet aldri noe hjem. En test kalt «leietaker og husstandsmedlem» laget ikke noe husstandsmedlem. Vi innførte regelen om at en ny test bare teller hvis den feiler når linjen den vokter fjernes.

**Feil som tester ikke kan se.** Testmiljøet leser ikke layout. KI-ens CSS ga skjeve lister, et menyord brutt i to på smale skjermer og et chatfelt gjemt bak menylinjen. Alt ble funnet ved å se på appen i en nettleser.

**Sikkerhetshull som så riktig ut.** En sjekk av lenker i service workeren slapp gjennom en adresse til et fremmed nettsted skrevet med omvendt skråstrek. To reviewere fant det.

**Dokumenter som sklir.** Kravene sa flere ganger noe annet enn koden. Vi la inn en fast sjekk i gjennomgangen. Faglærer spurte hva vi tok fra koden tilbake til kravene. Endringene gikk via daterte endringsforslag, og to regler sjekkes automatisk i CI. Noen endringer kom likevel sent, først etter at en reviewer pekte på dem.

**Lange instrukser.** Statusfeltet i instruksfilen vokste til rundt 25 000 tegn med historikk, og måtte kortes ned mot slutten.

**Hvordan vi håndterte det:** flere uavhengige reviewere, krav om bevis i testene, manuell prøving, skriftlige regler etter hver retrospektiv og logging av feilene.

---

## 4. Kritisk vurdering av KI sin påvirkning

### 4.1 Fordeler med KI-assistanse

**Effektivitet og produktivitet.** Omfanget ville ikke vært realistisk for oss uten KI. Faglærer vurderte prosjektet som «vanskelig» og mente at 20 stories var mye for tre nybegynnere. Vi endte med 33 stories i 7 epics, alle ferdige, med to personer i sluttfasen. Størst gevinst ga det vi ellers ville brukt lengst tid på å lære: oppsett av prosjektet, databasemigreringer, innlogging, push-varsler, CI og tester.

Det som ga mest, var at vi kunne bruke KI i ulike roller, både som sparringspartner og som «teammedlemmer» (spesifikasjonsgjennomgang og tre reviewere med ulikt blikk). Da kunne vi bruke vår egen tid der den var mest verdt: å bestemme reglene og vurdere resultatet.

Gevinsten var ikke gratis. Tid spart på skriving gikk delvis med til å lese, spørre og kontrollere.

**Læring og forståelse.** Vi har lært mest om hvordan vi kan styre et prosjekt og være «prosjektledere». KI er en ekstremt effektiv og sterk «medarbeider» som har vært brukt gjennom hele faget. Vi har lært mer om oppsett, planlegging, design og oppsett enn ren koding. Vi har også lært mye om hvordan man skal prompte KI riktig og hvor viktig det er å være kritisk, samt stille oppfølgingsspørsmål og sparre med KI og hverandre når valg skal tas.

**Kvalitet på koden.** KI hevet nivået på noe vi trolig ikke ville gjort selv: tester for roller og forfall, tester for samtidige handlinger mot Postgres, beskyttelse mot at serveren kan lures til å kalle interne adresser, og at kontosletting dekker alle tabeller, med en test som feiler hvis en ny tabell blir glemt. Vi kan ikke vite at hele kodedatabasen er plettfri, da KI både har skrevet og kvalitetssikret den. Vi er likevel trygge på at gjennomgangene som er benyttet har fanget opp feil både underveis og ved separate gjennomganger.

### 4.2 Begrensninger og ulemper

**Kvalitet og pålitelighet.** Eksemplene i kapittel 3 viser at KI leverer feil med samme selvsikkerhet som riktige løsninger. Det som tok lengst tid i hele prosjektet, var bildefeilen i Story 4.2, der koblingen mot Blob ikke lagret noe selv om testene var grønne. Feilene ble oppdaget gjennom reviewere, CI, manuell prøving, faglærer og gruppemedlemmer på andre maskiner. Ingen av disse fanget alt alene. `korrigeringer.md` har eksempler på hva vi rettet og hvordan det ble funnet.

**Noe var lenge ikke bekreftet.** Vercel Hobby-planen beholder ikke loggene, så vi kunne ikke se at den daglige varslingsjobben hadde kjørt. Eirik har fått varsel om forsinkede oppgaver på iPhonen hver dag siden rundt 29. november, så jobben og push-varslene virker. Appen er ikke prøvd med skjermleser. Det fører vi som en kjent begrensning i stedet for å påstå at det virker.

**Avhengighet og forståelse.** Ja, vi ble avhengige. Vi kan ærlig talt ikke skrive denne koden selv, og vi forstår den ikke linje for linje. Det gjelder særlig deler som service worker, tokenfornying og databaselåser.

Vi skiller likevel mellom å forstå koden og å forstå hva appen gjør. Koden har vi flere ganger godkjent uten å forstå hvordan den virket. Funksjonaliteten har vi derimot alltid bestemt og kontrollert selv: vi satte reglene, prøvde appen og sjekket at den gjorde det den skulle. Kunnskapen vår ligger på regel- og kravnivå, ikke i implementasjonen.

I starten var vi mer kritiske til å godkjenne koden. Etter hvert som vi ble bedre kjent med Claude, og faglærer strengt tatt sa at kodingen var mer enn god nok, ble vi mer komfortable med å godkjenne koden.

**Hvem bestemmer hva som er «rettferdig»?** Appen sender en egen påminnelse til den som ikke har gjort noen av de tre siste utførelsene av en delt oppgave, og den erstatter den vanlige påminnelsen den dagen. Slik appen er laget nå, er det appen som avgjør hva som er rettferdig, med en fast regel i koden. Vi sjekket oppførselen med automatiske tester og med en demo i seed-dataene (Mari har gjort en oppgave tre ganger, og Jonas får påminnelsen). Gjennomgangen endret den første versjonen: utleier mister ikke den vanlige påminnelsen, og et nytt medlem som ikke har hatt sjansen, blir ikke pekt ut. At beboerne ikke kan justere terskelen selv, er en bevisst avgrensning for å holde appen enkel. I en senere versjon kan funksjonen gjøres mer fleksibel.

**Kreativitet og problemløsning.** KI foreslår ofte det vanlige. De første fargepalettene var ikke det vi så for oss. Når KI legger fram tre alternativer med en anbefaling, er det lett å velge anbefalingen uten å tenke ut et fjerde. Vi gikk likevel imot den noen ganger. I Story 2.3 (11.11) anbefalte KI-en at endringer i Må/Bør og hyppighet lagres straks. Vi valgte en egen lagreknapp, slik at brukeren kan angre seg og selv velger når noe lagres. Det ble ført i `docs/ki-logg/README.md` som et valg mot KI-ens anbefaling. Ideene til selve produktet, som rollene i et utleieforhold, kom fra oss og fra samtalene.

### 4.3 Sammenligning: Med og uten KI

Uten KI ville vi potensielt levert omtrent Trinn 1: hjem, invitasjon, roller, oppgaver og avkrysning. Push-varsler, bildelagring og KI-chat ville sannsynligvis blitt kuttet. Dokumentasjonen ville vært langt tynnere, og vi ville hatt færre tester. Vi måtte ha lært oss grunnleggende koding først, siden vi ikke kan skrive denne koden selv. Til gjengjeld ville vi forstått mer av hver linje vi leverte.

Lettere uten KI: å forklare koden muntlig og å holde omfanget lite. Vanskeligere uten KI: oppsett, feilsøking i ukjente bibliotek og å holde krav, kode og tester samlet.

Sluttresultatet ville etter vår vurdering vært mindre og enklere, og med lavere funksjon enn hva vi har oppnådd.

### 4.4 Samlet vurdering

Vi er helt enige om at KI var netto positivt for prosjektet. Det ga oss en app med større omfang og bedre testdekning enn vi kunne laget alene. Men det forutsatte at noen bestemte hva som var riktig, og kontrollerte at det ble slik. Arbeidet flyttet seg fra å skrive kode til å bestemme og kontrollere, og kvaliteten ble best der reglene var presise før koden ble skrevet.

---

## 5. Etiske implikasjoner

### 5.1 Ansvar og eierskap

**Ansvaret er vårt.** KI kan ikke holdes ansvarlig. Når vi merger kode, står vi inne for den, også koden vi ikke har skrevet selv. Det har en ubehagelig side: vi har ansvar for mer enn vi fullt ut forstår.

**Kvalitetssikring.** Vi sikret kvalitet med tester, flere reviewere, CI og manuell prøving. At KI gjennomgår KI-skrevet kode har en svakhet: forfatter og kontrollør kan ha de samme blinde flekkene. Blob-feilen er et eksempel på det. Det trengs menneskelig prøving og en ekte tjeneste i andre enden.

**Opphavsrett.** Det er uklart hvem som eier kode en modell har generert, og modellen kan i prinsippet gjengi mønstre fra lisensiert kode. Vi har ikke undersøkt norsk rett nærmere og påstår derfor ikke noe om hvordan den vurderer slik kode. Vårt bidrag ligger i valg, regler og kontroll, men grensen er ikke avklart. I et kommersielt produkt ville vi sjekket avhengigheter og lisensvilkår nøyere.

### 5.2 Transparens

Vi mener KI-bruk bør være synlig, og vi dokumenterte den på tre måter: alle prompts er lagret i repoet, commits der Claude bidro har Co-authored-by-linjer, og en egen fil viser eksempler på rettinger. Loggen har en svakhet: KI-ens egne svar er ikke med, fordi de ble for omfattende.

Hadde vi skjult KI-bruken, ville sensor ikke kunnet vurdere hva vi faktisk kan, og senere utviklere ville ikke visst hvor nøye koden bør leses. I arbeidslivet kunne det brutt både tillit og avtaler.

Også denne rapporten startet med et førsteutkast fra Claude, basert på prosjektets dokumentasjon, som vi deretter har bearbeidet og skrevet om med egne ord. Faglærer opplyste 09.12 at det er lov å bruke KI til rapporten, men at det viktigste er at vi skriver den med egne ord. Vi har fylt ut erklæringen i Wiseflow.

### 5.3 Påvirkning på læring og kompetanse

Vi risikerer å ikke lære å feilsøke fra bunnen av, å lese dokumentasjon og å skrive kode uten en ferdig start. Det er nettopp de ferdighetene man trenger når KI tar feil. Samtidig fikk vi øvd på noe studenter ellers får lite av: å skrive krav, lese gjennom andres kode og vurdere om en løsning holder.

Balansen vi vil anbefale, er å bruke KI til å komme videre, men stoppe og forklare med egne ord før man går videre. Det gjorde vi ikke alltid.

### 5.4 Arbeidsmarkedet

Rutinearbeid som oppsett, enkle endringer og standardkode vil kreve færre timer. Det kan gjøre det vanskeligere å komme inn som nyutdannet, fordi det er slike oppgaver man tradisjonelt har lært på. Viktigere blir de som forstår behovet, setter krav, vurderer arkitektur og sikkerhet, og kan si fra når KI tar feil.

For vår del tror vi at kombinasjonen av fagforståelse og teknisk forståelse blir viktigere enn ren koding. Vi tar begge årsstudiet i IT ved siden av jobb i finansbransjen. Eirik knytter studiet til en arbeidshverdag som blir stadig mer digital. Steffen tar studiet for å utvide kompetansen og holde seg relevant.

### 5.5 Datasikkerhet og personvern

**Dette delte vi.** Claude Code fikk mye tilgang i prosjektet. Den leste og endret hele repoet, kjørte kommandoer på maskinen, og hadde i enkelte økter tilgang til nettleser, Vercel og databasen i nettversjonen. Så langt loggene viser, ble det bare lest direkte fra databasen. Migreringer kjøres likevel automatisk ved utrulling, og en røyktest opprettet testdata gjennom appen. Promptene inneholdt også vurderinger og navn på gruppemedlemmer.

**Appen deler lite.** Gemini får bare oppgavenavn, oppgavetype, spørsmålet og chathistorikken, aldri navn eller e-post som appen kjenner. Brukeren kan likevel selv skrive personopplysninger i spørsmålet.

**Risikoer:** hemmeligheter kan havne hos leverandøren eller i logger, repoet er offentlig, en KI med tilgang til drift kan endre eller slette data, og tekst fra nettsider eller filer kan forsøke å gi KI-en instrukser.

**Tiltak:** ingen hemmeligheter i repoet, `.env.example` uten verdier, et skript som fjerner stier, e-postadresser og nøkler fra loggene, testdata i stedet for ekte persondata, og krav om godkjenning før handlinger som er vanskelige å angre.

---

## 6. Teknologiske implikasjoner

### 6.1 Kodekvalitet og vedlikehold

KI-kode er ofte ryddig og godt navngitt, men det blir mye av den. Mengden er i seg selv et vedlikeholdsproblem: én fil for oppgavelogikken vokste så mye at vi tok opp deling av den i et retrospektiv. Kommentarer og henvisninger til story-numre hjelper, men en ny utvikler må forstå reglene, ikke bare lese koden.

Feilsøking av KI-kode er vanskeligst når ingen har tenkt gjennom den linje for linje. Da må forståelsen bygges i etterkant. Det som hjalp, var tydelige lag (regler samlet i `domain/`, ruter for seg), at hver regel bare står ett sted, og tester som peker på kravene.

### 6.2 Standarder og beste praksis

KI fulgte ofte god praksis, men ikke alltid. Noen eksempler:
- Kravet til Node-versjon var for løst, og første rettelse var også for løs.
- Asynkrone bibliotekkall manglet `await`.
- En databasetilkobling manglet tidsgrense, så en helsesjekk kunne henge.
- Skjermoppdatering og fokus skjedde i feil rekkefølge, slik at skjermlesere kunne gå glipp av feilmeldingen.
- CSS brukte rå verdier i stedet for designtokens (fanget av en egen test).

Forslag må derfor valideres mot offisiell dokumentasjon, mot versjonene man faktisk bruker, og ved å kjøre dem.

### 6.3 Fremtidig utvikling

Vi tror utvikling i økende grad vil handle om å beskrive, avgrense og kontrollere, med KI-agenter som gjør større sammenhengende oppgaver. Ferdighetene som blir viktigere, er kravforståelse, arkitektur, testdesign, sikkerhet og kritisk lesing.

**Anbefalinger:** skriv reglene før koden, hold endringene små, krev tester som kan feile, la noen andre enn forfatteren se gjennom, prøv produktet selv, og dokumenter det dere avviser.

---

## 7. Konklusjon og læring

### 7.1 Viktigste lærdommer

1. **KI alene fungerer ikke bra.** KI kombinert med menneskelig medvirkning er svært effektivt, men man må være kritisk og stille spørsmål underveis.
2. **Presise regler gir bedre kode.** Forfallsregelen og rollereglene ble bygget riktig fordi vi hadde bestemt dem først.
3. **Grønne tester er ikke bevis.** En test må kunne feile av riktig grunn.
4. **Noen må se på appen.** Layoutfeil, iPhone-varsler og installasjon på en ny maskin ble først oppdaget av mennesker som prøvde.
5. **En plan skal oppdateres, ikke erstattes.** Daterte endringsforslag gjorde det mulig å forklare hvorfor appen ble som den ble.
6. **Vær skeptisk til sikre forklaringer.** Node-diagnosen hørtes riktig ut, men var feil.

### 7.2 Hva ville vi gjort annerledes?

**Tekniske valg.** Vi ville valgt hosting og database tidligere, og testet mot ekte eksterne tjenester fra første story de brukes. Push-varsler burde vært prøvd på ekte enheter lenge før slutten. Og vi ville aldri igjen lagt prosjektet i en skysynkronisert mappe.

**Bruk av KI.** Reglene vi satte, fungerte godt, men selve bruken kunne vært mer effektiv. Spesielt gjennom å benytte en agent på hver vår pc samtidig. Mot slutten lærte vi hvordan vi kunne gjøre dette uten å risikere synkroniseringsfeil gjennom å lage spesifikke prompts.

**Samarbeid og organisering.** Samarbeidet fungerte godt, og vi ville beholdt de faste samlingene. To ting ville vi endret: brukt Co-authored-by for hverandre, slik at historikken viser begges bidrag, og jobbet mer på begge maskinene samtidig.

### 7.3 Anbefalinger

- **Effektiv bruk:** gi KI-en kontekst og regler i en fil, be om alternativer med fordeler og ulemper, og jobb i små steg.
- **Fallgruver:** å godkjenne uten å lese, å stole på tester man ikke har sett feile, og å la dokumentasjonen henge etter koden.
- **Beste praksis vi fant:** gjennomgang av spesifikasjonen før koding, flere reviewere med ulikt blikk, retrospektiv med konkrete tiltak, og en logg over feil KI-en gjorde. En siste ting var å faktisk teste nettsiden jevnlig fra Windows, Mac og mobil enhet.

### 7.4 Personlig refleksjon (individuelt)

**Eirik Auganæs:**
Jeg kan nå bruke KI bedre og har lært hvordan riktig prompting fungerer og påvirker resultatet. Jeg kan utvikle en nettside ved hjelp av BMAD og bruke ulike verktøy for hosting med mer. Jeg er mest fornøyd med KI-integrasjonen og hostingen. Jeg merker også at jeg har knyttet store deler av det vi har lært i faget mot min daglige jobb og har satt opp agenter som forenkler møtevirksomhet, kundedialog med mer.

**Steffen Elvik:**
Tilbakemeldingen fra faglærer fikk oss til å innse at vi hadde planlagt for stort. Vi valgte derfor å snevre inn prosjektet og dele det i to trinn.

Det viktigste jeg lærte, er at det lønner seg å endre kurs tidlig. Å oppdatere brief, PRD, arkitektur og epics tok tid, men det hadde blitt mye dyrere å gjøre det senere, når koden allerede var skrevet. Jeg lærte også hvor viktig det er å ha en oppdatert visjon for hvor vi vil ende opp, og å stille kritiske spørsmål underveis. Et eksempel er readiness-sjekken, som ga CONCERNS. Vi rettet fire hull før vi laget sprint-status.yaml, i stedet for å gå videre og håpe det gikk bra.

Byttet til lokal Postgres i Docker med mock-modus for KI og push lærte meg at noen andre enn oss selv må kunne kjøre appen uten kontoer eller nøkler. Vi hadde utviklet det meste på Mac, så 22.11 gikk vi gjennom det samme oppsettet på Windows for å sjekke at alt fungerte der også. Det lærte meg at det ikke holder at appen fungerer på våre egne maskiner. Sensor kan bruke et annet operativsystem, så vi må teste på andre plattformer tidlig, og ikke bare rett før innlevering.

**Hannah Linnea Elvestad Mattsson:**
Har avsluttet studiet og har ikke bidratt til denne refleksjonen.

---

## 8. Vedlegg (valgfritt)

- GitHub-repository: https://github.com/IBE160-2026/G04-auganaes-elvik-hannah
- Nettversjon: https://g04husly.vercel.app
- KI-logg: `docs/ki-logg/README.md` og `docs/ki-logg/korrigeringer.md`
- Planleggingsdokumenter: `_bmad-output/planning-artifacts/`
- Retrospektiver: `_bmad-output/implementation-artifacts/`
- Skjermbilder av appen (kjørt lokalt med seed-data, hodeløs Chrome). Bildene ligger i repoet:
  - Hjemskjerm for Mari (mobil, 390 px): <https://github.com/IBE160-2026/G04-auganaes-elvik-hannah/blob/main/docs/rapport-vedlegg/1-hjemskjerm-mobil.png>
  - Oppgaveoversikt med filteret «Må» (mobil): <https://github.com/IBE160-2026/G04-auganaes-elvik-hannah/blob/main/docs/rapport-vedlegg/2-oppgaver-filter-mobil.png>
  - Oppgavedetaljer for «Rens sluket» (mobil): <https://github.com/IBE160-2026/G04-auganaes-elvik-hannah/blob/main/docs/rapport-vedlegg/3-oppgavedetalj-mobil.png>
  - KI-chat om «Rens sluket» (mobil). Svaret er et ferdigskrevet demo-svar, siden lokal kjøring ikke har Gemini-nøkkel. Appen sier det selv i teksten over samtalen: <https://github.com/IBE160-2026/G04-auganaes-elvik-hannah/blob/main/docs/rapport-vedlegg/4-ki-chat-mobil.png>
  - Portefølje for utleier Kari med to hjem (PC, 1280 px): <https://github.com/IBE160-2026/G04-auganaes-elvik-hannah/blob/main/docs/rapport-vedlegg/5-portefolje-pc.png>
  - Oppgaveoversikt (PC, 1280 px): <https://github.com/IBE160-2026/G04-auganaes-elvik-hannah/blob/main/docs/rapport-vedlegg/6-oppgaver-pc.png>
