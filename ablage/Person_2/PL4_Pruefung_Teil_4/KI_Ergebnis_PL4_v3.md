# PL4 – Laufzeit und Kündigung

- Projekt: Prüfungsleistung, Teil 4
- Runde: 3
- Datum: 08.12.2026
- Federführend: Kai Landmann (Person_2), auf der Webseite zugeteilt; passt zum Prüfungsblatt [00_Prüfungsleistung_Luftpfad.pdf, S. 2, „Teil 4, Laufzeit und Kündigung. Für Kai Landmann“]

Unterlagen (Dokumentnummer = Dateischlüssel in den Quellenangaben):
- 04.03.01.018 = 04.03.01.018_2018-03-06_Wartungsvertrag_Torwinkel.pdf (Scan ohne Textschicht; S. 1 und 2 am 08.12.2026 am Bild gelesen, Zitate aus der Texterkennung, dort steht „$ 11“ statt „§ 11“)
- 04.03.02.007 = 04.03.02.007_2021-10-04_Nachtrag_Torwinkel.pdf (Nachtrag 3; S. 2 ist gleichlautend)
- 04.03.02.021 = 04.03.02.021_2024-07-08_Nachtrag_Torwinkel.pdf (Nachtrag 4)

## Änderungen gegenüber v2

Kein neues Feedback der Gruppe. Neufassung auf Wunsch im Chat vom 08.12.2026 („Mach PL 1-5“):
1. Jede Quellenangabe hat jetzt ein wörtliches Zitat; die Regeln des Blatts (Stichtag, Tag vor dem Jahrestag, drei Kalendermonate, Wochenende) sind mit Zitat belegt. Alle Zitate mit Code geprüft.
2. Zuteilung eingetragen (Kai Landmann).
3. Ergebnis unverändert: Zugang spätestens 02.01.2027; keine Ankündigungsfrist im Vertrag.

## Ergebnis

### Die Zahl mit Rechenweg

Regeln des Blatts: Stichtag 02.12.2026 [00_Prüfungsleistung_Luftpfad.pdf, S. 2, „Stichtag ist der“]; „Die Periode endet am Tag vor dem Jahrestag des Beginns“ [00_Prüfungsleistung_Luftpfad.pdf, S. 2, „Die Periode endet am Tag vor dem Jahrestag des Beginns“]; der Zugangstag liegt drei Kalendermonate davor und gilt auch am Wochenende [00_Prüfungsleistung_Luftpfad.pdf, S. 2, „Kalendermonate davor. Der Tag gilt auch, wenn er auf ein Wochenende“].

| Schritt | Datum | Quelle |
|---|---|---|
| Beginn | 03.04.2018 | [04.03.01.018, S. 2, „Der Vertrag beginnt am 03.04.2018 und läuft drei Jahre“; 04.03.02.007, S. 1, „03.04.2018, die Kündigungsfrist von drei Monaten“; 04.03.02.021, S. 1, „Der Vertrag beginnt am 03.04.2018“] |
| Erste Laufzeit, drei Jahre | 03.04.2018 bis 02.04.2021 | [04.03.01.018, S. 2, „Der Vertrag beginnt am 03.04.2018 und läuft drei Jahre“; Rechnung] |
| Verlängerung je ein Jahr | jeweils 03.04. bis 02.04. | [04.03.01.018, S. 2, „Er verlängert sich jeweils um ein Jahr“] |
| Laufende Periode am Stichtag 02.12.2026 | 03.04.2026 bis 02.04.2027 | [Rechnung] |
| **Ende der laufenden Periode** | **02.04.2027** (Freitag) | [Rechnung] |
| Kündigungsfrist | drei Monate zum Ende der Laufzeit | [04.03.01.018, S. 2, „nicht mit einer Frist von drei Monaten zum Ende der Laufzeit gekündigt wird“; 04.03.02.007, S. 1, „03.04.2018, die Kündigungsfrist von drei Monaten“] |
| **Zugang der Kündigung spätestens** | **02.01.2027** (Samstag; gilt laut Blatt trotzdem) | [Rechnung; 00_Prüfungsleistung_Luftpfad.pdf, S. 2, „Kalendermonate davor. Der Tag gilt auch, wenn er auf ein Wochenende“] |
| Form | Einschreiben oder Textform | [04.03.01.018, S. 2, „Die Kündigung erfolgt durch Einschreiben oder in Textform“] |

Die Wochentage sind mit Python (`datetime`) bestimmt. Tabelle: `KI_Ergebnis_PL4_v3.csv`.

### Der Befund in einem Satz (Entwurf)

Nein, der Vertrag nennt keine Frist, bis wann eine Preisanpassung angekündigt sein muss: § 4 sagt nur, dass zum 1. Januar angepasst wird, und die Nachträge 3 und 4 lassen alle übrigen Bestimmungen unverändert [04.03.01.018, S. 1, „Die Pauschale wird zum 1. Januar eines Jahres angepasst“; 04.03.02.007, S. 1, „Alle übrigen Bestimmungen des Wartungsvertrags bleiben unverändert“; 04.03.02.021, S. 1, „Alle übrigen Bestimmungen des Wartungsvertrags bleiben unverändert“].

Wo gesucht wurde (zählt laut Blatt als Befund [00_Prüfungsleistung_Luftpfad.pdf, S. 3, „Fehlt eine Angabe in den“]):
- Vertrag S. 1 bis 3, vor allem § 3 Pauschale, § 4 Preisanpassung, § 11 Laufzeit und § 16 Abrechnung: keine Ankündigungsfrist [04.03.01.018, S. 1, § 4; 04.03.01.018, S. 2, § 11; 04.03.01.018, S. 3, § 16].
- Nachtrag 3: Gegenstand ist die Datensicherung der Gebäudeautomation, keine Preisregel [04.03.02.007, S. 1, „Gegenstand des Nachtrags ist die Datensicherung der Gebäudeautomation“].
- Nachtrag 4: Gegenstand ist die Kaltwasser-Regelung, keine Preisregel [04.03.02.021, S. 1, „Kaltwasser-Regelung nach dem Kältesatztausch“].

Folge für Teil 5 (nicht Teil des Befunds): Kündigt Kantbogen wegen einer angekündigten Anpassung, endet der Vertrag frühestens am 02.04.2027, wenn die Kündigung bis 02.01.2027 zugeht [Rechnung].

## Was die Gruppe selbst entscheiden oder liefern muss

1. **Prüfung durch Kai Landmann** (das Urteil trägst du selbst ein). Vorschlag für die Prüfstelle:
   - Antwort der KI: „Der Vertrag beginnt am 03.04.2018, läuft drei Jahre und verlängert sich um je ein Jahr, Kündigungsfrist drei Monate zum Ende der Laufzeit“.
   - Stelle in der Unterlage: 04.03.01.018, S. 2, § 11 (Scan ohne Textschicht: Seite als Bild öffnen).
   - Urteil: von dir.
2. **Vorschlag für die Zeile der letzten Folie:** „Kai Landmann, Teil 4 | Claude (Projektakte mit unseren Unterlagen) | Fristen berechnet und Vertrag nach einer Ankündigungsfrist durchsucht | § 11 und § 4 am Scan 04.03.01.018 gelesen, Daten im Kalender nachgezählt“. Bitte anpassen.

## Geprüft

1. § 11 (Beginn 03.04.2018, drei Jahre, Verlängerung um ein Jahr, drei Monate): S. 2 des Vertrags am 08.12.2026 als Bild gerendert und gelesen; stimmt mit der Texterkennung überein.
2. § 4 ohne Ankündigungsfrist: S. 1 des Vertrags am Bild gelesen.
3. 02.04.2027 = Freitag, 02.01.2027 = Samstag: mit Python (`datetime`) bestimmt. Alle Zitate dieser Datei mit Code gegen die Textfassungen geprüft.
