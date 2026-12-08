# PL3 – Näherung mit dem Index

- Projekt: Prüfungsleistung, Teil 3
- Runde: 2
- Datum: 08.12.2026
- Federführend: Selim Ahrens (Person_3), auf der Webseite zugeteilt; passt zum Prüfungsblatt [00_Prüfungsleistung_Luftpfad.pdf, S. 2, „Teil 3, Näherung mit dem Index. Für Selim Ahrens“]

Unterlagen:
- 07.24.03.011 = 07.24.03.011_2023-12-04_Indexberechnung_Luftpfad_Anlagentechnik.pdf (Preisbrief vom 04.12.2023)
- Indexreihen_VPI_Basiszins.xlsx, Blatt VPI (Laufwerk von Person_2; zählt laut Blatt als 2 Seiten)
- Postfach Nr. 15 = Mail Jasmin Ebert an Kai Landmann vom 18.11.2026 (15_2026-11-18_Offene_Posten_Kantbogen.eml)

## Änderungen gegenüber v1

Kein neues Feedback der Gruppe. Neufassung auf Wunsch im Chat vom 08.12.2026 („Mach PL 1-5“):
1. Jede Quellenangabe hat jetzt ein wörtliches Zitat (Zeile des Blatts VPI, Satz aus Brief und Mail); alle Zitate mit Code geprüft.
2. Zuteilung eingetragen (Selim Ahrens).
3. Befund geschärft: Zum Stichtag des Briefs 2023 passt der Januarwert, also für den 01.01.2027 der Januar 2027. Die Tabelle endet mit September 2026.
4. Zahl unverändert: 107,55 EUR.

## Ergebnis

### Die Zahl mit Rechenweg

Formel laut Blatt wie im Preisbrief von 2023: Satz mal neuer Wert durch alter Wert [00_Prüfungsleistung_Luftpfad.pdf, S. 2, „Rechnen Sie wie im Preisbrief von 2023: Satz mal neuer Wert durch alter Wert“].

| Schritt | Wert | Quelle |
|---|---|---|
| Satz des letzten Preisbriefs (ab 01.01.2024) | 101,74 EUR je Stunde | [07.24.03.011, S. 1, „Neuer Satz 101,74 EUR je Stunde, gültig ab“] |
| Alter Wert = Index Januar 2024, im Brief der neue Wert | 117,4 Punkte | [00_Prüfungsleistung_Luftpfad.pdf, S. 2, „Alter Wert ist der Indexwert vom Januar 2024“; 07.24.03.011, S. 1, „im Monat 2024-01: 117,4 Punkte“] |
| Kontrolle in der Tabelle | 117,4 (Basis 2020) | [Indexreihen_VPI_Basiszins.xlsx, Blatt VPI, „2024-01“] |
| Neuer Wert = letzter Wert der Tabelle (September 2026) | 124,1 Punkte | [00_Prüfungsleistung_Luftpfad.pdf, S. 2, „letzte Wert der Tabelle“; Indexreihen_VPI_Basiszins.xlsx, Blatt VPI, „2026-09“] |
| Faktor | 124,1 / 117,4 = 1,057070 (+5,71 %) | [Rechnung] |
| **Satz Ingenieur zum 01.01.2027** | 101,74 × 124,1 / 117,4 = 107,5463 → **107,55 EUR je Stunde** | [Rechnung] |

Kontrolle der Methode am Brief selbst: 95,93 × 117,4 / 110,7 = 101,74 EUR, genau der neue Satz des Briefs [07.24.03.011, S. 1, „Satz bisher 95,93 EUR je Stunde, gültig ab 01.01.2023“; 07.24.03.011, S. 1, „Verbraucherpreisindex im Monat 2023-01: 110,7 Punkte“; Rechnung].

Tabelle: `KI_Ergebnis_PL3_v2.csv`.

### Der Befund in einem Satz (Entwurf)

Nicht zum 01.01.2027 passt der letzte Stand der Indextabelle, der Wert vom September 2026 (124,1), denn der Brief von 2023 rechnet für den Satz ab 01.01.2024 mit dem Januarwert 2024, für den 01.01.2027 wäre also der Januar 2027 nötig, und den hat die Tabelle nicht, weil sie nur bis September nachgetragen ist [Indexreihen_VPI_Basiszins.xlsx, Blatt VPI, „letzter Wert September 2026“; 07.24.03.011, S. 1, „im Monat 2024-01: 117,4 Punkte“; Postfach Nr. 15, „ich habe sie bis September nachgetragen“].

Hinweise für Fragen:
- Die Tabelle wechselt im Januar 2020 die Basis von 2015 auf 2020 [Indexreihen_VPI_Basiszins.xlsx, Blatt VPI, „2019-12 | 105.5 | 2015“; Indexreihen_VPI_Basiszins.xlsx, Blatt VPI, „2020-01 | 99.7 | 2020“]. Beide Werte der Rechnung haben Basis 2020, sie lassen sich also teilen [Rechnung].
- Der Vertrag nennt den Index nur als Ersatz und mit Basis 2010 [04.03.01.018, S. 1, „für Deutschland (Basis 2010 gleich 100) an ihre Stelle“]. Das gehört zu Teil 2; deshalb ist 107,55 EUR eine Näherung und kein Satz nach Vertrag.
- Die Abrechnung wollte bis 30.11. einen neuen Satz haben, sonst rechnet sie mit dem Satz von 2024 weiter [Postfach Nr. 15, „Wenn ich bis 30.11. keinen neuen Satz habe“].

## Was die Gruppe selbst entscheiden oder liefern muss

Alle drei Unterlagen dieses Teils liegen im Repository, es fehlt nichts.

1. **Prüfung durch Selim Ahrens** (das Urteil trägst du selbst ein). Vorschlag für die Prüfstelle:
   - Antwort der KI: „Letzter Wert der Tabelle: 124,1 Punkte im September 2026“.
   - Stelle in der Unterlage: Indexreihen_VPI_Basiszins.xlsx, Blatt VPI, letzte Zeile (2026-09) und Kopfzeile 2.
   - Urteil: von dir.
2. **Vorschlag für die Zeile der letzten Folie:** „Selim Ahrens, Teil 3 | Claude (Projektakte mit unseren Unterlagen) | Indexrechnung aufgestellt | 117,4 und 124,1 im Blatt VPI nachgeschlagen, Methode am Brief 07.24.03.011 nachgerechnet (95,93 × 117,4 / 110,7 = 101,74)“. Bitte anpassen.

## Geprüft

1. 117,4 (2024-01) und 124,1 (2026-09) mit Basis 2020: in der Textfassung des Blatts VPI gefunden (Zitatprüfung mit Code) und im Brief gegengelesen.
2. Methode des Briefs nachgerechnet: 95,93 × 117,4 / 110,7 = 101,74 (Python, Decimal).
3. 101,74 × 124,1 / 117,4 = 107,5463 → 107,55 EUR (Python, Decimal, ROUND_HALF_UP).
