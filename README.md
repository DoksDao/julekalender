# Julekalender 🎄

En nettside med 24 gaver som låses opp dag for dag i desember, etter norsk tid.
En julelandsby med måne, snø og julenissen som flyr forbi, 3D-gaver med silkebånd, og bilder av dere i opplyste rammer.
Alt kjører i nettleseren, så den kan legges rett ut på GitHub Pages.

## Filer

| Fil | Hva den gjør |
|---|---|
| `js/innhold.js` | **Den eneste fila du trenger å redigere.** Navn, titler og innholdet i hver luke. |
| `assets/` | Bilder, video og lyd du bruker i lukene. |
| `index.html`, `css/stil.css`, `js/app.js` | Siden, utseendet og logikken. Trenger normalt ikke endres. |
| `IDEER.md` | Idéliste over hva som kan ligge bak lukene. |

## Fylle inn innhold

Åpne `js/innhold.js`. Øverst ligger `KONFIG`:

| felt | hva det styrer |
|---|---|
| `navn` | navnet hennes i hilsenen |
| `tittel`, `undertittel`, `eyebrow`, `fra` | tekstene øverst og nederst |
| `intro` | filmatisk intro: `"alltid"`, `"daglig"` (én gang per dag) eller `"aldri"` |
| `introtekst` | teksten i introen; bindestreken deler den i to linjer |
| `rammer` | bilder av dere i opplyste gullrammer over gavene, `[{ src, tekst }, …]` |
| `musikk` | bakgrunnsmusikk, fil i `assets/` |
| `lydEffekter` | klokkelyd når en gave åpnes |
| `blandet` | gavene i blandet rekkefølge, som en ekte kalender |

Under ligger `LUKER`, én oppføring per dag:

```js
3: {
  tittel: "Husker du?",
  innhold: [
    { type: "bilde", src: "assets/03-tur.jpg", tekst: "Husker du da vi …" },
    { type: "tekst", tekst: "Et par linjer om den dagen." }
  ]
},
```

En luke kan ha så mange blokker du vil. Tomme linjer i `tekst` blir nye avsnitt.

### Blokktyper

| type | felter | brukes til |
|---|---|---|
| `tekst` | `tekst`, `haandskrift` (true/false) | brev, små tekster |
| *(valg)* `dikt: true` | på `tekst` | midtstilt håndskrift, tom linje mellom versene |
| `bilde` | `src`, `tekst` | ett bilde i polaroid-ramme |
| `galleri` | `bilder: [{ src, tekst }, …]` | flere bilder |
| `video` | `src`, `tekst`, `plakat` | klipp fra telefonen (mp4) |
| `lyd` | `src`, `tekst` | taleopptak (m4a/mp3) |
| `spotify` | `url`, `tekst` | sang, album eller spilleliste |
| `kupong` | `tittel`, `tekst`, `gyldig`, `loesInn: true`, `id`, `knapp`, `etterTekst` | gavekort. Med `loesInn: true` får den en «Løs inn»-knapp (må trykkes to ganger) som stempler kupongen med dato og klokkeslett. Det huskes på hennes enhet. Du får ikke beskjed, så hun viser deg kupongen. `?nullstill=1` gjør den ubrukt igjen |
| `quiz` | `spoersmaal: [{ spoersmaal, alternativer, riktig }]`, `belonning`, `gratulasjon` | spørsmål, med belønning når alt er riktig. `riktig` telles fra 1. |
| `hint` | `tekst` | hint til julegaven |
| `aktivitet` | `tittel`, `tekst`, `tid`, `sted` | noe dere skal gjøre sammen |
| `tidslinje` | `punkter: [{ dato, tekst }]` | minner i rekkefølge |
| `grunn` | `nummer`, `tekst` | «grunn nr. X til at jeg er glad i deg» |
| *(valg)* `skrap: true` | på `video` eller `bilde` | gullfolie («skrapelodd») over mediet som gnis bort med fingeren; `skrap: { tekst, under, andel }` for egen tekst |
| `kode` | `kode` (flerlinjet tekst i backticks), `fil`, `tekst` | kodeboks med farger, f.eks. en if-setning |

Eksempler på alle typene ligger nederst i `js/innhold.js`.

### Bilder

- Legg dem i `assets/` med enkle filnavn uten mellomrom og æøå, f.eks. `assets/03-hytta.jpg`.
- iPhone-bilder er ofte HEIC. Konverter og krymp dem i terminalen på Mac:

```bash
sips -s format jpeg -Z 1600 IMG_1234.HEIC --out assets/03-hytta.jpg
```

- Hold bildene under ca. 500 KB hver, så laster siden fort på mobil.

### Video og lyd

- Video bør være mp4 og helst under 20 MB. GitHub nekter filer over 100 MB.
- Taleopptak fra iPhone (Taleopptak-appen) er m4a og kan brukes direkte.
- Video: iPhone-videoer (HEVC .MOV) må gjøres om til H.264 .mp4 for å spille overalt. `ffmpeg` er ikke installert, og `swiftc` er ødelagt på maskinen, så det ligger en liten konverterer i `verktoy/` (utenfor git): `verktoy/komprimer INN.MOV assets/NN-navn.mp4 2800000 1280` gir 720p på ca. 0,35 MB per sekund. Plakatbilde: `qlmanage -t -s 1280 -o /tmp INN.MOV` og deretter `sips -s format jpeg` på png-fila. Bygg på nytt om nødvendig: `clang -fobjc-arc -O2 -framework Foundation -framework AVFoundation -framework CoreMedia -framework CoreVideo verktoy/komprimer.m -o verktoy/komprimer`.
- Bakgrunnsmusikk: legg en fil på `assets/musikk.mp3`. Musikknappen nederst til høyre vises bare når fila finnes.

## Teste lokalt

Start en liten webserver i prosjektmappa:

```bash
python3 -m http.server 8123
```

Åpne så i nettleseren:

| adresse | hva den gjør |
|---|---|
| `http://localhost:8123/` | slik hun ser den |
| `http://localhost:8123/?test=1` | alle luker åpne |
| `http://localhost:8123/?dato=2026-12-10` | lat som om det er 10. desember |
| `http://localhost:8123/?nullstill=1` | glem hvilke gaver som er åpnet på denne enheten |
| `http://localhost:8123/?intro=0` | hopp over introen |

Testmodus bruker et eget minne, så det påvirker ikke hva hun ser.

## Publisering

Siden ligger på GitHub Pages: **https://doksdao.github.io/julekalender/**
Repoet er `DoksDao/julekalender`, og Pages bygger fra grenen `main`.

Oppdatere innhold: rediger `js/innhold.js` (og legg eventuelle nye bilder i `assets/`), så:

```bash
git add . && git commit -m "Luke 12" && git push
```

Endringen er live innen et par minutter. Siden ber søkemotorer om å ikke indeksere den, men alle med lenka kan se den.

## Slik virker låsen

Luke N åpner klokka 00:00 norsk tid den N. desember. Datoen regnes ut i nettleseren med tidssonen Europe/Oslo, så det spiller ingen rolle hvor hun er.
Hvilke luker som er åpnet lagres lokalt på hennes enhet, så gamle luker kan ses igjen.
