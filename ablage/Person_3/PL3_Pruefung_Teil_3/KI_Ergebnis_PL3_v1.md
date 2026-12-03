# PL3 – Näherung mit dem Index

- Projekt: Prüfungsleistung, Teil 3
- Runde: 1
- Datum: 03.12.2026
- Bearbeitet von: laut Prüfungsblatt Selim Ahrens (Person_3) [00_Prüfungsleistung_Luftpfad.pdf, S. 2, Teil 3]. Auf der Webseite ist der Teil noch niemandem zugeteilt.

Quellen:
- PB23 = 07.24.03.011 Preisbrief vom 04.12.2023.
- IDX = Indexreihen_VPI_Basiszins.xlsx, Blatt VPI.
- Nr. 15 = Postfach 15, Mail von Jasmin Ebert vom 18.11.2026.

## Ergebnis

### Die Zahl mit Rechenweg

Formel wie im Preisbrief 2023: Satz × neuer Wert / alter Wert [Prüfungsblatt, Teil 3; PB23, S. 1].

| Schritt | Wert | Quelle |
|---|---|---|
| Satz (letzter Preisbrief, ab 01.01.2024) | 101,74 EUR | [PB23, S. 1] |
| Alter Wert: VPI Januar 2024 (der „neue Wert“ des letzten Preisbriefs) | 117,4 | [PB23, S. 1; IDX, Blatt VPI, Zeile 2024-01] |
| Neuer Wert: letzter Wert der Tabelle (2026-09) | 124,1 | [IDX, Blatt VPI, Zeile 2026-09] |
| Faktor | 124,1 / 117,4 = 1,057070 (+5,71 %) | [Rechnung] |
| **Satz Ingenieur zum 01.01.2027** | 101,74 × 1,057070 = **107,55 EUR** | [Rechnung] |

### Der Befund in einem Satz (Entwurf)

Der letzte Tabellenwert ist September 2026 (124,1). Der Preisbrief von 2023 rechnet für den Satz zum 01.01.2024 aber mit dem Januarwert (2024-01), passend wäre für den 01.01.2027 also der Januar 2027. Diesen Wert gibt es am 03.12.2026 noch nicht, deshalb ist der Satz von 107,55 EUR nur eine Näherung mit einem Stand, der vier Monate vor dem Datum liegt [IDX, Blatt VPI, Kopfzeile 2 „letzter Wert September 2026“ und Zeile 2026-09; PB23, S. 1; Nr. 15, Frage 2 „bis September nachgetragen“].

Dazu zwei Hinweise für den Vortrag:
- Die Tabelle wechselt im Januar 2020 die Basis, von 2015 auf 2020 (2019-12: 105,5 → 2020-01: 99,7). Alte und neue Werte lassen sich nicht direkt teilen; die Rechnung hier nutzt nur Werte auf Basis 2020 [IDX, Blatt VPI, Spalte Basis].
- Der Vertrag nennt für den VPI Basis 2010 und nur als Ersatz für Tariflöhne und Erzeugerpreise [04.03.01.018, S. 1, § 4]. Das gehört zu Teil 2, die Zahl von Teil 3 hängt davon nicht ab.

## Was die Gruppe selbst entscheiden oder liefern muss

Nichts fehlt: Alle drei Unterlagen dieses Teils liegen im Repository.

1. **Vorschlag für die Prüfstelle der KI:**
   - Antwort der KI: „letzter Wert 124,1 im September 2026“.
   - Stelle in der Unterlage: Indexreihen_VPI_Basiszins.xlsx, Blatt VPI, letzte Zeile (2026-09) und Kopfzeile 2.
2. **Vorschlag für eine Zeile der Tabelle auf der letzten Folie:** „Claude (Tagesagent), Indexrechnung aufgestellt; Werte 117,4 und 124,1 im Blatt VPI nachgeschlagen, Formel am Brief 07.24.03.011 nachgerechnet.“

## Geprüft

1. 117,4 (2024-01) und 124,1 (2026-09): direkt aus der .xlsx gelesen (openpyxl) [IDX].
2. Methode des Briefs nachgerechnet: 95,93 × 117,4 / 110,7 = 101,74, stimmt [PB23].
3. 101,74 × 124,1 / 117,4 = 107,5476 → 107,55 EUR: mit Python (Decimal) gerechnet.
