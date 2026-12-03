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

Siehe unten.
