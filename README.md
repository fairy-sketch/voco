# Eadem · Klick-Dummy voco The Hague

Statischer Prototyp für den Pitch bei voco The Hague. Eadem-Rahmen (Bento, ein Eingang, Kanalseiten, «Our brand» mit sieben Fragen) mit den Kanälen eines Hotels: Offers and packages, Social media, Newsletter, In-house, Motion, Website. Oberfläche und Stücke auf Englisch.

- `src/` Quellen: `data.js` (alles über voco, mit Quelle), `pieces.js` (Stücke im voco-Look), `app1.js`/`app2.js` (Ansichten), `base.css` (Eadem-Rahmen), `voco.css`, `logo.svg`, `finch.svg`
- `python3 build.py` baut `dist/index.html`. Schriften liegen in `dist/fonts/`.
- `python3 tests/smoke.py` klickt jeden Knopf auf jedem Bildschirm und meldet Knöpfe ohne sichtbare Folge. `tests/flow.py` spielt die Hauptabläufe durch.
- Hosting: Netlify mit diesem Repo verbinden, Build command leer, Publish directory `dist` (steht in `netlify.toml`). Suchmaschinen sind per `X-Robots-Tag: noindex` ausgeschlossen. Dort laden die Fotos direkt von thehague.vocohotels.com; in einem Claude-Artefakt sind fremde Bilder gesperrt, dort stehen beschriftete Platzhalter.
- Stand der Fakten: thehague.vocohotels.com, gelesen am 10. Dezember 2026. Die Beispiele stehen auf Dezember 2026 (ausserhalb 10.–22.12. zeigt der Dummy Montag, 14.12.).
- Nach jeder Änderung in `src/`: `python3 build.py`, dann `dist/index.html` mit committen. Netlify baut nichts selbst.
