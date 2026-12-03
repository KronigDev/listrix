# Listrix – Plan 3: Marke, Designsystem und Weboberfläche

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or
> superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Eine vollständige, zweisprachige React-SPA (`apps/web`) mit eigener Marke, die alle Ansichten aus Auftrag §25
gegen den fertigen Server aus Plan 2 umsetzt – inklusive eigener Listen und „Mit KI erstellen“.

**Architecture:** Vite-SPA, die der Fastify-Server als statische Dateien ausliefert (`WEB_DIST_DIR`). HTTP-Daten
(Bibliothek, Räume, Admin) über einen CSRF-fähigen `fetch`-Client + TanStack Query; Spielzustand ausschließlich über
Socket.IO (`useGameSocket`), sortiert nach `version`. Engine-Typen (`HostView`, `PlayerView`, `PublicView`) und
Protokoll/Schemas kommen typisiert aus `@listrix/game-engine` bzw. `@listrix/shared` (nur Typen + Zod-Schemas, kein
Engine-Code im Bundle außer `CommandSchema`-Typen).

**Tech Stack:** React 19.3.1, Vite 8.4.1, @vitejs/plugin-react 6.3.1, Tailwind 4.3.5 (`@tailwindcss/vite`),
radix-ui 1.8.1, motion 14.14.0, react-router 8.5.3, @tanstack/react-query 5.108.4, @dnd-kit/core 6.3.1 /
sortable 10.0.0, i18next 27.2.10 / react-i18next 18.0.3, socket.io-client 4.8.4, lucide-react 1.87.0,
@fontsource-variable (OFL), Vitest 5.1.2 + jsdom 31.0.1 + @testing-library/react 16.3.3 / user-event 14.6.14,
Asset-Generierung: opentype.js 2.0.0, svgo 4.1.0, sharp 0.35.6, png-to-ico 3.0.2.

**Spec:** `docs/superpowers/specs/2026-12-03-listrix-design.md` (§3, §7, §11) · Auftrag `docs/auftrag.md` §6, §17–20,
§24, §25 · Entscheidungen Plan 2: `docs/decisions/plan-2-rulings.md`.

## Global Constraints

- Neueste stabile Versionen, exakt gepinnt (Versionen oben, geprüft 2026-12-03 per `npm view`).
- TypeScript strict, `erasableSyntaxOnly`, ESLint `strictTypeChecked` + `eslint-plugin-react-hooks` 7.1.1, Prettier.
- Keine CDNs, keine externen Schriften/Requests; Schriften via `@fontsource-variable/*` (OFL), lokal gebündelt.
- CSP des Servers bleibt unverändert strikt (`script-src 'self'`, `style-src 'self'`): **kein Inline-Script, kein
  `<style>`-Tag im HTML, keine `style="…"`-Attribute im ausgelieferten HTML**. Laufzeit-Styles nur über React-`style`
  (CSSOM). Theme-Init läuft als externe Datei `public/theme-init.js`.
- Farben Marke: Primary `#0055FF`, Dark BG `#0B0D10`, Dark Surface `#15181D`, Light BG `#F8FAFC`, Dark Text
  `#111827`; Optimierung erlaubt, Kontrast WCAG 2.2 AA (Text ≥ 4.5:1, UI-Elemente ≥ 3:1).
- Logo-Konzept verbindlich (Auftrag §6): drei Balken, Häkchen im unteren Balken, drei Strahlen darüber, geometrische
  Wortmarke „Listrix“ als **Pfade**; keine Rastergrafik in SVG; Dateien exakt: `logo.svg`, `logo-light.svg`,
  `logo-dark.svg`, `logo-monochrome.svg`, `icon.svg`, `favicon.svg`, `favicon.ico`, `apple-touch-icon.png`,
  `icon-192.png`, `icon-512.png`, `social-preview.png` unter `assets/brand/`.
- Keine PietSmiet-Assets/-Gestaltung; keine erfundenen Zahlen, Logos, Testimonials; keine Schaltfläche ohne Funktion.
- i18n: Deutsch Standard, Englisch vollständig; jede sichtbare Zeichenkette über `t()`; Schlüssel-Parität ist Test.
- Themes: hell/dunkel/System, gespeichert in `localStorage['listrix.theme']`, ohne Aufflackern.
- Animationen respektieren `prefers-reduced-motion`; keine Layout-Animation bei Live-Updates, Eingaben werden nie
  durch Live-Updates zurückgesetzt.
- Notizen: nur eigene, lokal in `sessionStorage['listrix.notes.<roomId>']`, Server-Autosave entprellt 600 ms.
- Spielzustand nie aus HTTP raten: Spieler/Zuschauer/Display bekommen ihn nur per Socket; Client übernimmt nur
  Zustände mit `version >= aktuelle` (Plan-2-Minor „initialer Zustand nach neuerem Broadcast“).
- Design-Skills verbindlich: `impeccable` (Richtung, Kritik, Polish), `design-taste-frontend`, `emil-design-eng`,
  `animate`; Ergebnis in `DESIGN.md`/`BRAND.md`.
- Commits mit `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`; kein Push.

## Review Focus

- Spieler tippt gerade eine Notiz, während ein Broadcast kommt → Eingabefeld behält Text, Fokus und Cursor.
- Verbindung bricht ab und kommt zurück → Notizen aus `sessionStorage` bleiben, Server-Stand wird nicht blind
  überschrieben (lokal neuer gewinnt, dann Autosave), Ansicht zeigt „Verbindung wird wiederhergestellt“.
- Leertaste/Enter-Kürzel der Regie feuern nie, wenn ein Eingabefeld, ein Dialog oder ein Button fokussiert ist.
- Doppelklick auf „Richtig“ in der Regie → genau ein Kommando (Button gesperrt bis ACK; gleiche `actionId` bei
  Wiederholung nach Timeout).
- Präsentation/Zuschauer und Spieler-Bundle zeigen nie Lösungstexte, die nicht aufgedeckt sind (sie erhalten keine;
  UI darf keine HostView-Felder erwarten).

---

## Datei-Struktur

```
assets/brand/                       Originale (SVG/PNG/ICO), erzeugt von scripts/brand/generate.ts
scripts/brand/generate.ts           Logo-Geometrie + Wortmarke (opentype.js) → SVG (svgo) → PNG/ICO (sharp, png-to-ico)
BRAND.md, DESIGN.md                 Wurzelverzeichnis
apps/web/
  index.html                        nur <link>/<script src>, kein Inline-Code
  public/theme-init.js              setzt data-theme vor dem ersten Paint
  public/brand/…                    Kopien aus assets/brand (vom Generator geschrieben)
  src/main.tsx, src/app/router.tsx, src/app/providers.tsx
  src/styles/tokens.css             @theme-Tokens (Farbrollen, Typo, Spacing, Radius, Schatten, Motion)
  src/styles/app.css                Tailwind-Import, Basis, Fokus-Ring, reduced-motion
  src/lib/api.ts                    fetch-Client (CSRF, Fehlercodes)
  src/lib/i18n.ts, src/locales/{de,en}.json
  src/lib/theme.ts                  ThemeProvider + useTheme
  src/lib/socket.ts                 useGameSocket
  src/lib/notes.ts                  useNotes (sessionStorage + Autosave)
  src/lib/shortcuts.ts              useShortcuts (ignoriert Eingabefelder/Dialoge)
  src/ui/…                          Basiskomponenten (eine Datei je Komponente)
  src/features/<bereich>/…          Seiten und bereichsspezifische Komponenten
  test/…                            Vitest + Testing Library (jsdom)
```

---

### Task 1: Web-Grundgerüst, Build und Auslieferung durch den Server

**Files:** Create `apps/web/{package.json,tsconfig.json,vite.config.ts,vitest.config.ts,index.html,src/main.tsx,
src/app/App.tsx,test/app.test.tsx}`; Modify root `tsconfig.json` (Referenz), `vitest.config.ts` (Projekt
`apps/web`), `eslint.config.js` (react-hooks für `apps/web/**/*.tsx`), root `package.json` (`build`, `dev`),
`apps/server/src/config.ts` (Default `WEB_DIST_DIR` → `../web/dist` relativ zum Server-Paket), Test
`apps/server/test/app.test.ts` (SPA-Auslieferung).

**Interfaces:**

- Produces: Skripte `pnpm --filter @listrix/web dev|build|test`; Root `pnpm build` = `tsc -b && pnpm --filter
@listrix/web build`; Build-Ausgabe `apps/web/dist`; Vite-Dev-Proxy `/api` und `/socket.io` (ws) →
  `http://127.0.0.1:8080`.

- [ ] **Step 1: Failing tests** `apps/web/test/app.test.tsx`: `renders the app shell` (rendert `<App/>`, erwartet
      `role="main"`). Server: `serves the built SPA with strict CSP` – mit temporärem `WEB_DIST_DIR` (index.html mit
      `<script type="module" src="/assets/x.js">`) liefert `GET /raum/xyz` index.html, Header `content-security-policy`
      enthält `script-src 'self'`, `GET /assets/x.js` hat `cache-control` mit `immutable`.
- [ ] **Step 2:** Ausführen → FAIL (Paket fehlt).
- [ ] **Step 3:** Paket anlegen (Versionen exakt aus Tech Stack), Vite-Config mit `@tailwindcss/vite`, `react()`,
      `build.sourcemap: true`, `build.assetsDir: 'assets'`; `index.html` ohne Inline-Code.
- [ ] **Step 4:** Tests, `pnpm typecheck`, `pnpm lint`, `pnpm build` → PASS, `apps/web/dist/index.html` existiert.
- [ ] **Step 5:** Commit `feat(web): scaffold react spa served by the server`.

### Task 2: Marke und Logo-Assets

**Files:** Create `scripts/brand/generate.ts`, `scripts/brand/geometry.ts`, `assets/brand/*` (11 Dateien),
`BRAND.md`, Test `scripts/brand/brand.test.ts`; Modify root `package.json` (`brand` Skript, devDeps
opentype.js/svgo/sharp/png-to-ico/@fontsource/space-grotesk für die statische TTF/WOFF-Quelle).

**Interfaces:**

- Produces: `pnpm brand` erzeugt alle Assets deterministisch und kopiert die Web-relevanten nach
  `apps/web/public/brand/`; `geometry.ts` exportiert `markPaths(): { bars: string[]; check: string; rays: string[] }`
  im 64×64-Raster und `wordmarkPath(fontFile: string, text = 'Listrix'): { d: string; width: number }`.

Entscheidungen: Bildmarke auf 64er-Raster, Balken mit 4-px-Radius (nicht übermäßig rund), Häkchen als ausgesparte
Kontur im unteren Balken (wirkt bei 16 px), Strahlen als drei kurze, gerundete Linien im Fächer ±28°. Wortmarke aus
Space Grotesk Bold (OFL), Laufweite −2 %, als Pfad. `logo.svg` = Marke Blau + Wortmarke `currentColor`-frei in
`#0B0D10`; `logo-dark.svg` Wortmarke `#F8FAFC`; `logo-light.svg` Wortmarke `#111827`; `logo-monochrome.svg` alles
`#000` (einfarbig); `icon.svg` Bildmarke auf abgerundetem `#0055FF`-Quadrat in Weiß; `favicon.svg` mit
`prefers-color-scheme`-Media-Query im SVG (kein Script). Vor dem Schreiben Skill `impeccable` + `design-taste-frontend`
für die Markenrichtung laden; Ergebnis als PNG rendern und visuell prüfen (Read-Tool auf PNG), mindestens eine
Iteration.

- [ ] **Step 1: Failing test** `brand.test.ts`: `every brand file exists`; `svgs are pure vectors` (kein `<image`,
      kein `base64`, kein `<text`, `viewBox` vorhanden, Datei < 12 KB); `png sizes` (apple-touch 180², icon-192, icon-512,
      social-preview 1200×630 via `sharp().metadata()`); `ico contains 16, 32 and 48`.
- [ ] **Step 2:** FAIL. **Step 3:** Generator schreiben, `pnpm brand` ausführen, PNGs visuell prüfen, iterieren.
- [ ] **Step 4:** PASS; `BRAND.md` (Varianten, Palette mit Kontrastwerten, Typografie, Schutzraum = Höhe des oberen
      Balkens, Mindestgrößen 16 px Icon / 96 px Logo, hell/dunkel, Do/Don't).
- [ ] **Step 5:** Commit `feat(brand): listrix logo, icons and brand guide`.

### Task 3: Designsystem, Tokens, Themes und Basiskomponenten

**Files:** Create `DESIGN.md`, `apps/web/src/styles/{tokens.css,app.css}`, `apps/web/public/theme-init.js`,
`apps/web/src/lib/theme.ts`, `apps/web/src/ui/{Button,IconButton,Input,Textarea,Field,Select,Switch,Dialog,
ConfirmDialog,Toast,Tabs,Tooltip,Badge,Avatar,Kbd,Spinner,Skeleton,EmptyState,Logo,Timer}.tsx`,
`apps/web/src/ui/index.ts`, Tests `apps/web/test/ui.test.tsx`, `apps/web/test/theme.test.ts`.

**Interfaces:**

- Produces: `ThemeProvider`, `useTheme(): { theme: 'light'|'dark'|'system'; resolved: 'light'|'dark';
setTheme(t) }`; `Button` Props `{ variant: 'primary'|'secondary'|'ghost'|'danger'; size: 'sm'|'md'|'lg'; busy?:
boolean }` (busy ⇒ `aria-busy`, disabled, Breite stabil); `ConfirmDialog({ title, body, confirmLabel, tone, onConfirm
})`; `Avatar({ seed, name, size })` deterministisch aus Seed (SVG-Muster, keine Bilder, Initialen als Text);
  `Timer({ timer, serverOffsetMs })` rendert Restzeit `mm:ss`, `role="timer"`, `aria-live="off"` + Ansage bei 10/5 s;
  `toast(message, tone)`.

Entscheidungen: Farbrollen `bg`, `surface`, `surface-2`, `border`, `text`, `text-muted`, `accent`, `accent-fg`,
`success`, `danger`, `warning`, `focus` je Theme in `tokens.css` über `[data-theme]`; Typo: Inter Variable (UI),
Space Grotesk Variable (Display, Zahlen auf Präsentation), JetBrains Mono Variable (Codes, Raumcode); Spacing 4-px-Raster;
Radien 6/10/14 px; Motion-Tokens `--ease-out: cubic-bezier(.23,1,.32,1)`, Dauern 120/180/260 ms. Vorher Skills
`impeccable` (Designsystem/DESIGN.md), `emil-design-eng` laden.

- [ ] **Step 1: Failing tests**: `theme persists and resolves system` (setTheme('dark') → `localStorage`,
      `documentElement.dataset.theme === 'dark'`; 'system' folgt `matchMedia`); `theme-init applies stored theme before
render` (Skript in jsdom ausführen); `busy button is disabled and announces`; `confirm dialog traps focus and
closes on Escape`; `avatar is deterministic` (gleicher Seed → gleiches Markup); `timer counts down from server
deadline with offset` (Fake-Timer).
- [ ] **Step 2:** FAIL. **Step 3:** Implementieren, `DESIGN.md` (Tokens, Rollen, Typo, Spacing, Größen, Radien,
      Schatten, Icons = lucide 1.5-px-Strich, Varianten, Breakpoints 480/768/1024/1440, Zustände, Motion, a11y-Regeln).
- [ ] **Step 4:** PASS + lint/typecheck. **Step 5:** Commit `feat(web): design tokens, themes and base components`.

### Task 4: i18n, API-Client, App-Shell, Routing, Fehlerseiten, Über-Dialog

**Files:** Create `apps/web/src/lib/{api.ts,i18n.ts,errors.ts}`, `apps/web/src/locales/{de.json,en.json}`,
`apps/web/src/app/{router.tsx,providers.tsx,Shell.tsx,RequireAuth.tsx}`, `apps/web/src/features/system/{NotFound,
ErrorPage,AboutDialog}.tsx`, Tests `apps/web/test/{api.test.ts,i18n.test.ts,shell.test.tsx}`.

**Interfaces:**

- Produces: `api.get<T>(path)`, `api.post<T>(path, body?)`, `api.patch`, `api.put`, `api.del` – `credentials:
'same-origin'`, JSON, holt bei Bedarf `GET /api/session/csrf` und sendet Header `x-listrix-csrf` mit dem Cookie-Wert
  `lx_csrf`; Fehler werfen `ApiError { code: string; status: number; message: string; details?: { path: string;
message: string }[] }`; `errorMessage(t, err)` → lokalisierter Text je Code (Fallback generisch). `useMe()` (Query
  `['me']`, 401 ⇒ `null`), `useInstance()`. Routen (Pfad → Ansicht): `/` Start, `/setup`, `/login`, `/join` und
  `/join/:code`, `/play/:roomId`, `/watch/:token`, `/display/:token`, `/app` Dashboard, `/app/rooms/:id` Lobby+Regie,
  `/app/sets`, `/app/sets/:id`, `/app/sets/:id/edit`, `/app/history`, `/app/settings`, `/app/admin` (Tabs users,
  instance, rooms, system), `*` NotFound. Sprache in `localStorage['listrix.lang']`, Default `de`.

- [ ] **Step 1: Failing tests**: `api sends csrf header on mutations` (fetch-Stub, Cookie `lx_csrf=abc` ⇒ Header
      `abc`; ohne Cookie wird zuerst `/api/session/csrf` geholt); `api maps error body to ApiError`; `locales have
identical keys` (rekursiver Schlüsselvergleich de/en, keine leeren Werte); `unknown route shows not found page`;
      `protected route redirects to login` (useMe → null); `about dialog shows instance data` (Version, Autor, Repo-Link,
      Lizenz MIT).
- [ ] **Step 2–5:** FAIL → implementieren → PASS → Commit `feat(web): api client, i18n, routing and app shell`.

### Task 5: Startseite, Instanz-Setup, Login, Raum beitreten

**Files:** Create `apps/web/src/features/public/{Landing,Setup,Login,Join}.tsx`, Tests
`apps/web/test/public.test.tsx`.

Entscheidungen: Startseite ohne Marketing-Erfindungen: Wortmarke, ein Satz Nutzen, Kurzablauf in drei Schritten
(Fragenset wählen → Raum öffnen → live spielen), zwei echte Einstiege („Raum beitreten“ mit Code-Feld inline,
„Raum erstellen“ ⇒ `/app` bzw. Login), Hinweis „Open Source · selbst gehostet“ mit Repo-Link aus `/api/instance`.
Setup erscheint nur bei `setupRequired`; Formular Token + Benutzername + Passwort (2×), Passwortregeln aus Server
(10–200). Join: Code (normalisiert, Großbuchstaben, ohne 0/O/1/I/L), danach Name, Avatar-Seed („Neu würfeln“), PIN
nur wenn `hasPin`; Fehlercodes `WRONG_PIN`, `ROOM_LOCKED`, `ROOM_FULL`, `NAME_TAKEN`, `LATE_JOIN_DISABLED`,
`RATE_LIMITED` lokalisiert. Erfolg ⇒ `/play/:roomId`.

- [ ] **Step 1: Failing tests**: `landing join box navigates to join with normalized code`; `setup posts token and
credentials then lands in app`; `setup is hidden when an admin exists` (redirect `/login`); `login shows invalid
credentials message`; `join asks for pin only when required`; `join shows name taken error inline`.
- [ ] **Step 2–5:** FAIL → implementieren → PASS → Commit `feat(web): landing, setup, login and join flow`.

### Task 6: Echtzeit-Client und Notizen

**Files:** Create `apps/web/src/lib/{socket.ts,notes.ts,clock.ts}`, `apps/web/src/features/system/Reconnect.tsx`,
Tests `apps/web/test/{socket.test.ts,notes.test.ts}`.

**Interfaces:**

- Consumes: `@listrix/shared` `SOCKET_PATH`, `SERVER_EVENTS`, `CLIENT_EVENTS`, `CommandAck`, `PresencePayload`.
- Produces: `useGameSocket<V>(auth: { kind: 'host'|'player'; roomId: string } | { kind: 'spectator'|'display';
token: string }, opts?: { connect?: SocketFactory })` → `{ view: V | null; status: 'connecting'|'live'|
'reconnecting'|'closed'|'kicked'|'replaced'|'denied'; presence: PresencePayload; events: DomainEvent[] (letzte 50);
serverOffsetMs: number; send(command): Promise<CommandAck>; notesIn: NoteItem[] | null; saveNotes(items):
Promise<NotesAck> }`. `send` vergibt `actionId` (crypto.randomUUID), setzt bei Host-Kommandos `expectedVersion =
view.version`, wiederholt bei ACK-Timeout (5 s) **mit derselben `actionId`** maximal 2×. Zustände mit kleinerer
  `version` als der aktuellen werden verworfen. `time:sync` beim Verbinden und alle 30 s; Offset = Median aus 5 Proben.
- `useNotes(roomId, socketApi)` → `{ items, add(text), addMany(lines), update(id, text), toggleUsed(id), remove(id),
reorder(from, to), saving: boolean }`: Quelle der Wahrheit lokal (`sessionStorage`), Server-Stand ersetzt lokal nur,
  wenn lokal leer ist; jede Änderung → Autosave entprellt 600 ms; `NOTES_LOCKED` ⇒ `locked: true`, keine weiteren Saves.

- [ ] **Step 1: Failing tests** (Fake-Socket über `opts.connect`): `older versions are ignored`; `host commands carry
expectedVersion and a stable actionId on retry`; `room:kicked sets status kicked`; `session:replaced sets status
replaced`; `server offset from time sync median`; `notes survive reload from sessionStorage and are autosaved
debounced`; `server notes replace local only when local is empty`; `multi paste splits lines, trims, drops blanks and
duplicates, caps at 200 chars`.
- [ ] **Step 2–5:** FAIL → implementieren → PASS → Commit `feat(web): realtime client with ordered state and notes`.

### Task 7: Dashboard, Raum erstellen, Lobby (Host)

**Files:** Create `apps/web/src/features/host/{Dashboard,CreateRoomDialog,ConfigForm,RoomPage,Lobby,PlayerList,
InvitePanel}.tsx`, Tests `apps/web/test/host-lobby.test.tsx`.

Entscheidungen: Dashboard = Liste eigener Räume (Status, Spieler, Set, „Öffnen“), Schnellaktion „Raum erstellen“,
leerer Zustand mit echtem Einstieg (Set wählen). `ConfigForm` bildet `GameConfigSchema` ab, gruppiert (Modus &
Runden · Zeit · Punkte · Ablauf · Anzeige · Spieler), Validierung mit dem Zod-Schema clientseitig, Fehler am Feld.
`RoomPage` verbindet als Host und zeigt Lobby (Phase `lobby`) oder Regie (sonst). Lobby: Raumcode groß (Mono),
Join-URL, QR (`/api/rooms/:id/qr.svg` als `<img>`), Links Zuschauer/Display mit Kopieren + „Erneuern“
(`/links/rotate`), Sperren, PIN setzen, Spielerliste mit Bereitschaft, Verbindung, Umbenennen, Entfernen
(Bestätigung), Reihenfolge per Drag-and-drop und Tastatur (`player.reorder`), Start-Button mit Begründung, warum er
gesperrt ist (Mindestspieler).

- [ ] **Step 1: Failing tests** (Fake-Socket/fetch): `create room dialog validates config with the shared schema`;
      `lobby shows code, qr and links`; `rotate display link updates the shown link`; `start is disabled below min
players with reason`; `remove player asks for confirmation then sends player.remove`; `keyboard reorder sends
player.reorder`.
- [ ] **Step 2–5:** FAIL → implementieren → PASS → Commit `feat(web): host dashboard, room creation and lobby`.

### Task 8: Live-Regie

**Files:** Create `apps/web/src/features/host/{Control,ControlQuestion,ControlPlayers,ControlActions,
ControlLog,ScoreAdjustDialog,ShortcutHelp,PhaseBar}.tsx`, `apps/web/src/lib/shortcuts.ts`,
`apps/web/src/features/host/actions.ts`, Tests `apps/web/test/control.test.tsx`.

**Interfaces:**

- Produces: `availableActions(view: HostView): ControlAction[]` – rein, aus `TRANSITIONS` + Phase abgeleitet
  (`{ id, command, labelKey, shortcut?, tone, confirm? }`); Primäraktion je Phase genau eine.
- `useShortcuts(map)` ignoriert Events, wenn `event.target` in `input, textarea, select, [contenteditable], button`
  liegt oder ein Dialog (`[role=dialog]`) offen ist.

Entscheidungen: Dreispaltig ab 1024 px (links Spieler/Reihenfolge/Verbindung/Bereitschaft/Punkte; Mitte Frage, Runde,
Phase, Timer, Lösungsliste mit Status offen/aufgedeckt/zugeordnet, Eingang mit `pendingMatch`-Vorschlag; rechts
Aktionen, Timer-Steuerung ±10 s, Log der letzten `events`); darunter einspaltig mit fixer Aktionsleiste. Kürzel:
`Enter` bestätigt Vorschlag (judge correct mit `pendingMatch.answerId`), `F` falsch, `D` Duplikat, `Space` Timer
pausieren/fortsetzen, `N` nächste Primäraktion, `U` rückgängig, `R` Lösung aufdecken (Auswahl), `?` Hilfe, `Esc`
schließt. Bestätigung nur für: Spiel beenden, Spiel abbrechen, Runde wiederholen, Frage überspringen, Spieler entfernen,
Punktkorrektur. Alle Buttons sperren bis zum ACK (`busy`). Antworten manuell erfassen (`answer.record`), Alternative
akzeptieren = `answer.assign` + `answer.judge correct`.

- [ ] **Step 1: Failing tests**: `available actions follow the phase` (Tabelle: lobby→start; thinking→end thinking,
      pause, ±time; answer_submitted→correct/wrong/duplicate/assign); `enter confirms the suggested match once even on
double press`; `space does not toggle timer while typing in the manual answer field`; `score adjust requires
reason and confirmation`; `undo is disabled when nothing to undo`; `shortcut help lists every shortcut`.
- [ ] **Step 2–5:** FAIL → implementieren → PASS → Commit `feat(web): live control desk with shortcuts`.

### Task 9: Spieleransicht

**Files:** Create `apps/web/src/features/player/{PlayerPage,PlayerLobby,NotesList,AnswerBar,PlayerStatus,
Standings,Results}.tsx`, Tests `apps/web/test/player.test.tsx`.

Entscheidungen: Mobil zuerst (≥ 360 px), eine Spalte, Kopf mit Runde/Phase/Timer/Punkte/Verbindung, darunter Frage,
gefundene Lösungen (Slots), eigene Liste. Aktiver Spieler: deutlicher Zustandswechsel (Akzentfläche oben, Text „Du bist
dran“, `aria-live="assertive"` einmalig, Vibration falls erlaubt), Antwortleiste unten fixiert (Eingabe + Senden +
Passen; Notiz antippen übernimmt Text und `noteItemId`). Nicht aktiv ⇒ Leiste nicht vorhanden. Notizen: Eingabe mit
Enter, Mehrfach-Einfügen, Drag-and-drop + Tastatur, Abhaken, gesperrt nach Überlegungsphase (`me.notesEditable`), lange
Listen virtualisierungsfrei aber mit kompakter Zeilenhöhe und Suche ab 15 Einträgen. Status `kicked/closed/replaced`
⇒ eigene Zustandsseiten mit klarem nächsten Schritt.

- [ ] **Step 1: Failing tests**: `answer bar only for the active player`; `typing survives a broadcast` (Input-Wert +
      Fokus bleiben nach neuem `view`); `tapping a note prefills the answer with its note id`; `notes are read-only when
locked`; `kicked status shows the left-room page`; `results show own placement`.
- [ ] **Step 2–5:** FAIL → implementieren → PASS → Commit `feat(web): mobile-first player view`.

### Task 10: Präsentation (OBS) und Zuschaueransicht

**Files:** Create `apps/web/src/features/stage/{Stage,StageBoard,StageSlots,StagePlayers,StageStandings,
StageWinner,sound.ts,stageOptions.ts}.tsx`, `apps/web/src/features/stage/{DisplayPage,WatchPage}.tsx`, Tests
`apps/web/test/stage.test.tsx`.

**Interfaces:**

- Produces: `parseStageOptions(search: string): { transparent: boolean; hide: Set<'players'|'timer'|'question'|
'branding'|'scores'>; sound: boolean; scale: number }` aus `?transparent=1&hide=players,timer&sound=1`.

Entscheidungen: 16:9-Bühne (1920×1080 logisch) per `transform: scale()` aus Container-Größe, Typografie in
Bühnen-Pixeln; Phasen: Lobby (Raumname, Code, QR, Spieler), Intro (Runde, Kategorie, Frage), Überlegen (Frage +
großer Timer), Antworten (Slots, aktiver Spieler hervorgehoben), Auflösung, Zwischenstand, Sieger. Animationen
(motion): Slot-Aufdecken (Flip/Clip 260 ms), Punkte-Zähler (Ziffern), Spielerwechsel (Hervorhebung gleitet),
Rundenwechsel (Crossfade 180 ms), Sieger (Gestaffelt, keine Konfetti-Overkill); reduced-motion ⇒ nur Opacity. Sound:
WebAudio-Synthese (eigene Töne, keine Dateien), standardmäßig aus, erst nach Nutzerklick aktivierbar. Zuschauer =
gleiche Komponenten responsiv ohne Skalierung.

- [ ] **Step 1: Failing tests**: `stage options parse`; `transparent mode sets a transparent background`; `slots show
only revealed texts` (PublicView ohne Lösungen); `hidden elements are not rendered`; `reduced motion disables
movement` (matchMedia-Stub); `sound stays off until enabled by a click`.
- [ ] **Step 2–5:** FAIL → implementieren → PASS → Commit `feat(web): presentation stage and spectator view`.

### Task 11: Fragenset-Bibliothek, Details, Editor, Import/Export, „Mit KI erstellen“

**Files:** Create `apps/web/src/features/sets/{Library,SetDetails,SetEditor,QuestionEditor,AnswerRows,
ImportDialog,AiCreateDialog,aiPrompt.ts}.tsx`, Tests `apps/web/test/sets.test.tsx`.

**Interfaces:**

- Produces: `buildAiPrompt({ lang, topic, questionCount, answersPerQuestion, mode: 'json'|'api', origin }): string` –
  enthält Format `listrix.question-set` v1, Regeln (Quellen, `asOf`, Aliasse, keine erfundenen Fakten, Ranking nur mit
  `rank`), ein gültiges Minimalbeispiel und – bei `api` – `curl`-Aufrufe gegen `${origin}/api/v1/question-sets` mit
  Platzhalter `$LISTRIX_TOKEN` sowie Verweis auf `/api/v1/openapi.json`.

Entscheidungen: Bibliothek = Tabelle (Titel, Kategorie, Fragen, Status, Sichtbarkeit, geändert) mit Filter/Suche,
nicht Kartenraster. Editor: links Fragenliste (sortierbar), rechts Frageformular (Prompt, Kategorie, Beschreibung,
Hinweise, Quelle, Stand, geordnet ja/nein, Überlegungszeit) und Antwortzeilen (Text, Aliasse als Chips, Punkte, Rang);
Speichern als Arbeitskopie (`PUT …/questions`), „Veröffentlichen“ erzeugt Version, Hinweis bei
`hasUnpublishedChanges`; Validierung mit `QuestionSchema` am Feld. Import: JSON-Datei/Paste und CSV mit Server-Preview
(Zeilenfehler), Export JSON/CSV. KI-Dialog: Parameter → Prompt kopieren; Antwort einfügen → lokale Validierung mit
`QuestionSetFileSchema` (Fehlerpfade lesbar) → Vorschau → Import. Listrix ruft keine KI auf.

- [ ] **Step 1: Failing tests**: `ai prompt contains format, rules, example and api calls only in api mode`; `the
example in the ai prompt validates against QuestionSetFileSchema`; `pasted ai json with errors shows paths`;
      `editor blocks save with field errors`; `csv preview lists line errors`; `library filters by search`.
- [ ] **Step 2–5:** FAIL → implementieren → PASS → Commit `feat(web): question set library, editor, import and ai
assistant`.

### Task 12: Einstellungen, API-Tokens, Historie, Administration (+ Server-Route Historie)

**Files:** Create `apps/web/src/features/settings/{Settings,PasswordForm,SessionsList,ApiTokens}.tsx`,
`apps/web/src/features/history/History.tsx`, `apps/web/src/features/admin/{Admin,Users,InstanceSettings,Rooms,
System}.tsx`; Server: Modify `apps/server/src/admin/routes.ts` (oder neue Datei `src/history/routes.ts`) – `GET
/api/history` (eigene Spiele, `hostUserId = me`, Paging wie Admin); Tests `apps/web/test/settings-admin.test.tsx`,
`apps/server/test/history.test.ts`.

- [ ] **Step 1: Failing tests**: Server `moderators see only their own history`; Web `new api token is shown once with
copy and then hidden`; `revoking a token asks for confirmation`; `password change validates repetition`; `admin can
disable a user with confirmation`; `instance settings form validates limits`; `system tab shows version and
connected sockets`.
- [ ] **Step 2–5:** FAIL → implementieren → PASS → Commit `feat(web): settings, api tokens, history and administration`.

### Task 13: Design-Durchgang und visuelle Abnahme

**Files:** Modify alle Ansichten nach Befund; Create `apps/web/scripts/screens.ts` (Playwright, startet gebauten
Server gegen Testcontainer-DB mit Seed, fotografiert alle Ansichten in 2 Themes × 3 Viewports nach
`apps/web/screens/` – git-ignoriert).

- [ ] **Step 1:** Screenshots erzeugen; Skills `impeccable` (critique + polish), `design-taste-frontend`,
      `emil-design-eng`, `animate` auf die Bilder und den Code anwenden; Befundliste in `docs/design-review.md`.
- [ ] **Step 2:** Befunde beheben (jeweils mit Test, wo Verhalten betroffen ist), Screenshots erneut prüfen.
- [ ] **Step 3:** `pnpm test`, `typecheck`, `lint`, `build` grün. Commit `style(web): design pass and visual review`.
