# LISTRIX – Vollständiger Entwicklungsauftrag

## 1. Auftrag und Verantwortlichkeit

Du agierst als erfahrener Senior Full-Stack Engineer, Software Architect, Product Designer, UI/UX Designer, Security Engineer, DevOps Engineer und QA Engineer.

Deine Aufgabe ist die vollständige Planung, Entwicklung, Implementierung, Prüfung und Bereitstellung einer produktionsreifen, selbst gehosteten Open-Source-Multiplayer-Quizplattform namens **Listrix**.

**Projektname:** Listrix

**Tagline:** Think. List. Win.

Das Spielprinzip orientiert sich am PietSmiet-Format Listencheck, wird jedoch als eigenständiges, erweitertes digitales Spiel mit eigener Marke, eigener Benutzeroberfläche und eigenem Regelwerk umgesetzt.

Das Ergebnis muss sich wie ein professionelles, ausgereiftes SaaS-Produkt anfühlen. Es darf nicht wie ein generischer KI-Prototyp, eine unfertige Demo oder ein einfaches Hobbyprojekt aussehen.

Entwickle eine tatsächlich funktionierende Anwendung und nicht lediglich ein Konzept.

Du bist für die vollständige Umsetzung verantwortlich, einschließlich:

- Architektur
- Frontend
- Backend
- PostgreSQL-Datenbank
- Echtzeitkommunikation
- Game Engine
- Benutzerverwaltung
- Sicherheit
- Branding
- Designsystem
- Docker-Deployment
- Automatisierte Tests
- Qualitätssicherung
- Dokumentation
- Open-Source-Vorbereitung

Arbeite eigenständig und strukturiert. Triff sinnvolle technische Entscheidungen selbst, sofern sie nicht mit den verbindlichen Anforderungen kollidieren.

Frage nur nach, wenn eine Entscheidung tatsächlich nicht sinnvoll eigenständig getroffen werden kann, sicherheitskritisch ist oder irreversible Änderungen erfordert.

Beende deine Arbeit nicht nach der Erstellung eines Plans. Setze den Plan vollständig um.

---

## 2. Verbindliche Agent Skills

Nutze zwingend folgende Skills:

### Superpowers

Repository:

https://github.com/obra/superpowers

Verwende Superpowers insbesondere für:

- Brainstorming
- Anforderungsanalyse
- Architekturplanung
- Systematische Implementierungsplanung
- Test Driven Development
- Subagent Driven Development
- Systematisches Debugging
- Code Reviews
- Verifikation vor Abschluss
- Strukturierte Entwicklungsprozesse

### Taste Skill

Repository:

https://github.com/Leonxlnx/taste-skill

Verwende Taste insbesondere für:

- Hochwertiges UI-Design
- Professionelle visuelle Hierarchie
- Vermeidung generischer KI-Designs
- Typografie
- Abstände
- Komposition
- Visuelle Konsistenz
- Produktidentität

### Emil Kowalski Skills

Repository:

https://github.com/emilkowalski/skills

Verwende die verfügbaren Skills insbesondere für:

- Design Engineering
- Mikrointeraktionen
- Animationen
- Responsiveness
- Interaktionsgestaltung
- Natürliches Bewegungsverhalten
- Polishing der Benutzeroberfläche
- Hochwertige Komponenten

### Impeccable

Repository:

https://github.com/pbakaus/impeccable

Verwende Impeccable insbesondere für:

- Design-Audits
- Accessibility-Audits
- UI-Kritik
- Visuelle Optimierung
- Design-Hardening
- Konsistenzprüfungen
- Responsive Optimierung
- Abschließendes Polishing

### Verwendung der Skills

Prüfe zunächst, welche Skills bereits installiert sind.

Lies die jeweiligen SKILL.md-Dateien vollständig und beachte die enthaltenen Anweisungen.

Falls Skills fehlen, prüfe die offiziellen Installationsanleitungen und installiere sie, sofern die Umgebung und Berechtigungen dies erlauben.

Prüfe externe Installationsskripte vor ihrer Ausführung. Führe keine unüberprüften Skripte blind aus.

Prüfe, ob die genannten Repository-Adressen noch aktuell sind.

Nutze die Skills aktiv während der Entwicklung und nicht nur als dekorative Referenzen.

Dokumentiere, welche Skills tatsächlich verwendet wurden.

Falls ein Skill nicht verfügbar ist, dokumentiere den Grund und nutze geeignete Alternativen.

Verwende verfügbare Subagents für unabhängige Aufgaben, sofern dies sinnvoll ist.

Nutze Playwright beziehungsweise verfügbare Browser-Tools, um die tatsächliche Anwendung visuell und funktional zu überprüfen.

Erstelle eine AGENTS.md mit verbindlichen Projektstandards.

---

## 3. Lokales Projektverzeichnis

Erstelle das gesamte Projekt im persönlichen Dokumentenverzeichnis des aktuellen Benutzers unter:

`Dokumente/Programmierzeugs/Listrix`

Ermittle das tatsächliche Dokumentenverzeichnis anhand des Betriebssystems und der Benutzerumgebung.

Mögliche Pfade:

Windows:

`%USERPROFILE%\Documents\Programmierzeugs\Listrix`

Linux:

`~/Dokumente/Programmierzeugs/Listrix`

oder:

`~/Documents/Programmierzeugs/Listrix`

macOS:

`~/Documents/Programmierzeugs/Listrix`

Berücksichtige lokalisierte Dokumentenverzeichnisse und mögliche OneDrive-Umleitungen.

Nutze das tatsächlich vorhandene Dokumentenverzeichnis.

Erstelle fehlende Unterordner.

Initialisiere innerhalb des Listrix-Verzeichnisses ein eigenständiges Git-Repository.

Alle Projektdateien müssen innerhalb dieses Verzeichnisses liegen:

- Quellcode
- Tests
- Docker-Konfiguration
- Dokumentation
- Datenbankmigrationen
- Branding-Assets
- Entwicklungswerkzeuge
- Build-Konfiguration
- Projektbezogene Agent-Anweisungen

Verändere keine anderen Projekte.

Überschreibe keine bestehenden Dateien ohne ausdrückliche Zustimmung.

Falls das Verzeichnis bereits existiert, untersuche dessen Inhalt und arbeite nur dann darin weiter, wenn keine unbeabsichtigten Datenverluste entstehen können.

Falls der Sandbox-Zugriff auf das Dokumentenverzeichnis eingeschränkt ist, fordere ausschließlich die dafür notwendige Berechtigung an.

Verwende keine unnötigen globalen Systemänderungen.

Die lokale Entwicklungsumgebung darf Windows, Linux oder macOS sein.

Die produktive Anwendung muss vollständig unter Linux mittels Docker Compose betrieben werden können.

---

## 4. Produktvision

Listrix ist eine moderne, browserbasierte Multiplayer-Quizplattform für:

- Freundesgruppen
- Private Spieleabende
- Discord-Communities
- Streamer
- Livestreams
- Community-Events
- Quizveranstaltungen
- Vereine
- Selbst gehostete Gaming-Communities

Ein Moderator erstellt einen Spielraum, wählt ein Fragenset und lädt Teilnehmer über einen Link, QR-Code oder Raumcode ein.

Die Teilnehmer spielen über ihre eigenen Endgeräte.

Der Moderator steuert die gesamte Show über eine professionelle Regieoberfläche.

Die Spieler erhalten eine Überlegungsphase, in der sie private Antwortlisten vorbereiten können.

Anschließend werden die Antworten nach den festgelegten Spielregeln abgegeben und vom Moderator bewertet.

Alle relevanten Informationen werden in Echtzeit synchronisiert.

Die Anwendung muss auch bei einem gemeinsamen Discord-Gespräch oder einer mündlich moderierten Veranstaltung problemlos funktionieren.

Die Standardoberflächensprache ist Deutsch.

Die Architektur muss eine spätere Internationalisierung ermöglichen. Implementiere nach Möglichkeit direkt eine deutsche und englische Sprachversion.

Listrix ist vollständig selbst gehostet und besitzt keine künstlichen Funktionsbeschränkungen, Abonnements, Premium-Stufen oder Paywalls.

Der Begriff SaaS bezieht sich ausschließlich auf die professionelle Produktqualität, Bedienbarkeit und visuelle Gestaltung.

---

## 5. Open Source und Lizenzierung

Listrix wird als vollständig quelloffenes Projekt unter der MIT-Lizenz veröffentlicht.

SPDX-License-Identifier: MIT

Die Lizenz soll anderen Personen ermöglichen:

- Listrix kostenlos zu verwenden.
- Listrix selbst zu hosten.
- Den Quellcode einzusehen.
- Den Quellcode zu verändern.
- Eigene Forks zu erstellen.
- Eigene Versionen zu veröffentlichen.
- Listrix kommerziell zu verwenden.
- Listrix weiterzuverkaufen.
- Eigene Erweiterungen zu entwickeln.
- Listrix in andere Projekte zu integrieren.
- Modifizierte Versionen unter Beachtung der Lizenzbedingungen weiterzugeben.
- Geschlossene Weiterentwicklungen zu erstellen, soweit die Lizenz dies erlaubt.

Voraussetzung ist, dass der ursprüngliche Copyright-Hinweis und der Lizenztext entsprechend den Bedingungen der MIT-Lizenz erhalten bleiben.

Verwende den vollständigen, unveränderten offiziellen MIT-Lizenztext.

Copyright:

Copyright (c) 2026 [NAME DES URSPRÜNGLICHEN ENTWICKLERS]

Ermittle den gewünschten Namen des Rechteinhabers gegebenenfalls anhand der lokalen Git-Konfiguration.

Verwende die Git-Identität nur als Vorschlag, nicht als ungeprüften Nachweis der Rechteinhaberschaft.

Falls keine eindeutige Identität vorliegt, verwende einen klar gekennzeichneten Platzhalter und weise in der Abschlussdokumentation darauf hin.

Erfinde keinen Namen und keine Autoren-URL.

Erstelle:

- LICENSE
- NOTICE.md
- AUTHORS.md
- CONTRIBUTING.md
- CODE_OF_CONDUCT.md
- SECURITY.md
- THIRD_PARTY_LICENSES.md

Beachte die Lizenzbedingungen aller Abhängigkeiten, Medien, Schriftarten und sonstigen eingebundenen Komponenten.

Verwende keine urheberrechtlich problematischen oder ungeprüften Assets.

### Projektzuordnung

Integriere eine dezente, professionelle Projektzuordnung in die Benutzeroberfläche.

Beispielsweise:

„Listrix · Open Source“

„Originally created by [AUTHOR]“

Zusätzlich:

- Link zum offiziellen Repository
- Link zur MIT-Lizenz
- Versionsnummer
- Über-Listrix-Dialog
- Open-Source-Danksagungen

Hinterlege eine konfigurierbare Autoren- und Projekt-URL.

Die MIT-Lizenz verpflichtet nicht zu einer dauerhaft sichtbaren Namensnennung in der Benutzeroberfläche. Stelle dies korrekt dar.

Implementiere keine technischen Sperren gegen Änderungen oder das Entfernen des Brandings.

Keine Lizenzserver, Aktivierungsschlüssel, Paywalls oder verpflichtenden Online-Abfragen.

Alle Funktionen stehen allen Betreibern uneingeschränkt zur Verfügung.

---

## 6. Branding und Logo

Der offizielle Projektname lautet Listrix.

Verwende diesen Namen konsistent in der gesamten Anwendung, Dokumentation und technischen Infrastruktur.

Bevorzuge für technische Namen die Kleinschreibung `listrix`.

Prüfe vor einer öffentlichen Veröffentlichung, ob relevante Namens- oder Markenkonflikte bestehen.

Erstelle ein eigenständiges, professionelles Logo als echtes SVG.

### Logo-Konzept

Das Logo besteht aus:

- Drei übereinanderliegenden horizontalen Balken als Symbol einer Antwortliste.
- Einem integrierten Häkchen im unteren Balken.
- Drei kleinen, nach oben gerichteten Strahlen oberhalb der Liste.
- Einer kräftigen, geometrischen und modernen Wortmarke mit dem Schriftzug „Listrix“.
- Einer elektrischen blauen Akzentfarbe.

Die Strahlen symbolisieren einen Quizshow-Moment beziehungsweise das Aufdecken einer richtigen Antwort.

Das Logo soll minimalistisch, hochwertig, prägnant und professionell wirken.

Es soll sowohl zu einer modernen SaaS-Anwendung als auch zu einer Multiplayer-Quizplattform passen.

Falls ein Referenzbild vorliegt, verwende es als visuelle Orientierung.

Falls kein Referenzbild vorliegt, erstelle das Logo eigenständig anhand dieser Beschreibung.

### Vorläufige Markenfarben

- Primary Blue: #0055FF
- Dark Background: #0B0D10
- Dark Surface: #15181D
- Light Background: #F8FAFC
- Light Text: #F8FAFC
- Dark Text: #111827

Die Farben dürfen im Rahmen eines konsistenten, barrierearmen Designsystems gezielt optimiert werden.

### SVG-Anforderungen

Erstelle echte Vektorgrafiken aus SVG-Pfaden und geometrischen Elementen.

Bette keine Rastergrafik, Base64-PNG oder sonstige Bitmap in SVG-Dateien ein.

Die Wortmarke soll als echte Vektorpfade vorliegen, sodass das Logo unabhängig von installierten Schriftarten dargestellt werden kann.

Verwende ausschließlich geeignete, rechtlich nutzbare Schriftgrundlagen.

Das Logo muss beliebig skalierbar sein und auch auf hochauflösenden Displays scharf dargestellt werden.

Erstelle mindestens:

- logo.svg
- logo-light.svg
- logo-dark.svg
- logo-monochrome.svg
- icon.svg
- favicon.svg
- favicon.ico
- apple-touch-icon.png
- icon-192.png
- icon-512.png
- social-preview.png

Speichere die ursprünglichen Branding-Assets zentral unter:

`assets/brand/`

Stelle die benötigten Dateien über die Webanwendung bereit.

Optimiere die SVG-Dateien ohne sichtbaren Qualitätsverlust.

Achte darauf, dass die Bildmarke sowohl als kleines Favicon als auch auf einem großen Präsentationsbildschirm hochwertig aussieht.

Erstelle eine BRAND.md mit:

- Logo-Varianten
- Farbpalette
- Typografie
- Schutzabständen
- Größenempfehlungen
- Verwendung auf hellen und dunklen Hintergründen
- Gestaltungsrichtlinien

Nutze Taste, Emil Kowalski und Impeccable zur gestalterischen Optimierung.

Verwende keine PietSmiet-Logos, Markenassets oder kopierten Designelemente.

Listrix ist ein unabhängiges Projekt.

---

## 7. Verbindliche technische Anforderungen

Die Anwendung muss:

- Vollständig selbst gehostet sein.
- Unter Linux laufen.
- Mittels Docker Compose installierbar sein.
- Eine eigene PostgreSQL-Datenbank besitzen.
- Ohne externe Cloud-Dienste funktionieren.
- Echtzeit-Multiplayer unterstützen.
- Mehrere parallele Spielräume unterstützen.
- Responsive sein.
- Sicher und wartbar aufgebaut sein.
- Persistente Daten zuverlässig speichern.
- Automatisierte Tests besitzen.
- Vollständig quelloffen sein.

Nach erfolgreicher Installation muss der normale Spielbetrieb auch in einem lokalen Netzwerk ohne Internetverbindung funktionieren.

Es darf keine verpflichtende Abhängigkeit von folgenden Diensten geben:

- Externe Authentifizierungsanbieter
- Externe Datenbanken
- Externe APIs
- Externe KI-Dienste
- Externe Schriftarten-CDNs
- Externe JavaScript-CDNs
- Externe Tracking-Dienste
- Kostenpflichtige SaaS-Dienste
- Cloudbasierte WebSocket-Dienste
- Externe Lizenzserver

Alle für den Spielbetrieb notwendigen Komponenten werden lokal bereitgestellt.

---

## 8. PostgreSQL – verpflichtende Datenbank

PostgreSQL ist die einzige zugelassene produktive Datenbank.

Diese Entscheidung ist verbindlich und darf nicht eigenständig durch andere Datenbanktechnologien ersetzt werden.

Verwende eine echte, vollständig selbst gehostete relationale PostgreSQL-Datenbank in einem eigenen Docker-Container.

Keine externe Datenbank.

Keine Managed Database.

Keine Cloud-Datenbank.

Keine SQLite-Datenbank.

### Ausdrücklich nicht erlaubt

- SQLite
- LibSQL
- Turso
- Supabase
- Firebase
- MongoDB
- Neon
- Externe Managed-Datenbanken
- Cloudbasierte Datenbankdienste
- JSON-Dateien als produktive Datenbank
- In-Memory-Datenbanken als Ersatz für persistente Speicherung
- Proprietäre Backend-as-a-Service-Anbieter

### PostgreSQL-Anforderungen

Verwende:

- Eine aktuelle, stabile und unterstützte PostgreSQL-Version
- Das offizielle PostgreSQL-Container-Image
- Eine festgelegte und dokumentierte Versionsstrategie
- Persistente Docker-Volumes
- Relationale Datenbankstrukturen
- Foreign Keys
- Unique Constraints
- Check Constraints
- Geeignete Indizes
- ACID-Transaktionen
- Connection Pooling
- Datenbankmigrationen
- Datenbank-Healthchecks
- Automatisierte Seed-Daten
- Sichere Zugangsdaten
- Separate Datenbankberechtigungen
- Einen eingeschränkten Runtime-Datenbankbenutzer
- Angemessene Timeouts
- Dokumentierte Upgrade-Verfahren

Die Datenbank darf standardmäßig keinen öffentlich erreichbaren Host-Port besitzen.

Die Datenbank darf ausschließlich über das vorgesehene interne Docker-Netzwerk erreichbar sein.

Implementiere:

- Backup mittels pg_dump
- Wiederherstellung mittels pg_restore beziehungsweise psql
- Dokumentierte Wiederherstellungsverfahren
- Konfigurierbare Datenaufbewahrung
- Datenbankintegritätstests
- Sichere Migrationen bei Anwendungsupdates

Nutze PostgreSQL auch für Integrations- und End-to-End-Tests.

Verwende dafür isolierte PostgreSQL-Testdatenbanken oder temporäre PostgreSQL-Testcontainer.

SQLite darf auch für diese Tests nicht als Ersatz verwendet werden.

Reine Unit-Tests der unabhängig implementierten Game Engine dürfen ohne Datenbank ausgeführt werden.

### Persistenz

Sämtliche persistenten Anwendungsdaten müssen in PostgreSQL gespeichert werden.

Insbesondere:

- Benutzer
- Rollen
- Sessions
- Fragensets
- Fragen
- Lösungen
- Antwortaliasse
- Spielräume
- Spielkonfigurationen
- Teilnehmer
- Private Antwortlisten
- Aktuelle Spielzustände
- Timerzustände
- Punktebuchungen
- Spielereignisse
- Spielhistorie
- Systemeinstellungen

In-Memory-Caches sind ausschließlich als ergänzende, jederzeit rekonstruierbare Performance-Optimierung erlaubt.

Ein Neustart des Anwendungscontainers darf niemals zum unbeabsichtigten Verlust persistenter Spiel- oder Benutzerdaten führen.

---

## 9. Bevorzugter Technologie-Stack

Verwende eine moderne, vollständig typisierte und wartbare Architektur.

Bevorzugter Stack:

### Frontend

- TypeScript mit Strict Mode
- React
- Vite
- Tailwind CSS
- Radix UI oder geeignete shadcn/ui-Komponenten als technische Grundlage
- Motion für hochwertige, gezielte Animationen
- Eine konsistente Icon-Bibliothek
- Geeignete Form- und Datenvalidierung

### Backend

- Node.js in einer unterstützten LTS-Version
- TypeScript
- Fastify
- Socket.IO
- Zod oder eine geeignete gemeinsame Schemavalidierung
- PostgreSQL
- Drizzle ORM oder eine begründet gewählte gleichwertige Alternative

### Entwicklungswerkzeuge

- pnpm Workspaces
- ESLint
- Prettier
- Vitest
- Playwright
- Docker
- Docker Compose

Verwende aktuelle, stabile und miteinander kompatible Versionen.

Prüfe die tatsächliche Kompatibilität der Abhängigkeiten.

Fixiere Abhängigkeiten über Lockfiles.

Verwende keine veralteten, ungewarteten oder unnötig komplexen Bibliotheken.

Begründete Abweichungen vom bevorzugten Technologie-Stack sind zulässig, wenn sie Sicherheit, Wartbarkeit oder Zuverlässigkeit verbessern.

PostgreSQL ist nicht verhandelbar.

### Architekturprinzipien

- Modularer Monolith statt unnötiger Microservices.
- Klare Trennung von Präsentation, Geschäftslogik, Datenhaltung und Transportebene.
- Zentral implementierte und unabhängig testbare Game Engine.
- Gemeinsame Typen und Validierungsschemas.
- Keine doppelte Spiellogik in Frontend und Backend.
- Server als einzige autoritative Instanz.
- Keine unnötigen Abstraktionen.
- Keine übermäßige Architekturkomplexität.
- Kein Redis, sofern kein tatsächlicher Bedarf besteht.

### Bevorzugte Projektstruktur

- apps/web
- apps/server
- packages/game-engine
- packages/shared
- packages/ui
- packages/config
- assets/brand
- tests/e2e
- docker
- scripts
- docs

Passe die Struktur begründet an, falls eine bessere Lösung existiert.

---

## 10. Benutzerrollen

### Instanzadministrator

Der Instanzadministrator verwaltet die gesamte Installation.

Funktionen:

- Moderatorkonten erstellen
- Moderatorkonten bearbeiten
- Moderatorkonten deaktivieren
- Rollen verwalten
- Gemeinsame Fragensets verwalten
- Aktive Räume einsehen
- Verwaiste Räume beenden
- Systemeinstellungen ändern
- Datenaufbewahrung konfigurieren
- Systemzustand prüfen
- Speicherverbrauch einsehen
- Spielhistorie verwalten

Administratoren erhalten keine unnötige Einsicht in private Spielerdaten.

### Moderator / Host

Der Moderator besitzt die vollständige Kontrolle über das jeweilige Spiel.

Funktionen:

- Räume erstellen
- Räume konfigurieren
- Fragensets auswählen
- Eigene Fragensets erstellen
- Teilnehmer einladen
- Spielerreihenfolge bestimmen
- Spielphasen steuern
- Timer steuern
- Antworten bewerten
- Punkte vergeben
- Punkte korrigieren
- Lösungen aufdecken
- Spielaktionen rückgängig machen
- Spieler entfernen
- Spieler aussetzen lassen
- Runden überspringen
- Spiele pausieren
- Spiele beenden
- Präsentationsansicht steuern

### Spieler

Spieler benötigen kein Benutzerkonto und keine E-Mail-Adresse.

Funktionen:

- Beitritt über Raumcode oder Einladungslink
- Auswahl eines Anzeigenamens
- Optionaler lokal generierter Avatar
- Bereitschaft signalisieren
- Private Antwortlisten erstellen
- Antworten abgeben
- Passen
- Eigene Punkte einsehen
- Spielstand verfolgen
- Automatische Wiederverbindung nach Verbindungsverlust

### Zuschauer

Optionaler schreibgeschützter Zugang.

Zuschauer besitzen keine Möglichkeit, Spielaktionen auszuführen.

Sie dürfen keine privaten Notizen oder geheimen Lösungen einsehen.

### Präsentationsmodus

Eine eigenständige Ansicht für:

- OBS
- Livestreams
- Fernseher
- Beamer
- Große Bildschirme

Die Präsentationsansicht enthält ausschließlich öffentlich freigegebene Spielinformationen.

Sie darf niemals Moderationswerkzeuge, private Notizen oder geheime Lösungen enthalten.

---

## 11. Authentifizierung und Instanzinitialisierung

Implementiere eine sichere Authentifizierung für Administratoren und Moderatoren.

Spieler benötigen keine regulären Benutzerkonten.

Sie erhalten geschützte, raumgebundene Teilnehmersitzungen.

### Erster Start

Implementiere einen sicheren Bootstrap-Mechanismus zur Erstellung des ersten Administratorkontos.

Verwende beispielsweise einen lokalen CLI-Befehl oder einen kryptografisch sicheren einmaligen Setup-Token.

Verhindere, dass ein unautorisierter Besucher eine öffentlich erreichbare, noch nicht konfigurierte Instanz übernehmen kann.

Keine Standardpasswörter.

Keine fest hinterlegten Zugangsdaten.

Kein automatisch aktiviertes öffentliches Administratorkonto.

Implementiere:

- Sichere Anmeldung
- Abmeldung
- Passwortänderung
- Geschützte Passwortzurücksetzung durch den Administrator
- Sitzungsverwaltung
- Sitzungsablauf
- Session-Rotation
- Widerruf von Sitzungen
- Sichere Passwortspeicherung mit Argon2id oder einer etablierten Alternative

Ein Raumcode darf niemals Moderatorrechte gewähren.

---

## 12. Lobby- und Raumsystem

Implementiere ein vollständiges Raumsystem.

Der Moderator kann einen neuen Spielraum erstellen und individuell konfigurieren.

### Raumkonfiguration

- Raumname
- Fragenset
- Anzahl der Runden
- Maximale Spieleranzahl
- Überlegungszeit
- Antwortzeit pro Spieler
- Spielmodus
- Punktevergabe
- Strafpunkte
- Reihenfolge der Spieler
- Zuschauerzugang
- Optionaler Raum-PIN
- Sichtbarkeit
- Erlaubnis für verspäteten Beitritt
- Automatische oder manuelle Timerbehandlung
- Verhalten bei Verbindungsverlust
- Verhalten bei falschen Antworten
- Verhalten bei doppelten Antworten
- Gleichstandsbehandlung

Standardmäßig 2–12 Spieler pro Raum.

Die maximale Kapazität soll durch den Betreiber konfigurierbar sein.

### Jeder Raum besitzt

- Eine intern eindeutige ID
- Einen kurzen, gut lesbaren Raumcode
- Einen Einladungslink
- Einen lokal generierten QR-Code
- Einen geschützten Moderatorzugang
- Einen optionalen Zuschauerzugang
- Einen separaten Präsentationslink

Beispielhafte URL-Struktur:

- `/join`
- `/join/ABCD12`
- `/host/rooms/:id`
- `/play/:code`
- `/spectate/:token`
- `/display/:token`

Verwende sichere, nicht erratbare Tokens, wo erforderlich.

### Lobby

Zeige:

- Raumname
- Raumcode
- Einladungslink
- QR-Code
- Teilnehmer
- Avatare
- Verbindungsstatus
- Bereitschaft
- Spielerreihenfolge
- Gewähltes Fragenset
- Spielregeln

Der Moderator kann:

- Spieler verschieben
- Spieler entfernen
- Spieler umbenennen
- Teilnehmerplätze verwalten
- Startreihenfolge ändern
- Den Raum sperren
- Einladungen widerrufen
- Das Spiel starten

Mehrere voneinander isolierte Spielräume müssen gleichzeitig betrieben werden können.

---

## 13. Spielkonzept

Listrix ist ein listenbasiertes Multiplayer-Wissensquiz.

Jede Spielrunde besteht aus einer Fragestellung mit einer vorher festgelegten Liste gültiger Antworten.

Beispiel:

„Nenne alle 16 deutschen Bundesländer.“

Oder:

„Nenne die 10 flächenmäßig größten Länder der Welt.“

Die vollständige Lösungsliste ist ausschließlich dem Moderator bekannt.

Die Spieler versuchen, möglichst viele richtige und noch nicht genannte Antworten zu finden.

Es wird zwischen einer gemeinsamen Überlegungsphase und der eigentlichen Antwortphase unterschieden.

Der Moderator besitzt jederzeit die Kontrolle über den Spielablauf.

---

## 14. Game State Machine

Implementiere eine explizite, serverseitig kontrollierte und unabhängig testbare State Machine.

Mindestens folgende Zustände:

- Lobby
- Rundenvorbereitung
- Rundeneinführung
- Überlegungsphase
- Überlegungsphase beendet
- Spielerauswahl
- Antwortphase
- Antwort eingereicht
- Antwortbewertung
- Rundenauflösung
- Zwischenstand
- Spielende
- Pausiert
- Abgebrochen

Definiere sämtliche zulässigen Zustandsübergänge.

Ungültige Übergänge müssen serverseitig verhindert werden.

Jeder Zustandsübergang muss rollenabhängig autorisiert werden.

Eine Pause muss den vorherigen Spielzustand und die verbleibende Zeit zuverlässig erhalten.

Verwende eine eindeutige Zustandsversion pro Spielraum.

Client-Aktionen müssen eine eindeutige Aktions-ID besitzen und gegen den aktuellen Zustand geprüft werden.

Der Client darf niemals eigenständig den autoritativen Spielzustand verändern.

Dokumentiere die State Machine einschließlich ihrer Übergänge und Fehlerfälle.

---

## 15. Spielablauf und Regeln

### Phase 1: Rundeneinführung

Der Moderator startet eine neue Runde.

Die Spieler sehen:

- Fragestellung
- Kategorie
- Rundennummer
- Optionale Hinweise
- Anzahl gesuchter Antworten, sofern aktiviert
- Verfügbare Überlegungszeit

Die Lösungen bleiben vollständig verborgen.

Der Moderator kann die Frage zunächst erklären und anschließend die Überlegungszeit starten.

### Phase 2: Überlegungsphase

Alle Spieler erhalten gleichzeitig Zeit, um mögliche Antworten zu sammeln.

Standardwert: 60 Sekunden.

Konfigurierbar zwischen 10 Sekunden und 10 Minuten sowie unbegrenzt.

Jeder Spieler erhält eine private digitale Antwortliste.

Funktionen der Liste:

- Neue Einträge hinzufügen
- Einträge bearbeiten
- Einträge löschen
- Einträge umsortieren
- Drag-and-drop
- Mehrere Antworten gleichzeitig einfügen
- Einträge per Enter hinzufügen
- Einträge als bereits verwendet markieren
- Automatische Speicherung
- Wiederherstellung nach Reload
- Wiederherstellung nach Reconnect
- Fertig-Schaltfläche
- Vollständige Tastaturbedienung

Implementiere eine besonders hochwertige und schnelle Eingabeerfahrung.

Der Spieler soll ohne unnötige Klicks möglichst viele Antworten sammeln können.

Die private Liste wird geschützt in PostgreSQL gespeichert.

Private Antwortlisten dürfen niemals für andere Spieler, Zuschauer oder Präsentationsclients abrufbar sein.

Auch der Moderator sieht standardmäßig nicht den Inhalt privater Antwortlisten.

Er sieht lediglich:

- Wer noch überlegt
- Wer bereits fertig ist
- Verbindungsstatus
- Verbleibende Überlegungszeit

Wenn alle Spieler fertig sind, kann die Phase vorzeitig beendet werden.

Optional kann der Raum so konfiguriert werden, dass die Phase automatisch endet, sobald alle Spieler fertig sind.

Der Moderator kann den Timer jederzeit:

- Starten
- Pausieren
- Fortsetzen
- Verlängern
- Verkürzen
- Zurücksetzen
- Vorzeitig beenden

Nach Ende der Überlegungsphase werden die Antwortlisten standardmäßig für neue Einträge und Bearbeitungen gesperrt.

Die Spieler können ihre zuvor erstellten Einträge weiterhin sehen und für Antworten verwenden.

Die Sperre ist konfigurierbar.

Erzwinge die Sperre serverseitig.

### Phase 3: Spielerreihenfolge

Die Reihenfolge wird durch den Moderator festgelegt.

Mögliche Optionen:

- Manuelle Reihenfolge
- Zufällige Reihenfolge
- Reihenfolge des Beitritts
- Rotierender Startspieler pro Runde
- Punktestandbasierte Reihenfolge

Der Moderator kann jederzeit einen anderen Spieler auswählen.

### Phase 4: Antwortphase

Jeweils ein Spieler ist aktiv.

Dieser kann:

- Eine Antwort aus seiner privaten Liste auswählen.
- Je nach Konfiguration eine Antwort manuell eingeben.
- Seine Antwort verbindlich abgeben.
- Passen.

Alternativ kann der Moderator eine mündlich über Discord oder vor Ort genannte Antwort selbst erfassen.

Abgegebene Antworten erscheinen im Moderationsbereich zur Prüfung.

Der Moderator erhält Vorschläge für passende Lösungen.

Er entscheidet grundsätzlich selbst über deren Gültigkeit.

Die Standardantwortzeit beträgt 30 Sekunden.

Die Antwortzeit ist konfigurierbar und kann deaktiviert werden.

### Richtige Antwort

- Der entsprechende Eintrag der Lösungsliste wird öffentlich aufgedeckt.
- Der Spieler erhält die vorgesehenen Punkte.
- Der Eintrag kann nicht erneut gewertet werden.
- Im klassischen Spielmodus bleibt der Spieler aktiv.
- Der Antworttimer wird für den nächsten Versuch zurückgesetzt.
- Der verwendete private Listeneintrag wird entsprechend markiert.

### Falsche Antwort

- Die Antwort wird als falsch gewertet.
- Standardmäßig werden keine Strafpunkte vergeben.
- Das Spielrecht wechselt zum nächsten Spieler.
- Optional können Strafpunkte oder zusätzliche Fehlversuche konfiguriert werden.

### Bereits genannte Antwort

- Keine erneute Punktevergabe
- Deutlicher Hinweis auf das Duplikat
- Standardmäßig Spielerwechsel
- Optional erneuter Versuch

### Passen

Der aktuelle Zug endet.

Der nächste Spieler ist an der Reihe.

### Zeitüberschreitung

Standardmäßig endet der aktuelle Zug.

Der nächste Spieler ist an der Reihe.

Der Moderator kann automatische oder manuelle Behandlung von Zeitüberschreitungen konfigurieren.

### Ende einer Runde

Eine Runde endet, wenn:

- Alle Antworten gefunden wurden.
- Alle verbleibenden Spieler seit der letzten richtigen Antwort einmal erfolglos waren oder gepasst haben.
- Ein konfiguriertes Rundenlimit erreicht wurde.
- Der Moderator die Runde manuell beendet.

Anschließend kann der Moderator die verbliebenen Lösungen einzeln oder gesammelt aufdecken.

Diese Restantworten bringen standardmäßig keine Punkte.

Danach erscheint ein Zwischenstand.

### Spielende

Nach Abschluss aller Runden wird die Ergebnisansicht dargestellt.

Sie enthält:

- Gewinner
- Rangliste
- Gesamtpunkte
- Punkte pro Runde
- Anzahl richtiger Antworten
- Anzahl falscher Antworten
- Erfolgsquote
- Optionales Stechen bei Gleichstand
- Möglichkeit zum Neustart mit derselben Gruppe
- Möglichkeit zum Wechsel des Fragensets

Die abgeschlossenen Spielergebnisse werden entsprechend den Datenaufbewahrungseinstellungen gespeichert.

---

## 16. Spielmodi

Implementiere mindestens drei vollständig funktionsfähige Spielmodi.

### Klassischer Listencheck

Eine richtige Antwort ergibt standardmäßig einen Punkt.

Der Spieler bleibt aktiv, bis er falsch antwortet, passt oder seine Zeit abläuft.

### Reihum

Nach jeder Antwort wechselt der aktive Spieler.

Dies gilt unabhängig davon, ob die Antwort richtig oder falsch war.

### Ranking-Modus

Geeignet für Top-10-Listen und andere geordnete Antwortlisten.

Der Moderator kann je Antwort individuelle Punktwerte hinterlegen.

Optional können Rangpositionen unterschiedlich bewertet werden.

Nicht geordnete Listen dürfen keine künstliche Rangfolge suggerieren.

### Gemeinsame Spiellogik

Alle Modi verwenden dieselbe zentrale Game Engine, State Machine und Sicherheitsarchitektur.

Vermeide duplizierte Spiellogik.

Die Architektur soll zukünftige Spielmodi ermöglichen.

---

## 17. Moderator-Dashboard und Live-Regie

Die Moderatoransicht ist der wichtigste Teil der Anwendung.

Sie muss wie ein professionelles Live-Regiepult funktionieren.

Der Moderator soll während eines laufenden Spiels nicht zwischen zahlreichen Unterseiten wechseln müssen.

Zeige sinnvoll angeordnet:

- Aktuelle Fragestellung
- Aktuelle Runde
- Aktuelle Spielphase
- Countdown
- Vollständige geheime Lösungsliste
- Bereits aufgedeckte Antworten
- Noch offene Antworten
- Aktiven Spieler
- Spielerreihenfolge
- Eingehende Antworten
- Antwortvorschläge
- Punkte aller Spieler
- Verbindungsstatus
- Bereitschaftsstatus
- Letzte Spielaktionen
- Steuerung der Präsentationsansicht

### Moderationsfunktionen

- Runde starten
- Frage anzeigen
- Überlegungsphase starten
- Timer pausieren
- Timer fortsetzen
- Zeit hinzufügen
- Zeit verkürzen
- Timer zurücksetzen
- Überlegungsphase vorzeitig beenden
- Spieler auswählen
- Spieler überspringen
- Antwort manuell erfassen
- Antwort bestätigen
- Antwort ablehnen
- Antwort einer Lösung zuordnen
- Alternative Schreibweisen akzeptieren
- Punkte manuell korrigieren
- Aktionen rückgängig machen
- Antworten einzeln aufdecken
- Alle Antworten aufdecken
- Runde beenden
- Nächste Runde starten
- Runde wiederholen
- Frage überspringen
- Spiel pausieren
- Spiel fortsetzen
- Spiel beenden

### Bedienbarkeit

Häufige Aktionen müssen mit möglichst wenigen Klicks erreichbar sein.

Implementiere sinnvolle Tastenkürzel.

Beispielsweise:

- Enter: Ausgewählte Antwort bestätigen
- Leertaste: Timer pausieren oder fortsetzen, sofern kein Eingabefeld fokussiert ist
- Pfeiltasten: Navigation
- Escape: Dialog schließen

Zeige die verfügbaren Tastenkürzel in einer Hilfeübersicht.

Tastenkürzel dürfen sich nicht mit normaler Texteingabe überschneiden.

Destruktive Aktionen benötigen angemessene Bestätigungen.

Häufige und reversible Aktionen dürfen nicht durch unnötige Bestätigungsdialoge verlangsamt werden.

Verhindere doppelte Punktevergaben, Race Conditions und inkonsistente Zustände bei mehrfachen oder gleichzeitigen Moderatoraktionen.

---

## 18. Spieleroberfläche

Die Spieleroberfläche muss vollständig responsiv und besonders für Smartphones optimiert sein.

Sie enthält:

- Aktuelle Frage
- Aktuelle Runde
- Aktuelle Spielphase
- Countdown
- Eigene private Antwortliste
- Eigene Antwortabgabe
- Bereits gefundene Lösungen
- Eigene Punktzahl
- Rangliste
- Aktiven Spieler
- Status der eigenen Antwort
- Verbindungsstatus

Der aktive Spieler muss unmittelbar erkennen, dass er an der Reihe ist.

Nicht aktive Spieler dürfen keine unerlaubten Antworten absenden können.

Diese Einschränkung muss serverseitig durchgesetzt werden.

Vermeide unnötige Navigation während eines laufenden Spiels.

Die Oberfläche darf bei Live-Updates nicht springen.

Eingabefelder dürfen nicht unerwartet zurückgesetzt werden.

Verwende sinnvolle Fokussteuerung.

Unterstütze mobile Bildschirmtastaturen, kleine Displays und Touch-Bedienung.

Die private Liste soll auch bei einer längeren Antwortsammlung übersichtlich bleiben.

Ein Verbindungsabbruch darf nicht zum unnötigen Verlust eingegebener Antworten führen.

---

## 19. Präsentationsmodus und OBS

Erstelle einen professionellen Präsentationsmodus für große Bildschirme.

Dieser ist unabhängig von der Moderator- und Spieleroberfläche.

Geeignet für:

- OBS Browser Source
- Livestreams
- Fernseher
- Beamer
- Gemeinsame Bildschirme

Zeige abhängig von der aktuellen Spielphase:

- Listrix-Branding
- Raumname
- Aktuelle Frage
- Kategorie
- Countdown
- Aufgedeckte Lösungen
- Noch offene Antwortpositionen
- Spieler
- Aktiven Spieler
- Punkte
- Zwischenstand
- Endergebnis

Verwende gezielte, hochwertige Animationen für:

- Aufdecken richtiger Antworten
- Punkteänderungen
- Spielerwechsel
- Rundenwechsel
- Gewinnerdarstellung

Animationen dürfen den Spielablauf nicht verzögern.

Unterstütze:

- 16:9
- Fullscreen
- Unterschiedliche Bildschirmauflösungen
- Optionalen transparenten OBS-Hintergrund
- Konfigurierbare Anzeigeelemente
- Optional lokal abgespielte Soundeffekte

Soundeffekte sind standardmäßig deaktiviert und müssen rechtlich unbedenklich sein.

Die Präsentationsansicht darf keinerlei geheime Informationen erhalten.

---

## 20. Fragenset-Verwaltung

Entwickle ein vollständiges Content-Management-System für Fragen und Fragensets.

### Fragenset-Daten

- Titel
- Beschreibung
- Kategorie
- Schwierigkeitsgrad
- Autor
- Anzahl der Fragen
- Erstellungsdatum
- Änderungsdatum
- Tags
- Sichtbarkeit
- Veröffentlichungsstatus

### Fragen-Daten

- Fragestellung
- Kategorie
- Beschreibung
- Optionale Hinweise
- Quellenangabe
- Optionales Datum des Datenstands
- Optionale Überlegungszeit
- Optionale Antwortzeit
- Liste gültiger Antworten
- Alternative Schreibweisen
- Synonyme
- Individuelle Punktwerte
- Optionale Rangpositionen
- Optionale Medienreferenzen

### Funktionen

- Fragensets erstellen
- Fragensets bearbeiten
- Fragensets duplizieren
- Fragensets löschen
- Fragensets archivieren
- Fragensets durchsuchen
- Fragensets filtern
- Fragen hinzufügen
- Fragen bearbeiten
- Fragen löschen
- Fragen umsortieren
- Antworten umsortieren
- Fragenvorschau
- Speichern als Entwurf
- Veröffentlichung innerhalb der Instanz
- JSON-Import
- JSON-Export
- CSV-Import mit Vorschau
- Validierung importierter Daten
- Auswahl einzelner Fragen
- Zufällige Fragenreihenfolge

Implementiere einen hochwertigen Editor.

Der Editor soll auch größere Fragensets komfortabel verwalten können.

Unterstütze das Einfügen mehrerer Antworten aus der Zwischenablage.

Validiere doppelte Antworten und widersprüchliche Alias-Zuordnungen.

### Versionierung

Änderungen an einem Fragenset dürfen ein bereits laufendes Spiel nicht beeinflussen.

Erstelle beim Spielstart eine unveränderliche Version beziehungsweise einen Snapshot der ausgewählten Fragen.

Alle laufenden Spiele müssen unabhängig von späteren Bearbeitungen korrekt abgeschlossen werden können.

### Mitgelieferte Fragensets

Liefere mindestens fünf vollständig spielbereite Fragensets mit insgesamt mindestens 50 sorgfältig geprüften Fragen.

Beispielhafte Kategorien:

- Allgemeinwissen
- Geografie
- Deutschland
- Gaming
- Film und Fernsehen
- Wissenschaft und Natur
- Geschichte
- Sport

Bevorzuge stabile, eindeutig überprüfbare Fakten.

Hinterlege Quellen und Datenstände, wo erforderlich.

Erfinde keine Fakten oder Quellen.

Verwende keine ungeprüften oder kopierten PietSmiet-Fragensammlungen.

---

## 21. Antworterkennung

Implementiere eine robuste und nachvollziehbare Antworterkennung.

Berücksichtige:

- Groß- und Kleinschreibung
- Überflüssige Leerzeichen
- Unicode-Normalisierung
- Deutsche Umlaute
- Alternative Schreibweisen
- Synonyme
- Abkürzungen
- Konfigurierbare unscharfe Ähnlichkeitssuche
- Bereits aufgedeckte Antworten

Unscharfe Treffer dienen standardmäßig nur als Vorschläge für den Moderator.

Verhindere, dass eine zu großzügige Ähnlichkeitssuche falsche Antworten automatisch akzeptiert.

Der Moderator behält die Entscheidungshoheit.

Die vollständige Lösungsliste und nicht freigegebene Antwortaliasse dürfen vor ihrer Freigabe nicht über folgende Wege abrufbar sein:

- Spieler-APIs
- WebSocket-Nachrichten
- Client-State
- HTML-Quelltext
- JavaScript-Bundles
- Browser-Storage
- Öffentliche Caches
- Präsentationsansicht
- Zuschaueransicht

Erstelle rollenabhängige Datenmodelle beziehungsweise DTOs.

Verlasse dich niemals ausschließlich auf das visuelle Ausblenden geheimer Informationen.

---

## 22. Echtzeitkommunikation

Sämtliche spielrelevanten Informationen werden in Echtzeit synchronisiert.

Nutze Socket.IO oder eine gleichwertige begründete WebSocket-Lösung.

Synchronisiere insbesondere:

- Spielerbeitritte
- Verbindungsstatus
- Bereitschaft
- Spielphasen
- Timer
- Antwortversuche
- Antwortbewertungen
- Aufgedeckte Lösungen
- Punkte
- Spielerwechsel
- Rundenwechsel
- Pausen
- Spielende

Der Server ist die einzige autoritative Instanz.

Verwende serverseitige Zeitstempel und absolute Deadlines.

Vermeide Timer-Drift zwischen Clients.

Synchronisiere Clients bei Verbindungsaufbau und regelmäßig bei Bedarf mit der Serverzeit.

Vermeide unnötige WebSocket-Nachrichten pro Timer-Sekunde.

Implementiere:

- Automatische Wiederverbindung
- Vollständige Zustandssynchronisation nach Reconnect
- Zustandsversionierung
- Eindeutige Aktions-IDs
- Idempotente Verarbeitung
- Schutz gegen Race Conditions
- Schutz gegen doppelte Punktevergabe
- Geordnete Verarbeitung konkurrierender Aktionen
- Validierung veralteter Client-Aktionen
- Rollenabhängige Event-Payloads
- Isolation sämtlicher Räume

### Serverneustart

Persistierte Spielräume müssen wiederherstellbar sein.

Definiere eine eindeutige Wiederherstellungsstrategie für laufende Timer und unterbrochene Spielphasen.

Pausiere wiederhergestellte aktive Spiele standardmäßig, wenn ein sicherer Weiterbetrieb nicht eindeutig möglich ist.

Der Moderator kann das Spiel anschließend fortsetzen.

Private Antwortlisten, Punkte und aufgedeckte Antworten müssen erhalten bleiben.

---

## 23. Datenmodell und Datenbankarchitektur

Entwickle ein normalisiertes, nachvollziehbares relationales Datenmodell in PostgreSQL.

Berücksichtige mindestens:

- Users
- Roles
- Sessions
- QuestionSets
- QuestionSetVersions
- Questions
- Answers
- AnswerAliases
- Rooms
- RoomParticipants
- Invitations
- GameConfigurations
- GameSessions
- RoundStates
- AnswerAttempts
- PrivatePlayerNotes
- ScoreTransactions
- GameEvents
- GameHistory
- InstanceSettings

Verwende geeignete Primärschlüssel, Foreign Keys, Constraints und Indizes.

Verwende Datenbanktransaktionen für kritische Spielaktionen.

Insbesondere:

- Antwortbewertungen
- Punktebuchungen
- Spielerwechsel
- Rundenwechsel
- State Transitions
- Undo-Aktionen

Punktestände müssen aus nachvollziehbaren Buchungen abgeleitet oder zuverlässig mit ihnen konsistent gehalten werden.

Implementiere ein Ereignisprotokoll für relevante Moderationsaktionen.

Undo muss auch abhängige Zustandsänderungen berücksichtigen und darf nicht ausschließlich den Punktestand verändern.

Unterscheide reversible und nicht reversible Aktionen.

Dokumentiere die Grenzen des Undo-Systems.

Verhindere widersprüchliche Zustände bei konkurrierenden Datenbankoperationen.

Implementiere Datenbankmigrationen und automatisierte Integritätsprüfungen.

---

## 24. Design und visuelle Qualität

Entwickle eine eigenständige, hochwertige visuelle Identität.

Listrix soll visuell das Niveau professioneller moderner Produkte wie Linear, Raycast oder hochwertiger Vercel-Produkte erreichen, ohne deren Gestaltung direkt zu kopieren.

Nutze Taste, Emil Kowalski und Impeccable intensiv.

### Designprinzipien

- Präzise Typografie
- Klare Informationshierarchie
- Konsistente Abstände
- Hochwertige Farbpalette
- Gezielter Einsatz von Akzentfarben
- Konsistente Komponenten
- Funktionale visuelle Dichte
- Elegante Mikrointeraktionen
- Verständliche Animationen
- Dezente Schatten und Rahmen
- Hochwertige Icons
- Professionelle Empty States
- Aussagekräftige Ladezustände
- Verständliche Fehlermeldungen

### Vermeide ausdrücklich

- Generische KI-generierte Dashboard-Optik
- Übermäßige Verwendung von Karten
- Willkürliche Farbverläufe
- Unnötiges Glassmorphism
- Übertriebene Neonfarben
- Übermäßig abgerundete Elemente
- Beliebige Emojis als UI-Icons
- Überdimensionierte Überschriften
- Nutzlose Dekoration
- Unnötige Animationen
- Platzhaltertexte
- Nicht funktionierende Schaltflächen
- Unnötig verschachtelte Navigation
- Unübersichtliche Formulare
- Inkonsistente Abstände
- Überladene Ansichten

### Designsystem

Erstelle eine DESIGN.md.

Definiere:

- Design-Tokens
- Farbrollen
- Typografie
- Spacing-System
- Größen
- Radien
- Schatten
- Icon-System
- Komponentenvarianten
- Responsive Breakpoints
- Interaktionszustände
- Motion-Tokens
- Accessibility-Regeln

Nutze hochwertige lokal eingebundene Schriftarten mit geeigneter Lizenz.

Keine externen Schriftarten-CDNs.

### Themes

Implementiere:

- Dark Mode
- Light Mode
- Automatische Systemerkennung

Die Auswahl muss zuverlässig gespeichert werden.

Alle Ansichten müssen in beiden Themes vollständig gestaltet und getestet sein.

### Animationen

Animationen sollen schnell, natürlich und funktional sein.

Nutze Animationen gezielt für Kontext, Feedback und Zustandsübergänge.

Vermeide unnötige Layout-Animationen und Verzögerungen.

Respektiere prefers-reduced-motion.

### Accessibility

Orientiere dich an WCAG 2.2 AA.

Berücksichtige:

- Farbkontraste
- Tastaturnavigation
- Sichtbare Fokuszustände
- Semantisches HTML
- Screenreader
- Sinnvolle ARIA-Attribute
- Dialog-Fokusmanagement
- Touch-Zielgrößen
- Reduzierte Animationen
- Verständliche Fehlermeldungen
- Statusmeldungen

Verwende Farbe nicht als einziges Unterscheidungsmerkmal.

---

## 25. Benötigte Ansichten

Implementiere vollständig:

- Startseite
- Instanz-Setup
- Login
- Moderator-Dashboard
- Raum erstellen
- Raum beitreten
- Lobby
- Fragenset-Bibliothek
- Fragenset-Details
- Fragenset-Editor
- Moderationsregie
- Spieleransicht
- Zuschaueransicht
- Präsentationsansicht
- Zwischenstand
- Endergebnis
- Spielhistorie
- Benutzereinstellungen
- Instanzeinstellungen
- Benutzerverwaltung
- Instanzadministration
- Über-Listrix-Dialog
- Fehlerseiten
- Wiederverbindungsansicht

Erstelle eine eigenständige, hochwertige Startseite.

Sie soll das Projekt erklären und schnelle Einstiege zum Erstellen und Beitreten eines Spielraums bieten.

Keine erfundenen Statistiken, Nutzerzahlen, Kundenlogos oder Testimonials.

Keine Schaltflächen ohne tatsächliche Funktion.

---

## 26. Sicherheit

Sicherheit ist eine zwingende Anforderung und kein optionaler späterer Arbeitsschritt.

Orientiere dich an etablierten OWASP-Empfehlungen und relevanten Sicherheitsstandards.

Erstelle ein kompaktes Threat Model.

### Authentifizierung und Sessions

Implementiere:

- Sichere Passwortspeicherung
- Argon2id oder geeignete Alternative
- Sichere Session-Cookies
- HttpOnly
- SameSite
- Secure-Cookies bei HTTPS
- Session-Rotation
- Sitzungsablauf
- Widerruf von Sitzungen
- Schutz gegen Session Fixation

### Autorisierung

Implementiere:

- Serverseitige Rollenprüfung
- Autorisierung jeder relevanten HTTP-Aktion
- Autorisierung jeder relevanten WebSocket-Aktion
- Raumgebundene Berechtigungen
- Prüfung des aktuellen Teilnehmers
- Prüfung des aktuellen Spielzustands
- Schutz gegen IDOR
- Schutz gegen Cross-Room Data Leaks

### Allgemeine Sicherheit

Implementiere:

- CSRF-Schutz
- XSS-Schutz
- Schutz gegen SQL-Injection
- Content Security Policy
- Sichere HTTP-Header
- Restriktive Origin-Konfiguration
- Restriktive CORS-Konfiguration
- Rate Limiting
- Brute-Force-Schutz
- Kryptografisch sichere Zufallswerte
- Sichere Einladungs- und Session-Tokens
- Eingabevalidierung auf Client und Server
- Begrenzung von Textlängen
- Begrenzung von Request-Größen
- Sichere Dateiverarbeitung
- Validierung importierter Dateien
- Schutz gegen Prototype Pollution
- Schutz gegen Cross-Site WebSocket Hijacking
- Schutz gegen Antwort-Spam
- Begrenzung von Verbindungen und Raumkapazitäten

Falls Medien-Uploads unterstützt werden, validiere Dateitypen, Dateigrößen und tatsächliche Dateiinhalte.

Verhindere Path Traversal und das Ausführen hochgeladener Inhalte.

Verhindere SSRF bei serverseitiger Verarbeitung externer Medienreferenzen.

Behandle sämtliche Spielernamen, Fragen, Antworten und Notizen als nicht vertrauenswürdige Eingaben.

### Spieler dürfen niemals

- Geheime Lösungen vorzeitig abrufen.
- Fremde private Notizen lesen.
- Fremde private Notizen bearbeiten.
- Eigenständig Punkte vergeben.
- Timer manipulieren.
- Spielphasen ändern.
- Moderatorrechte erlangen.
- Daten fremder Räume abrufen.
- Unerlaubte Antworten für andere Spieler abgeben.
- Veraltete Aktionen zur Zustandsmanipulation verwenden.

### Geheimnisse

Verwende keine fest hinterlegten Zugangsdaten.

Geheimnisse werden über sichere Umgebungsvariablen oder Docker Secrets konfiguriert.

Keine Geheimnisse im Repository.

Keine Geheimnisse im Frontend.

Keine Geheimnisse in Browser-Bundles.

Keine Geheimnisse in Logs.

Keine echten Zugangsdaten in Beispieldateien.

### Sicherheitsprüfung

Prüfe:

- Abhängigkeiten
- Container-Images
- Authentifizierungsabläufe
- HTTP-Endpunkte
- WebSocket-Endpunkte
- Rollenprüfungen
- Raumisolation
- Datenbankberechtigungen
- Secret Management

Verwende geeignete automatisierte Sicherheitsprüfungen.

Behebe relevante Sicherheitsprobleme.

Dokumentiere verbleibende Risiken transparent.

Behaupte keine vollständige Sicherheit ohne entsprechende Nachweise.

---

## 27. Datenschutz

Listrix muss ohne externe Tracking-, Werbe- oder Analyseanbieter funktionieren.

Anforderungen:

- Keine externe Telemetrie
- Keine ungefragten externen Requests
- Minimale Erhebung personenbezogener Daten
- Keine Spielerregistrierung erforderlich
- Keine E-Mail-Adresse für Spieler erforderlich
- Konfigurierbare Datenaufbewahrung
- Löschmöglichkeiten
- Keine Veröffentlichung privater Notizen
- Keine Protokollierung von Passwörtern
- Keine Protokollierung von Session-Tokens
- Keine unnötige Speicherung sensibler Inhalte

Private Spielernotizen sollen nach Abschluss eines Spiels standardmäßig zeitnah gelöscht werden.

Aufbewahrungsfristen müssen konfigurierbar sein.

Speichere nur die für den Spielbetrieb notwendigen Daten.

Dokumentiere die Verarbeitung personenbezogener Daten und die Verantwortung des jeweiligen Instanzbetreibers.

---

## 28. Docker und Linux Deployment

Die Anwendung muss vollständig mittels Docker Compose betrieben werden können.

Zielplattform: Linux.

Unterstütze nach Möglichkeit amd64 und arm64.

Der Standard-Stack besteht aus:

- `listrix-app`: Webserver, Frontend, Backend und Game Engine
- `listrix-db`: Selbst gehostetes PostgreSQL

Zusätzliche Container sind nur bei nachvollziehbarem technischem Nutzen einzusetzen.

### Webserver

Die Anwendung stellt Frontend, API und WebSockets über einen gemeinsamen HTTP-Endpunkt bereit.

Standardport auf dem Host:

8080

Der Port muss konfigurierbar sein.

Beispiel:

http://localhost:8080

Dokumentiere den sicheren Betrieb im lokalen Netzwerk und hinter einem Reverse Proxy.

### Docker-Anforderungen

Liefere:

- Produktionsfähige Multi-Stage-Dockerfiles
- compose.yaml
- Optionales Development-Compose-Setup
- .env.example
- .dockerignore
- Healthchecks
- Restart-Policies
- Persistente Datenvolumes
- Sichere Netzwerksegmentierung
- Datenbankmigrationen
- Administrator-Bootstrap
- Backup-Skript
- Restore-Skript
- Update-Anleitung

Container sollen nach Möglichkeit:

- Als Non-Root-User laufen
- Minimale Linux-Capabilities besitzen
- Keine privilegierten Rechte benötigen
- Kein Docker-Socket-Mount benötigen
- Schlanke Runtime-Images verwenden
- Nur notwendige Ports exponieren
- Sinnvolle Ressourcenlimits unterstützen
- Mit Graceful Shutdown umgehen können
- Temporäre Schreibbereiche klar definieren

Verwende für PostgreSQL das offizielle Image und berücksichtige dessen unterstütztes Benutzer- und Volume-Modell.

Die Datenbank darf standardmäßig nicht öffentlich erreichbar sein.

### Reverse Proxy

Unterstütze insbesondere:

- Nginx
- Caddy
- Traefik
- Nginx Proxy Manager

Dokumentiere:

- HTTPS
- WebSocket-Forwarding
- Forwarded Headers
- Trusted-Proxy-Konfiguration
- Sichere Cookie-Einstellungen
- Domain-Konfiguration

Vertraue Proxy-Headern nicht ungeprüft.

Für öffentlich erreichbare Installationen muss HTTPS als notwendige Produktionsvoraussetzung dokumentiert sein.

### Startbefehl

Nach dokumentierter Ersteinrichtung der erforderlichen Geheimnisse muss die Anwendung grundsätzlich mit folgendem Befehl startbar sein:

`docker compose up -d --build`

Die Installation soll möglichst unkompliziert sein.

Verwende keine unsicheren Standardpasswörter, um einen einfacheren Quickstart zu erzwingen.

---

## 29. Backup und Restore

Implementiere eine zuverlässige Backup-Strategie für PostgreSQL.

Liefere Skripte für:

- Datenbankbackup
- Wiederherstellung
- Optionale Backup-Rotation
- Integritätsprüfung

Verwende pg_dump beziehungsweise pg_restore oder psql.

Dokumentiere:

- Erstellung eines Backups
- Speicherung eines Backups
- Sichere Aufbewahrung
- Wiederherstellung einer Instanz
- Migration auf einen anderen Server
- Wiederherstellung nach Datenbankverlust
- Upgrade zwischen PostgreSQL-Hauptversionen

Verhindere, dass ein Restore versehentlich eine falsche oder produktive Datenbank überschreibt.

Destruktive Wiederherstellungsaktionen benötigen eine ausdrückliche Bestätigung.

Prüfe Backup und Restore tatsächlich in einer isolierten Testumgebung.

Ein Backup gilt nicht allein deshalb als zuverlässig, weil ein Backup-Skript existiert.

---

## 30. Fehlerbehandlung und Zuverlässigkeit

Implementiere vollständige Fehlerbehandlung für:

- Ungültige Raumcodes
- Volle Räume
- Abgelaufene Einladungen
- Falsche Raum-PINs
- Doppelte Anzeigenamen
- Verbindungsabbrüche
- Browser-Reloads
- Mehrere Tabs
- Doppelte Antwortübermittlung
- Serverneustarts
- Datenbankausfälle
- Ungültige Fragensets
- Fehlende Berechtigungen
- Abgelaufene Sitzungen
- Gleichzeitige Moderatoraktionen
- Zeitüberschreitungen
- Gelöschte oder beendete Räume
- Unterbrochene Timer
- Veraltete Client-Zustände
- Fehlerhafte Imports

Kein Fehler darf ohne nachvollziehbare Behandlung zu einem dauerhaft kaputten Spielzustand führen.

Verwende:

- Strukturierte Logs
- Request-IDs
- Geeignete Fehlercodes
- Sichere Fehlermeldungen
- Healthchecks
- Readiness-Checks
- Graceful Shutdown

Zeige Nutzern verständliche Fehlermeldungen statt technischer Stacktraces.

Bei Datenbankausfällen dürfen Spielaktionen nicht fälschlicherweise als erfolgreich bestätigt werden.

---

## 31. Performance und Skalierbarkeit

Die Anwendung soll auch auf einem kleinen Linux-Heimserver oder VPS zuverlässig funktionieren.

Berücksichtige:

- Kleine JavaScript-Bundles
- Code-Splitting
- Effiziente Datenbankabfragen
- Geeignete Datenbankindizes
- Vermeidung unnötiger Re-Renders
- Effiziente WebSocket-Nachrichten
- Keine unnötigen Polling-Anfragen
- Optimierte Medien
- Sinnvolle Caching-Strategien
- Begrenzung ungenutzter Ressourcen
- Bereinigung verwaister Verbindungen

Prüfe die Anwendung mit mehreren parallel laufenden Spielräumen.

Führe einen reproduzierbaren Lasttest durch.

Dokumentiere:

- Testumgebung
- Anzahl paralleler Räume
- Anzahl verbundener Spieler
- Antwortzeiten
- CPU-Verbrauch
- Speicherverbrauch
- Erkannte Engpässe

Erfinde keine Kapazitätsangaben.

Versprich keine horizontale Skalierbarkeit, wenn die dafür notwendige Architektur nicht implementiert und getestet wurde.

Ein zuverlässiger Einzelinstanzbetrieb hat Vorrang vor unnötiger verteilter Architektur.

---

## 32. Automatisierte Tests

Entwickle testgetrieben, wo sinnvoll.

Insbesondere die Game Engine muss unabhängig und umfassend getestet werden.

### Unit-Tests

Teste mindestens:

- Punkteberechnung
- Spielerwechsel
- Spielphasen
- Zustandsübergänge
- Timer
- Pausieren und Fortsetzen
- Antworterkennung
- Duplikaterkennung
- Alias-Erkennung
- Rundenauswertung
- Spielende
- Undo
- Ranglisten
- Gleichstände
- Unterschiedliche Spielmodi
- Ungültige Spielaktionen
- Wiederholte Spielaktionen

Nutze kontrollierbare Zeitquellen und deterministische Tests.

### Integrationstests

Teste mindestens:

- Authentifizierung
- Berechtigungen
- Raumerstellung
- Raumbeitritt
- Fragenset-Verwaltung
- Datenbanktransaktionen
- PostgreSQL-Constraints
- WebSocket-Events
- Raumisolation
- Wiederverbindung
- Persistenz
- Gleichzeitige Aktionen
- Sicherheitsrelevante API-Aufrufe
- Migrationen
- Spieler- und Moderatorsitzungen

Verwende echtes PostgreSQL.

Kein SQLite als Testersatz.

### End-to-End-Tests

Verwende Playwright mit mehreren unabhängigen Browser-Kontexten.

Teste mindestens folgendes vollständiges Szenario:

1. Administrator initialisiert die Instanz.
2. Moderator meldet sich an.
3. Moderator erstellt einen Raum.
4. Moderator wählt ein Fragenset.
5. Vier Spieler treten über Einladung bei.
6. Spieler signalisieren Bereitschaft.
7. Moderator startet das Spiel.
8. Eine Frage wird angezeigt.
9. Moderator startet die Überlegungsphase.
10. Spieler erstellen private Antwortlisten.
11. Spieler bearbeiten ihre Listen.
12. Spieler signalisieren, dass sie fertig sind.
13. Moderator beendet die Überlegungsphase.
14. Ein Spieler gibt eine richtige Antwort.
15. Punkte und aufgedeckte Lösung werden synchronisiert.
16. Ein Spieler gibt eine falsche Antwort.
17. Spielerwechsel erfolgt korrekt.
18. Eine doppelte Antwort wird abgegeben und nicht erneut gewertet.
19. Moderator macht eine Aktion rückgängig.
20. Ein Spieler verliert die Verbindung.
21. Spieler verbindet sich erneut.
22. Die private Antwortliste bleibt erhalten.
23. Moderator pausiert das Spiel.
24. Spiel wird fortgesetzt.
25. Runde wird beendet.
26. Restantworten werden aufgedeckt.
27. Zwischenstand erscheint.
28. Weitere Runde wird gespielt.
29. Ergebnisansicht wird angezeigt.
30. Präsentationsansicht zeigt ausschließlich öffentliche Daten.

Teste zusätzlich:

- Unerlaubte HTTP-Aufrufe
- Manipulierte WebSocket-Aktionen
- Zugriff auf fremde Räume
- Zugriff auf fremde private Notizen
- Zugriff auf geheime Lösungen
- Doppelte Punktetransaktionen
- Manipulierte Timer
- Serverneustarts
- Wiederherstellung persistierter Spiele
- Mehrere parallele Spielräume

Beweise insbesondere durch automatisierte Tests, dass Spieler keine geheimen Lösungen oder fremden Notizen abrufen können.

### Testqualität

Teste tatsächliches Verhalten und nicht ausschließlich Implementierungsdetails.

Vermeide unnötig fragile Tests.

Verwende Mocks nicht als Ersatz für kritische Integrationsprüfungen.

Keine erfundenen Testergebnisse.

Keine deaktivierten Tests, um einen erfolgreichen Build vorzutäuschen.

---

## 33. Visuelle Qualitätssicherung

Nutze Playwright und verfügbare Browser-Tools, um die tatsächliche Anwendung zu prüfen.

Erstelle Screenshots der wesentlichen Ansichten.

Teste mindestens folgende Viewport-Breiten:

- 375 px
- 768 px
- 1280 px
- 1440 px
- 1920 px

Prüfe:

- Dark Mode
- Light Mode
- Mobile Layouts
- Tablet Layouts
- Desktop Layouts
- Große Präsentationsbildschirme
- Overflow
- Tastaturbedienung
- Fokuszustände
- Kontraste
- Animationen
- Ladezustände
- Empty States
- Fehlermeldungen
- Lange Spielernamen
- Lange Fragen
- Große Antwortlisten
- Verschiedene Teilnehmerzahlen

Führe nach der funktionalen Implementierung einen separaten Design-Audit durch.

Nutze dafür Taste, Emil Kowalski und Impeccable.

Identifiziere und behebe:

- Generische Gestaltung
- Inkonsistente Abstände
- Schwache Typografie
- Unklare Hierarchien
- Überladene Ansichten
- Unnötige UI-Elemente
- Schlechte mobile Bedienbarkeit
- Unnatürliche Animationen
- Unklare Interaktionszustände
- Accessibility-Probleme

Führe anschließend einen erneuten visuellen Review durch.

Das bloße Vorhandensein einer Benutzeroberfläche reicht nicht als Qualitätsnachweis.

---

## 34. Dokumentation

Erstelle eine vollständige README.md auf Deutsch.

Sie enthält:

- Projektbeschreibung
- Branding
- Screenshots
- Funktionen
- Architekturübersicht
- Voraussetzungen
- Installation
- Docker-Deployment
- Konfiguration
- Administratorinitialisierung
- Reverse-Proxy-Konfiguration
- HTTPS
- Fragenset-Import
- Backup
- Restore
- Updates
- Fehlerbehebung
- Sicherheitskonzept
- Entwicklungsumgebung
- Testbefehle
- Lizenz

Erstelle zusätzlich:

- AGENTS.md
- DESIGN.md
- BRAND.md
- ARCHITECTURE.md
- SECURITY.md
- CONTRIBUTING.md
- CODE_OF_CONDUCT.md
- CHANGELOG.md
- AUTHORS.md
- NOTICE.md
- THIRD_PARTY_LICENSES.md
- LICENSE

Dokumentiere außerdem:

- Spielregelwerk
- Game State Machine
- Fragenset-Importformat
- API-Schnittstellen
- WebSocket-Events
- Rollen- und Berechtigungsmodell
- Datenbankmodell
- Deployment
- PostgreSQL-Migrationen
- Datenbankbackup
- Wiederherstellungsverfahren
- Architekturentscheidungen

Erstelle ein vollständiges und verständliches .env.example.

Dokumentiere sämtliche relevanten Umgebungsvariablen und sinnvolle Standardwerte.

---

## 35. Open-Source-Release-Vorbereitung

Bereite das Repository professionell auf eine spätere öffentliche Veröffentlichung vor.

Erstelle:

- GitHub Issue Templates
- Bug Report Template
- Feature Request Template
- Pull Request Template
- CI-Workflows
- Automatisierte Tests
- Abhängigkeitsüberwachung
- Sicherheitsprüfungen
- Release-Workflow
- Semantic Versioning
- Changelog
- Reproduzierbare Container-Builds
- Software Bill of Materials, sofern technisch sinnvoll

Bereite eine Veröffentlichung von Docker-Images über die GitHub Container Registry vor.

Unterstütze nach Möglichkeit Multi-Architecture-Images.

Verwende keine erfundenen Repository-URLs, Build-Badges, Testergebnisse, Downloadzahlen oder Projektstatistiken.

Erstelle echte Screenshots der fertigen Anwendung.

Veröffentliche das Projekt nicht eigenständig auf einem externen Dienst.

Führe keinen Git-Push ohne ausdrückliche Zustimmung durch.

Erstelle keine externen Konten oder kostenpflichtigen Ressourcen.

---

## 36. Verbindlicher Arbeitsablauf

Arbeite eigenständig und strukturiert.

Nutze Superpowers für Planung, Ausführung, Review, Debugging und Verifikation.

### Phase 1: Projektinitialisierung

- Umgebung untersuchen
- Dokumentenverzeichnis ermitteln
- Listrix-Projektverzeichnis erstellen
- Git-Repository initialisieren
- Verfügbare Skills prüfen
- Fehlende Skills bei Bedarf installieren
- AGENTS.md erstellen
- Anforderungen konsolidieren

### Phase 2: Architektur und Planung

- Architektur definieren
- Technische Risiken identifizieren
- Datenmodell entwerfen
- Game State Machine entwerfen
- Sicherheitskonzept erstellen
- Threat Model erstellen
- Implementierungsplan erstellen
- Teststrategie definieren

### Phase 3: Branding und Design

- SVG-Logo erstellen
- Branding-Assets erstellen
- Designsystem definieren
- DESIGN.md erstellen
- BRAND.md erstellen
- Hauptansichten gestalten
- Interaktionskonzept definieren

### Phase 4: Game Engine

- Zentrale Game Engine implementieren
- Spielmodi implementieren
- Timer implementieren
- Zustandsübergänge implementieren
- Punktevergabe implementieren
- Undo implementieren
- Unit-Tests ausführen

### Phase 5: Backend und PostgreSQL

- PostgreSQL konfigurieren
- Datenmodell implementieren
- Migrationen erstellen
- Authentifizierung implementieren
- Autorisierung implementieren
- Raumverwaltung implementieren
- Fragenset-Verwaltung implementieren
- Echtzeitkommunikation implementieren
- Persistenz implementieren
- Integrationstests ausführen

### Phase 6: Frontend

- Startseite implementieren
- Login implementieren
- Lobby implementieren
- Moderator-Dashboard implementieren
- Moderationsregie implementieren
- Spieleransicht implementieren
- Private Antwortlisten implementieren
- Fragenset-Editor implementieren
- Präsentationsansicht implementieren
- Zuschaueransicht implementieren
- Ergebnisansichten implementieren
- Administration implementieren

### Phase 7: Docker und Betrieb

- Produktions-Dockerfiles erstellen
- Docker Compose konfigurieren
- Healthchecks implementieren
- Sichere Standardkonfiguration erstellen
- Bootstrap implementieren
- Backup implementieren
- Restore implementieren
- Produktionsinstallation prüfen

### Phase 8: Qualitätssicherung

- Typechecking
- Linting
- Unit-Tests
- Integrationstests
- End-to-End-Tests
- Security Review
- Abhängigkeitsprüfung
- Container-Sicherheitsprüfung
- Design-Audit
- Accessibility-Audit
- Performance-Tests
- Lasttests
- Backup- und Restore-Tests

### Phase 9: Fehlerbehebung

- Sämtliche gefundenen Probleme priorisieren
- Kritische Fehler beheben
- Sicherheitsprobleme beheben
- Designprobleme beheben
- Betroffene Tests erneut ausführen
- Abschließende Gesamtprüfung durchführen

### Phase 10: Dokumentation und Lieferung

- Dokumentation vervollständigen
- Screenshots erstellen
- Open-Source-Dateien prüfen
- Lizenzinformationen prüfen
- Installationsanleitung verifizieren
- Abschlussbericht erstellen

Verwende den Implementierungsplan als Arbeitsgrundlage und nicht als Endergebnis.

Führe eine fortlaufende Aufgabenliste im Repository.

Halte Entscheidungen, Fortschritt, offene Aufgaben und Testresultate nachvollziehbar fest.

Wenn Kontextgrenzen oder Sitzungsunterbrechungen auftreten, speichere den aktuellen Stand so, dass die Entwicklung ohne Informationsverlust fortgesetzt werden kann.

---

## 37. Strenge Definition of Done

Das Projekt ist erst vollständig abgeschlossen, wenn:

### Funktionalität

- Alle beschriebenen Kernfunktionen implementiert sind.
- Sämtliche wesentlichen Schaltflächen funktionieren.
- Räume erstellt werden können.
- Spieler beitreten können.
- Fragensets erstellt und ausgewählt werden können.
- Private Antwortlisten funktionieren.
- Überlegungsphasen funktionieren.
- Antwortphasen funktionieren.
- Punkte korrekt vergeben werden.
- Spielerwechsel korrekt funktionieren.
- Alle drei Spielmodi funktionieren.
- Moderatorfunktionen vollständig nutzbar sind.
- Präsentationsmodus funktioniert.
- Zuschaueransicht funktioniert.
- Ergebnisansichten funktionieren.

### Technische Qualität

- Frontend erfolgreich gebaut wird.
- Backend erfolgreich gebaut wird.
- TypeScript-Typechecking erfolgreich ist.
- Linting erfolgreich ist.
- Unit-Tests erfolgreich sind.
- Integrationstests erfolgreich sind.
- End-to-End-Tests erfolgreich sind.
- Keine notwendigen Funktionen durch TODO-Kommentare ersetzt wurden.
- Keine Platzhalterseiten vorhanden sind.
- Keine Mock-APIs im Produktionsbetrieb verwendet werden.
- Keine bekannten kritischen Fehler ungeklärt sind.

### Datenbank

- PostgreSQL tatsächlich verwendet wird.
- Keine SQLite-Datenbank verwendet wird.
- Keine externe Datenbank benötigt wird.
- Migrationen funktionieren.
- Datenbanktransaktionen korrekt funktionieren.
- Daten Containerneustarts überstehen.
- Backup und Restore erfolgreich getestet wurden.

### Sicherheit

- Räume sauber voneinander isoliert sind.
- Private Antwortlisten geschützt sind.
- Geheime Lösungen nicht an Spieler gelangen.
- Rollenprüfungen serverseitig durchgeführt werden.
- Kritische Spielaktionen autorisiert werden.
- Keine fest hinterlegten Zugangsdaten existieren.
- Security Review durchgeführt wurde.
- Relevante Sicherheitsprobleme behoben wurden.

### Design

- Professionelles SaaS-Niveau erreicht wird.
- Eigenständiges SVG-Logo vorhanden ist.
- Dark Mode konsistent funktioniert.
- Light Mode konsistent funktioniert.
- Mobile Bedienbarkeit geprüft wurde.
- Desktop-Bedienbarkeit geprüft wurde.
- Präsentationsmodus geprüft wurde.
- Design-Audit durchgeführt wurde.
- Accessibility-Audit durchgeführt wurde.

### Betrieb

- Docker Compose die Anwendung erfolgreich startet.
- Healthchecks erfolgreich sind.
- PostgreSQL nicht öffentlich exponiert ist.
- Wiederverbindungen funktionieren.
- Persistierte Spiele wiederhergestellt werden können.
- Linux-Deployment dokumentiert ist.
- Sichere Administratorinitialisierung funktioniert.
- Vollständige Installationsanleitung vorhanden ist.

### Open Source

- MIT-Lizenz vollständig vorhanden ist.
- Copyright-Hinweis vorhanden ist.
- Projektzuordnung implementiert ist.
- Drittanbieter-Lizenzen berücksichtigt wurden.
- Repository auf eine öffentliche Veröffentlichung vorbereitet ist.

Falls einzelne Prüfungen durch die tatsächliche Umgebung blockiert werden, dokumentiere genau:

- Welche Prüfung nicht durchgeführt wurde.
- Warum sie nicht durchgeführt wurde.
- Welche Teile trotzdem verifiziert wurden.
- Welche Schritte zur vollständigen Verifikation noch notwendig sind.

Deklariere nicht ausgeführte Prüfungen niemals als bestanden.

Verwende keine erfundenen Testergebnisse.

---

## 38. Abschließende Lieferung

Liefere ein vollständiges, funktionierendes Repository im vorgesehenen Projektverzeichnis.

Gib zum Abschluss eine kompakte, aber vollständige Übersicht aus über:

- Tatsächlichen Projektpfad
- Implementierte Funktionen
- Gewählte Architektur
- Verwendete Technologien
- Verwendete Skills
- PostgreSQL-Konfiguration
- Docker-Konfiguration
- Branding-Assets
- Ausgeführte Tests
- Tatsächliche Testergebnisse
- Durchgeführte Sicherheitsprüfungen
- Durchgeführte Designprüfungen
- Durchgeführte Performance-Tests
- Architekturentscheidungen
- Bekannte Einschränkungen
- Verbleibende Risiken
- Offene Aufgaben
- Exakte Installationsbefehle
- URL der Anwendung
- Sichere Initialisierung des Administratorkontos
- Backup- und Restore-Befehle

Weise ausdrücklich darauf hin, falls der Name des Rechteinhabers oder die offizielle Repository-URL noch ergänzt werden muss.

---

## 39. Nicht verhandelbare Prioritäten

Folgende Anforderungen haben Vorrang gegenüber sämtlichen optionalen Architekturentscheidungen:

1. Projektname: Listrix.
2. Arbeitsverzeichnis: Dokumente/Programmierzeugs/Listrix.
3. Vollständig eigenständiges, skalierbares SVG-Branding.
4. Ausschließlich selbst gehostetes PostgreSQL.
5. Kein SQLite.
6. Keine externe oder cloudbasierte Datenbank.
7. Keine verpflichtenden externen Dienste.
8. Vollständiger Docker-Compose-Betrieb unter Linux.
9. Open Source unter der MIT-Lizenz.
10. Erhalt der vorgeschriebenen Copyright- und Lizenzhinweise.
11. Verwendung von Superpowers, Taste, Emil Kowalski Skills und Impeccable.
12. Professionelles SaaS-Design.
13. Vollständig funktionierende Multiplayer-Spielmechanik.
14. Autoritativer serverseitiger Spielzustand.
15. Sichere private Antwortlisten.
16. Vollständige Moderatorsteuerung.
17. Persistente Spielzustände.
18. Automatisierte Tests.
19. Nachvollziehbare Sicherheitsprüfungen.
20. Vollständige Dokumentation.
21. Keine erfundenen Ergebnisse.
22. Keine unfertige Demo.

Das Ziel ist ein tatsächlich nutzbares, hochwertiges, wartbares, sicheres und produktiv einsetzbares Open-Source-Produkt namens Listrix.

Beginne jetzt mit der Untersuchung der lokalen Umgebung, der Erstellung des vorgesehenen Projektverzeichnisses und der vollständigen Umsetzung dieses Entwicklungsauftrags.

Arbeite die Anforderungen systematisch ab. Beende deine Arbeit nicht vorzeitig nach der Planung oder der Erstellung einer ersten oberflächlichen Benutzeroberfläche.