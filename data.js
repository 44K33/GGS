// Alle Daten der Website. Nach jedem Local hier einen Eintrag ergänzen.
// Anleitung: siehe README.md

window.DATA = {

  // Saison, die beim Öffnen der Seite angezeigt wird
  currentSeason: "2026",

  // Wertung:
  //   scoring: "spieler" → der Sieger bekommt 1 Punkt pro Teilnehmer,
  //                        bei geteiltem Sieg werden die Punkte aufgeteilt (aktuell)
  //   scoring: "siege"   → alte Wertung: Einzelsieg = soloWinPoints,
  //                        geteilter Sieg = sharedWinPoints
  settings: {
    scoring: "spieler",
    soloWinPoints: 1,
    sharedWinPoints: 0.5
  },

  // Spieler: Kürzel (klein, ohne Leerzeichen) → Name und Gamertag
  players: {
    martin:   { name: "Martin",   tag: "Oddisee" },
    jule:     { name: "Jule",     tag: "Senjutsumode" },
    nilas:    { name: "Nilas",    tag: "KingKaste" },
    guri:     { name: "Guri",     tag: "GRMV" },
    balu:     { name: "Balu",     tag: "" },
    mario:    { name: "Mario",    tag: "Duelpanzer" },
    leonor:   { name: "Leonor",   tag: "" },
    michi:    { name: "Michi",    tag: "Galapagos" },
    lothar:   { name: "Lothar",   tag: "Tuzik!" },
    luca1:    { name: "Luca 1",   tag: "" },
    luca2:    { name: "Luca 2",   tag: "" },
    luca3:    { name: "Luca 3",   tag: "" },
    marc:     { name: "Marc",     tag: "" },
    claudio:  { name: "Claudio",  tag: "" },
    fabio:    { name: "Fabio",    tag: "physicsworks" },
    basil:    { name: "Basil",    tag: "Gingil" },
    kostadin: { name: "Kostadin", tag: "43" }
  },

  // Locals pro Saison.
  // Variante A (2026): nur Sieger  → winners: [{ p: "kürzel", deck: "Deckname" }]
  // Variante B (ab 2027): ganze Tabelle → standings: [{ p, deck, w, l }]
  //   Sieger werden dann automatisch bestimmt (bestes Resultat).
  //   Wurde das Final gespielt: final: "kürzel des Siegers"
  seasons: {
    "2026": [
      { date: "2026-01-02", players: 15, winners: [{ p: "luca1", deck: "Warrior" }, { p: "michi", deck: "Chaos Control" }] },
      { date: "2026-01-09", players: 9,  winners: [{ p: "leonor", deck: "Chaos Turbo" }] },
      { date: "2026-01-16", players: 7,  winners: [{ p: "nilas", deck: "Earth Aggro Spice" }] },
      { date: "2026-01-23", players: 15, winners: [{ p: "guri", deck: "Chaos Turbo" }, { p: "martin", deck: "Warrior" }] },
      { date: "2026-01-30", players: 10, winners: [{ p: "nilas", deck: "Horus" }] },
      { date: "2026-02-06", players: 11, winners: [{ p: "nilas", deck: "Chaos Return" }] },
      { date: "2026-02-13", players: 4,  winners: [{ p: "balu", deck: "Bazoo Return" }] },
      { date: "2026-02-20", players: 10, winners: [{ p: "martin", deck: "Chaos Return" }] },
      { date: "2026-03-06", players: 9,  winners: [{ p: "balu", deck: "Empty Jar" }] },
      { date: "2026-03-13", players: 8,  winners: [{ p: "jule", deck: "Chaos Warrior" }] },
      { date: "2026-03-20", players: 13, winners: [{ p: "jule", deck: "Goat Control" }] },
      { date: "2026-03-27", players: 12, winners: [{ p: "marc", deck: "Mataza OTK" }] },
      { date: "2026-04-03", players: 10, winners: [{ p: "martin", deck: "Warrior" }] },
      { date: "2026-04-10", players: 7,  winners: [{ p: "leonor", deck: "Chaos Turbo" }] },
      { date: "2026-04-24", players: 14, winners: [{ p: "nilas", deck: "Earth Aggro" }, { p: "jule", deck: "Goat Control" }] },
      { date: "2026-05-01", players: 7,  winners: [{ p: "michi", deck: "Strike Ninja Return" }] },
      { date: "2026-05-08", players: 6,  winners: [{ p: "martin", deck: "Warrior" }] },
      { date: "2026-05-16", players: 13, winners: [{ p: "jule", deck: "Crane Hufe" }, { p: "claudio", deck: "Cat Earth" }] },
      { date: "2026-05-22", players: 13, winners: [{ p: "martin", deck: "Chaos Relinquish" }] },
      { date: "2026-05-29", players: 15, winners: [{ p: "luca2", deck: "Chaos Warrior" }] },
      { date: "2026-06-05", players: 12, winners: [{ p: "luca3", deck: "Panda Burn" }] },
      { date: "2026-06-12", players: 7,  winners: [{ p: "martin", deck: "Chaos Control" }] },
      { date: "2026-06-19", players: 7,  winners: [{ p: "nilas", deck: "Lavagolem Pile" }] },
      { date: "2026-07-10", players: 12, winners: [{ p: "mario", deck: "Monarchs" }] },
      { date: "2026-07-17", players: 9,  winners: [{ p: "jule", deck: "Chaos Turbo" }] },
      { date: "2026-07-24", players: 6,  winners: [{ p: "nilas", deck: "Chaos Control" }] },
      { date: "2026-07-31", players: 6,  winners: [{ p: "lothar", deck: "Goat Control" }] },
      { date: "2026-08-07", players: 8,  winners: [{ p: "jule", deck: "Cat SWAG" }] },
      { date: "2026-08-14", players: 8,  winners: [{ p: "balu", deck: "Goat Control" }] },
      { date: "2026-08-21", players: 9,  winners: [{ p: "martin", deck: "Goat Control" }] },
      { date: "2026-08-28", players: 9,  winners: [{ p: "fabio", deck: "Sumo Gumo" }] },
      { date: "2026-09-04", players: 7,  winners: [{ p: "kostadin", deck: "Warrior" }] },
      { date: "2026-09-11", players: 8,  winners: [{ p: "guri", deck: "Earth Aggro" }] },
      { date: "2026-09-18", players: 4,  winners: [{ p: "guri", deck: "Chicken Control" }] },
      { date: "2026-09-25", players: 8,  winners: [{ p: "mario", deck: "SWAG" }] },
      { date: "2026-10-02", players: 8,  winners: [{ p: "jule", deck: "Goat Control" }] },
      { date: "2026-10-09", players: 8,  winners: [{ p: "martin", deck: "Chaos Control" }] },
      { date: "2026-10-16", players: 13, winners: [{ p: "jule", deck: "Goat Control" }] },
      { date: "2026-10-23", players: 10, winners: [{ p: "lothar", deck: "Goat Control" }, { p: "martin", deck: "Chaos Return" }] },
      { date: "2026-10-30", players: 11, winners: [{ p: "guri", deck: "Chaos Turbo" }, { p: "jule", deck: "Chaos Return" }] },
      { date: "2026-11-06", players: 8,  winners: [{ p: "jule", deck: "Cat SWAG" }] },
      { date: "2026-11-13", players: 8,  winners: [{ p: "martin", deck: "Warrior" }] },
      { date: "2026-11-20", players: 11, winners: [{ p: "basil", deck: "Panda Burn" }] },
      { date: "2026-11-27", players: 24, winners: [{ p: "mario", deck: "Chaos Control" }] },
      { date: "2026-12-04", players: 5,  winners: [{ p: "martin", deck: "Earth Aggro" }] },
      { date: "2026-12-20", players: 8,  winners: [{ p: "nilas", deck: "Warrior" }] }
    ],

    "2027": [
      // Beispiel für einen Eintrag mit ganzer Tabelle:
      // { date: "2027-01-08", standings: [
      //     { p: "martin", deck: "Warrior",      w: 3, l: 0 },
      //     { p: "jule",   deck: "Goat Control", w: 2, l: 1 }
      //   ] }
    ]
  },

  // Goat Grand Prix
  ggp: {
    title: "Goat Grand Prix",
    wip: true,           // false setzen, sobald alles feststeht (entfernt «In Arbeit»)
    date: "",            // z.B. "Samstag, 12. Juni 2027"
    time: "",            // z.B. "Einlass 10:00, Start 11:00"
    location: "",        // z.B. "Carab Spielcafé, Luzern"
    fee: "",             // z.B. "CHF 20"
    format: "",          // z.B. "Goat Format, 5 Swiss Runden, Top 8"
    prizes: "",          // z.B. "Sleeves, Playmats, Pakete"
    registrationUrl: "", // Link zum Anmeldeformular (Tally oder Google Forms)
    registered: 0,       // Anzahl Anmeldungen, von Hand nachführen
    maxPlayers: 0,       // 0 = kein Limit
    rules: [
      // z.B. "Aktuelle Goat Format Banlist",
      //      "Decklisten werden vor Turnierbeginn abgegeben"
    ]
  }
};
