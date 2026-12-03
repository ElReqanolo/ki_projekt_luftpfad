# PL2 – Verfahren nach § 4 (Teilergebnis)

- Projekt: Prüfungsleistung, Teil 2
- Runde: 1
- Datum: 03.12.2026
- Bearbeitet von: laut Prüfungsblatt Elena Voss (Person_4) [00_Prüfungsleistung_Luftpfad.pdf, S. 1–2, Teil 2]. Auf der Webseite ist der Teil noch niemandem zugeteilt.

Quellen:
- VTR = 04.03.01.018 Wartungsvertrag VTR-1005, Scan; Seiten 1 und 2 am Bild gelesen.
- PB23 = 07.24.03.011 Preisbrief vom 04.12.2023.

## Ergebnis

### Die Zahl mit Rechenweg

Klausel (§ 4): Die Pauschale wird zum 1. Januar angepasst. Maßgeblich sind zu 60 % die Entwicklung der Tariflöhne im Gewerbe und zu 40 % die Entwicklung der Erzeugerpreise für die verwendeten Materialien, jeweils ausgehend von den Werten bei Vertragsbeginn. Erst wenn diese Werte entfallen, tritt der Verbraucherpreisindex für Deutschland (Basis 2010 gleich 100) an ihre Stelle [VTR, S. 1, § 4, am Bild gelesen].

| Schritt | Wert | Quelle |
|---|---|---|
| Satz Ingenieur bei Vertragsbeginn | 89,00 EUR | [VTR, S. 2, § 5] |
| Tariflöhne seit Vertragsbeginn | +25 % → Faktor 1,25 | [Annahme des Prüfungsblatts, Teil 2] |
| Erzeugerpreise seit Vertragsbeginn | +10 % → Faktor 1,10 | [Annahme des Prüfungsblatts, Teil 2] |
| Gewichteter Faktor | 0,60 × 1,25 + 0,40 × 1,10 = 0,75 + 0,44 = **1,19** | [VTR, S. 1, § 4; Rechnung] |
| Satz nach § 4 | 89,00 × 1,19 = **105,91 EUR** | [Rechnung] |

Einheiten: Beide Entwicklungen gehen als Verhältnis (neuer Wert durch Wert bei Vertragsbeginn) ohne Einheit in die Formel ein. Die Gewichte 60 % und 40 % ergeben zusammen 100 %. Das Ergebnis hat die Einheit des Ausgangssatzes, also EUR je Stunde. § 4 nennt nur „die Pauschale“; Stundensätze werden laut Vorgabe des Blatts gleich behandelt [VTR, S. 1, § 4; Prüfungsblatt, Teil 2].

### Der Befund in einem Satz (Entwurf)

Der Preisbrief von 2023 rechnet nur mit dem Verbraucherpreisindex (2023-01: 110,7; 2024-01: 117,4, also Basis 2020) und schreibt den Vorjahressatz 95,93 EUR fort. § 4 verlangt dagegen 60 % Tariflöhne und 40 % Erzeugerpreise ab den Werten bei Vertragsbeginn und lässt den VPI nur als Ersatz zu, wenn diese Werte entfallen, und dann auf Basis 2010 [PB23, S. 1; VTR, S. 1, § 4].

Die Abweichungen im Einzelnen:
1. **Andere Größe:** VPI statt Tariflöhne und Erzeugerpreise. Dass diese Werte entfallen wären, steht nicht im Brief [PB23, S. 1; VTR, S. 1, § 4].
2. **Anderer Ausgangspunkt:** Der Brief geht von Januar 2023 und vom Satz 95,93 EUR aus, nicht von den Werten bei Vertragsbeginn und 89,00 EUR [PB23, S. 1; VTR, S. 1, § 4; S. 2, § 5].
3. **Andere Basis:** 110,7 und 117,4 sind Werte auf Basis 2020 [Indexreihen_VPI_Basiszins.xlsx, Blatt VPI, Zeilen 2023-01 und 2024-01, Spalte Basis]. § 4 nennt Basis 2010 [VTR, S. 1, § 4].
4. **Keine Gewichtung:** Der Brief kennt keine Aufteilung 60/40 [PB23, S. 1].

## Was die Gruppe selbst entscheiden oder liefern muss

1. **Fehlende Unterlage:** 04.03.01.032 Anlage 3 Preisliste vom 06.03.2018 (S. 1) aus dem Datenraum in diesen Ordner legen [Prüfungsblatt, Teil 2]. Damit lässt sich prüfen, ob die Preisliste für den Ingenieur denselben Ausgangssatz (89,00 EUR) und dieselbe Anpassungsregel enthält. Laut Vertrag geht bei Widersprüchen das Vertragsformular vor Anlage 3 [VTR, S. 1, Vorbemerkung].
2. **Vorschlag für die Prüfstelle der KI:**
   - Antwort der KI: „§ 4: 60 % Tariflöhne, 40 % Erzeugerpreise, VPI Basis 2010 nur als Ersatz“.
   - Stelle in der Unterlage: 04.03.01.018, S. 1, § 4.
   - Der Scan hat keine Textschicht; zum Vergleich S. 1 als Bild öffnen.
3. **Vorschlag für eine Zeile der Tabelle auf der letzten Folie:** „Claude (Tagesagent), Vertrag als Bild gelesen und Formel aufgestellt; Formel und Gewichte in 04.03.01.018 S. 1 § 4 nachgelesen.“

## Geprüft

1. § 4 (Gewichte 60/40, „ausgehend von den Werten bei Vertragsbeginn“, Basis 2010): S. 1 als Bild gelesen [VTR].
2. 89,00 EUR: S. 2 als Bild mit 250 dpi gelesen [VTR].
3. 0,6 × 1,25 + 0,4 × 1,1 = 1,19 und 89,00 × 1,19 = 105,91: mit Python (Decimal) gerechnet.
