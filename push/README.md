# Push-Dienst (Cloudflare)

Mitteilungen für die Boarderweek-App: Anmeldungen der Geräte, Erinnerungen 15 Minuten vor einem Event (auch bei geschlossener App) und Nachrichten des Teams an alle.

| Teil | Name bei Cloudflare | Aufgabe |
|---|---|---|
| Worker | `boarderweek-push` | https://boarderweek-push.philipp-ley.workers.dev, Quellcode: `worker.js` |
| D1-Datenbank | `boarderweek` (EU) | Geräte, Erinnerungen, gesendete Nachrichten, VAPID-Schlüssel. Tabellen: `schema.sql` |
| Queue | `boarderweek-push` | Versand in Paketen zu 8 Geräten |
| Cron | jede Minute | fällige Erinnerungen in die Queue legen |

Die App findet den Dienst über `daten/einstellungen.csv` (Eintrag „Push-Dienst“). Ohne Eintrag sind Mitteilungen in der App ausgeblendet.

## Schnittstellen

| Pfad | Wer | Zweck |
|---|---|---|
| `GET /key` | App | öffentlicher VAPID-Schlüssel |
| `POST /subscribe` | App | Gerät anmelden (mit `hello:true` kommt eine Bestätigung aufs Gerät) |
| `POST /unsubscribe` | App | Gerät und seine Erinnerungen löschen |
| `POST /reminders` | App | Erinnerungen eines Geräts abgleichen |
| `GET /news` | App | Updates (Änderungen und Infos des Teams, die letzten 80), 60 s zwischengespeichert |
| `GET /status` | Team-Seite, mit Passwort | Anzahl Geräte, Erinnerungen, letzte Nachrichten |
| `POST /send` | Team-Seite, mit Passwort | Nachricht an alle, nur in der App (`push:false`) oder Test an ein Gerät. Bei einer Änderung am Programm dazu `rem` (siehe unten) |
| `POST /news/remove` | Team-Seite, mit Passwort | Update aus der App nehmen, bei einer Änderung ebenfalls mit `rem` |

Erlaubte Absender-Seiten (CORS): `https://boarderweek-app.pages.dev`, `https://philipply.github.io` und `localhost` zum Testen. Ändert sich die Adresse der App, muss `ORIGINS` in `worker.js` angepasst werden.

## Änderungen am Programm

Der Dienst kennt das Programm nicht. Die Änderung steckt im Link der Nachricht (siehe README der App, „So reist eine Änderung“). Damit geplante Erinnerungen auch auf Handys stimmen, auf denen die App zu bleibt, schickt die Team-Seite `rem` mit: `{ start, drop, put }`. `start` ist der Beginn der Woche, `drop` nennt die Zeitpunkte, die wegfallen (`4|17:00`), `put` die Erinnerungen, die neu oder anders kommen. `moveReminders()` wendet das auf alle Geräte an, die für diese Woche Erinnerungen haben.

## Team-Passwort

Im Cloudflare-Dashboard: Workers & Pages, `boarderweek-push`, Einstellungen, Variablen und Secrets, Hinzufügen: Typ „Secret“, Name `ADMIN_TOKEN`, Wert selbst wählen (mindestens 12 Zeichen), bereitstellen. Ohne Secret ist Senden gesperrt.

## Technik

Web Push nach RFC 8291 (aes128gcm) und RFC 8292 (VAPID), nur mit WebCrypto. Die VAPID-Schlüssel erzeugt der Worker beim ersten Aufruf selbst und legt sie in D1 ab (Tabelle `config`). Werden sie gelöscht, entstehen neue, und alle Geräte müssen Mitteilungen einmal neu einschalten.

Gratis-Tarif: 10 ms CPU und 50 externe Anfragen pro Aufruf, daher Pakete zu 8 Geräten über die Queue (10.000 Queue-Operationen pro Tag, das reicht für rund 26.000 Mitteilungen am Tag). Geräte, die der Push-Dienst als nicht mehr gültig meldet (404/410), werden gelöscht; nach 5 Fehlversuchen ebenfalls.

Gespeichert werden nur die anonyme Empfangsadresse des Geräts (mit den zwei Schlüsseln zum Verschlüsseln), die Erinnerungen und die gesendeten Team-Nachrichten. Erinnerungen werden zwei Tage nach dem Termin gelöscht.

## Ändern

Code in `worker.js` ändern und im Cloudflare-Dashboard unter „Code bearbeiten“ einfügen oder mit Wrangler hochladen (Bindings: D1 `DB`, Queue-Producer `PUSHQ`, Queue-Consumer auf demselben Worker mit Batch-Größe 1, Cron `* * * * *`).
