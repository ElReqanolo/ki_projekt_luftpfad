# PL1 – Ausgangssatz Ingenieur

- Projekt: Prüfungsleistung, Teil 1
- Runde: 4
- Datum: 10.12.2026
- Federführend: Kevin Schuster (Person_5), auf der Webseite zugeteilt; passt zum Prüfungsblatt [00_Prüfungsleistung_Luftpfad.pdf, S. 1, „Teil 1, Ausgangssatz Ingenieur. Für Kevin Schuster“]

Unterlagen (Dokumentnummer = Dateischlüssel in den Quellenangaben):
- 04.03.01.032 = 04.03.01.032_2018-03-06_Anlage_3_Preisliste_Luftpfad_Anlagentechnik.pdf (Datenraum; dieselbe Preisliste auch als .xlsx)
- 07.24.03.011 = 07.24.03.011_2023-12-04_Indexberechnung_Luftpfad_Anlagentechnik.pdf (Preisbrief vom 04.12.2023)
- Postfach Nr. 15 = Mail Jasmin Ebert an Kai Landmann vom 18.11.2026 (15_2026-11-18_Offene_Posten_Kantbogen.eml)
- zusätzlich 04.03.01.018 = 04.03.01.018_2018-03-06_Wartungsvertrag_Torwinkel.pdf (Scan; S. 2 am 08.12.2026 am Bild gelesen)

## Änderungen gegenüber v3

Feedback von Kevin Schuster vom 10.12.2026: „Die Rechnungen bitte anpassen und mit *100 oder /100 rechnen … bzw nutze einen schöneren Rechenweg. Bitte noch die Begründungen ein wenig besser gestalten.“

1. **Rechenweg neu:** Jede Prozentzahl wird jetzt in drei Schritten gerechnet: Unterschied in EUR, Unterschied geteilt durch den Ausgangssatz, mal 100. So steht die Prozentzahl direkt da (z. B. 12,74 / 89,00 × 100 = 14,31 %), statt über einen Faktor wie 1,143146. Als Probe wird zurückgerechnet: Ausgangssatz × (1 + Prozent / 100) ergibt wieder den neuen Satz [Rechnung].
2. **Begründungen neu gegliedert:** Jede Teilfrage des Blatts hat jetzt einen eigenen Abschnitt mit „Antwort“, „Begründung“ (nummerierte Schritte, je Schritt ein Beleg) und, wo nötig, „Wo gesucht“.
3. Zahlen unverändert (14,31 %, 6,06 %, 7,79 %).
4. Ein Zitat aus v3 („Ingenieur Gebäudeautomation 89,00“) stand in der Textfassung mit vielen Leerzeichen und wurde auf der Webseite nicht markiert; ersetzt durch Zitate, die genau so in der Textfassung stehen. Alle Zitate mit Code geprüft.

## Ergebnis

### 1. Die drei Sätze

| Satz Ingenieur | EUR je Stunde | Quelle |
|---|---|---|
| A: bei Vertragsbeginn (Vertrag beginnt 03.04.2018, Preisliste Stand 06.03.2018) | 89,00 | [04.03.01.032, S. 1, „Ingenieur Gebäudeautomation“; 04.03.01.018, S. 2, „für Ingenieur 89,00 EUR“; 04.03.01.018, S. 2, „Der Vertrag beginnt am 03.04.2018“] |
| B: Satz davor, gültig ab 01.01.2023 | 95,93 | [07.24.03.011, S. 1, „Satz bisher 95,93 EUR je Stunde, gültig ab 01.01.2023“] |
| C: Satz im November 2026 = Satz ab 01.01.2024 | 101,74 | [07.24.03.011, S. 1, „Neuer Satz 101,74 EUR je Stunde, gültig ab“; Postfach Nr. 15, „rechne ich mit dem Satz von 2024 weiter“] |

Den Wert 89,00 EUR in der Preisliste kann man auch in der Excel-Fassung nachsehen [04.03.01.032_2018-03-06_Anlage_3_Preisliste_Luftpfad_Anlagentechnik.xlsx, Blatt 1 Stundensätze, „Ingenieur | Ingenieur Gebäudeautomation | 89“].

### 2. Die Zahl mit Rechenweg

Formel: Prozent = (neuer Satz − alter Satz) / alter Satz × 100, gerundet auf zwei Nachkommastellen [Rechnung; 00_Prüfungsleistung_Luftpfad.pdf, S. 1, „Runden Sie auf zwei Nachkommastellen“].

**Hauptfrage: C über A (November 2026 gegenüber Vertragsbeginn)**

| Schritt | Rechnung | Ergebnis |
|---|---|---|
| 1. Unterschied in EUR | 101,74 − 89,00 | 12,74 EUR |
| 2. geteilt durch den Ausgangssatz | 12,74 / 89,00 | 0,143146 |
| 3. mal 100 | 0,143146 × 100 | 14,3146 → **14,31 %** |
| Probe | 89,00 × (1 + 14,31 / 100) = 89,00 × 1,1431 | 101,74 EUR ✔ |

**C über B (November 2026 gegenüber dem Satz davor)**

| Schritt | Rechnung | Ergebnis |
|---|---|---|
| 1. Unterschied in EUR | 101,74 − 95,93 | 5,81 EUR |
| 2. geteilt durch den Ausgangssatz | 5,81 / 95,93 | 0,060565 |
| 3. mal 100 | 0,060565 × 100 | 6,0565 → **6,06 %** |
| Probe | 95,93 × (1 + 6,06 / 100) = 95,93 × 1,0606 | 101,74 EUR ✔ |

**B über A (Satz davor gegenüber Vertragsbeginn)**

| Schritt | Rechnung | Ergebnis |
|---|---|---|
| 1. Unterschied in EUR | 95,93 − 89,00 | 6,93 EUR |
| 2. geteilt durch den Ausgangssatz | 6,93 / 89,00 | 0,077865 |
| 3. mal 100 | 0,077865 × 100 | 7,7865 → **7,79 %** |
| Probe | 89,00 × (1 + 7,79 / 100) = 89,00 × 1,0779 | 95,93 EUR ✔ |

Alle Werte [Rechnung], mit Python (Decimal, kaufmännisch gerundet) nachgerechnet; Tabelle: `KI_Ergebnis_PL1_v4.csv`.

Für Fragen im Vortrag:
- **Warum ergeben 7,79 % und 6,06 % zusammen nicht 14,31 %?** Die zweite Erhöhung rechnet vom schon erhöhten Satz 95,93 EUR, nicht von 89,00 EUR. Prozente werden deshalb nicht addiert, sondern die Faktoren multipliziert: 1,077865 × 1,060565 = 1,143146, also 14,31 % [Rechnung].
- **Warum nennt der Brief 6,05 % und nicht 6,06 %?** Der Brief rechnet mit dem Index: (117,4 − 110,7) / 110,7 × 100 = 6,05 % [07.24.03.011, S. 1, „Verbraucherpreisindex im Monat 2023-01: 110,7 Punkte, im Monat 2024-01: 117,4 Punkte. Veränderung“; 07.24.03.011, S. 1, „6,05 v. H.“; Rechnung]. Aus den auf Cent gerundeten Sätzen ergeben sich 6,06 %; der Unterschied kommt nur vom Runden auf Cent [Rechnung].

### 3. Welcher Satz wird im November 2026 abgerechnet?

**Antwort:** 101,74 EUR je Stunde, der Satz ab 01.01.2024.

**Begründung:**
1. Die Abrechnung bei Luftpfad sagt selbst, womit sie rechnet: ohne neuen Satz „mit dem Satz von 2024“ [Postfach Nr. 15, „rechne ich mit dem Satz von 2024 weiter“].
2. Der Satz von 2024 ist der „Neue Satz“ aus dem Preisbrief vom 04.12.2023, gültig ab 01.01.2024 [07.24.03.011, S. 1, „Neuer Satz 101,74 EUR je Stunde, gültig ab“].
3. Einen späteren Preisbrief gibt es in den Unterlagen nicht; das Prüfungsblatt nennt den Brief von Ende 2023 ausdrücklich als den letzten [00_Prüfungsleistung_Luftpfad.pdf, S. 1, „der letzte Preisbrief für den Ingenieur von Ende“].

### 4. Welcher Stand ist belegt, und was fehlt dazu?

**Antwort:** Belegt sind der Satz bei Vertragsbeginn (89,00 EUR) und der Satz ab 01.01.2024 (101,74 EUR). Es fehlt ein Beleg, wie der Satz davor (95,93 EUR ab 01.01.2023) zustande kam, und jeder Preisbrief nach dem 04.12.2023.

**Begründung:**
1. 89,00 EUR steht zweimal in Unterlagen, die beide Seiten betreffen: in der Preisliste als Anlage 3 zum Vertrag und im Vertrag selbst [04.03.01.032, S. 1, „Anlage 3 Preisliste“; 04.03.01.018, S. 2, „Die Stundensätze betragen bei Vertragsbeginn für“].
2. 101,74 EUR ist im Preisbrief mit Rechengrundlage (zwei Indexwerte) angegeben und lässt sich nachrechnen: 95,93 × 117,4 / 110,7 = 101,74 EUR [07.24.03.011, S. 1, „im Monat 2024-01: 117,4 Punkte“; Rechnung].
3. 95,93 EUR erscheint nur als „Satz bisher“, ohne Rechnung, ohne Indexwerte und ohne eigenen Brief [07.24.03.011, S. 1, „Satz bisher 95,93 EUR je Stunde“]. Wie man von 89,00 EUR (2018) zu 95,93 EUR (2023) kam, ist deshalb nicht belegt.

**Wo gesucht** (zählt laut Blatt als Befund [00_Prüfungsleistung_Luftpfad.pdf, S. 3, „Fehlt eine Angabe in den“]):
- Preisliste S. 1 und 2: nur 89,00 EUR; S. 2 enthält nur die Unterschrift [04.03.01.032, S. 2, „Henrike Baum, Technische Geschäftsführung“].
- Vertrag S. 1 bis 3: nur die Sätze bei Vertragsbeginn [04.03.01.018, S. 2, „Die Stundensätze betragen bei Vertragsbeginn für“].
- Preisbrief: 95,93 EUR nur als „Satz bisher“ [07.24.03.011, S. 1, „Satz bisher 95,93 EUR je Stunde“].
- Datenraumindex im Firmenordner: nur eine Indexberechnung, die vom 04.12.2023 [00_Auszug_Datenraumindex.xlsx, Blatt Auszug, „Indexberechnung Preisgleitklausel Luftpfad Anlagentechnik GmbH“].
- Volltext aller Textfassungen im Repository (`data/text/`): 95,93 kommt nur im Preisbrief vor.

### 5. Ist der Brief von 2023 laut Preisliste eine Fortschreibung oder eine neue Vereinbarung?

**Antwort:** Eine Fortschreibung.

**Begründung:**
1. Die Preisliste regelt selbst, wie die Preise später steigen: „Die Preise werden nach der Preisanpassungsklausel des Vertrags zum 1. Januar eines Jahres fortgeschrieben“ [04.03.01.032, S. 1, „Die Preise werden nach der Preisanpassungsklausel des Vertrags“; 04.03.01.032, S. 1, „zum 1. Januar eines Jahres fortgeschrieben“].
2. Der Brief passt genau in dieses Muster: Er beruft sich auf die Gleitklausel des Vertrags, und der neue Satz gilt ab dem 1. Januar [07.24.03.011, S. 1, „Anpassung des Preises nach der Gleitklausel des Vertrags VTR-1005“; 07.24.03.011, S. 1, „01.01.2024.“].
3. Gegen eine neue Vereinbarung spricht: Der Brief ist eine einseitige Mitteilung von Luftpfad an Kantbogen, unterschrieben nur von Kai Landmann für Luftpfad; eine Unterschrift von Kantbogen oder Torwinkel fehlt [07.24.03.011, S. 1, „Preisanpassung nach Indexklausel“; 07.24.03.011, S. 1, „Kaufmännischer Geschäftsführer“].
4. Ob der Brief die Klausel des Vertrags richtig anwendet (Index statt Tariflöhne und Erzeugerpreise), ist nicht Teil 1, sondern Teil 2 [00_Prüfungsleistung_Luftpfad.pdf, S. 1, „Wo weicht der Preisbrief von 2023 vom“].

### 6. Der Befund in einem Satz (Entwurf)

Belegt ist der Stand ab 01.01.2024 mit 101,74 EUR (Preisbrief 07.24.03.011), es fehlen aber ein Beleg für die Herleitung des Satzes davor (95,93 EUR ab 01.01.2023) und jeder spätere Preisbrief, und der Brief von 2023 ist laut Preisliste 04.03.01.032 eine Fortschreibung nach der Klausel des Vertrags, keine neue Vereinbarung [07.24.03.011, S. 1, „Satz bisher 95,93 EUR je Stunde“; 04.03.01.032, S. 1, „zum 1. Januar eines Jahres fortgeschrieben“].

## Was die Gruppe selbst entscheiden oder liefern muss

1. **Prüfung durch Kevin Schuster** (das Urteil trägst du selbst ein). Vorschlag für die Prüfstelle:
   - Antwort der KI: „Satz Ingenieur bei Vertragsbeginn 89,00 EUR“.
   - Stelle in der Unterlage: 04.03.01.018, S. 2, § 5, zweiter Satz (Scan ohne Textschicht, dort lohnt der Vergleich am Bild besonders), oder 04.03.01.032, S. 1, Abschnitt 1, Zeile Ingenieur.
   - Urteil: von dir (stimmt, widerspricht oder nicht belegt).
2. **Vorschlag für die Zeile der letzten Folie:** „Kevin Schuster, Teil 1 | Claude (Projektakte mit unseren Unterlagen) | Sätze gesucht, Prozente gerechnet, Begründung aufgestellt | jede Zahl in 04.03.01.032 S. 1, 07.24.03.011 S. 1 und Postfach 15 nachgeschlagen, Prozente mit Taschenrechner nachgerechnet“. Bitte anpassen.
3. Für die Folie reicht wahrscheinlich die Tabelle „C über A“ aus Abschnitt 2 und der Befund aus Abschnitt 6; die anderen Abschnitte sind zum Vorbereiten auf Fragen gedacht [Annahme].

## Geprüft

1. Alle Rechnungen mit Python (Decimal, ROUND_HALF_UP) neu gerechnet, jede mit Probe durch Zurückrechnen (89,00 × 1,1431 = 101,74; 95,93 × 1,0606 = 101,74; 89,00 × 1,0779 = 95,93).
2. 89,00 EUR in drei Fassungen gegengelesen: Textschicht der Preisliste (PDF), Excel-Fassung der Preisliste (Blatt 1 Stundensätze) und Vertrag S. 2 (am 08.12.2026 am Bild gelesen).
3. Alle Zitate dieser Datei mit Code gegen die Textfassungen in `data/text/` geprüft (Datei, Seite, wörtlich aus einer Zeile).
