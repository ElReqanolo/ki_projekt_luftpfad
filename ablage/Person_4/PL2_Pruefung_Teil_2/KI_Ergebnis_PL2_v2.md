# PL2 – Verfahren nach § 4

- Projekt: Prüfungsleistung, Teil 2
- Runde: 2
- Datum: 04.12.2026
- Bearbeitet von: laut Prüfungsblatt Elena Voss (Person_4) [00_Prüfungsleistung_Luftpfad.pdf, S. 1–2, Teil 2]. Auf der Webseite ist der Teil noch niemandem zugeteilt.

Quellen:
- VTR = 04.03.01.018 Wartungsvertrag VTR-1005, Scan; Seiten 1 und 2 am Bild gelesen (Runde 1).
- PL = 04.03.01.032 Anlage 3 Preisliste vom 06.03.2018 (`files/92_Datenraum/…`), Seite 1 als Bild und als Text gelesen.
- PB23 = 07.24.03.011 Preisbrief vom 04.12.2023.

## Änderungen gegenüber v1

1. **Gelieferte Unterlage eingearbeitet** (Feedback vom 04.12.2026, Datenaktualisierung, Preisliste 04.03.01.032):
   - Ausgangssatz bestätigt: Ingenieur Gebäudeautomation 89,00 EUR je Stunde [PL, S. 1, Abschnitt 1]. Gleich wie im Vertrag [VTR, S. 2, § 5]; kein Widerspruch zwischen Vertragsformular und Anlage 3.
   - Anwendung von § 4 auf Stundensätze ist nicht nur Vorgabe des Blatts, sondern steht in der Preisliste: „Die Preise werden nach der Preisanpassungsklausel des Vertrags zum 1. Januar eines Jahres fortgeschrieben.“ [PL, S. 1, Abschnitt 5, letzter Satz].
   - Die Preisliste enthält keine eigene Anpassungsformel, keine Gewichte und keinen Index. Maßgeblich bleibt § 4 [PL, S. 1–2, vollständig gelesen].
   - Die Zahl (105,91 EUR) bleibt unverändert; beim Befund ist eine fünfte Abweichung dazugekommen (Ausgangspunkt nicht die Preisliste).
2. Der Punkt „Fehlende Unterlage“ entfällt.

## Ergebnis

### Die Zahl mit Rechenweg

Klausel (§ 4): Die Pauschale wird zum 1. Januar angepasst. Maßgeblich sind zu 60 % die Entwicklung der Tariflöhne im Gewerbe und zu 40 % die Entwicklung der Erzeugerpreise für die verwendeten Materialien, jeweils ausgehend von den Werten bei Vertragsbeginn. Erst wenn diese Werte entfallen, tritt der Verbraucherpreisindex für Deutschland (Basis 2010 gleich 100) an ihre Stelle [VTR, S. 1, § 4, am Bild gelesen]. Die Preisliste verweist für alle Preise auf diese Klausel [PL, S. 1, Abschnitt 5].

| Schritt | Wert | Quelle |
|---|---|---|
| Satz Ingenieur bei Vertragsbeginn | 89,00 EUR | [PL, S. 1, Abschnitt 1, Zeile Ingenieur]; [VTR, S. 2, § 5] |
| Tariflöhne seit Vertragsbeginn | +25 % → Faktor 1,25 | [Annahme des Prüfungsblatts, Teil 2] |
| Erzeugerpreise seit Vertragsbeginn | +10 % → Faktor 1,10 | [Annahme des Prüfungsblatts, Teil 2] |
| Gewichteter Faktor | 0,60 × 1,25 + 0,40 × 1,10 = 0,75 + 0,44 = **1,19** | [VTR, S. 1, § 4; Rechnung] |
| **Satz nach § 4** | 89,00 × 1,19 = **105,91 EUR je Stunde** | [Rechnung] |

Einheiten: Beide Entwicklungen gehen als Verhältnis (neuer Wert durch Wert bei Vertragsbeginn) ohne Einheit in die Formel ein. Die Gewichte 60 % und 40 % ergeben zusammen 100 %. Das Ergebnis hat die Einheit des Ausgangssatzes, also EUR je Stunde netto [PL, S. 1, Kopf „Preise netto in EUR“].

### Der Befund (Entwurf in einem Satz)

Der Preisbrief von 2023 schreibt den Vorjahressatz 95,93 EUR allein mit dem Verbraucherpreisindex auf Basis 2020 (110,7 → 117,4) fort, während § 4, auf den die Preisliste für alle Preise verweist, 60 % Tariflöhne und 40 % Erzeugerpreise ab den Werten bei Vertragsbeginn (89,00 EUR) verlangt und den VPI nur als Ersatz auf Basis 2010 zulässt [PB23, S. 1; VTR, S. 1, § 4; PL, S. 1, Abschnitte 1 und 5].

Die Abweichungen im Einzelnen:
1. **Andere Größe:** VPI statt Tariflöhne und Erzeugerpreise. Dass diese Werte entfallen wären, steht nicht im Brief [PB23, S. 1; VTR, S. 1, § 4].
2. **Anderer Ausgangspunkt:** Der Brief geht von Januar 2023 und vom Satz 95,93 EUR aus, nicht von den Werten bei Vertragsbeginn und dem Satz der Preisliste von 89,00 EUR [PB23, S. 1; VTR, S. 1, § 4; PL, S. 1, Abschnitt 1].
3. **Andere Basis:** 110,7 und 117,4 sind Werte auf Basis 2020 [Indexreihen_VPI_Basiszins.xlsx, Blatt VPI, Zeilen 2023-01 und 2024-01, Spalte Basis]. § 4 nennt Basis 2010 [VTR, S. 1, § 4].
4. **Keine Gewichtung:** Der Brief kennt keine Aufteilung 60/40 [PB23, S. 1].
5. **Nicht nachvollziehbare Kette:** Wie aus 89,00 EUR (Preisliste) der Satz 95,93 EUR (ab 01.01.2023) wurde, belegt keine Unterlage im Repository [PL, S. 1; PB23, S. 1; Volltextsuche in `data/text/`].

## Was die Gruppe selbst entscheiden oder liefern muss

1. **Prüfung durch Elena Voss** (das Urteil trägt die Person selbst ein). Vorschlag für die Prüfstelle:
   - Antwort der KI: „§ 4: 60 % Tariflöhne, 40 % Erzeugerpreise, ausgehend von den Werten bei Vertragsbeginn; VPI Basis 2010 nur als Ersatz“.
   - Stelle in der Unterlage: 04.03.01.018, S. 1, § 4 (Scan ohne Textschicht; zum Vergleich S. 1 als Bild öffnen).
2. **Vorschlag für eine Zeile der Tabelle auf der letzten Folie:** „Claude (Tagesagent), Vertrag als Bild gelesen und Formel aufgestellt; Formel in 04.03.01.018 S. 1 § 4 und Ausgangssatz in 04.03.01.032 S. 1 nachgelesen.“ Bitte anpassen.
3. Teil auf der Webseite übernehmen (Feld `person` ist noch leer).

## Geprüft

1. § 4 (Gewichte 60/40, „ausgehend von den Werten bei Vertragsbeginn“, Basis 2010): S. 1 des Vertrags als Bild gelesen (Runde 1).
2. 89,00 EUR und der Verweis auf die Preisanpassungsklausel: Preisliste S. 1 als Bild gerendert und gelesen, dieselben Werte in der XLSX-Fassung (Blatt „1 Stundensätze“ C5, Blatt „Kopfdaten“ A15).
3. 0,6 × 1,25 + 0,4 × 1,1 = 1,19 und 89,00 × 1,19 = 105,91: mit Python (Decimal) gerechnet.
