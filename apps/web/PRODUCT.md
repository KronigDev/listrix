# Product

<!-- impeccable:product-schema 1 -->

> Quelle: `docs/auftrag.md` (verbindlicher Auftrag) und `docs/superpowers/specs/2026-12-03-listrix-design.md`.
> Der Auftraggeber hat ausdrücklich „alles bis zum Ende durch“ freigegeben; es gab keine Interviewrunde.
> Abgeleitete Annahmen sind mit _(Annahme)_ markiert.

## Platform

web

## Users

- **Moderator/Host** – leitet eine Quizrunde live (Spieleabend, Stream, Firmenevent, Schulklasse), meist am Laptop
  neben einem zweiten Bildschirm oder Beamer. Job: das Spiel ohne Seitenwechsel steuern, Antworten schnell und fair
  werten, nichts verraten.
- **Spieler** – nehmen per Smartphone teil (Raumcode/QR), oft im selben Raum, oft mit schlechter WLAN-Verbindung.
  Job: während der Überlegungszeit eine private Liste sammeln, dann im richtigen Moment antworten.
- **Zuschauer / Präsentation** – Fernseher, Beamer oder OBS-Browserquelle im Stream; niemand bedient sie aktiv.
- **Instanzadministrator** – betreibt die selbst gehostete Instanz (Docker), verwaltet Konten und Einstellungen.

## Product Purpose

Listrix ist eine selbst gehostete, quelloffene Multiplayer-Quizshow für Listenfragen („Nenne alle …“). Erfolg heißt:
ein Moderator bringt eine Gruppe in Minuten ins Spiel, die Runde läuft flüssig und fair, und die Bühne sieht so gut
aus, dass man sie streamen will.

## Positioning

Der Kern ist die **private Antwortliste**: jeder Spieler sammelt still Kandidaten, danach wird reihum live aufgedeckt –
Spannung entsteht aus dem Aufdecken einer Liste, nicht aus Multiple-Choice-Buzzern. Dazu: vollständig selbst gehostet,
keine Cloud, eigene Listen per Editor oder per KI-Assistent über eine dokumentierte API.

## Operating Context

- Live-Situation mit Zeitdruck: Moderator spricht gleichzeitig mit Menschen, Tastenkürzel zählen.
- Gemischte Geräte: Laptop (Regie), Smartphones (Spieler, Hochformat, Bildschirmtastatur), große Displays (Bühne,
  16:9, 3–5 m Betrachtungsabstand) _(Annahme: typischer Abstand)_.
- Abends, oft gedimmtes Licht bei Spieleabenden und Streams _(Annahme)_; tagsüber in Schulen/Büros.

## Capabilities and Constraints

- Rollen: Admin, Moderator, Spieler, Zuschauer, Display/OBS. Drei Spielmodi (klassisch, reihum, Ranking).
- Server ist autoritativ; Spieler/Zuschauer erhalten nie verdeckte Lösungen.
- Eigene Fragensets (Editor, JSON/CSV), API `/api/v1` mit persönlichen Tokens für KI-Assistenten.
- Deutsch (Standard) und Englisch; hell, dunkel, System.
- Strikte CSP: keine Inline-Skripte/-Styles im HTML, keine externen Ressourcen, Schriften lokal.

## Brand Commitments

- Name „Listrix“, technisch `listrix`; Claim „Think. List. Win.“
- Logo verbindlich: drei horizontale Balken (Antwortliste), Häkchen im unteren Balken, drei kleine Strahlen darüber,
  kräftige geometrische Wortmarke, elektrisches Blau.
- Vorläufige Markenfarben (optimierbar, barrierearm): Primary `#0055FF`, Dark BG `#0B0D10`, Dark Surface `#15181D`,
  Light BG `#F8FAFC`, Dark Text `#111827`.
- Qualitätsniveau: moderne Produkte wie Linear, Raycast, Vercel – als Messlatte, nicht als Vorlage.
- Unabhängig: keine PietSmiet-Logos, -Assets oder kopierten Gestaltungselemente.

## Evidence on Hand

- Fünf mitgelieferte Fragensets mit Quellen (`content/question-sets/`).
- Keine Nutzerzahlen, Kunden, Testimonials oder Benchmarks – dürfen nirgends erfunden werden.

## Product Principles

1. Die Regie verrät nie etwas und verzeiht Fehler (Rückgängig statt Bestätigungsdialog für Reversibles).
2. Spieler verlieren nie Eingaben – Verbindung, Neuladen und Live-Updates eingeschlossen.
3. Die Bühne ist das Aushängeschild: lesbar aus Distanz, dramaturgisch beim Aufdecken.
4. Selbst gehostet heißt: nichts verlässt die Instanz.

## Accessibility & Inclusion

WCAG 2.2 AA: Kontraste, Tastatur, sichtbarer Fokus, Screenreader-Ansagen für Zug-/Timerwechsel, Touch-Ziele ≥ 44 px,
`prefers-reduced-motion`, Farbe nie einziges Unterscheidungsmerkmal.
