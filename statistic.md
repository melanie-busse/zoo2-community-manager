

  4. Anzahl Webseiten: Gemeint sind eigenständige Webseiten/Apps/Subprojekte im Repository oder Workspace (falls es ein Monorepo oder mehrere Apps gibt, sonst klar als 1 Haupt-Webanwendung ausweisen und ggf. vorhandene Sub-Apps/Portale erwähnen).
  5. Anzahl Services: Alle Service-, API-Client-, Scraping-, Übersetzungs- oder Business-Logic-Module (z. B. *service*, *Service*, Ordner wie services/ oder lib/services/).
  6. Anzahl Komponenten: Alle UI-Komponenten (z. B. .tsx/.jsx in components/ oder UI-Ordnern, exklusive reiner Route-page.* und layout.*-Dateien).
  7. Anzahl programmierte Zeilen: Gesamtzahl der Codezeilen im eigenen Quellcode (aufgeteilt nach Code, Kommentaren und Leerzeilen bzw. nach Dateitypen wie .ts, .tsx, .css, .json, .prisma).

  Zusätzlich – sinnvolle Ergänzungen für einen Überblick über den Zoo-Manager:
  - API-Routen & Server Actions: Anzahl der Backend-Endpunkte (route.ts/route.js) bzw. Server Actions.
  - Datenbank & ORM (Prisma/SQL): Anzahl der Prisma-Modelle / Tabellen (z. B. für Tiere, Farbvarianten, Gehege, Statuen, Mitglieder).
  - Tests: Anzahl der Testdateien und Testfälle (Unit-, Integrations- oder E2E-Tests).
  - Pakete / Dependencies: Anzahl der direkten Dependencies in package.json (plus kurze Nennung der Hauptpakete).

  Stelle die Ergebnisse in einer klaren Zusammenfassungstabelle dar und ergänze bei Bedarf kurze Hinweise, falls bestimmte Begriffe im Code mehrdeutig sind (z. B. Services vs. Helpers/Repositories oder Komponenten vs. Seiten).
  Bitte alles erstellen auch die zusätzlich sinnvollen

  Made 1 scratchpad edit +156, ran 3 shell commands

  ───────────────────────┬──────────────────────────────────────────────────────────────────────────┐                           
  │  #  │       Kennzahl       │           Wert            │                               Kurz erklärt                               │                           
  ├─────┼──────────────────────┼───────────────────────────┼──────────────────────────────────────────────────────────────────────────┤                           
  │ 1   │ Programmierte Seiten │ 80                        │ 80 eigene Seiten, jede in 6 Sprachen (rechnerisch 480 Adressen)          │                           
  ├─────┼──────────────────────┼───────────────────────────┼──────────────────────────────────────────────────────────────────────────┤                           
  │ 2   │ Sprachdateien        │ 222                       │ 37 Themenbereiche × 6 Sprachen, je etwa 1.620 Texte                      │                           
  ├─────┼──────────────────────┼───────────────────────────┼──────────────────────────────────────────────────────────────────────────┤                           
  │ 3   │ Bilder               │ 1.366                     │ alle in public/, zusammen etwa 737 MB                                    │                           
  ├─────┼──────────────────────┼──────────────────────