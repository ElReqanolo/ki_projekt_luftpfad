# PL1 – Ausgangssatz Ingenieur

- Projekt: Prüfungsleistung, Teil 1
- Runde: 5
- Datum: 17.12.2026
- Federführend: Kevin Schuster (Person_5), auf der Webseite zugeteilt; passt zum Prüfungsblatt [00_Prüfungsleistung_Luftpfad.pdf, S. 1, „Teil 1, Ausgangssatz Ingenieur. Für Kevin Schuster“]

Unterlagen (Dokumentnummer = Dateischlüssel in den Quellenangaben):
- 04.03.01.032 = 04.03.01.032_2018-03-06_Anlage_3_Preisliste_Luftpfad_Anlagentechnik.pdf (Datenraum; dieselbe Preisliste auch als .xlsx)
- 07.24.03.011 = 07.24.03.011_2023-12-04_Indexberechnung_Luftpfad_Anlagentechnik.pdf (Preisbrief vom 04.12.2023)
- Postfach Nr. 15 = Mail Jasmin Ebert an Kai Landmann vom 18.11.2026 (15_2026-11-18_Offene_Posten_Kantbogen.eml)
- zusätzlich 04.03.01.018 = 04.03.01.018_2018-03-06_Wartungsvertrag_Torwinkel.pdf (Scan; S. 1 am 17.12.2026, S. 2 am 08.12.2026 am Bild gelesen; in der Texterkennung steht „$ 4“ statt „§ 4“)
- zusätzlich Indexreihen_VPI_Basiszins.xlsx, Blatt VPI (nur zum Vergleich des Indexwerts in Abschnitt 4)

## Änderungen gegenüber v4

Feedback vom 17.12.2026 (Admin), sechs Punkte, alle eingearbeitet:

1. **Indexwert im Preisbrief:** Abschnitt 4 trennt jetzt, was der Brief belegt (Satz 101,74 EUR und Rechnung) und was nicht (Herkunft des Indexwerts für Januar 2024). Neue Frage „Was fällt am Index im Brief auf?“ am Ende von Abschnitt 2. Ergänzt habe ich, dass die Indextabelle im Laufwerk den Wert nicht unabhängig bestätigt.
2. **Satz im November 2026:** In den Abschnitten 1 und 3 ist 101,74 EUR jetzt als Schluss aus der Mail gekennzeichnet, nicht als wörtliche Angabe.
3. **Spätere Preisbriefe:** In den Abschnitten 4 und 6 steht jetzt, dass für 2025 und 2026 kein Preisbrief vorliegt und der Brief von Ende 2023 laut Prüfungsblatt der letzte ist.
4. **Fortschreibung:** Antwort unverändert. Der Satz „Der Brief passt genau in dieses Muster“ ist gestrichen, die Einschränkung aus § 4 des Vertrags ist ergänzt (Abschnitt 5, mit Verweis auf Teil 2).
5. **Schwache Belege:** Das Zitat mit dem bloßen Datum und die Überschrift des Briefs dienen nicht mehr als Beleg (Abschnitt 5). An ihrer Stelle stehen der Satz mit dem neuen Preis und der ganze Brief.
6. **Befundsatz:** durch deinen Wortlaut ersetzt, Quellenangaben dahinter (Abschnitt 6).

Die Zahlen sind unverändert (14,31 %, 6,06 %, 7,79 %). Der Abschnitt „Was die Gruppe selbst entscheiden oder liefern muss“ ist wortgleich mit v4.

## Ergebnis

### 1. Die drei Sätze

| Satz Ingenieur | EUR je Stunde | Quelle |
|---|---|---|
| A: bei Vertragsbeginn (Vertrag beginnt 03.04.2018, Preisliste Stand 06.03.2018) | 89,00 | [04.03.01.032, S. 1, „Ingenieur Gebäudeautomation“; 04.03.01.018, S. 2, „für Ingenieur 89,00 EUR“; 04.03.01.018, S. 2, „Der Vertrag beginnt am 03.04.2018“] |
| B: Satz davor, gültig ab 01.01.2023 | 95,93 | [07.24.03.011, S. 1, „Satz bisher 95,93 EUR je Stunde, gültig ab 01.01.2023“] |
| C: Satz ab 01.01.2024; dass er auch im November 2026 gilt, ist ein Schluss aus der Mail (Abschnitt 3) | 101,74 | [07.24.03.011, S. 1, „Neuer Satz 101,74 EUR je Stunde, gültig ab“; Postfach Nr. 15, „rechne ich mit dem Satz von 2024 weiter“] |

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

Alle Werte [Rechnung], mit Python (Decimal, kaufmännisch gerundet) nachgerechnet; Tabelle: `KI_Ergebnis_PL1_v5.csv`.

Für Fragen im Vortrag:
- **Warum ergeben 7,79 % und 6,06 % zusammen nicht 14,31 %?** Die zweite Erhöhung rechnet vom schon erhöhten Satz 95,93 EUR, nicht von 89,00 EUR. Prozente werden deshalb nicht addiert, sondern die Faktoren multipliziert: 1,077865 × 1,060565 = 1,143146, also 14,31 % [Rechnung].
- **Warum nennt der Brief 6,05 % und nicht 6,06 %?** Der Brief rechnet mit dem Index: (117,4 − 110,7) / 110,7 × 100 = 6,05 % [07.24.03.011, S. 1, „Verbraucherpreisindex im Monat 2023-01: 110,7 Punkte, im Monat 2024-01: 117,4 Punkte. Veränderung“; 07.24.03.011, S. 1, „6,05 v. H.“; Rechnung]. Aus den auf Cent gerundeten Sätzen ergeben sich 6,06 %; der Unterschied kommt nur vom Runden auf Cent [Rechnung].
- **Was fällt am Index im Brief auf?** Der Brief ist vom 04.12.2023, nennt aber schon den Indexwert für Januar 2024 (117,4 Punkte) [07.24.03.011, S. 1, „Stuttgart, den 04.12.2023“; 07.24.03.011, S. 1, „im Monat 2024-01: 117,4 Punkte“]. Dieser Wert konnte da noch nicht feststehen, weil der Monat noch nicht begonnen hatte [Schluss aus dem Datum des Briefs]. Woher der Wert kommt, sagt der Brief nicht. Unsere drei Prozentzahlen ändern sich dadurch nicht: Sie sind aus den Sätzen in EUR gerechnet, nicht aus dem Index [Rechnung].

### 3. Welcher Satz wird im November 2026 abgerechnet?

**Antwort:** 101,74 EUR je Stunde, der Satz ab 01.01.2024. Das ist ein Schluss aus der Mail vom 18.11.2026, keine wörtliche Angabe.

**Begründung:**
1. Jasmin Ebert schreibt über die Januarrechnung, nicht über die Novemberrechnung [Postfach Nr. 15, „Preisanpassung 2027: Die Januarrechnung geht Anfang Dezember raus“]. Ohne neuen Satz will sie „mit dem Satz von 2024 weiter“ rechnen [Postfach Nr. 15, „rechne ich mit dem Satz von 2024 weiter“]. Aus dem Wort „weiter“ folgt, dass der Satz von 2024 schon im November 2026 der abgerechnete Satz ist [Schluss aus der Mail].
2. Die Mail nennt weder den Betrag noch die Stufe Ingenieur. Beides steht im Preisbrief: Er gilt für die Stufe Ingenieur, und der neue Satz ab Januar 2024 ist 101,74 EUR [07.24.03.011, S. 1, „für die Leistungsstufe Ingenieur“; 07.24.03.011, S. 1, „Neuer Satz 101,74 EUR je Stunde, gültig ab“].
3. Dazu passt, dass das Prüfungsblatt den Brief von Ende 2023 als den letzten für den Ingenieur nennt [00_Prüfungsleistung_Luftpfad.pdf, S. 1, „der letzte Preisbrief für den Ingenieur von Ende“].

Eine Unterlage, die den Betrag 101,74 EUR ausdrücklich für November 2026 nennt, liegt nicht vor: In allen Textfassungen im Repository (`data/text/`) steht 101,74 nur im Preisbrief [Suche mit Code].

### 4. Welcher Stand ist belegt, und was fehlt dazu?

**Antwort:** Belegt sind der Satz bei Vertragsbeginn (89,00 EUR) und der Satz ab 01.01.2024 (101,74 EUR). Es fehlt ein Beleg, wie der Satz davor (95,93 EUR ab 01.01.2023) zustande kam. Für 2025 und 2026 liegt kein Preisbrief vor. Laut Prüfungsblatt S. 1 ist der Brief von Ende 2023 der letzte für den Ingenieur [00_Prüfungsleistung_Luftpfad.pdf, S. 1, „der letzte Preisbrief für den Ingenieur von Ende“].

**Begründung:**
1. 89,00 EUR steht zweimal in Unterlagen, die beide Seiten betreffen: in der Preisliste als Anlage 3 zum Vertrag und im Vertrag selbst [04.03.01.032, S. 1, „Anlage 3 Preisliste“; 04.03.01.018, S. 2, „Die Stundensätze betragen bei Vertragsbeginn für“].
2. 101,74 EUR steht im Preisbrief und lässt sich mit den beiden Indexwerten des Briefs nachrechnen: 95,93 × 117,4 / 110,7 = 101,74 EUR [07.24.03.011, S. 1, „Neuer Satz 101,74 EUR je Stunde, gültig ab“; 07.24.03.011, S. 1, „im Monat 2024-01: 117,4 Punkte“; Rechnung].
3. Belegt sind der Satz 101,74 EUR und die Rechnung, nicht die Herkunft des Indexwerts. Der Brief ist vom 04.12.2023 und nennt schon den Wert für Januar 2024, der da noch nicht feststehen konnte [07.24.03.011, S. 1, „Stuttgart, den 04.12.2023“; Schluss aus dem Datum]. Die Indextabelle im Laufwerk hat für Januar 2024 denselben Wert, ist aber laut ihrer Kopfzeile aus den Indexberechnungen nachgetragen und deshalb keine unabhängige Bestätigung [Indexreihen_VPI_Basiszins.xlsx, Blatt VPI, „2024-01 | 117.4 | 2020“; Indexreihen_VPI_Basiszins.xlsx, Blatt VPI, „nachgetragen JEb aus den Indexberechnungen“].
4. 95,93 EUR erscheint nur als „Satz bisher“, ohne Rechnung und ohne eigenen Brief [07.24.03.011, S. 1, „Satz bisher 95,93 EUR je Stunde“]. Wie man von 89,00 EUR (2018) zu 95,93 EUR (2023) kam, ist deshalb nicht belegt.

**Wo gesucht** (zählt laut Blatt als Befund [00_Prüfungsleistung_Luftpfad.pdf, S. 3, „Fehlt eine Angabe in den“]):
- Preisliste S. 1 und 2: nur 89,00 EUR; S. 2 enthält nur die Unterschrift [04.03.01.032, S. 2, „Henrike Baum, Technische Geschäftsführung“].
- Vertrag S. 1 bis 3: nur die Sätze bei Vertragsbeginn [04.03.01.018, S. 2, „Die Stundensätze betragen bei Vertragsbeginn für“].
- Preisbrief: 95,93 EUR nur als „Satz bisher“ [07.24.03.011, S. 1, „Satz bisher 95,93 EUR je Stunde“].
- Datenraumindex im Firmenordner: nur eine Indexberechnung, die vom 04.12.2023 [00_Auszug_Datenraumindex.xlsx, Blatt Auszug, „Indexberechnung Preisgleitklausel Luftpfad Anlagentechnik GmbH“].
- Volltext aller Textfassungen im Repository (`data/text/`): 95,93 kommt nur im Preisbrief vor.

### 5. Ist der Brief von 2023 laut Preisliste eine Fortschreibung oder eine neue Vereinbarung?

**Antwort:** Laut Preisliste eine Fortschreibung, keine neue Vereinbarung.

**Begründung:**
1. Die Preisliste regelt selbst, wie die Preise später steigen: „Die Preise werden nach der Preisanpassungsklausel des Vertrags zum 1. Januar eines Jahres fortgeschrieben“ [04.03.01.032, S. 1, „Die Preise werden nach der Preisanpassungsklausel des Vertrags“; 04.03.01.032, S. 1, „zum 1. Januar eines Jahres fortgeschrieben“].
2. Der Brief beruft sich selbst auf die Gleitklausel des Vertrags [07.24.03.011, S. 1, „Anpassung des Preises nach der Gleitklausel des Vertrags VTR-1005“]. Der neue Satz gilt ab dem 1. Januar 2024 [07.24.03.011, S. 1, „Neuer Satz 101,74 EUR je Stunde, gültig ab“]; das Datum „01.01.2024.“ steht in der Zeile darunter.
3. Für eine neue Vereinbarung gibt es im Brief keinen Hinweis. Das zeigt der ganze Brief (eine Seite): Er geht an Kantbogen, unterschrieben hat nur Kai Landmann, eine Zustimmung der Gegenseite steht nicht darin [07.24.03.011, S. 1, „Kantbogen Bestand GmbH“; 07.24.03.011, S. 1, „Kaufmännischer Geschäftsführer“].

**Einschränkung:** Die Antwort sagt nur, als was der Brief laut Preisliste gilt. Sie sagt nicht, dass er die Klausel richtig anwendet.
- § 4 des Vertrags nennt nur die Pauschale und rechnet mit 60 Prozent Tariflöhnen und 40 Prozent Erzeugerpreisen [04.03.01.018, S. 1, „Die Pauschale wird zum 1. Januar eines Jahres angepasst. Maßgeblich sind zu 60 Prozent die“; 04.03.01.018, S. 1, „Entwicklung der Tariflöhne im Gewerbe und zu 40 Prozent die Entwicklung der Erzeugerpreise für die“].
- Der Verbraucherpreisindex gilt erst, wenn diese Werte entfallen [04.03.01.018, S. 1, „Entfallen diese Werte, tritt der Verbraucherpreisindex“].
- Der Brief rechnet nur mit dem Verbraucherpreisindex [07.24.03.011, S. 1, „Verbraucherpreisindex im Monat 2023-01: 110,7 Punkte, im Monat 2024-01: 117,4 Punkte“]. Dass die Tariflöhne und Erzeugerpreise entfallen wären, steht nicht im Brief [nicht belegt].
- Wo der Brief vom Verfahren des Vertrags abweicht, beantwortet Teil 2 [00_Prüfungsleistung_Luftpfad.pdf, S. 1, „Wo weicht der Preisbrief von 2023 vom“].

### 6. Der Befund in einem Satz

Belegt ist der Stand ab 01.01.2024 mit 101,74 EUR (07.24.03.011, S. 1), es fehlen aber ein Beleg, wie der Satz davor von 95,93 EUR zustande kam, und ein Preisbrief für 2025 und 2026; laut Preisliste (04.03.01.032, S. 1) ist der Brief von 2023 eine Fortschreibung, keine neue Vereinbarung. [07.24.03.011, S. 1, „Neuer Satz 101,74 EUR je Stunde, gültig ab“; 07.24.03.011, S. 1, „Satz bisher 95,93 EUR je Stunde“; 00_Prüfungsleistung_Luftpfad.pdf, S. 1, „der letzte Preisbrief für den Ingenieur von Ende“; 04.03.01.032, S. 1, „Die Preise werden nach der Preisanpassungsklausel des Vertrags“; 04.03.01.032, S. 1, „zum 1. Januar eines Jahres fortgeschrieben“]

## Was die Gruppe selbst entscheiden oder liefern muss

1. **Prüfung durch Kevin Schuster** (das Urteil trägst du selbst ein). Vorschlag für die Prüfstelle:
   - Antwort der KI: „Satz Ingenieur bei Vertragsbeginn 89,00 EUR“.
   - Stelle in der Unterlage: 04.03.01.018, S. 2, § 5, zweiter Satz (Scan ohne Textschicht, dort lohnt der Vergleich am Bild besonders), oder 04.03.01.032, S. 1, Abschnitt 1, Zeile Ingenieur.
   - Urteil: von dir (stimmt, widerspricht oder nicht belegt).
2. **Vorschlag für die Zeile der letzten Folie:** „Kevin Schuster, Teil 1 | Claude (Projektakte mit unseren Unterlagen) | Sätze gesucht, Prozente gerechnet, Begründung aufgestellt | jede Zahl in 04.03.01.032 S. 1, 07.24.03.011 S. 1 und Postfach 15 nachgeschlagen, Prozente mit Taschenrechner nachgerechnet“. Bitte anpassen.
3. Für die Folie reicht wahrscheinlich die Tabelle „C über A“ aus Abschnitt 2 und der Befund aus Abschnitt 6; die anderen Abschnitte sind zum Vorbereiten auf Fragen gedacht [Annahme].

## Geprüft

1. Alle Rechnungen mit Python (Decimal, kaufmännisch gerundet) neu gerechnet, jede mit Probe durch Zurückrechnen (89,00 × 1,1431 = 101,74; 95,93 × 1,0606 = 101,74; 89,00 × 1,0779 = 95,93), dazu die Rechnung des Briefs (95,93 × 117,4 / 110,7 = 101,74).
2. Den Preisbrief 07.24.03.011 am 17.12.2026 als Bild angesehen: eine Seite, Datum 04.12.2023, Empfänger Kantbogen Bestand GmbH, eine Unterschrift (Kai Landmann).
3. § 4 des Vertrags (04.03.01.018, S. 1) am 17.12.2026 am Bild des Scans gelesen: „Pauschale“, 60 und 40 Prozent, Verbraucherpreisindex nur als Ersatz.
4. Alle Zitate dieser Datei mit Code gegen die Textfassungen geprüft (Datei, Seite, wörtlich aus einer Zeile). Prüfskript: `KI_Pruefung_PL1_v5.py`.
