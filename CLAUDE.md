# Clip-Archiv – Hinweise für Claude

## Dieses Tool
- IndexedDB `redgifs-archiv` (Stores `videos`, `meta`), localStorage nur `clipArchiv.ui`.
- Sync: Ordner `redgifs-archiv/`, `shards: 16` (nie ändern), `collections: v (array), lists, persons, skip, creators (map)`. `SYNC.changed()` steckt in `write()`.
- Neue Felder eines Videos müssen in `clean()` ergänzt werden, sonst gehen sie bei Sync und Backup verloren. `siteData()` = nur Angaben von RedGifs.
- Personen: `persons[id] = {name, alt, accounts, org}`. Am Video `p` (zugeordnet) und `np` (trotz Account nicht dabei), beide nur wenn belegt. Zuordnung über Accounts wird mit `personsOf()` berechnet, nie ins Video geschrieben. Namensgleichheit (Tag, Account, Organizer) ist nur ein Vorschlag, der Nutzer bestätigt; Abgelehntes steht in `skip`.
- RedGifs-Tags immer über `tagsOf(v)` anzeigen und filtern: `v.nt` = bei diesem Video entfernt, `skip['h:<tag klein>']` = überall ausgeblendet. `v.tags` bleibt vollständig, weil es beim Einlesen aufgefrischt wird.
- Organizer (`bp-organizer`, Store `kv`, Schlüssel `entries`) nur lesen und nie anlegen (`loadOrganizer()`); Link `/b-organizer/#e=<id>`.
- Wiedergabe nur über das offizielle Embed `redgifs.com/ifr/<id>`. Direkte Video-Adressen sind signiert und laufen ab, deshalb nicht speichern. Das Embed ist fremder Ursprung: Ende/Ton/Pause sind nicht auslesbar, „Auto“ rechnet mit der Videolänge.
- Ton: Das Embed startet immer stumm. Das Browserskript läuft im Player-iframe (nur bei `name="clip-archiv-player"`), merkt sich die Wahl (`sound`) und schaltet ein; blockt der Browser das, reicht ein Tipp aufs Video. In Safari ist ein Tipp pro Video unvermeidbar (Nutzeraktion gilt nicht für fremde iframes); dort nie vorher `muted = false` setzen, sonst hält Safari das Video an (Fehler in Skript 1.2/1.3). Status kommt per `rga: 'ton'` ans Tool und steht im Menü ⋯.
- Bei neuer Skript-Version auch `NEED` in `index.html` und `userscripts/clip-archiv.meta.js` (Kopfzeilen, von der iPhone-App für Updates verlangt) anpassen.
- Gemerkte Creator: `creators[name klein] = {name, at, seen}`; „Neue Videos holen“ zeigt alles nach `seen`, das erst mit „Als gesehen markieren“ weiterrückt.
- Filter der Suche: `D.f` (`cleanFilter`, `passes`), passende Treffer immer über `found()`, angezeigte über `visible()` (bei Creatorn ohne die schon archivierten, `UI.showHave`). Bei gemerkten Creatorn in `creators[k].f` gespeichert (nur wenn belegt) und auch von „Neue Videos holen“ angewendet.
- Vorschau: RedGifs liefert Bilder auf fremden Seiten nicht aus (vermutlich Hotlink-Schutz). Nicht umgehen (Referer, Proxy, Skript), sondern `live()`: offizielles Embed in den sichtbaren Karten, höchstens 6 (Handy) bzw. 12 (PC).
- `seen` wird gesammelt beim Schließen des Players gespeichert, nicht pro Video (sonst zu viele Sync-Uploads).
- Suche: `api()` → Browserskript (Positivliste `ALLOWED`) oder direktes `fetch`. Treffer liegen in `D.items` und sind erst nach dem Übernehmen im Archiv; `cur()` im Player kann eine Vorschau sein.
- Nach `apply` immer über `byId.get(id)` arbeiten, nie alte Objekte festhalten.
- Userscript nur mit `GM.*` (Promises) schreiben, damit es auch in der iPhone-App „Userscripts“ läuft; dort kein `unsafeWindow`, Mitlesen von `fetch` entfällt. RedGifs sperrt direkte Abfragen (CORS, am 24.12.2026 am iPhone bestätigt).
- Userscript: Übergabe über GM-Speicher (`outbox`) und `postMessage` (`rga: hello/ping/deliver/ack/api/apires`). Bei Änderungen `@version` und `VERSION` erhöhen.

## Gemeinsame Regeln
Siehe `CLAUDE.md` und `README.md` im Repo `startseite`: kein `localStorage.clear()`, keine fremden Datenbanken beschreiben, keine eigenen Token-Felder, `sync-v1.js` nicht kopieren, Speicherfehler sichtbar melden, JSON-Export/Import erhalten, Safe-Area beibehalten. Direkte Pushes auf `main` sind erlaubt.
