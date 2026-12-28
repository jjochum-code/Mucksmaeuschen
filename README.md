# Mucksmäuschen

[![CI](https://github.com/jjochum-code/Mucksmaeuschen/actions/workflows/ci.yml/badge.svg?branch=main)](https://github.com/jjochum-code/Mucksmaeuschen/actions/workflows/ci.yml)
[![Codequalität](https://jjochum-code.github.io/Mucksmaeuschen/badges/qualitaet.svg)](https://github.com/jjochum-code/Mucksmaeuschen/actions/workflows/ci.yml?query=branch%3Amain)
[![Testabdeckung](https://jjochum-code.github.io/Mucksmaeuschen/badges/abdeckung.svg)](https://github.com/jjochum-code/Mucksmaeuschen/actions/workflows/ci.yml?query=branch%3Amain)
[![OpenSSF Scorecard](https://api.scorecard.dev/projects/github.com/jjochum-code/Mucksmaeuschen/badge)](https://scorecard.dev/viewer/?uri=github.com/jjochum-code/Mucksmaeuschen)
[![Version](https://jjochum-code.github.io/Mucksmaeuschen/badges/version.svg)](https://github.com/jjochum-code/Mucksmaeuschen/releases)
[![Lizenz](https://jjochum-code.github.io/Mucksmaeuschen/badges/lizenz.svg)](LICENSE)

Kostenloses Open-Source-Ruhespiel für Grundschulklassen (Smartboard, Beamer, Tablet):
Ist die Klasse ruhig, wird eine Spielwelt lebendig – wird es laut, zieht sie sich zurück.
Die Lautstärke wird **nur lokal** im Browser ausgewertet – nichts wird aufgezeichnet,
gespeichert oder übertragen.

> Entstanden am Wochenende des **[Saar Hackathon 2026](https://www.what-the-hack.saarland/)**
> (7./8. November 2026, Saarbrücken).

## Starten – ohne Server

1. Repository herunterladen (oder klonen).
2. **`index.html` doppelklicken** – fertig. Kein Server, keine Installation, kein Internet nötig.
3. Welt wählen, dann „Mikrofon starten“ (oder „Ohne Mikrofon“ und mit den Tasten 1–4 steuern).

Empfohlen: aktuelles **Chrome, Edge oder Firefox**. Beim Öffnen als Datei fragt der Browser
bei jedem Start nach dem Mikrofon.

## Stand
- Mikrofonpegel (Web Audio, RMS → dBFS, ohne Echo-/Rauschunterdrückung und Auto-Gain)
- Kalibrierung des Grundpegels (4 s, Median), Glättung + Verzögerung (Stufe steigt erst
  nach 1,5 s, fällt nach 1,2 s) – Husten oder Stühlerücken lösen nichts aus
- 4 Stufen: Mucksmäuschenstill · Leise · Etwas laut · Zu laut! – als farbiger Rahmen,
  Schild und Pegelmesser über der Spielwelt
- Phasen Stillarbeit / Unterricht / Gruppenarbeit mit eigenen Schwellen
- Schieberegler am Pegelmesser: Grenze zu „Zu laut!“ live verschieben (0–40 dB über
  Grundpegel), wird je Phase gemerkt
- Spielwelten über den ganzen Bildschirm, Auswahl beim Start:
  - **Wasser** – Pixel-Fische (nach [Pixelquarium](https://github.com/jjochum-code/Pixelquarium)), Krebse, Schnecken
  - **Dschungel** – Orang-Utan an den Lianen, Tukan, Schlange, Schmetterlinge
  - **Strand** – Krabben, Seesterne, Delfine, Möwen
  - **Wald** – Eichhörnchen, Igel, Hase, Vögel und Schmetterlinge
  - **Wiese** – im Aufbau
- Handbetrieb ohne Mikrofon (Stufe antippen oder Tasten 1–4), Vollbild, Bildschirm bleibt an
- **Sternenwiese** (Belohnungen, von Vera): jede Minute „Mucksmäuschenstill“ bringt einen
  Stern und lässt eine Blume wachsen; mit Sternen werden Tiere freigeschaltet
- Messwerte zum Einstellen: Taste **D** oder `?debug` in der Adresse

## Aufbau
Reines HTML, CSS und JavaScript – kein Build-Schritt, keine Abhängigkeiten.
Alles wird über normale `<script>`-Dateien geladen, deshalb läuft die App auch per Doppelklick.

```
index.html           Seite
css/style.css        Gestaltung
js/config.js         Stufen, Phasen, Grenzwerte (Daten)
js/loudness.js       Glättung und Stufenlogik
js/mic.js            Mikrofon → Pegel (Web Audio)
js/welten.js         lädt und zeigt die Spielwelten
js/belohnung.js      Belohnungen: Sternenwiese (Sterne, Blumen, Tiere freischalten)
js/app.js            Oberfläche und Ablauf
img/                 Logo und Icons
welten/liste.js      welche Welten es gibt (Reihenfolge der Auswahl)
welten/<welt>/       je Welt: welt.js (Daten), szene.js (Zeichnung), Vorschau, assets/
nginx/, docker-compose.yml, Dockerfile   optional: lokaler Webserver
tests/               automatische Tests (nur für die Entwicklung)
```

Eine eigene Welt bauen: siehe [welten/README.md](welten/README.md).

## Tests und Code-Prüfung
Die App selbst braucht kein npm. Wer entwickelt, kann vor dem Hochladen prüfen (Node 22 oder neuer):

```bash
npm test                  # Lautstärke-Logik, alle Welten, keine fremden Server
npm ci && npm run lint    # ESLint
```

Beides läuft auf GitHub bei jedem Push und Pull Request; nur wenn es auf `main` grün ist, geht die App online.

Bei jedem Push berechnet die CI außerdem Codequalität (CodeQL) und Testabdeckung und zeichnet daraus die Badges oben. Die Funde stehen in der Zusammenfassung des CI-Laufs, die Berechnung in `scripts/score.js`.

Neue Version veröffentlichen: auf GitHub **Actions → Release → Run workflow**. Dabei entsteht auch ein fertiges Docker-Image:

```bash
docker run -d -p 8080:80 ghcr.io/jjochum-code/mucksmaeuschen
```

## Optional: mit Webserver (nginx)
Für Tests wie im späteren Betrieb (oder damit das Mikrofon nur einmal erlaubt werden muss):

```bash
docker compose up -d
```

Dann http://localhost:8080 öffnen, stoppen mit `docker compose down`.

## Roadmap

| Milestone | Wann | Ziel |
|---|---|---|
| **1 – Spielwelten** | ✅ Saar Hackathon, 7./8. Nov. 2026 | Lautstärke messen, Welten reagieren auf Ruhe |
| **2 – Ruhe lohnt sich** | Saar Hackathon, 1./2. Mai 2027 | Ruhe-Blöcke (10/15/30 min), Punkte, Itemstore mit Abstimmung, Spielstand |
| **3 – Unser Klassentier** | danach | Klassentier (z. B. „Affenklasse“), das mit der Klasse wächst |

Details, Entscheidungen und Aufgaben: [ROADMAP.md](ROADMAP.md)

## Lizenz
MIT – entstanden beim [Saar Hackathon 2026](https://www.what-the-hack.saarland/).
