# Programm pflegen

Die App liest ihr Programm aus Tabellen in diesem Ordner. Wer eine Tabelle ändert, ändert die App. Neue Inhalte sind etwa eine Minute nach dem Speichern online und kommen beim nächsten Öffnen der App an.

## So änderst du eine Tabelle auf github.com

1. Datei anklicken, zum Beispiel `programm.csv`.
2. Oben rechts auf den Stift (Edit) tippen.
3. Zeile ändern, ergänzen oder löschen. Kommas trennen die Spalten. Steht in einem Feld selbst ein Komma, kommt das ganze Feld in Anführungszeichen: `"Apéro, Udo West"`.
4. „Commit changes…“ und dann noch einmal „Commit changes“ tippen.

Lieber in Excel oder Google Tabellen arbeiten? Datei herunterladen, bearbeiten, als CSV speichern (Komma oder Semikolon, beides geht) und wieder hochladen.

## Die Tabellen

| Datei | Inhalt |
|---|---|
| `programm.csv` | Programm der aktuellen bzw. nächsten Woche |
| `deals.csv` | Après-Ski-Deals |
| `einstellungen.csv` | Nächster Termin, Buchungslink, Statistik, optionale Links auf Google-Tabellen |
| `demo-2026/` | Die Woche 2026 für die Demo (`?demo`). Nicht ändern. |

## programm.csv

Eine Zeile pro Programmpunkt.

| Spalte | Pflicht | Beispiel | Hinweis |
|---|---|---|---|
| Datum | ja | `2027-12-11` oder `11.12.2027` | Der früheste Tag ist Tag 1 der Woche. Die Woche hat 8 Tage (Anreise bis Abreise). |
| Start | ja | `23:00` | |
| Ende | nein | `04:00` | Leer: Partys laufen 4 Stunden, alles andere 90 Minuten. Endet nach Mitternacht? Einfach die Uhrzeit eintragen. |
| Ab | nein | `ja` | Zeigt „ab 9:00“ statt einer festen Startzeit. |
| Titel | ja | `Opening Party` | |
| Kategorie | ja | `Party` | Eine von: Party, Ski & Board, Fun & Test, Chill, Service. Bestimmt Farbe und Symbol. |
| Ort | nein | `Jackie` | Bekannte Orte stehen auf der Karte (Liste unten). Ein anderer Name erscheint nur als Text. Leer: „Überall im Ort“, bei Service „In deiner Unterkunft“. |
| Infos | nein | `Welcome Shots \| Einlass ab 22 Uhr` | Mehrere Punkte mit `\|` trennen. |
| Line-up | nein | `Apéro \| Udo West \| PA69` | Mehrere Acts mit `\|` trennen. |
| Hinweis | nein | `Wegen Wind auf 13 Uhr verschoben` | Erscheint fett in Liste und Event. |

**Bekannte Orte:** Le Board, Rooftop Le Board, Le Rooftop, Forum Joseph Fontanet, Place de Caron, Place des Arolles, Easy Funpark, 360° Bar, Jackie, Saloon, Club Malaysia, Fahrenheit 7. Auch alle Hotels und Residenzen aus der Hotelwahl gehen. Neue Orte müssen einmal in die App eingebaut werden.

**Hauptact des Tages** (gelb markiert): wählt die App selbst, Party vor Ski, bei Gleichstand der Punkt mit dem größten Line-up.

**„geändert“ und „neu“:** setzt die App von selbst. Wer die App schon offen hatte, sieht 48 Stunden lang „geändert“ an Punkten mit neuer Uhrzeit, neuem Ort oder neuem Hinweis, und „neu“ an neuen Punkten. Unter dem Programm steht der Programm-Stand.

**Ankommen:** Die vier Schritte am Anreisetag lesen Zeiten aus Punkten mit „Baggage“, „Check-In | Event“, „Check-In | Unterk“, „Opening“ und „Welcome“ im Titel. Fehlen sie, stehen dort Standardzeiten.

## deals.csv

| Spalte | Beispiel |
|---|---|
| Bar | `Jackie` |
| Angebot | `Bier` |
| Preis | `9 €`, `−1 €` (wird zu „1 € günstiger“) oder `−15 %` (wird zu „15 % Rabatt“) |

Ist die Bar ein bekannter Ort, erscheinen ihre Deals auch auf der Ortsseite und bei Events dort.

## einstellungen.csv

| Eintrag | Bedeutung |
|---|---|
| Nächste Woche von / bis | Termin für die Ansicht nach der Woche („Nächste Boarderweek“, Countdown) |
| Buchungslink | Ziel von „Jetzt buchen“ |
| Statistik-Code | Name der Seite bei GoatCounter (z. B. `boarderweek` für boarderweek.goatcounter.com). Leer: keine Zählung, kein Feedback. |
| Programm-Link / Deals-Link | Optional: Link auf eine als CSV veröffentlichte Google-Tabelle mit denselben Spalten (in Google Tabellen: Datei, Teilen, Im Web veröffentlichen, CSV). Dann gilt die Google-Tabelle statt der Datei hier. Noch nicht mit einer echten Google-Tabelle ausprobiert: vor dem Einsatz einmal testen. |

## Mitteilungen senden

Wer in der App Mitteilungen erlaubt hat, bekommt Erinnerungen 15 Minuten vor seinen Events und Nachrichten vom Team, auch bei geschlossener App. Auf dem iPhone geht das nur in der installierten App (ab iOS 16.4).

**Einmalig: Team-Passwort festlegen.** Auf dash.cloudflare.com: Workers & Pages, `boarderweek-push`, Einstellungen, Variablen und Secrets, Hinzufügen. Typ „Secret“, Name `ADMIN_TOKEN`, Wert ein selbst gewähltes Passwort mit mindestens 12 Zeichen, dann bereitstellen.

**Senden:**

1. https://philipply.github.io/boarderweek/team.html öffnen und mit dem Team-Passwort anmelden.
2. Titel und Text schreiben, optional das Event wählen, das sich beim Antippen öffnet.
3. „Test an dieses Gerät“ tippen (klappt, wenn auf diesem Gerät in der App Mitteilungen an sind), dann „An alle senden“.

Für alles, was alle wissen müssen, bleibt der WhatsApp-Kanal der Weg, der alle erreicht. Mitteilungen ergänzen ihn für Kurzfristiges.

Technik und Datenschutz: `push/README.md`.

## Neue Saison anlegen

1. In `programm.csv` alle alten Zeilen löschen und das neue Programm eintragen. Solange keine Zeile drinsteht, zeigt die App „Nächste Boarderweek“ mit Termin aus `einstellungen.csv`.
2. `deals.csv` aktualisieren.
3. In `einstellungen.csv` den Termin danach auf das Folgejahr setzen.

Kalendereinträge: Für die Woche 2026 liegen fertige Kalenderdateien im Ordner `cal/`. Für neue Programme erzeugt die App den Eintrag selbst. Bitte einmal auf einem iPhone testen.
