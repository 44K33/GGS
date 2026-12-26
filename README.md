# Goat Gang Website

Website der Carab Goat Format Locals: Rangliste, Locals, Spieler, Decks und Goat Grand Prix.

## Dateien

- `index.html`: Aufbau und Design
- `app.js`: Berechnungen (Rangliste, Statistiken) und Seiten
- `data.js`: **alle Daten**. Nur diese Datei muss nach einem Local angepasst werden.
- `fonts/`, `img/`: Schriften, Logo, App Icons und Vorschaubild (`og.jpg`)
- `manifest.webmanifest`: damit man die Seite auf dem Handy zum Homescreen hinzufügen kann

## Admin Panel (empfohlen)

Unter `https://44k33.github.io/GGS/admin.html` trägst du Locals, Spieler, GGP Infos und Einstellungen ein. «Speichern und online stellen» schreibt `data.js` direkt ins Repository, die Seite ist danach in etwa einer Minute aktuell.

Zugriff hat nur, wer einen GitHub Schlüssel mit Schreibrecht für dieses Repository hat:

1. GitHub → Profilbild → Settings → Developer settings → Personal access tokens → Fine grained tokens → Generate new token.
2. Repository access: Only select repositories → `GGS`.
3. Permissions → Repository permissions → Contents: Read and write.
4. Schlüssel kopieren und im Admin Panel einfügen. Niemandem schicken.

Zum Ausprobieren ohne Speichern: `admin.html?demo`.

## Nach einem Local (von Hand, ohne Admin Panel)

1. `data.js` öffnen.
2. Neue Spieler unter `players` ergänzen, zum Beispiel `cyril: { name: "Cyril", tag: "" },`
3. Unter `seasons` → `"2027"` einen Eintrag hinzufügen:

```js
{ date: "2027-01-08", standings: [
    { p: "martin", deck: "Warrior",      w: 3, l: 0 },
    { p: "jule",   deck: "Goat Control", w: 2, l: 1 },
    { p: "nilas",  deck: "Chaos Return", w: 1, l: 2 }
  ] },
```

   Der Spieler mit den meisten Siegen wird automatisch Sieger. Haben zwei gleich viele und das Final wurde gespielt, `final: "kürzel"` dazuschreiben. Ohne `final` gilt es als geteilter Sieg.

   Wer nur die Sieger eintragen will, kann wie 2026 `winners` verwenden:
   `{ date: "2027-01-08", players: 10, winners: [{ p: "martin", deck: "Warrior" }] },`

4. Speichern, committen, pushen. Die Seite rechnet alles neu.

## Neue Saison

In `data.js` `currentSeason` auf das neue Jahr setzen. Die alten Saisons bleiben über die Auswahl oben rechts erreichbar.

## Wertung umstellen

In `data.js` unter `settings`:

- `scoring: "spieler"` (aktuell): Der Sieger bekommt 1 Punkt pro Teilnehmer. Bei einem geteilten Sieg werden die Punkte aufgeteilt (24 Spieler = 24 Punkte, geteilt = je 12).
- `scoring: "siege"` (alte Wertung): Einzelsieg `soloWinPoints` (1), geteilter Sieg `sharedWinPoints` (0,5).

Rangliste, Profile, Decks und der Hinweis unten auf der Seite passen sich automatisch an.

## GGP

Unter `ggp` Datum, Ort, Startgeld, Regeln usw. eintragen. Für die Anmeldung ein Formular bei Tally oder Google Forms erstellen und den Link bei `registrationUrl` einfügen. `registered` von Hand nachführen.

## Online stellen (GitHub Pages mit eigener Domain)

1. Neues Repository auf GitHub erstellen und alle Dateien hochladen.
2. Settings → Pages → Branch `main`, Ordner `/ (root)`.
3. Domain kaufen (zum Beispiel goatgang.ch) und unter Settings → Pages → Custom domain eintragen.
4. Beim Domain Anbieter die DNS Einträge setzen, die GitHub dort anzeigt.

## Nach dem Domainkauf

In `index.html` oben bei `og:url` und `og:image` die Adresse `https://goatgang.ch/` durch die echte Domain ersetzen. Sonst zeigt WhatsApp beim Teilen kein Vorschaubild.
