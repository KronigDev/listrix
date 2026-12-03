# Design-Review (Plan 3, Task 13)

Grundlage: echte Screenshots aller Ansichten, erzeugt mit `apps/web/scripts/screens.ts` (Playwright gegen den
vollständigen lokalen Stack: PostgreSQL im Container, Migration, Server mit gebautem Frontend, eine durchgespielte
Runde mit drei Spielern). 2 Themes × Desktop 1440 / Tablet 768 / Mobil 390, Bühne 1920×1080 und 1280×720.

```bash
pnpm --filter @listrix/web build
node apps/web/scripts/screens.ts            # alle Ansichten nach apps/web/screens/ (git-ignoriert)
node apps/web/scripts/screens.ts stage      # nur Ansichten, deren Name „stage“ enthält
```

## Runde 1 – eigene Durchsicht

| #   | Ansicht            | Befund                                                                                     | Behebung                                                                                                                                                             |
| --- | ------------------ | ------------------------------------------------------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1   | Set-Editor         | Punkte-, Rang- und Löschfeld jeder Antwort brachen in eigene volle Zeilen um               | Ursache systemisch: `cx` verkettete nur, Basisklassen (`w-full`) schlugen Aufruferklassen (`w-20`). `cx` nutzt jetzt `tailwind-merge` mit registrierten Theme-Farben |
| 2   | Steuerpult, Lobby  | „Spiel beenden/abbrechen“, „Raum schließen“ nicht rot (gleiche Ursache, `text-ink` gewann) | durch 1 behoben                                                                                                                                                      |
| 3   | Bühne, Steuerpult  | „1 Punkte“                                                                                 | Pluralformen `_one` in `host.json`/`stage.json`                                                                                                                      |
| 4   | Bühne              | lange Fragen mit „…“ abgeschnitten                                                         | ab 70 Zeichen drei Zeilen in 36 px statt zwei in 44 px                                                                                                               |
| 5   | Lobby              | Links für Präsentation/Zuschauer auf ~20 Zeichen gekürzt                                   | „Erneuern“ als Icon-Button mit Label, Feld bekommt die Breite                                                                                                        |
| 6   | Steuerpult-Verlauf | „Anna: „““ – öffentliche Ereignisse tragen keinen Text                                     | Text über `attemptId` aus dem Host-Zustand                                                                                                                           |
| 7   | Steuerpult         | Raumkopf (max-w-6xl) nicht bündig mit dem dreispaltigen Pult (100rem)                      | Kopfbreite folgt der Phase                                                                                                                                           |
| 8   | Steuerpult mobil   | Tastenkürzel-Hinweise ohne Tastatur sinnlos                                                | `Kbd` erst ab `lg`                                                                                                                                                   |
| 9   | Steuerpult         | Kürzel saß mittig neben dem Label; „Timer zurücksetzen“ lief aus dem halben Feld           | Label `flex-1 text-left`, Reset volle Breite                                                                                                                         |
| 10  | Steuerpult         | „Erfassen“-Knopf an Hinweistext statt Eingabefeld ausgerichtet                             | Hinweis unter die Zeile                                                                                                                                              |

Bewusst belassen: Datumsfeld zeigt das Format der Browsersprache (nativ, `lang` bestimmt es nicht in Chromium);
Bühne ignoriert das Dunkel-Theme (Tafel immer Markenblau auf dunklem Umfeld, Entscheidung Task 10).

## Runde 2 – unabhängige Abnahme (impeccable-finish-reviewer)

Befunde des unabhängigen Reviewers (Screenshots + Quellcode gegen DESIGN.md/Surface-Brief) und Umgang damit:

| #   | Befund                                                                               | Entscheidung                                                                                                                                         |
| --- | ------------------------------------------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1   | Zustand „offen“ (gestrichelt) nur 1,2–1,3:1 Kontrast; aufgedeckt kaum unterscheidbar | Token `--lx-border-state` (hell #767F8F, dunkel #6B7483, ≥ 3:1) für gestrichelte Zustände; aufgedeckte Lösungen im Steuerpult als volles Tafelschild |
| 2   | Gestrichelte Slots auf Blau < 3:1 (Landing, Spielerbrett)                            | volle Deckkraft, 2 px                                                                                                                                |
| 3   | Eingabefeldgrenzen < 3:1, Fokus nur als 25-%-Ring                                    | Inputs mit `border-state`, Fokus über den globalen 2-px-Umriss                                                                                       |
| 4   | Kopfleiste neutral statt Tafel (Vertrag OWN-WORLD)                                   | Kopfleiste auf `bg-board`; Rollen lokal per `.lx-on-board` umdefiniert; neues Asset `logo-on-blue.svg`                                               |
| 5   | Timer klein, keine Phasen-Schiene                                                    | Phasen-Schiene (erledigt ✓, aktuell Schild, kommend gestrichelt), Timer als großes Tafelschild                                                       |
| 6   | „Timer zurücksetzen“ läuft über                                                      | bereits in Runde 1 behoben                                                                                                                           |
| 7   | Kicker-Labels (Kategorie, „Eingang“, „Raum“)                                         | Kategorie als Badge in der Phasenzeile, „Eingang“/„Raum“ nur noch für Screenreader                                                                   |
| 8   | OBS-Bühne mit schwarzem Rahmen                                                       | Präsentation randlos (Titel-sichere Innenabstände), `/watch` behält den Rahmen                                                                       |
| 9   | Bühnenszenen füllen das Feld nicht; doppeltes Siegerschild                           | Zwischenstand vertikal zentriert; Sieger als Platz 1 der Endstandsliste; QR größer                                                                   |
| 10  | Landing-Demo zeigt Balken statt Antworten                                            | **nicht übernommen**: Vorgabe des Auftraggebers – die Startseite darf keine möglichen Listenantworten verraten                                       |
| 11  | Werkzeugleiste der Set-Details bricht um                                             | Exporte als kompakte Gruppe „JSON / CSV“ mit vollständigen Namen für Screenreader                                                                    |
| 12  | Kategorie-Feld sitzt tiefer als Quelle                                               | Ursache systemisch: `Field` streckte Zeilen im Raster – jetzt `content-start`                                                                        |
| 13  | Mobile Navigation verdeckt das Steuerpult, abgeschnitten                             | im Raum ausgeblendet („Zur Übersicht“ genügt), sonst Ausblendkante als Scroll-Hinweis                                                                |

Nicht übernommen außerdem: einheitlicher Seitencontainer für alle Bereiche (bewusst unterschiedliche Breiten für
Lesen, Bearbeiten, Steuern). Nach den Änderungen wurden alle Screenshots neu erzeugt und erneut gesichtet.

## Runde 3 – automatisierte Prüfung (axe, 375 px, Tastatur)

`e2e/a11y.spec.ts` prüft gegen einen echten Stack mit Grenzfällen (12 Spieler, darunter 30 Zeichen lange Namen,
eine 170 Zeichen lange Frage, 30 Listeneinträge): axe mit den Regeln WCAG 2.0/2.1/2.2 A und AA auf allen
Hauptansichten in hellem und dunklem Theme sowie während einer laufenden Runde (Steuerpult 1280 px, Spieler 375 px,
Präsentation 1920 px), horizontalen Überlauf bei 375 px und den Weg vom Start bis zur Spielerliste nur mit der
Tastatur bei sichtbarem Fokus. Die Screenshots wurden zusätzlich bei 1280 px (Laptop) und 375 px neu erzeugt.

| #   | Befund                                                                         | Entscheidung                                                                                       |
| --- | ------------------------------------------------------------------------------ | -------------------------------------------------------------------------------------------------- |
| 1   | Sprachknöpfe: sichtbarer Text „DE“ fehlt im zugänglichen Namen (WCAG 2.5.3)    | Name jetzt „DE – Deutsch“                                                                          |
| 2   | Leerer Repository-Link, wenn `REPOSITORY_URL` nicht gesetzt ist                | Link entfällt, im Info-Dialog steht „—“                                                            |
| 3   | Sprach-/Theme-Umschalter in der blauen Leiste unter 4,5:1                      | Flächen auf der Leiste dunkel statt hell überlagert                                                |
| 4   | `aria-label` auf Elementen ohne benennbare Rolle (Punktestand, Raumcode u. a.) | Text für Screenreader als `sr-only`, bzw. `role="img"`/`group` wo es ein Bild bzw. eine Gruppe ist |
| 5   | Überlauf bei 375 px: einspaltige Grids wuchsen mit langen Namen und Links      | systemisch: einspaltige Grids sind auf `minmax(0, 1fr)` begrenzt                                   |
| 6   | Überlauf bei 375 px: `sr-only`-Tabellenkopf entkam dem Scroll-Container        | Scroll-Container sind jetzt Bezugsrahmen (`relative`)                                              |

Ergebnis nach den Änderungen: keine axe-Verstöße, kein Überlauf, Tastaturweg vollständig.
