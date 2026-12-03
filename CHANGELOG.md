# Changelog

Alle nennenswerten Änderungen an Listrix werden in dieser Datei festgehalten.

Das Format basiert auf [Keep a Changelog](https://keepachangelog.com/de/1.1.0/), und dieses Projekt folgt
[Semantic Versioning](https://semver.org/lang/de/).

## [Unreleased]

## [0.1.0] - 2026-12-03

<!-- Datum = Stand des Inhalts. Beim Setzen des Tags v0.1.0 auf das tatsächliche Veröffentlichungsdatum anpassen. -->

Erste Version.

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
- **Räume:** Raumcode, QR-Code, optionale PIN, Sperren, Zuschauer- und Präsentationslinks (widerrufbar), späte
  Beitritte, Wiederverbindung, Neustart des Spiels im selben Raum, Spielhistorie.
- **Fragensets:** Editor, Entwürfe und veröffentlichte Versionen, Sichtbarkeit privat oder instanzweit, Duplizieren,
  Archivieren, Import und Export als JSON (`listrix.question-set`, Version 1) und CSV, fünf mitgelieferte Sets.
- **KI-Unterstützung:** Prompt „Mit KI erstellen“ zum Kopieren, persönliche API-Tokens (`lxp_…`) mit Scopes und die
  versionierte Fragenset-API `/api/v1` mit OpenAPI-3.1-Beschreibung und JSON Schema. Listrix ruft selbst keine KI auf.
- **Oberfläche:** Regiepult mit Tastenkürzeln, mobile Spieleransicht mit privater Antwortliste, Präsentation für
  Beamer und OBS (16:9, transparenter Hintergrund, ausblendbare Elemente), Zuschauer, Verwaltung; Deutsch und
  Englisch, helles und dunkles Theme.
- **Marke:** Logo, Bildmarke, Icons und Social-Preview, deterministisch erzeugt (`pnpm brand`); Designsystem.
- **Betrieb:** Docker-Image (Node 26, Alpine, nicht-root, schreibgeschützt), Compose-Stack mit PostgreSQL 19,
  getrennter Migrationsdienst und Datenbankrollen, Backup-, Prüf- und Restore-Skripte (Bash und PowerShell).
- **Projekt:** CI- und Release-Workflows (Multi-Arch-Image für die GitHub Container Registry mit SBOM und
  Provenance), CodeQL, Dependabot, Issue- und PR-Vorlagen, Dokumentation, Lizenz- und Drittanbieterhinweise.

[Unreleased]: https://github.com/KronigDev/listrix/compare/v0.1.0...HEAD
[0.1.0]: https://github.com/KronigDev/listrix/releases/tag/v0.1.0
