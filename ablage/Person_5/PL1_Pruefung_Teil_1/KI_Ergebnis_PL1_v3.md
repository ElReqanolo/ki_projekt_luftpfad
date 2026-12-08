# PL1 – Ausgangssatz Ingenieur

- Projekt: Prüfungsleistung, Teil 1
- Runde: 3
- Datum: 08.12.2026
- Federführend: Kevin Schuster (Person_5), auf der Webseite zugeteilt; passt zum Prüfungsblatt [00_Prüfungsleistung_Luftpfad.pdf, S. 1, „Teil 1, Ausgangssatz Ingenieur. Für Kevin Schuster“]

Unterlagen (Dokumentnummer = Dateischlüssel in den Quellenangaben):
- 04.03.01.032 = 04.03.01.032_2018-03-06_Anlage_3_Preisliste_Luftpfad_Anlagentechnik.pdf (Datenraum, Seite 1 zusätzlich am Bild gelesen)
- 07.24.03.011 = 07.24.03.011_2023-12-04_Indexberechnung_Luftpfad_Anlagentechnik.pdf (Preisbrief vom 04.12.2023)
- Postfach Nr. 15 = Mail Jasmin Ebert an Kai Landmann vom 18.11.2026 (15_2026-11-18_Offene_Posten_Kantbogen.eml)
- zusätzlich 04.03.01.018 = 04.03.01.018_2018-03-06_Wartungsvertrag_Torwinkel.pdf (Scan; S. 2 am 08.12.2026 am Bild gelesen)

## Änderungen gegenüber v2

Kein neues Feedback der Gruppe. Neufassung auf Wunsch im Chat vom 08.12.2026 („Mach PL 1-5“):
1. Jede Quellenangabe hat jetzt ein wörtliches Zitat aus der Textfassung, damit die Webseite die Stelle markiert (geänderte Anleitung, Abschnitt „Quellenangaben“). Alle Zitate mit Code geprüft.
2. Zuteilung eingetragen (Kevin Schuster); der Hinweis „Teil auf der Webseite übernehmen“ entfällt.
3. Frage „Welcher Stand ist belegt, was fehlt?“ genauer beantwortet: Neben der Herleitung von 95,93 EUR fehlt auch jeder Preisbrief nach dem 04.12.2023 (Suche im Datenraumindex ergänzt).
4. Zahlen unverändert (14,31 %, 6,06 %, 7,79 %).

## Ergebnis

### Die Zahl mit Rechenweg

| Satz Ingenieur | EUR je Stunde | Quelle |
|---|---|---|
| bei Vertragsbeginn (Vertrag beginnt 03.04.2018, Preisliste Stand 06.03.2018) | 89,00 | [04.03.01.032, S. 1, „Ingenieur Gebäudeautomation 89,00“; 04.03.01.018, S. 2, „für Ingenieur 89,00 EUR“; 04.03.01.018, S. 2, „Der Vertrag beginnt am 03.04.2018“] |
| Satz davor, gültig ab 01.01.2023 | 95,93 | [07.24.03.011, S. 1, „Satz bisher 95,93 EUR je Stunde, gültig ab 01.01.2023“] |
| Satz im November 2026 = Satz ab 01.01.2024 | 101,74 | [07.24.03.011, S. 1, „Neuer Satz 101,74 EUR je Stunde, gültig ab“] |

Warum 101,74 EUR der Satz im November 2026 ist: Die Abrechnung rechnet ohne neuen Satz „mit dem Satz von 2024 weiter“ [Postfach Nr. 15, „rechne ich mit dem Satz von 2024 weiter“]. Satz von 2024 ist der „Neue Satz“ des letzten Preisbriefs [07.24.03.011, S. 1, „Neuer Satz 101,74 EUR je Stunde, gültig ab“].

Rechnung (Python, Decimal, kaufmännisch auf zwei Nachkommastellen):
- 101,74 / 89,00 = 1,143146 → **14,31 % über dem Satz bei Vertragsbeginn** [Rechnung]
- 101,74 / 95,93 = 1,060565 → **6,06 % über dem Satz davor** [Rechnung]
- 95,93 / 89,00 = 1,077865 → der Satz davor lag **7,79 % über dem Satz bei Vertragsbeginn** [Rechnung]
- Gegenprobe: 1,077865 × 1,060565 = 1,143146 [Rechnung]

Hinweis für Fragen: Der Brief nennt als Veränderung 6,05 v. H. [07.24.03.011, S. 1, „6,05 v. H.“]. Das ist die Veränderung des Index von 110,7 auf 117,4 Punkte (117,4 / 110,7 = 1,0605) [07.24.03.011, S. 1, „Verbraucherpreisindex im Monat 2023-01: 110,7 Punkte“; Rechnung]. Aus den auf Cent gerundeten Sätzen ergeben sich 6,06 % [Rechnung].

Tabelle: `KI_Ergebnis_PL1_v3.csv`.

### Der Befund in einem Satz (Entwurf)

Belegt ist nur der Stand ab 01.01.2024 mit 101,74 EUR durch den Preisbrief 07.24.03.011, während ein Beleg für die Herleitung des Satzes davor (95,93 EUR ab 01.01.2023) und jeder spätere Preisbrief fehlen, und dieser Brief ist laut Preisliste eine **Fortschreibung** nach der Klausel des Vertrags und keine neue Vereinbarung [07.24.03.011, S. 1, „Anpassung des Preises nach der Gleitklausel des Vertrags VTR-1005“; 04.03.01.032, S. 1, „zum 1. Januar eines Jahres fortgeschrieben“].

Begründung „Fortschreibung“: Die Preisliste sagt „Die Preise werden nach der Preisanpassungsklausel des Vertrags zum 1. Januar eines Jahres fortgeschrieben“ [04.03.01.032, S. 1, „Die Preise werden nach der Preisanpassungsklausel des Vertrags“]. Der Brief bezeichnet sich selbst als Anpassung nach der Gleitklausel und ist nur von Luftpfad unterschrieben (Kai Landmann), nicht von Kantbogen oder Torwinkel [07.24.03.011, S. 1, „Preisanpassung nach Indexklausel“; 07.24.03.011, S. 1, „Kaufmännischer Geschäftsführer“]. Ob der Brief die Klausel richtig anwendet, ist Teil 2.

Wo nach dem fehlenden Beleg gesucht wurde (zählt laut Blatt als Befund [00_Prüfungsleistung_Luftpfad.pdf, S. 3, „Fehlt eine Angabe in den“]):
- Preisliste S. 1 und 2: nur 89,00 EUR, S. 2 enthält nur die Unterschrift [04.03.01.032, S. 2, „Henrike Baum, Technische Geschäftsführung“].
- Vertrag S. 1 bis 3: nur die Sätze bei Vertragsbeginn [04.03.01.018, S. 2, „Die Stundensätze betragen bei Vertragsbeginn für“].
- Preisbrief: nennt 95,93 EUR nur als „Satz bisher“, ohne Herleitung [07.24.03.011, S. 1, „Satz bisher 95,93 EUR je Stunde“].
- Datenraumindex im Firmenordner: nur eine Indexberechnung, die vom 04.12.2023 [00_Auszug_Datenraumindex.xlsx, Blatt Auszug, „Indexberechnung Preisgleitklausel Luftpfad Anlagentechnik GmbH“].
- Volltext aller Textfassungen im Repository (`data/text/`): 95,93 kommt nur im Preisbrief vor.

## Was die Gruppe selbst entscheiden oder liefern muss

1. **Prüfung durch Kevin Schuster** (das Urteil trägst du selbst ein). Vorschlag für die Prüfstelle:
   - Antwort der KI: „Satz Ingenieur bei Vertragsbeginn 89,00 EUR“.
   - Stelle in der Unterlage: 04.03.01.018, S. 2, § 5, zweiter Satz (Scan ohne Textschicht, dort lohnt der Vergleich am Bild besonders), oder 04.03.01.032, S. 1, Abschnitt 1, Zeile Ingenieur.
   - Urteil: von dir (stimmt, widerspricht oder nicht belegt).
2. **Vorschlag für die Zeile der letzten Folie:** „Kevin Schuster, Teil 1 | Claude (Projektakte mit unseren Unterlagen) | Sätze gesucht und Prozente gerechnet | jede Zahl in 04.03.01.032 S. 1, 07.24.03.011 S. 1 und Postfach 15 nachgeschlagen, Prozente mit Taschenrechner nachgerechnet“. Bitte anpassen.

## Geprüft

1. 89,00 EUR: Preisliste S. 1 (Textschicht und Bild) und Vertrag S. 2 am 08.12.2026 als Bild gerendert und gelesen; beide zeigen 89,00 EUR.
2. 95,93 und 101,74 EUR sowie der Satz „Satz von 2024“: wörtlich in den Textfassungen von 07.24.03.011 und Postfach Nr. 15 gefunden (Zitatprüfung mit Code, alle Zitate dieser Datei).
3. Prozentwerte mit Python (Decimal, ROUND_HALF_UP) gerechnet, Gegenprobe über das Produkt der Teilfaktoren.
