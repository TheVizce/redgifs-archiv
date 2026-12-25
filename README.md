# Clip-Archiv

Eigenes Archiv für RedGifs-Videos: sammeln, sortieren, abspielen. Adresse: https://thevizce.github.io/redgifs-archiv/

- **Suchen:** Reiter „RedGifs durchsuchen“: nach Thema oder Creator, einzelne, mehrere oder alle Videos eines Creators übernehmen. Braucht das Browserskript: am PC Tampermonkey, am iPhone Safari mit der App „Userscripts“ (nicht in der Home-Bildschirm-App). RedGifs sperrt direkte Abfragen.
- **Hinzufügen:** Links einfügen (auch viele auf einmal) oder am PC mit dem Tampermonkey-Skript `userscripts/clip-archiv.user.js` direkt auf RedGifs vormerken. Das Skript liefert Vorschaubild, Creator, Tags, Länge und Ton mit.
- **Filter beim Übernehmen:** Tags ausschließen oder verlangen, Videos ohne Tags auslassen, dazu Ton und Länge. Bei gemerkten Creatorn bleibt der Filter gespeichert.
- **Creator merken:** gemerkte Creator stehen auf der Startansicht der Suche; „Neue Videos holen“ sammelt alles Neue seit der letzten Sichtung.
- **Tags aufräumen:** eigene Tags umbenennen, zusammenlegen oder löschen; RedGifs-Tags bei einem Video entfernen oder überall ausblenden.
- **Personen:** eigenes Feld, mehrere pro Video. Ein Account lässt sich fest einer Person zuordnen; gleichnamige Tags und Accounts erscheinen als Vorschläge zum Bestätigen. Namen und Links kommen auch aus dem Organizer (nur gelesen).
- **Ordnen:** Listen, eigene Tags, Sterne, Favoriten, Notizen; mehrere Videos gleichzeitig bearbeiten.
- **Abspielen:** gefilterte Auswahl der Reihe nach oder zufällig, auf Wunsch automatisch weiter. Tasten: ←/→, F (Favorit), 0–5 (Sterne), Esc.
- **Vorschau:** sichtbare Karten zeigen das RedGifs-Embed ohne Ton; über „Vorschau an/aus“ abschaltbar (spart Datenvolumen).
- **Speicher:** IndexedDB `redgifs-archiv`, Abgleich über den gemeinsamen Sync (`tool-daten/redgifs-archiv/`), dazu JSON-Backup.

Gespeichert werden nur Links und Angaben, keine Videos. Löscht RedGifs ein Video, ist es auch hier nicht mehr abspielbar.
