/* =====================================================================
   JULEKALENDER – INNHOLD
   Dette er den eneste fila du trenger å redigere.

   Hver luke har en tittel og en liste med innholdsblokker.
   Blokktyper du kan bruke (se eksempler under og i README.md):

     tekst      { type: "tekst", tekst: "…", haandskrift: true/false }
     bilde      { type: "bilde", src: "assets/01.jpg", tekst: "bildetekst" }
     galleri    { type: "galleri", bilder: [ { src, tekst }, … ] }
     video      { type: "video", src: "assets/klipp.mp4", tekst: "…" }
     lyd        { type: "lyd", src: "assets/melding.m4a", tekst: "…" }
     spotify    { type: "spotify", url: "https://open.spotify.com/track/…", tekst: "…" }
     kupong     { type: "kupong", tittel, tekst, gyldig, loesInn: true, id }   (loesInn gir knapp som stempler den)
     quiz       { type: "quiz", spoersmaal: [ { spoersmaal, alternativer, riktig } ], belonning: [ blokker ] }
     hint       { type: "hint", tekst }
     aktivitet  { type: "aktivitet", tittel, tekst, tid, sted }
     tidslinje  { type: "tidslinje", punkter: [ { dato, tekst } ] }
     grunn      { type: "grunn", nummer, tekst }

   Tomme linjer i "tekst" blir nye avsnitt. Bilder legges i mappa assets/.
   ===================================================================== */

window.KONFIG = {
  navn: "Victoria",                // Navnet hennes, brukes i hilsenen («God morgen, Navn!»). Tomt = uten navn.
  aar: 2026,                       // Året kalenderen gjelder for
  eyebrow: "Advent 2026",          // Liten tekst over tittelen
  tittel: "Julekalender",          // Hovedtittel
  undertittel: "24 små overraskelser, én for hver dag frem mot jul.",
  fra: "Laget med ❤️ til deg",      // Tekst nederst på siden (tom = skjules)

  intro: "alltid",                 // Filmatisk intro: "alltid", "daglig" (én gang per dag) eller "aldri"
  introtekst: "24 dager med kjærlighet – bare til deg ❤️",   // Teksten i introen (bindestreken deler i to linjer)

  rammer: [                        // Bilder av dere i opplyste rammer over kalenderen (tom liste = skjules)
    { src: "assets/ramme-oss.jpg", tekst: "Oss" },
    { src: "assets/ramme-sommeren.jpg", tekst: "Sommeren" },
    { src: "assets/ramme-forste-tur.jpg", tekst: "Første tur" },
  ],

  musikk: "assets/musikk.mp3",     // Bakgrunnsmusikk (valgfritt). Knappen vises bare hvis fila finnes.
  lydEffekter: true,               // Liten klokkelyd når en gave åpnes
  blandet: true,                   // true = gavene står i tilfeldig (fast) rekkefølge, som en ekte kalender
};

window.LUKER = {

  1: {
    tittel: "En invitasjon",
    ikon: "💌",
    innhold: [
      {
        type: "aktivitet",
        etikett: "Invitasjon",
        tittel: "Møt meg på Lagunen",
        tekst: "Møt meg på Lagunen kl. 6 på onsdag. Vi skal spise på Sumo. Kle deg fint.",
        tid: "Onsdag kl. 6",
        sted: "Sumo, Lagunen"
      },
      { type: "bilde", src: "assets/01-oss.jpg" }
    ]
  },

  2: {
    tittel: "Husker du?",
    ikon: "⌚",
    innhold: [
      { type: "bilde", src: "assets/02-klokken.jpg", tekst: "Husker du da du fikk prøve klokken min? Du var så fornøyd." }
    ]
  },

  /* Luke 3–24 fylles inn etter hvert. Tomme luker viser «Her kommer det noe snart». */
  3: {
    tittel: "Selv med lue",
    ikon: "❤️",
    innhold: [
      { type: "bilde", src: "assets/03-lue.jpg", tekst: "Jeg elsker deg, selv med lue." }
    ]
  },
  4: {
    tittel: "Din effekt på meg",
    ikon: "💻",
    innhold: [
      { type: "bilde", src: "assets/04-sumo.jpg" },
      {
        type: "kode",
        fil: "andreas.js",
        kode: `
// Slik fungerer jeg, forklart i kode:
if (victoria == "glad") {
  jeg = "glad";      // alltid
} else {
  jeg = "lei meg";   // til du smiler igjen
}
`,
        tekst: "Det er hele koden. Ingen unntak. ❤️"
      }
    ]
  },
  5: {
    tittel: "Fin uansett",
    ikon: "🧣",
    innhold: [
      { type: "bilde", src: "assets/05-snorr.jpg", tekst: "Synes du er fin, til og med når du har snørr på nesen." }
    ]
  },
  6: {
    tittel: "Hundeslipp på Torpo",
    ikon: "🐕",
    innhold: [
      { type: "video", src: "assets/06-hundeslipp.mp4", plakat: "assets/06-hundeslipp-plakat.jpg", tekst: "Tb til hundeslipp på Torpo 🐾",
        skrap: true }   // Skrapelodd: gullfolie hun gnir bort før videoen spiller. Kan også settes på bilder.
    ]
  },
  7: {
    tittel: "Massasjekupong",
    ikon: "💆",
    innhold: [
      {
        type: "kupong",
        id: "massasje",          // navn som husker at den er løst inn
        loesInn: true,           // gir en «Løs inn»-knapp som stempler kupongen
        etikett: "Kupong",
        tittel: "20 minutters massasje",
        tekst: "Jeg masserer deg i 20 minutter. Du velger tid og sted.",
        gyldig: "Gyldig når du vil ❤️"
      }
    ]
  },
  8: {
    tittel: "Middagskupong",
    ikon: "🍽️",
    innhold: [
      {
        type: "kupong",
        id: "middag",
        loesInn: true,
        etikett: "Kupong",
        tittel: "Middag laget av meg",
        tekst: "Jeg lager middag til deg, fra start til slutt.",
        gyldig: "Gyldig når du vil ❤️",
        etterTekst: "Vis denne til meg, så setter vi av en kveld. 🍽️"
      }
    ]
  },
  9: {
    tittel: "Noflex",
    ikon: "💪",
    innhold: [
      { type: "bilde", src: "assets/09-noflex.jpg", tekst: "Du er heldig som har en kjæreste med six (eight?) pack." }
    ]
  },
  10: {
    tittel: "Et fint par",
    ikon: "🥂",
    innhold: [
      { type: "bilde", src: "assets/10-fint-par.jpg", tekst: "Synes vi er et fint par." }
    ]
  },
  11: {
    tittel: "Fjellets dronning",
    ikon: "🐄",
    innhold: [
      { type: "bilde", src: "assets/11-fjelltur.jpg" },
      { type: "tekst", dikt: true, tekst: `Der kommer fjellets dronning
med støvler, sekk og stil.
Du smiler som en proff, men tenker:
«Sa han virkelig en mil?»

Kua står og furter,
den hadde pyntet seg
med nye brune flekker,
men alle ser på deg.

T-skjorta har fått fri i dag,
den vaier som et flagg,
og mobilen ligger klar i handa
til bilder, snap og tagg.

Så tar du deg til magen,
og magen sier: «Hei!
Nok frisk luft for i dag nå,
hvor er lunsjen til meg?»

Folk reiser langt for utsikt,
de strever dag og natt.
Jeg ga blaffen i fjellet,
jeg så bare på min skatt. ❤️` }
    ]
  },
  12: {
    tittel: "Litt sommer i desember",
    ikon: "☀️",
    innhold: [
      { type: "bilde", src: "assets/12-sommer.jpg" },
      { type: "tekst", dikt: true, tekst: `Det er desember ute,
og mørkt og surt og kaldt,
så her får du litt sommer,
jeg har tatt vare på alt:

Den hvite duken på bordet,
en bolle med salat,
og sola som blir hengende,
som om den vil ha mat.

En reiste seg for tidlig
med tallerkener i hand.
Nå skjønner han at oppvasken
er hans. Stakkars mann!

Og du bak store briller,
så sommerfin og brun,
lik en filmstjerne på ferie
på et grønt lite tun.

Så når vinteren biter
i nesetipp og kinn,
så lukk igjen øynene
og slipp litt sommer inn. ☀️` }
    ]
  },
  13: {
    tittel: "Små øyeblikk",
    ikon: "📸",
    innhold: [
      { type: "galleri", bilder: [
        { src: "assets/13-gynge.jpg", alt: "Du i lufta på en gynge", tekst: "Du er så leken og søt." },
        { src: "assets/13-blaatt-lys.jpg", alt: "Oss to i blått lys", tekst: "Elsker deg ❤️" },
        { src: "assets/13-tur.jpg", alt: "Du på tur i kveldslyset", tekst: "Tb til mannen som satt og så på deg." }
      ] }
    ]
  },
  14: {
    tittel: "Filmkveld",
    ikon: "🍿",
    innhold: [
      { type: "bilde", src: "assets/14-filmkveld.jpg" },
      {
        type: "kupong",
        id: "filmkveld",
        loesInn: true,
        etikett: "Kupong",
        tittel: "Filmkveld med godgutten",
        tekst: "Du velger film.",
        gyldig: "Gyldig når du vil ❤️",
        etterTekst: "Vis denne til meg, så setter vi av en kveld. 🍿"
      }
    ]
  },
  15: {
    tittel: "Gratis sushi",
    ikon: "🍣",
    innhold: [
      { type: "bilde", src: "assets/15-sushi.jpg", tekst: "TB til da vi fikk gratis sushi 🍣" }
    ]
  },
  16: {
    tittel: "Mitt alt",
    ikon: "❤️",
    innhold: [
      { type: "bilde", src: "assets/16-alt.jpg", tekst: "Du er mitt alt ❤️" }
    ]
  },
  17: {
    tittel: "Heldig deg",
    ikon: "😎",
    innhold: [
      { type: "bilde", src: "assets/17-tough.jpg", tekst: "Du er heldig som har en så tøff mann." }
    ]
  },
  18: {
    tittel: "Verdens beste telttur",
    ikon: "⛺",
    innhold: [
      { type: "bilde", src: "assets/18-telttur.jpg", tekst: "TB til verdens beste telttur ⛺" }
    ]
  },
  19: { tittel: "", innhold: [] },
  20: { tittel: "", innhold: [] },
  21: { tittel: "", innhold: [] },
  22: { tittel: "", innhold: [] },
  23: { tittel: "", innhold: [] },
  24: { tittel: "", innhold: [] },
};

/* ---------------------------------------------------------------------
   FLERE EKSEMPLER (kopier inn i en luke over)

   Flere bilder på én gang:
   { type: "galleri", bilder: [
       { src: "assets/tur-1.jpg", tekst: "Fjellet" },
       { src: "assets/tur-2.jpg", tekst: "Teltet" },
       { src: "assets/tur-3.jpg", tekst: "Solnedgangen" }
   ] }

   Video fra telefonen (mp4):
   { type: "video", src: "assets/klipp.mp4", tekst: "Husker du dette?" }

   Et taleopptak fra deg:
   { type: "lyd", src: "assets/melding.m4a", tekst: "Trykk play." }

   Tidslinje over året:
   { type: "tidslinje", punkter: [
       { dato: "Februar", tekst: "Første melding." },
       { dato: "Mars", tekst: "Første date." },
       { dato: "Juli", tekst: "Første ferie sammen." }
   ] }

   Hint til julegaven:
   { type: "hint", tekst: "Det er mykt. Det er ikke et plagg. Og det er noe du har nevnt tre ganger." }


   Hele luker du kan kopiere (bilde, kupong, quiz, Spotify, aktivitet):

  3: {
    tittel: "Husker du?",
    innhold: [
      { type: "bilde", src: "assets/eksempel-2.svg", tekst: "Husker du da vi …" },
      { type: "tekst", tekst: "Skriv et par linjer om hva som skjedde den dagen, og hvorfor du husker det." }
    ]
  },

  4: {
    tittel: "En liten gave",
    innhold: [
      {
        type: "kupong",
        tittel: "Frokost på senga",
        tekst: "Innløses en helgemorgen etter eget valg. Kaffe, nystekte rundstykker og ingen klokke.",
        gyldig: "Gyldig hele 2027"
      }
    ]
  },

  5: {
    tittel: "Hvor godt kjenner du oss?",
    innhold: [
      {
        type: "quiz",
        spoersmaal: [
          {
            spoersmaal: "Hvor var vi på vår første date?",
            alternativer: ["På kino", "På kafé", "På tur", "Hjemme hos deg"],
            riktig: 2                       // nummeret på riktig alternativ, telt fra 1
          },
          {
            spoersmaal: "Hva var det første jeg sa til deg?",
            alternativer: ["«Hei»", "Noe kleint", "Noe sjarmerende", "Jeg husker ikke"],
            riktig: 2
          }
        ],
        gratulasjon: "Riktig! Du husker alt. ✨",
        belonning: [
          { type: "bilde", src: "assets/eksempel-1.svg", tekst: "Belønningen: et bilde fra den dagen." }
        ]
      }
    ]
  },

  6: {
    tittel: "Sangen vår",
    innhold: [
      { type: "spotify", url: "https://open.spotify.com/track/2FRnf9qhLbvw8fu4IBXx78", tekst: "Skru opp. Og tenk på meg." }
    ]
  },

  7: {
    tittel: "I kveld gjør vi noe sammen",
    innhold: [
      {
        type: "aktivitet",
        tittel: "Julemarked og gløgg",
        tekst: "Kle deg godt. Vi rusler rundt, kjøper noe vi ikke trenger og drikker gløgg til fingrene er varme igjen.",
        tid: "I kveld kl. 18",
        sted: "Du får vite det når vi går ut døra"
      }
    ]
  },

   Egen ikon bak luka (ellers velges automatisk):
   5: { tittel: "…", ikon: "🧁", innhold: [ … ] }
   --------------------------------------------------------------------- */
