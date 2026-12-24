# Clip-Archiv

Eigenes Archiv für RedGifs-Videos: sammeln, sortieren, abspielen. Adresse: https://thevizce.github.io/redgifs-archiv/

- **Suchen:** Reiter „RedGifs durchsuchen“: nach Thema oder Creator, einzelne, mehrere oder alle Videos eines Creators übernehmen. Läuft über das Tampermonkey-Skript (ohne Skript nur, falls RedGifs direkte Abfragen erlaubt).
- **Hinzufügen:** Links einfügen (auch viele auf einmal) oder am PC mit dem Tampermonkey-Skript `userscripts/clip-archiv.user.js` direkt auf RedGifs vormerken. Das Skript liefert Vorschaubild, Creator, Tags, Länge und Ton mit.
- **Ordnen:** Listen, eigene Tags, Sterne, Favoriten, Notizen; mehrere Videos gleichzeitig bearbeiten.
- **Abspielen:** gefilterte Auswahl der Reihe nach oder zufällig, auf Wunsch automatisch weiter. Tasten: ←/→, F (Favorit), 0–5 (Sterne), Esc.
- **Speicher:** IndexedDB `redgifs-archiv`, Abgleich über den gemeinsamen Sync (`tool-daten/redgifs-archiv/`), dazu JSON-Backup.

Gespeichert werden nur Links und Angaben, keine Videos. Löscht RedGifs ein Video, ist es auch hier nicht mehr abspielbar.
