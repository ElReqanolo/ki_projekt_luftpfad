# PL3 – Näherung mit dem Index

- Projekt: Prüfungsleistung, Teil 3
- Runde: 3
- Datum: 10.12.2026
- Federführend: Selim Ahrens (Person_3), auf der Webseite zugeteilt; passt zum Prüfungsblatt [00_Prüfungsleistung_Luftpfad.pdf, S. 2, „Teil 3, Näherung mit dem Index. Für Selim Ahrens“]

Unterlagen:
- 07.24.03.011 = 07.24.03.011_2023-12-04_Indexberechnung_Luftpfad_Anlagentechnik.pdf (Preisbrief vom 04.12.2023)
- Indexreihen_VPI_Basiszins.xlsx, Blatt VPI (Laufwerk von Person_2; zählt laut Blatt als 2 Seiten)
- Postfach Nr. 15 = Mail Jasmin Ebert an Kai Landmann vom 18.11.2026 (15_2026-11-18_Offene_Posten_Kantbogen.eml)

## Änderungen gegenüber v2

Feedback von Selim Ahrens vom 10.12.2026: „Urteil: Der vorläufige Wert für den 01.01.2027 beträgt 107,55 €/Stunde, das entspricht dem Wert vom 01.09.2026, denn für die nachfolgenden Monate gibt es noch keinen Wert. Der Wert sollte nur vorläufig gemeldet werden. Es sollte daher eine Neuberechnung stattfinden, sobald der neue Wert für den 01.01.2027 da ist.“

1. **„Vorläufig“ übernommen:** Die Zahl heißt jetzt „vorläufiger Satz Ingenieur zum 01.01.2027“, und der Befund sagt ausdrücklich, dass der Satz nur vorläufig gemeldet werden soll.
2. **Neuberechnung aufgenommen:** Neuer Abschnitt „Neuberechnung, sobald der Januarwert 2027 vorliegt“ mit der fertigen Formel zum Einsetzen. Wann der Januarwert 2027 vorliegt, steht in keiner Unterlage [nicht belegt].
3. **Kleine Präzisierung zu „Wert vom 01.09.2026“:** Die Tabelle enthält Monatswerte, keine Tageswerte [Indexreihen_VPI_Basiszins.xlsx, Blatt VPI, „Verbraucherpreisindex Deutschland, Monatswerte, Punkte“]. 124,1 ist also der Indexwert **für den Monat September 2026** (Zeile „2026-09“), nicht ein Wert vom 01.09.2026. Für Folie und Fragen würde ich „Indexwert September 2026“ schreiben. Am Ergebnis ändert das nichts.
4. **Dein Urteil eingetragen** in den Vorschlag für die Prüfstelle (Abschnitt „Was die Gruppe selbst entscheiden oder liefern muss“), mit deinem Wortlaut.
5. Zahl unverändert: 107,55 EUR. Alle Zitate mit Code geprüft.

## Ergebnis

### Die Zahl mit Rechenweg

Formel laut Blatt wie im Preisbrief von 2023: Satz mal neuer Wert durch alter Wert [00_Prüfungsleistung_Luftpfad.pdf, S. 2, „Rechnen Sie wie im Preisbrief von 2023: Satz mal neuer Wert durch alter Wert“].

| Schritt | Wert | Quelle |
|---|---|---|
| Satz des letzten Preisbriefs (ab 01.01.2024) | 101,74 EUR je Stunde | [07.24.03.011, S. 1, „Neuer Satz 101,74 EUR je Stunde, gültig ab“] |
| Alter Wert = Index Januar 2024, im Brief der neue Wert | 117,4 Punkte | [00_Prüfungsleistung_Luftpfad.pdf, S. 2, „Alter Wert ist der Indexwert vom Januar 2024“; 07.24.03.011, S. 1, „im Monat 2024-01: 117,4 Punkte“] |
| Kontrolle in der Tabelle | 117,4 (Basis 2020) | [Indexreihen_VPI_Basiszins.xlsx, Blatt VPI, „2024-01 | 117.4 | 2020“] |
| Neuer Wert = letzter Wert der Tabelle (Monat September 2026) | 124,1 Punkte | [00_Prüfungsleistung_Luftpfad.pdf, S. 2, „letzte Wert der Tabelle“; Indexreihen_VPI_Basiszins.xlsx, Blatt VPI, „2026-09 | 124.1 | 2020“] |
| 1. Satz mal neuer Wert | 101,74 × 124,1 = 12.625,934 | [Rechnung] |
| 2. durch alten Wert | 12.625,934 / 117,4 = 107,5463 | [Rechnung] |
| **vorläufiger Satz Ingenieur zum 01.01.2027** | gerundet **107,55 EUR je Stunde** | [Rechnung] |
| zum Vergleich: Steigerung | (124,1 − 117,4) / 117,4 × 100 = 5,71 % | [Rechnung] |

Kontrolle der Methode am Brief selbst: 95,93 × 117,4 / 110,7 = 101,736 → 101,74 EUR, genau der neue Satz des Briefs [07.24.03.011, S. 1, „Satz bisher 95,93 EUR je Stunde, gültig ab 01.01.2023“; 07.24.03.011, S. 1, „Verbraucherpreisindex im Monat 2023-01: 110,7 Punkte“; Rechnung].

Tabelle: `KI_Ergebnis_PL3_v3.csv`.

### Der Befund in einem Satz (Entwurf)

Nicht zum 01.01.2027 passt der letzte Stand der Indextabelle, der Monatswert September 2026 (124,1 Punkte), denn der Brief von 2023 rechnet für den Satz ab 01.01.2024 mit dem Januarwert 2024, für den 01.01.2027 wäre also der Januarwert 2027 nötig; die Tabelle ist nur bis September nachgetragen, deshalb ist 107,55 EUR nur ein vorläufiger Satz, der neu berechnet werden muss, sobald der Januarwert 2027 vorliegt [Indexreihen_VPI_Basiszins.xlsx, Blatt VPI, „letzter Wert September 2026“; 07.24.03.011, S. 1, „im Monat 2024-01: 117,4 Punkte“; Postfach Nr. 15, „ich habe sie bis September nachgetragen“].

### Neuberechnung, sobald der Januarwert 2027 vorliegt

- Formel zum Einsetzen: **neuer Satz = 101,74 × (Indexwert Januar 2027) / 117,4**, auf zwei Nachkommastellen [Rechnung; 07.24.03.011, S. 1, „Neuer Satz 101,74 EUR je Stunde, gültig ab“].
- Der neue Wert muss wie 117,4 die Basis 2020 haben, sonst darf man nicht teilen [Indexreihen_VPI_Basiszins.xlsx, Blatt VPI, „Monat | Wert | Basis“; Rechnung].
- Wann der Januarwert 2027 veröffentlicht wird, steht in keiner Unterlage im Repository [nicht belegt]. Die Januarrechnung geht laut Abrechnung aber schon Anfang Dezember hinaus [Postfach Nr. 15, „Die Januarrechnung geht Anfang Dezember raus“]. Deshalb lohnt der Hinweis „vorläufig“ im Vortrag: Für die Januarrechnung kann es nur ein vorläufiger Wert sein.

Hinweise für Fragen:
- Die Tabelle wechselt im Januar 2020 die Basis von 2015 auf 2020 [Indexreihen_VPI_Basiszins.xlsx, Blatt VPI, „2019-12 | 105.5 | 2015“; Indexreihen_VPI_Basiszins.xlsx, Blatt VPI, „2020-01 | 99.7 | 2020“]. Beide Werte der Rechnung haben Basis 2020, sie lassen sich also teilen [Rechnung].
- Der Vertrag nennt den Index nur als Ersatz und mit Basis 2010 [04.03.01.018, S. 1, „für Deutschland (Basis 2010 gleich 100) an ihre Stelle“]. Das gehört zu Teil 2; deshalb ist 107,55 EUR eine Näherung und kein Satz nach Vertrag.
- Die Abrechnung wollte bis 30.11. einen neuen Satz haben, sonst rechnet sie mit dem Satz von 2024 weiter [Postfach Nr. 15, „Wenn ich bis 30.11. keinen neuen Satz habe“].

## Was die Gruppe selbst entscheiden oder liefern muss

Alle drei Unterlagen dieses Teils liegen im Repository, es fehlt nichts.

1. **Prüfstelle für die Folie** (Antwort der KI, Stelle, Urteil). Vorschlag mit deinem Urteil aus dem Feedback:
   - Antwort der KI: „Vorläufiger Satz Ingenieur zum 01.01.2027: 101,74 × 124,1 / 117,4 = 107,55 EUR; letzter Wert der Tabelle 124,1 Punkte (September 2026)“.
   - Stelle in der Unterlage: Indexreihen_VPI_Basiszins.xlsx, Blatt VPI, letzte Zeile (2026-09) und Kopfzeile 2 („letzter Wert September 2026“); dazu 07.24.03.011, S. 1 (101,74 EUR und 117,4 Punkte).
   - Dein Urteil (aus deinem Feedback, bitte selbst bestätigen): „Der vorläufige Wert für den 01.01.2027 beträgt 107,55 €/Stunde … Der Wert sollte nur vorläufig gemeldet werden.“ Das Blatt verlangt eine der drei Formen „stimmt“, „widerspricht der Unterlage“ oder „nicht belegt“ [00_Prüfungsleistung_Luftpfad.pdf, S. 3, „die Antwort der KI, die Stelle in der Unterlage und Ihr Urteil“]; dein Text liest sich wie „stimmt (als vorläufiger Wert)“. Wie du es auf die Folie schreibst, entscheidest du.
2. **Vorschlag für die Zeile der letzten Folie:** „Selim Ahrens, Teil 3 | Claude (Projektakte mit unseren Unterlagen) | Indexrechnung aufgestellt | 117,4 und 124,1 im Blatt VPI nachgeschlagen, Methode am Brief 07.24.03.011 nachgerechnet (95,93 × 117,4 / 110,7 = 101,74)“. Bitte anpassen.
3. Ob die Gruppe den vorläufigen Satz an die Abrechnung (Jasmin Ebert) meldet, ist eine Entscheidung der Firma und gehört zu Teil 5, nicht zu Teil 3.

## Geprüft

1. 117,4 (2024-01) und 124,1 (2026-09) mit Basis 2020: wörtlich in der Textfassung des Blatts VPI gefunden (Zitatprüfung mit Code) und gegen den Brief gelesen; 2026-09 ist die letzte Zeile des Blatts VPI.
2. Methode des Briefs nachgerechnet: 95,93 × 117,4 / 110,7 = 101,736 → 101,74 (Python, Decimal).
3. 101,74 × 124,1 = 12.625,934; / 117,4 = 107,5463 → 107,55 EUR (Python, Decimal, ROUND_HALF_UP).
