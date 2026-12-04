# Changelog

Alle nennenswerten Änderungen an Listrix werden in dieser Datei festgehalten.

Das Format basiert auf [Keep a Changelog](https://keepachangelog.com/de/1.1.0/), und dieses Projekt folgt
[Semantic Versioning](https://semver.org/lang/de/).

## [Unreleased]

Erste Version, noch ohne Release-Tag.

### Hinzugefügt

- **Spiel:** autoritative, deterministische Game Engine mit 14 Phasen, Rollenrechten je Kommando, Versionsprüfung,
  Undo (bis zu 50 Schritte) und Domänenereignissen; Modi Klassisch, Reihum und Ranking; Überlegungs- und
  Antwortphase mit Timern (auch unbegrenzt), Strafpunkte, Fehlversuche je Zug, Duplikat- und Zeitablaufverhalten,
  fünf Reihenfolge-Strategien, Versuchslimit, Stechrunde bei Gleichstand, Punktekorrektur, Runde überspringen und
  wiederholen.
- **Antworterkennung** auf dem Server: Normalisierung, Umlaut-Faltung, Aliasse, unscharfe Vorschläge
  (Damerau-Levenshtein); die Regie bestätigt jede Wertung.
- **Server:** Fastify-API und Socket.IO mit rollenbezogenen Projektionen (Regie, Spieler, Öffentlich), Transaktion
  mit Zeilensperre und Idempotenz je Aktion, Punktebuchungen, Antwortversuche und Ereignisprotokoll in PostgreSQL;
  Wiederherstellung laufender Spiele nach Neustart (pausiert, mit Restzeit); Löschfristen.
- **Konten:** Instanzeinrichtung per Setup-Token, Rollen Administrator und Moderator, Argon2id, Sitzungsverwaltung,
  CSRF-Schutz, Rate-Limits, CLI (`create-admin`, `reset-password`, `setup-token`).
- **Fragenauswahl:** beim Anlegen eines Raums einzelne Fragen eines Sets auswählen und ordnen oder mischen
  (reproduzierbar über einen beim Spielstart gespeicherten Seed).
- **Räume:** Raumcode, QR-Code, optionale PIN, Sperren, Zuschauer- und Präsentationslinks (widerrufbar), späte
  Beitritte, Wiederverbindung, Neustart des Spiels im selben Raum, Spielhistorie.
- **Fragensets:** Editor, Entwürfe und veröffentlichte Versionen, Sichtbarkeit privat oder instanzweit, Duplizieren,
  Archivieren, Import und Export als JSON (`listrix.question-set`, Version 1) und CSV, fünf mitgelieferte Sets;
  gelöschte mitgelieferte Sets bleiben gelöscht. Fremde sehen nur die veröffentlichte Version.
- **Veröffentlichen** legt nur bei inhaltlicher Änderung eine neue Version an; ohne Änderung ist der Knopf gesperrt
  und der Server antwortet mit der bestehenden Version (`created: false`).
- **Mitgelieferte Sets** werden beim Start aktualisiert, wenn sich ihre Datei geändert hat und niemand sie
  bearbeitet hat (Migration `0002_seed_hash`).
- **Große Listen:** fünf zusätzliche mitgelieferte Sets „Große Listen: …“ (Deutschland, Geografie, Geschichte,
  Sport & Spiele, Wissenschaft & Natur) mit 53 Fragen zu je 20–50 Antworten und Quellenangabe;
  ein Inhaltstest prüft Mindestlänge und kollisionsfreie Antworten und Aliasse.
- **KI-Unterstützung:** Prompt „Mit KI erstellen“ zum Kopieren, persönliche API-Tokens (`lxp_…`) mit Scopes und die
  versionierte Fragenset-API `/api/v1` mit OpenAPI-3.1-Beschreibung und JSON Schema. Listrix ruft selbst keine KI auf.
- **Oberfläche:** Regiepult mit Tastenkürzeln, mobile Spieleransicht mit privater Antwortliste, Präsentation für
  Beamer und OBS (16:9, transparenter Hintergrund, ausblendbare Elemente), Zuschauer, Verwaltung; Deutsch und
  Englisch, helles und dunkles Theme.
- **Marke:** Logo, Bildmarke, Icons und Social-Preview, deterministisch erzeugt (`pnpm brand`); Designsystem.
- **Betrieb:** Docker-Image (Node 26, Alpine, nicht-root, schreibgeschützt), Compose-Stack mit PostgreSQL 19,
  getrennter Migrationsdienst und Datenbankrollen ohne Superuser-Rechte für App und Migration, Backup-, Prüf- und
  Restore-Skripte (Bash und PowerShell), `compose.dev.yaml` für die Entwicklungsdatenbank.
- **Leistung:** gleichzeitige Spielaktionen eines Raums in einer Transaktion gebündelt, Zustandscache, faire
  Warteschlange vor dem Datenbank-Pool, Fragenkatalog der Regie nur bei Änderung, eine gemeinsame Spieleransicht je
  Raum; Lasttest-Skript und gemessene Werte in `docs/performance.md`.
- **Deployment:** Workflow für automatische Aktualisierung einer eigenen Instanz über einen selbst gehosteten Runner
  nach grüner CI auf `main`.
- **Projekt:** CI- und Release-Workflows (Multi-Arch-Image für die GitHub Container Registry mit SBOM und
  Provenance), CodeQL, Dependabot, Issue- und PR-Vorlagen, Dokumentation, Lizenz- und Drittanbieterhinweise.

### Sicherheit

- Unaufgedeckte Lösungen und Aliasse erreichen nur die Regie; private Spielerlisten nur ihren Eigentümer – geprüft
  durch Leck-Tests auf Server- und Browserebene.
- Konten mit Einmalpasswort können bis zum Passwortwechsel nichts außer Anmelden, Passwort ändern und Abmelden
  (auch nicht über API-Tokens oder die Regie-Verbindung).
- Proxy-Header werden nur von ausdrücklich vertrauenswürdigen Adressen ausgewertet (`TRUST_PROXY`).

[Unreleased]: https://github.com/KronigDev/listrix/commits/main
