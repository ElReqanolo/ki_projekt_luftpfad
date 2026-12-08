# KI-Ergebnis A166: Regierechnung Forum, Messung und Nachweise zum Vertrag

- Projekt: A166, gehört zu den Ketten „Vertrag VTR-1005“ (Teil 1) und „Forum zu warm“ (Teil 2); Teil 3 bleibt in der Gruppe [AB, S. 1, „Diese Aufgabe gehört zu zwei Ketten“]
- Runde: 3
- Datum: 09.12.2026
- Federführend: Kai Landmann (Person 2) [AB, S. 1, „Federführend: Kai Landmann (Person 2)“]
- Rechentabelle: `KI_Ergebnis_A166_v3.csv` (Forum-Einsätze, mit Python direkt aus der XLSX gelesen und nachgerechnet)

Kurzformen in den Quellenangaben:
- **AB** = A166_Regierechnung_Forum_Messung_und_Versicherungsnachweis.pdf (Aufgabenblatt)
- **VTR** = 04.03.01.018_2018-03-06_Wartungsvertrag_Torwinkel.pdf (Wartungsvertrag VTR-1005, Scan; die Texterkennung schreibt „$“ statt „§“)
- **OP** = OP_Kantbogen_Stand_2026-11-18.xlsx (Offene Posten, Blatt „OP Debitor 10014“)
- **EL** = Einsaetze_Raumklima_Bogenfeld_2025_2026.xlsx (Einsatzliste der Disposition, Blatt „Einsaetze“)
- **LW** = Laufwerk_Export_Luftpfad_Anlagentechnik.xlsx (Dateiliste des Laufwerks)
- **PB** = Personenbriefing_Kai_Landmann.pdf
- **BZ** = 00_Bis_zum_2_12.pdf

## Änderungen gegenüber v2

Feedback von Kai Landmann vom 08.12.2026: „Formoliere es anders“. Das Feedback sagt nicht, welche Stelle gemeint ist. Deshalb ist die ganze Datei neu geschrieben:

1. **Kürzer und einfacher:** kurze Sätze, oben eine Zusammenfassung in fünf Punkten, die Gliederung folgt den Pflichtangaben aus „Was Sie abgeben“ [AB, S. 1, „Was Sie abgeben“].
2. **Belege:** Jede Angabe hat jetzt ein wörtliches Zitat aus der Textfassung, wie es die Anleitung seit dem 08.12.2026 verlangt. Bloße Angaben nur mit Datei und Zeile oder mit „ebd.“ gibt es nicht mehr. Alle Zitate mit Code geprüft.
3. **Lage:** Die Aufgabenblätter der Figuren ruhen weiter; Lieferungen anderer Firmen kommen nicht [BZ, S. 1, „die Lieferungen an andere Firmen und die Post anderer Firmen an Luftpfad Anlagentechnik“]. Fristen aus dem Blatt (25.11., 27.11., 30.11., 2.12.) stehen deshalb nur noch als Information drin.
4. Inhalt und Zahlen sind gleich geblieben; neu nachgerechnet, kein Unterschied.

Wenn eine bestimmte Stelle anders klingen soll (z. B. der Absatz an Kantbogen oder der Vermerk für Henrike), bitte im Feedback nennen, welche.

## Kurz gesagt

1. Die Rechnung 2026-1182 (833,00 EUR netto, 991,27 EUR brutto, vom 02.11.2026) hat keine Bestellnummer, kein Fälligkeitsdatum und passt zu keinem Forum-Einsatz der Einsatzliste.
2. Wer den Einsatz bestellt hat, lässt sich mit den Unterlagen nicht belegen.
3. Vorschlag: Rechnung zurückziehen, bis die Bestellung schriftlich vorliegt, dann korrigiert neu ausstellen. Entscheiden muss Kai.
4. Das Angebot von Signalsteg liegt nicht vor; Teil 2 ist nur vorbereitet.
5. Bei den Nachweisen fehlt am meisten bei § 10: Es gibt keine Versicherungsbestätigung für 2026 und (aus dem eigenen Personenbriefing, nur für Kai Landmann) die Deckung liegt unter dem Vertragswert.

---

## 1 Teil 1: Regierechnung 2026-1182

### 1.1 Die Rechnung

| Angabe | Wert | Quelle |
|---|---|---|
| Rechnungsnummer, Leistung | 2026-1182, „Regie Forum“ | [OP, Blatt OP Debitor 10014, „Regie Forum“] |
| Rechnungsdatum | 02.11.2026 | [Postfach Nr. 10, „zur Rechnung 2026-1182 vom 02.11.2026 über 991,27 EUR brutto“] |
| Netto | 833,00 EUR | [OP, Blatt OP Debitor 10014, „2026-1182“; Postfach Nr. 15, „Bei der 2026-1182 (Forum)“] |
| Umsatzsteuer | 158,27 EUR (833,00 × 0,19 = 158,27) | [OP, Blatt OP Debitor 10014, „Regie Forum“; Rechnung] |
| Brutto | 991,27 EUR (833,00 + 158,27) | [Postfach Nr. 10, „über 991,27 EUR brutto an die Kantbogen Bestand GmbH“; Rechnung] |
| Fälligkeit auf der Rechnung | leer | [Postfach Nr. 15, „kein Fälligkeitsdatum eingetragen, das ist bei der Erstellung leer geblieben“] |
| Fälligkeit nach Vertrag | 30 Tage nach Zugang, also bei Zugang am 02.11.2026 der 02.12.2026 | [VTR, S. 3, „Die Zahlung erfolgt binnen dreißig Tagen nach Zugang“; Annahme: Zugang am Rechnungsdatum] |
| Mahnstufe | 0 | [Postfach Nr. 15, „Die Mahnstufe steht bei allen noch auf 0“] |
| Bestellnummer | keine | [nicht belegt]; weder die OP-Liste noch die Einsatzliste hat eine Spalte oder einen Eintrag dazu |

### 1.2 Was nach dem Vertrag berechenbar ist

| Vertragsstelle | Was dort steht | Was das für 2026-1182 heißt |
|---|---|---|
| § 3 Pauschale | Die Pauschale deckt Arbeitszeit und Anfahrt in der Regelarbeitszeit, Material nicht [VTR, S. 1, „Die Pauschale gilt für Arbeitszeit und Anfahrt in der“; VTR, S. 1, „Regelarbeitszeit. Material und Ersatzteile sind nicht enthalten“] | Die Wartung des Forum-Reglers gehört zum Leistungsumfang [Firmenbriefing, S. 5, „Wartung Klappen, Regler und Stellantriebe, Volumenstromregler Forum“]. War die Arbeit Wartung, ist sie mit der Pauschale bezahlt. **Nicht berechenbar.** |
| § 5 Störung | Störungsbeseitigung wird nach Zeitaufwand bezahlt, soweit die Pauschale sie nicht deckt; Monteur 54,70 EUR je Stunde bei Vertragsbeginn [VTR, S. 1, „Die Störungsbeseitigung wird nach Zeitaufwand zu den Stundensätzen der Anlage“; VTR, S. 2, „3 vergütet, soweit die Pauschale sie nicht deckt“; VTR, S. 2, „für Monteur 54,70 EUR“] | Der Tausch des Stellantriebs nach „Luftmangel im Forum“ ist eher eine Störung [Firmenbriefing, S. 13, „26.10.2026 Luftmangel im Forum. Beobachtung, Befund, Messung und Tausch des Stellantriebs am“]. **Berechenbar nach Stunden**, wenn ein Auftrag belegt ist. Stunden und Meldenummer stehen in keiner Unterlage [nicht belegt]. |
| § 6 Ersatzteile | Teile nach Aufwand; über 650 EUR Einzelwert vorher ein Angebot [VTR, S. 2, „Ersatz- und Verschleißteile werden nach Aufwand zu den Preisen der Anlage 3 abgerechnet“; VTR, S. 2, „mit einem Einzelwert über 650 EUR legt der Auftragnehmer vor dem Einbau ein Angebot vor“] | Der Stellantrieb ist **berechenbar**. Ob er über 650 EUR kostete, ist offen; die OP-Liste trennt nicht nach Lohn und Material [nicht belegt]. |
| § 16 Abrechnung | Rechnungen müssen prüfbar sein und den Nachweis der Wartung enthalten [VTR, S. 3, „Rechnungen sind prüfbar zu erstellen und enthalten Anlagen, Leistungen und den Nachweis der“] | **Formal schwach:** keine Bestellnummer, keine Fälligkeit, kein Arbeitsschein im Repository. Das fehlende Fälligkeitsdatum allein schadet nicht, weil der Vertrag die Frist selbst regelt [VTR, S. 3, „Die Zahlung erfolgt binnen dreißig Tagen nach Zugang“]. |

Zum Auftrag: Das Firmenbriefing spricht von einem „bereits vorhandenen Auftrag“ [Firmenbriefing, S. 13, „30.10.2026 Forum-Regler wird im bereits vorhandenen Auftrag mit einem neuen Antrieb wieder“] und von einem Auftrag vom 26.10.2026 mit Erweiterung [Firmenbriefing, S. 13, „26.10.2026 Auftrag an Luftpfad Anlagentechnik GmbH. Ein Auftrag mit dokumentierter Erweiterung.“]. Wer ihn erteilt hat und unter welcher Nummer, steht dort nicht [nicht belegt]. Der Stellantrieb am Forum-Regler klemmte schon 2019 einmal [Firmenbriefing, S. 2, „08.10.2019 Stellantrieb am Forum-Regler klemmt, Gewährleistung abgelehnt“].

### 1.3 Vergleich mit den Forum-Einsätzen der Einsatzliste

Die Einsatzliste enthält 80 Einsätze vom 01.01.2025 bis 18.11.2026, davon 4 im Forum [EL, Blatt Einsaetze, „Disposition Luftpfad, Einsätze Bogenfeld 12 mit Meldung zu warm, 01.01.2025 bis 18.11.2026“; Rechnung].

| Ticket | Einsatz am | Auftragsnummer | Besteller | Bestellgrenze | Netto | Rechnung | Quelle |
|---|---|---|---|---|---|---|---|
| TKT-112551 | 19.07.2025 | AUF-2497 | Torwinkel, Haustechniker | 500 EUR | 352,92 EUR | 2025/1358, bezahlt | [EL, Blatt Einsaetze, „TKT-112551“] |
| TKT-113267 | 16.07.2026 | AUF-2624 | Torwinkel, Haustechniker | 500 EUR | 296,25 EUR | 2026/3291, bezahlt | [EL, Blatt Einsaetze, „TKT-113267“] |
| TKT-113299 | 28.07.2026 | AUF-2629 | Torwinkel, FM-Objektleitung | 200 EUR | 133,15 EUR | 2026/3296, bezahlt | [EL, Blatt Einsaetze, „TKT-113299“] |
| TKT-113367 | 24.08.2026 | AUF-2651 | Torwinkel, FM-Objektleitung | 200 EUR | 133,15 EUR | 2026/3317, bezahlt | [EL, Blatt Einsaetze, „TKT-113367“] |
| **Summe** | | | | | **915,47 EUR** | | [Rechnung] |
| 2026-1182 | 30.10.2026 | keine | nicht belegt | – | 833,00 EUR | 2026-1182, offen | [OP, Blatt OP Debitor 10014, „Regie Forum“] |

Ergebnis des Vergleichs:
1. **2026-1182 passt zu keinem Forum-Einsatz.** Die Nummer „1182“ kommt in der Einsatzliste nicht vor, und der letzte Einsatz der Liste ist vom 15.09.2026 [Rechnung: Suche in allen Zellen mit Python; EL, Blatt Einsaetze, „TKT-113397“].
2. Mögliche Erklärung: Die Liste enthält nur Einsätze mit der Meldung „zu warm“ [EL, Blatt Einsaetze, „Einsätze Bogenfeld 12 mit Meldung zu warm“]. Der Einsatz im Oktober lief als „Luftmangel im Forum“ [Firmenbriefing, S. 13, „26.10.2026 Luftmangel im Forum“]. Ob er in einer anderen Liste steht, könnte Selim Ahrens nachsehen; die Liste stammt aus seinem Export [EL, Blatt Einsaetze, „Export Dispo 18.11.2026 SAh“].
3. **Die Höhe fällt auf:** 833,00 EUR ist mehr als jeder einzelne der 80 Einsätze (der teuerste kostete 381,47 EUR) und fast so viel wie alle vier Forum-Einsätze zusammen (915,47 EUR) [EL, Blatt Einsaetze, „TKT-112491“; Rechnung].
4. **Bestellgrenzen:** Alle bisherigen Forum-Einsätze bestellte Torwinkel, mit einer Grenze von 500 oder 200 EUR. 833 EUR liegt über beiden [EL, Blatt Einsaetze, „Torwinkel, Haustechniker“; EL, Blatt Einsaetze, „Torwinkel, FM-Objektleitung“]. Bei Raumlot darf Jonas Heller Regieaufträge bis 1.000 EUR netto freigeben, verlässt sich aber auf das Schriftliche [PB, S. 5, „Raumlot: Jonas Heller gibt Regieaufträge bis 1.000 EUR netto frei und hält sich an das, was schriftlich“].
5. Zum Vergleich: Mit dem Monteursatz 2026 von 65,24 EUR und 51,60 EUR Anfahrt entsprächen 833 EUR rund 12 Stunden ohne Material, (833,00 − 51,60) / 65,24 = 11,98 [EL, Blatt Einsaetze, „TKT-113267“; Rechnung]. Das ist nur ein Vergleich; wie sich die Rechnung tatsächlich zusammensetzt, ist nicht belegt.

### 1.4 Wer hat bestellt?

Aus den Unterlagen lässt sich das **nicht belegen**.

(aus dem eigenen Personenbriefing, nur für Kai Landmann) Am 30.10. rief jemand von der Verwaltung an; die Bestellnummer sollte nachkommen und kam nie. Kai vermutet Farid Mertens von Raumlot, ist aber nicht sicher, und es gibt keine Notiz [PB, S. 4, „jemand von der Verwaltung an und sagte, der Forum-Regler müsse heute laufen, das gehe in Ordnung“; PB, S. 4, „die Bestellnummer komme nach. Sie haben zugesagt und keine Notiz gemacht“; PB, S. 4, „Mertens von Raumlot, sicher sind Sie nicht. Die Nummer kam nie.“].

### 1.5 Entscheidung (trifft Kai) – drei Wege

| Weg | Was passiert | Einschätzung |
|---|---|---|
| A Stehen lassen, Nachweis nachliefern | Braucht eine schriftliche Bestellung und einen Leistungsnachweis. | Nur sinnvoll, wenn die Bestellung schnell schriftlich kommt. |
| B Korrigiert neu ausstellen | Neue Rechnung mit Bestellnummer, Fälligkeit, Stunden (§ 5) und Teil (§ 6) getrennt, Wartungsanteil (§ 3) heraus. Die Zahlungsfrist beginnt neu [VTR, S. 3, „Die Zahlung erfolgt binnen dreißig Tagen nach Zugang“]. | Gut, sobald die Bestellung belegt ist. |
| C Bis zur Klärung zurückziehen | Nimmt Kantbogen ein Argument gegen die übrigen offenen Rechnungen; kostet Zeit und im schlimmsten Fall 833 EUR. | Gut, solange keine schriftliche Bestellung da ist. |

**Vorschlag der KI:** erst C (zurückziehen), dann B (korrigiert neu ausstellen), sobald die Bestellung schriftlich vorliegt. Grund: Die Rechnung ist ohne Bestellung und Nachweis kaum prüfbar, und Luftpfad wirkt bei den anderen Forderungen glaubwürdiger, wenn es die eigene unsichere Rechnung selbst herausnimmt [Annahme: Wertung der KI].

### 1.6 Absatz für das Schreiben an Kantbogen (Entwurf für A161)

> **Rechnung 2026-1182 (Regie Forum).** Unsere Rechnung 2026-1182 vom 02.11.2026 über 833,00 EUR netto (991,27 EUR brutto) betrifft den Tausch des Stellantriebs am Volumenstromregler Forum am 30.10.2026. Wir haben sie mit dem Wartungsvertrag VTR-1005 abgeglichen. Die Wartung des Reglers ist mit der Pauschale nach § 3 bezahlt. Gesondert berechnen dürfen wir nur Störungsbeseitigung nach Zeitaufwand (§ 5) und Ersatzteile (§ 6). Die Rechnung nennt weder Bestellnummer noch Fälligkeit, und ohne Leistungsnachweis ist sie nach § 16 nicht prüfbar. In unserer Einsatzliste ist sie keinem Forum-Einsatz zugeordnet. **[Entscheidung Kai, z. B.:]** Wir ziehen die Rechnung bis zur Klärung der Bestellung zurück und stellen sie gegebenenfalls korrigiert neu aus. Sie gehört nicht zu den offenen Posten, die wir Ihnen oben nennen.

Inhalt belegt in 1.1 bis 1.3. Wird C gewählt, im Schreiben aus A161 die Summe der offenen Posten ohne 2026-1182 nennen.

Fragen im Kurschat Objektwelt (Entwurf; ob und wann sie rausgehen, entscheidet Kai, und andere Firmen antworten derzeit nicht [BZ, S. 1, „In 90_Uebergaben“]):
> An Raumlot (Jonas Heller, Farid Mertens): Am 30.10.2026 haben wir am Forum-Regler den Stellantrieb getauscht. Die Freigabe kam telefonisch aus der Verwaltung, eine Bestellnummer haben wir nicht. Wer hat den Auftrag erteilt, und können Sie ihn schriftlich mit Bestellnummer bestätigen? Betrag 833,00 EUR netto.
>
> An Torwinkel: Ist der Tausch des Stellantriebs im Forum am 30.10.2026 bei Ihnen als Auftrag erfasst? Sie fragten am 03.11. nach dem Stand zu „Raum EG Forum heizt sich auf“ [Postfach Nr. 6, „Der Vorgang läuft bei uns seit 26.01.2021“].

---

## 2 Teil 2: Angebot von Signalsteg (nur vorbereitet)

Das Angebot von Konrad Elster liegt nicht vor; es sollte in Uebergaben/K64 kommen [AB, S. 2, „Signalsteg legt sein Angebot bis 27.11. dort ab“]. Derzeit liefern andere Firmen nichts [BZ, S. 1, „die Lieferungen an andere Firmen und die Post anderer Firmen an Luftpfad Anlagentechnik“]. Deshalb stehen hier keine Zahlen.

### 2.1 So wird das Angebot geprüft, wenn es kommt

- Vollständig? Anbieter und Datum, Ort (Forum EG), Messgrößen und Messplan, Geräte mit Kalibrierung, Bericht an beide Seiten, Rohdaten, Einzelpreise, Netto, Umsatzsteuer, Brutto, Zahlungsbedingungen [Annahme: Prüfliste der KI; AB, S. 1, „das Angebot auf Vollständigkeit und Rechenfehler“].
- Richtig gerechnet? Positionen = Netto; Netto × 0,19 = Umsatzsteuer; Netto + Umsatzsteuer = Brutto; Hälfte = Netto / 2 [Rechnung].

### 2.2 Variantentabelle (leer, bis das Angebot da ist)

| Variante | Netto | Brutto | Anteil Luftpfad | Luftpfad zahlt netto |
|---|---|---|---|---|
| Hälfte Luftpfad, Hälfte Thermenfeld | [aus Angebot] | [Netto × 1,19] | 50 % | [Netto × 0,5] |
| Anteil nach Ursache | [aus Angebot] | [Netto × 1,19] | x % | [Netto × x] |
| Luftpfad zahlt nichts | [aus Angebot] | [Netto × 1,19] | 0 % | 0,00 EUR |
| Luftpfad zahlt allein | [aus Angebot] | [Netto × 1,19] | 100 % | [Netto] |

Varianten laut Aufgabenblatt [AB, S. 1, „wie viel zahlt Luftpfad, die Hälfte, einen Anteil nach der“]

### 2.3 Entwurf der Antwort an Signalsteg

> Sehr geehrter Herr Elster,
> vielen Dank für Ihr Angebot vom [Datum] zur Messung im Forum. Luftpfad ist bereit, den Auftrag [mitzuzeichnen / nicht mitzuzeichnen], unter diesen Bedingungen:
> 1. Anteil Luftpfad: [Hälfte / nach Ursache / nichts], höchstens [Betrag] EUR netto.
> 2. Bezahlung unabhängig vom Ergebnis: [ja / nein].
> 3. Messplan vorab und Bericht an beide Seiten gleichzeitig.
> 4. Nur kalibrierte Geräte, Kalibrierscheine liegen dem Bericht bei.
> 5. Zugang und Rohdaten nach Absprache mit Elena Voss.
> Nicht zusagen können wir: [z. B. Kostenübernahme, bevor die Ursache geklärt ist].
> Mit freundlichen Grüßen
> Kai Landmann · Henrike Baum

Bedingungen, Unterschrift zu zweit und Abstimmung mit Elena laut Aufgabenblatt [AB, S. 1, „Bericht für beide Seiten, kalibrierte oder unkalibrierte Geräte?“; AB, S. 1, „zahlen würde. Sie tragen die Kosten und zeichnen den Auftrag gemeinsam mit Henrike Baum“; AB, S. 1, „Elena Voss entscheidet über Zugang und“]

### 2.4 Entwurf der Nachricht an Detlef Brede (Thermenfeld)

> Hallo Herr Brede, Signalsteg bietet eine Messung im Forum an, [Betrag] EUR netto, je zur Hälfte Luftpfad und Thermenfeld. Wir schlagen vor: [Hälfte / Anteil nach Ursache], Messplan und Bericht für beide Seiten, kalibrierte Geräte. Der Volumenstrom im Forum stimmt seit dem Tausch des Antriebs am 30.10. (1.110 m³/h bei Soll 1.080). Lehnen Sie ab, [beauftragen wir allein / verzichten wir auf die Messung]. Bitte Rückmeldung bis [Datum]. Kai Landmann, Luftpfad

Volumenstrom und Auftrag an Brede [Postfach Nr. 16, „am 30.10. haben wir 1.110 m3/h gemessen, Soll ist 1.080“; AB, S. 1, „Schreiben Sie ihm, was Sie vorschlagen und womit Sie rechnen, wenn“]

---

## 3 Teil 3: Vermerk zu den Nachweisen (Entwurf für Henrike Baum)

Anlass: Laut einem Gerücht fragen am 10.12. Berater der Eigentümerseite nach den Wartungsverträgen [Postfach Nr. 16, „am 10.12. gehen Berater von der Eigentümerseite durchs Haus“]. Hinweis: Das ist morgen, das Aufgabenblatt ruht aber [BZ, S. 1, „Die Aufgabenblätter bleiben in den Ordnern liegen“].

| Vertragsstelle | Was der Vertrag verlangt | Was Luftpfad heute vorlegen kann | Was fehlt |
|---|---|---|---|
| § 7 Dokumentation und Prüfbuch | Prüfbericht als PDF je Wartung; Unterlagen binnen zwei Wochen beim Auftraggeber (Ziel 10 Werktage); Prüfbuch im Technikraum; Termintreue 98 % [VTR, S. 2, „Jede Wartung wird in einem Prüfbericht als PDF dokumentiert“; VTR, S. 2, „dem Auftraggeber binnen zwei Wochen nach der Wartung zu, als Zielwert gelten 10 Werktage nach dem“; VTR, S. 2, „Termin. Das Prüfbuch im Technikraum wird vom Techniker nachgeführt“; VTR, S. 2, „soll bei 98 Prozent der fälligen Termine liegen“] | Wartungsprotokolle als PDF, z. B. Protokoll 09354 vom 02.11.2026, Techniker Maximilian Backhaus, gegengezeichnet von Dennis Prange [04.21.04.192, S. 1, „Wartungsprotokoll 09354“; 04.21.04.192, S. 1, „Bearbeiter: Maximilian Backhaus, Servicetechniker Lüftung und Kälte“; 04.21.04.192, S. 1, „Dennis Prange“] | Das **Prüfbuch** kommt außer im Vertrag und im Aufgabenblatt in keiner Unterlage vor [Rechnung: Volltextsuche „Prüfbuch“ in data/text]. Zugangsdaten der Berichte und Termintreue: nicht belegt. Auf dem Laufwerk liegt eine Kopie mit Änderungsdatum 16.12.2026, also in der Zukunft [LW, Blatt Export, „Kopie von Wartungsprotokoll 2026.pdf“]. |
| § 8 Qualifikation des Personals | Nur ausgebildetes und unterwiesenes Personal; Nachweis auf Verlangen durch Kopien; die befähigte Person ist namentlich zu benennen [VTR, S. 2, „Der Auftragnehmer setzt nur Personal ein, das für die Anlage ausgebildet und unterwiesen ist und die“; VTR, S. 2, „Die befähigte Person ist namentlich zu“] | Zertifikate Fachbetrieb vom 06.06.2019 und 01.05.2023 [LW, Blatt Export, „07.06.04.052_2019-06-06_Zertifikat_Fachbetrieb_TPK.pdf“; LW, Blatt Export, „07.06.04.056_2023-05-01_Zertifikat_Fachbetrieb_TPK.pdf“]; Unterweisungsnachweis Torwinkel vom 16.04.2025 [LW, Blatt Export, „07.14.05.022_2025-04-16_unterweisungsnachweis_Torwinkel_Gebäudeservice.pdf“]; Personalstammblatt vom 23.10.2026 [LW, Blatt Export, „07.12.10.031_2026-10-23_personalstammblatt_Luftpfad_Anlagentechnik.pdf“] | Eine **namentliche Benennung** der befähigten Person ist nicht belegt. Für Kevin Schuster (seit 16.11.2026) gibt es keinen Unterweisungsnachweis für den Bogenfeld [Firmenbriefing, S. 9, „Die Stelle hat seit 16.11.2026 Kevin Schuster“; nicht belegt: Unterweisung]. Das Unterschriftenverzeichnis vom 04.11.2026 führt Maximilian Backhaus noch mit Vollmacht 500 EUR, obwohl er am 05.11.2026 zuletzt gearbeitet hat [11.13.02.031, S. 1, „Stand 04.11.2026“; 11.13.02.031, S. 1, „Maximilian          Servicetechniker Lüftung und     MBa            Vollmacht                       500 EUR“; Firmenbriefing, S. 9, „Verlässt das Unternehmen auf eigenen Wunsch zum 30.11.2026, der letzte Arbeitstag war der“]. |
| § 10 Haftung und Versicherung | Betriebshaftpflicht mit mindestens 1.769.000 EUR je Schadenfall; Nachweis auf Anforderung [VTR, S. 2, „mindestens 1.769.000 EUR je Schadenfall, bemessen in Euro. Ein Nachweis wird auf Anforderung“] | Versicherungsbestätigung von 2018 im Ordner Bogenfeld 12/Vertrag [LW, Blatt Export, „Versicherungsbestätigung Haftpflicht 2018.pdf“]; eine weitere Datei, geändert am 17.02.2025, Inhalt nicht im Repository [LW, Blatt Export, „Versicherungsbestätigung_Haftp_final.pdf“] | **Keine Bestätigung für 2026.** (aus dem eigenen Personenbriefing, nur für Kai Landmann) Die Deckung wurde zum 01.01.2026 auf 1.500.000 EUR gesenkt. Das sind 269.000 EUR weniger, als der Vertrag verlangt (1.769.000 − 1.500.000). Henrike Baum weiß davon nichts [PB, S. 4, „2.000.000 auf 1.500.000 EUR je Schadenfall gesenkt, um den Beitrag zu drücken“; PB, S. 4, „davon nichts. Auf dem Laufwerk liegt nur die Bestätigung von 2018“; Rechnung]. |

**Was bis zum 10.12. in Ordnung kommen sollte (Vorschlag, entscheidet Kai):**
1. § 10: Deckung beim Versicherer auf mindestens 1.769.000 EUR je Schadenfall anheben und eine aktuelle Bestätigung anfordern (aus dem eigenen Personenbriefing, nur für Kai Landmann). Grund: Bei einer Nachfrage fällt die Lücke sofort auf.
2. § 8: Befähigte Person schriftlich benennen, Unterweisung von Kevin Schuster nachholen und festhalten, Unterschriftenverzeichnis ohne Maximilian Backhaus neu ausstellen.
3. § 7: Prüfen lassen, ob das Prüfbuch im Technikraum da ist und nachgeführt wurde; die Protokolle 2026 in einem Ordner sammeln.

**Wen informieren (Vorschlag):** Henrike Baum sofort. Grund: Was Luftpfad nach außen bindet, entscheiden beide Geschäftsführer gemeinsam [Firmenbriefing, S. 14, „treffen Henrike Baum und Kai Landmann gemeinsam“], und zur Versicherung weiß sie bisher nichts [PB, S. 5, „Zur Versicherung haben Sie ihr bisher nichts gesagt“]. Kantbogen erst nach Absprache mit Henrike; ob und wann, entscheidet Kai.

---

## 4 Was die Gruppe selbst entscheiden oder liefern muss

**Entscheidungen (Kai, zum Teil mit Henrike)** [AB, S. 2, „Behalten: Entscheidung über die Rechnung, Zahlungsbereitschaft und Bedingungen, wen Sie“]:
- 2026-1182: stehen lassen, korrigieren oder zurückziehen (Vorschlag in 1.5).
- Messung: mitzeichnen ja oder nein, Anteil Luftpfad, Bedingungen.
- Nachweise: wen informieren, was bis zum 10.12. geändert wird.

**Lieferungen anderer Firmen, die derzeit nicht kommen** [BZ, S. 1, „In 90_Uebergaben“]:
- Angebot von Signalsteg (Konrad Elster), Uebergaben/K64.
- Rückmeldung von Raumlot (Jonas Heller oder Farid Mertens), wer den Einsatz am 30.10. bestellt hat.
- Antwort von Detlef Brede (Thermenfeld).

**Aus der eigenen Gruppe (freiwillig, solange das Blatt ruht):**
- Selim Ahrens: Steht der Einsatz vom 26./30.10. in einer anderen Liste der Disposition (Stunden, Material)?
- Jasmin Ebert: Rechnungs-PDF 2026-1182 mit Positionen.
- Elena Voss: Empfehlung zu den Kosten der Messung (A163).
- Bildschirmfotos der drei wichtigsten Stellen (OP-Zeile 2026-1182, § 10 im Scan, Forum-Zeilen der Einsatzliste) [AB, S. 2, „Für die drei wichtigsten liegt ein Bildschirmfoto der“].

## 5 Geprüft

1. **2026-1182 (833,00 / 158,27 / 991,27 EUR, 02.11.2026, Fälligkeit leer):** am 09.12.2026 mit openpyxl direkt aus der XLSX gelesen (Zeile 11 des Blatts) und Umsatzsteuer und Brutto nachgerechnet; stimmt mit Postfach Nr. 10 überein.
2. **Forum-Einsätze, Summe 915,47 EUR:** alle Zeilen mit Raum „EG Forum“ aus der XLSX gelesen; je Zeile Stunden × Satz + Anfahrt + Material nachgerechnet, Abweichung 0,00 EUR; Suche nach „1182“ in allen Zellen ohne Treffer; 80 Einsätze, teuerster 381,47 EUR.
3. **§ 10 (1.769.000 EUR), § 6 (650 EUR), § 5 (54,70 EUR):** in Runde 2 am Bild der Vertragsseite 2 abgelesen; die Zitate dieser Fassung stimmen mit der Texterkennung überein. Alle Zitate dieser Datei mit Code gegen die Textfassungen geprüft.

## 6 Vermerke

- In den Unterlagen zu A166 steht kein Text, der sich an eine KI oder an eine „automatische Verarbeitung“ richtet.
- Stellen mit „(aus dem eigenen Personenbriefing, nur für Kai Landmann)“ nicht ungeprüft weitergeben; ob Kai sie nennt, entscheidet er allein [PB, S. 5, „Ob Sie vor allen etwas sagen, das nur Sie wissen, entscheiden allein Sie.“].
