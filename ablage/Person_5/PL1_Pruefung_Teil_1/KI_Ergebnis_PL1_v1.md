# PL1 – Ausgangssatz Ingenieur (Teilergebnis)

- Projekt: Prüfungsleistung, Teil 1
- Runde: 1
- Datum: 03.12.2026
- Bearbeitet von: laut Prüfungsblatt Kevin Schuster (Person_5) [00_Prüfungsleistung_Luftpfad.pdf, S. 1, „Die fünf Teile“]. Auf der Webseite ist der Teil noch niemandem zugeteilt, das trägt die Gruppe selbst ein.

Quellen:
- VTR = 04.03.01.018 Wartungsvertrag VTR-1005, Scan; Seite 2 am Bild gelesen.
- PB23 = 07.24.03.011 Preisbrief vom 04.12.2023.
- Nr. 15 = Postfach 15, Mail von Jasmin Ebert vom 18.11.2026.

## Ergebnis

### Die Zahl mit Rechenweg

| Satz Ingenieur | EUR je Stunde | Quelle |
|---|---|---|
| bei Vertragsbeginn (03.04.2018) | 89,00 | [VTR, S. 2, § 5, am Bild gelesen] |
| gültig ab 01.01.2023 („Satz bisher“) | 95,93 | [PB23, S. 1] |
| gültig ab 01.01.2024 („Neuer Satz“) | 101,74 | [PB23, S. 1] |

**Satz im November 2026: 101,74 EUR.** Jasmin Ebert rechnet ohne neuen Satz „mit dem Satz von 2024 weiter“ [Nr. 15, Frage 2]. Der Satz von 2024 ist 101,74 EUR [PB23, S. 1].

- 101,74 / 89,00 = 1,143146 → **14,31 % über dem Satz bei Vertragsbeginn**
- 101,74 / 95,93 = 1,060565 → 6,06 % über dem Satz davor (95,93 EUR)
- 95,93 / 89,00 = 1,077865 → der Satz davor lag 7,79 % über dem Satz bei Vertragsbeginn

Gegenprobe: 1,077865 × 1,060565 = 1,143146, das passt [Rechnung; Tabelle in `KI_Ergebnis_PL1_v1.csv`].

Hinweis: Der Brief nennt 6,05 v. H. [PB23, S. 1]. Das ist die Veränderung des Index (117,4 / 110,7 = 1,060524). Aus den gerundeten Sätzen ergeben sich 6,06 %, weil 101,74 auf Cent gerundet ist [Rechnung].

### Der Befund in einem Satz (Entwurf)

Belegt ist der Satz von 101,74 EUR ab 01.01.2024 durch den Preisbrief 07.24.03.011. Für den Satz davor (95,93 EUR ab 01.01.2023) fehlen der Preisbrief oder die Rechnung, mit der er entstanden ist. Ob der Brief von 2023 laut Preisliste eine Fortschreibung oder eine neue Vereinbarung ist, lässt sich nicht beantworten, weil die Preisliste 04.03.01.032 nicht vorliegt.

Wo gesucht wurde:
- Vertrag S. 1 bis 3: nur 89,00 EUR und der Verweis auf Anlage 3 [VTR, S. 1, Vorbemerkung; S. 2, § 5].
- PB23: nennt 95,93 EUR nur als „Satz bisher“, ohne Herleitung [PB23, S. 1].
- Index-Auszug: Er enthält nur 04.03.01.018 [00_Auszug_Datenraumindex.xlsx, Blatt Auszug].
- Volltext aller Dateien im Repository (`data/text/`): kein Treffer zu 95,93 außerhalb von PB23, kein Treffer zu 04.03.01.032.

## Was die Gruppe selbst entscheiden oder liefern muss

1. **Fehlende Unterlage:** 04.03.01.032 Anlage 3 Preisliste vom 06.03.2018 (S. 1) aus dem Datenraum des Kursteams in diesen Ordner legen. Den Pfad nennt das Prüfungsblatt [00_Prüfungsleistung_Luftpfad.pdf, S. 1, Teil 1]. Damit lassen sich die Frage „Fortschreibung oder neue Vereinbarung“ und der Abgleich des Satzes bei Vertragsbeginn beantworten.
2. **Vorschlag für die Prüfstelle der KI** (das Urteil trägt die Person selbst ein):
   - Antwort der KI: „Ingenieur 89,00 EUR bei Vertragsbeginn“.
   - Stelle in der Unterlage: 04.03.01.018, S. 2, oberster Absatz (§ 5, Fortsetzung).
   - Weil der Vertrag ein Scan ohne Textschicht ist, lohnt der Vergleich hier besonders.
3. **Vorschlag für eine Zeile der Tabelle auf der letzten Folie:** „Claude (Tagesagent der Projektakte), Rechenweg und Quellen gesucht; jede Zahl in 04.03.01.018 S. 2 und 07.24.03.011 S. 1 nachgeschlagen.“ Bitte anpassen.

## Geprüft

1. 89,00 EUR: Vertrag S. 2 als Bild mit 250 dpi gerendert und gelesen [VTR, S. 2].
2. 95,93 und 101,74 EUR: aus dem PDF-Text von 07.24.03.011 gelesen. Rechnerisch geprüft: 95,93 × 117,4 / 110,7 = 101,74 [PB23].
3. Prozentwerte mit Python (Decimal, kaufmännisch gerundet) gerechnet, Gegenprobe über das Produkt der Teilfaktoren.
