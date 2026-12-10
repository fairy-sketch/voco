# Eadem · Klick-Dummy voco The Hague

Statischer Prototyp für den Pitch bei voco The Hague. Eadem-Rahmen (Bento, ein Eingang, Kanalseiten, «Our brand» mit sieben Fragen) mit den Kanälen eines Hotels: Offers and packages, Social media, Newsletter, In-house, Motion, Website. Oberfläche und Stücke auf Englisch.

- `src/` Quellen: `data.js` (alles über voco, mit Quelle), `pieces.js` (Stücke im voco-Look), `app1.js`/`app2.js` (Ansichten), `base.css` (Eadem-Rahmen), `voco.css`, `logo.svg`, `finch.svg`
- `python3 build.py` baut `dist/index.html`. Schriften liegen in `dist/fonts/`.
- Sprache EN | NL (Regler in der Seitenleiste): Oberfläche und Stücke. Der Code ist englisch, das Niederländische steht in `src/nl.json`, gebaut aus `i18n/nl*.py` mit `python3 i18n/merge.py` (prüft Zahlen, Tage, Monate und Namen je Eintrag).
- Tests:
  - `tests/smoke.py` klickt jeden Knopf auf jedem Bildschirm und meldet Knöpfe ohne sichtbare Folge.
  - `tests/pieces.py en,nl` rendert jedes Stück (Thema × Format × Variante × Kopf, offen und beantwortet) und meldet Abgeschnittenes, Überstehendes, Umbrüche.
  - `tests/journeys.py en|nl desktop|phone` spielt den Arbeitstag von voco-Marketing durch und macht Screenshots.
  - `NLMODE=1 tests/harvest.py` klickt alles auf Niederländisch durch und listet Texte, die noch englisch sind.
- Hosting: Netlify mit diesem Repo verbinden, Build command leer, Publish directory `dist` (steht in `netlify.toml`). Suchmaschinen sind per `X-Robots-Tag: noindex` ausgeschlossen. Dort laden die Fotos direkt von thehague.vocohotels.com; in einem Claude-Artefakt sind fremde Bilder gesperrt, dort stehen beschriftete Platzhalter.
- Stand der Fakten: thehague.vocohotels.com, gelesen am 10. Dezember 2026. Die Beispiele stehen auf Dezember 2026 (ausserhalb 10.–22.12. zeigt der Dummy Montag, 14.12.).
- Nach jeder Änderung in `src/`: `python3 build.py`, dann `dist/index.html` mit committen. Netlify baut nichts selbst.
