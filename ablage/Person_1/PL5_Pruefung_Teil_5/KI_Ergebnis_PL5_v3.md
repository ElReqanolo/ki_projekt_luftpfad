# PL5 – Empfehlung

- Projekt: Prüfungsleistung, Teil 5
- Runde: 3
- Datum: 08.12.2026
- Federführend: Henrike Baum (Person_1), auf der Webseite zugeteilt; passt zum Prüfungsblatt [00_Prüfungsleistung_Luftpfad.pdf, S. 2, „Teil 5, Empfehlung. Für Henrike Baum“]

Unterlagen (Dokumentnummer = Dateischlüssel in den Quellenangaben):
- 04.03.01.032 = 04.03.01.032_2018-03-06_Anlage_3_Preisliste_Luftpfad_Anlagentechnik.pdf
- 07.24.03.011 = 07.24.03.011_2023-12-04_Indexberechnung_Luftpfad_Anlagentechnik.pdf (Preisbrief vom 04.12.2023)
- 04.03.02.021 = 04.03.02.021_2024-07-08_Nachtrag_Torwinkel.pdf (Nachtrag 4)
- zusätzlich (laut Blatt erlaubt) 04.03.01.018 = 04.03.01.018_2018-03-06_Wartungsvertrag_Torwinkel.pdf (Scan, S. 2 am Bild gelesen) und 04.03.02.007 (Nachtrag 3)
- Räume: 3D-Modell Objektwelt (`data/gebaeude.json`, Stand 2026-11-23)

## Änderungen gegenüber v2

Kein neues Feedback der Gruppe. Neufassung auf Wunsch im Chat vom 08.12.2026 („Mach PL 1-5“):
1. Jede Quellenangabe hat jetzt ein wörtliches Zitat; Vorgaben des Blatts mit Zitat statt „[Prüfungsblatt, Teil 5]“. Alle Zitate mit Code geprüft.
2. Zuteilung eingetragen (Henrike Baum).
3. Entscheidungsvorlage auf die neuen Fassungen der Teile 1 bis 4 bezogen (PL1 v3, PL2 v3, PL3 v2, PL4 v3); die Zahlen dort sind unverändert.
4. Zahl unverändert: 763,05 EUR netto.

## Ergebnis

### Die Zahl mit Rechenweg

Auftrag: netto 6 Ingenieurstunden Softwarepflege an einem Samstag ohne Anfahrt, zum Satz des letzten Preisbriefs [00_Prüfungsleistung_Luftpfad.pdf, S. 2, „netto 6 Ingenieurstunden Softwarepflege an einem Samstag ohne Anfahrt“].

| Schritt | Wert | Quelle |
|---|---|---|
| Softwarepflege wird nach dem Satz Ingenieur berechnet | Satz Ingenieur | [04.03.01.032, S. 1, „Softwarepflege der Automationsstationen wird nach“; 04.03.01.032, S. 1, „Zeitaufwand Ingenieur berechnet“] |
| Satz des letzten Preisbriefs | 101,74 EUR je Stunde (ab 01.01.2024) | [07.24.03.011, S. 1, „Neuer Satz 101,74 EUR je Stunde, gültig ab“] |
| Grundbetrag | 6 × 101,74 = 610,44 EUR | [Rechnung] |
| Zuschlag Samstag | 25 % → 610,44 × 0,25 = 152,61 EUR | [04.03.01.032, S. 1, „Samstag 25 %“; Rechnung] |
| Anfahrt | entfällt laut Auftrag | [00_Prüfungsleistung_Luftpfad.pdf, S. 2, „netto 6 Ingenieurstunden Softwarepflege an einem Samstag ohne Anfahrt“] |
| **Summe netto** | 610,44 + 152,61 = **763,05 EUR** | [Rechnung; 04.03.01.032, S. 1, „netto in EUR zuzüglich gesetzlicher Umsatzsteuer“] |

Hinweise für Fragen:
- Rundet man zuerst den Stundensatz mit Zuschlag (101,74 × 1,25 = 127,175 → 127,18 EUR), ergibt sich 6 × 127,18 = 763,08 EUR. Eine Rundungsregel steht in der Preisliste nicht [nicht belegt]. Vorschlag: 763,05 EUR, weil ohne Zwischenrundung gerechnet [Annahme].
- 6 Stunden sind volle halbe Stunden, die Abrechnung je angefangene halbe Stunde ändert nichts [04.03.01.032, S. 1, „Abrechnung je angefangene halbe Stunde nach“].
- Samstag liegt außerhalb der Regelarbeitszeit [04.03.01.032, S. 1, „Regelarbeitszeit: Montag bis Freitag 7:00 bis 16:30 Uhr“]. Dass der Zuschlag „Werktags außerhalb der Regelarbeitszeit“ zusätzlich gilt, steht nirgends; gerechnet ist einmal 25 % [04.03.01.032, S. 1, „Werktags außerhalb der Regelarbeitszeit und nachts 20:00 bis 6:00 Uhr“; Annahme]. Arbeit nach 20:00 oder vor 6:00 Uhr ist nicht angenommen [Annahme].
- Nur zur Einordnung: Die Anfahrtspauschale wäre 43,26 EUR je Einsatz, Stand 2018 [04.03.01.032, S. 1, „Anfahrt pauschal, Stuttgart Stadtgebiet“].

Tabelle: `KI_Ergebnis_PL5_v3.csv`.

### Der Befund in einem Satz (Entwurf)

Für den Samstagseinsatz muss Kantbogen, vertreten durch Torwinkel, zur vereinbarten Zeit den Zutritt mit Transponder gewähren, Strom, Wasser und Hilfsmittel unentgeltlich bereitstellen und die Stunden mit unterschriebenem Arbeitsschein oder Eintrag im Ticketsystem bestätigen, während Nachtrag 4 keine weitere Lieferpflicht hinzufügt, sondern nur die Kaltwasser-Regelung in die Wartung aufnimmt [04.03.01.018, S. 2, „Zutritt zu den Anlagen und stellt Strom, Wasser und erforderliche Hilfsmittel unentgeltlich bereit“; 04.03.01.018, S. 2, „Transponder, die Vergabe wird vom Auftraggeber protokolliert“; 04.03.01.032, S. 1, „unterschriebenem Arbeitsschein oder Eintrag im Ticketsystem des Auftraggebers“; 04.03.02.021, S. 1, „Gebäudeautomation und wird in die Wartung aufgenommen“].

Ergänzend (nicht Teil des Satzes):
- Terminverschiebungen teilt der Auftraggeber mindestens zwei Werktage vorher mit [04.03.01.018, S. 2, „Terminverschiebungen teilt er mindestens zwei Werktage vorher mit“].
- Nachtrag 4 verweist für die Vergütung auf eine beiliegende Aufstellung, die der Datei nicht beiliegt [04.03.02.021, S. 1, „Die Vergütung der Ergänzung richtet sich nach dem Leistungsverzeichnis“]. Für die Softwarepflege gilt die Preisliste (siehe Rechnung).
- Für Softwarepflege können Zugangsdaten nötig sein. Nachtrag 3 sagt nur, dass die Zugangsdaten zur Sicherung nicht Vertragsbestandteil sind und getrennt verwahrt werden [04.03.02.007, S. 1, „nicht Bestandteil des Vertrags und werden getrennt verwahrt“]. Wer sie bereitstellt, regelt keine Unterlage [nicht belegt].

### Ort im Haus

Das Blatt verlangt den Ort auf der Folie [00_Prüfungsleistung_Luftpfad.pdf, S. 3, „Raum 0200 (RLT-Technikraum Süd) und Raum 8027 (RLT Technikraum Bürobereiche)“]:
- 1. Untergeschoss, Raum 0200 „RLT-Technikraum Süd“, 179,8 m², Nutzung Lüftungstechnik [3D-Modell Objektwelt, Stand 2026-11-23, Objekt W01_SPC_0200].
- 1. Untergeschoss, Raum 8027 „RLT Technikraum Bürobereiche“, 159,8 m², Nutzung Lüftungstechnik [3D-Modell Objektwelt, Stand 2026-11-23, Objekt W01_SPC_8027].

Auf der Webseite unter „Gebäude“; Bildschirmfoto für die Folie macht die Gruppe.

### Entscheidungsvorlage A, B oder C (die Entscheidung trifft die Gruppe)

Die Firma will ab 01.01.2027 einen höheren Satz, aber nichts als Anpassung nach Vertrag bezeichnen, was der Vertrag anders regelt [00_Prüfungsleistung_Luftpfad.pdf, S. 2, „höheren Satz, aber im Brief nichts als Anpassung nach Vertrag bezeichnen“].

Stand der anderen Teile (KI-Fassungen vom 08.12.2026, von den Personen noch nicht geprüft):

| Teil | Ergebnis | Datei |
|---|---|---|
| 1 | Satz im November 2026: 101,74 EUR, 14,31 % über 89,00 EUR bei Vertragsbeginn; Brief 2023 laut Preisliste eine Fortschreibung | KI_Ergebnis_PL1_v3.md |
| 2 | § 4 ergibt 105,91 EUR; Brief 2023 weicht ab (Index statt Tariflöhne und Erzeugerpreise 60/40, Basis 2020 statt 2010, Ausgang 2023 statt Vertragsbeginn) | KI_Ergebnis_PL2_v3.md |
| 3 | Index-Näherung 107,55 EUR, aber mit Stand September 2026 statt Januar 2027 | KI_Ergebnis_PL3_v2.md |
| 4 | Kündigung muss bis 02.01.2027 zugehen; keine Frist für die Ankündigung einer Preisanpassung | KI_Ergebnis_PL4_v3.md |
| 5 | 763,05 EUR netto für 6 Stunden am Samstag | diese Datei |

Was die Ergebnisse für jede Möglichkeit bedeuten:
- **A, Indexsatz als Anpassung nach Vertrag:** Der Vertrag regelt es anders: Index nur als Ersatz, wenn Tariflöhne und Erzeugerpreise entfallen [04.03.01.018, S. 1, „Entfallen diese Werte, tritt der Verbraucherpreisindex“]. Damit widerspricht A der Vorgabe der Firma (Teil 2).
- **B, nichts ändern und kein Preisbrief:** Der Satz bliebe 101,74 EUR [Postfach Nr. 15, „rechne ich mit dem Satz von 2024 weiter“]. Die Firma will aber einen höheren Satz [00_Prüfungsleistung_Luftpfad.pdf, S. 2, „höheren Satz, aber im Brief nichts als Anpassung nach Vertrag bezeichnen“].
- **C, Indexsatz nur als Vorschlag mit Hinweis auf § 4:** 107,55 EUR (Teil 3) würde nicht als vertragliche Anpassung ausgegeben. Da der Vertrag keine Ankündigungsfrist nennt (Teil 4), steht dem zeitlich nichts entgegen; Kantbogen kann zustimmen oder mit Zugang bis 02.01.2027 zum 02.04.2027 kündigen (Teil 4).

Formulierungsvorschlag, falls die Gruppe C wählt: „Wir wählen C, weil § 4 den Index nur als Ersatz zulässt (Teil 2) und wir den höheren Satz von 107,55 EUR (Teil 3) deshalb nur als Vorschlag anbieten, den Kantbogen annehmen oder bis 02.01.2027 kündigen kann (Teil 4).“ Die Gruppe kann auch A oder B begründen.

## Was die Gruppe selbst entscheiden oder liefern muss

1. **Entscheidung A, B oder C** gemeinsam treffen [00_Prüfungsleistung_Luftpfad.pdf, S. 1, „Nur die Entscheidung in Teil 5 stützt sich auf alle fünf Ergebnisse“].
2. **Rundung** (763,05 oder 763,08 EUR) festlegen, Vorschlag oben.
3. **Prüfung durch Henrike Baum** (das Urteil trägst du selbst ein). Vorschlag für die Prüfstelle:
   - Antwort der KI: „Zuschlag Samstag 25 % auf den Stundensatz“.
   - Stelle in der Unterlage: 04.03.01.032, S. 1, Abschnitt 2, Zeile Samstag.
   - Urteil: von dir.
4. **Vorschlag für die Zeile der letzten Folie:** „Henrike Baum, Teil 5 | Claude (Projektakte mit unseren Unterlagen) | Rechnung mit Zuschlag und Entscheidungsvorlage aus den fünf Teilen | Satz in 07.24.03.011 S. 1, Zuschlag in 04.03.01.032 S. 1, § 9 im Scan 04.03.01.018 S. 2 nachgelesen, Räume im 3D-Modell“. Bitte anpassen.

## Geprüft

1. Zuschlag Samstag 25 % und Softwarepflege nach Zeitaufwand Ingenieur: Preisliste S. 1, Textfassung und Bild.
2. § 9 (Zutritt, Strom, Wasser, Hilfsmittel, Transponder): S. 2 des Vertrags am 08.12.2026 als Bild gerendert und gelesen.
3. 6 × 101,74 = 610,44; × 0,25 = 152,61; Summe 763,05: mit Python (Decimal) gerechnet. Räume 0200 und 8027 in `data/gebaeude.json` nachgesehen. Alle Zitate dieser Datei mit Code gegen die Textfassungen geprüft.
