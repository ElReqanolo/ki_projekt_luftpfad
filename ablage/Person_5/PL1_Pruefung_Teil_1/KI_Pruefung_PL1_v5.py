#!/usr/bin/env python3
"""Prüft KI_Ergebnis_PL1_v5.md: rechnet die Zahlen nach und vergleicht jedes Zitat mit data/text/.

Aufruf im Repository: python3 ablage/Person_5/PL1_Pruefung_Teil_1/KI_Pruefung_PL1_v5.py
Nur Standardbibliothek, schreibt nichts.
"""
import json
import pathlib
import re
import sys
from decimal import ROUND_HALF_UP, Decimal as D

HIER = pathlib.Path(__file__).resolve().parent
REPO = HIER.parents[2]
MD = (HIER / "KI_Ergebnis_PL1_v5.md").read_text(encoding="utf-8")
DATEIEN = {pathlib.Path(d["path"]).name: d["id"]
           for d in json.loads((REPO / "data/site.json").read_text(encoding="utf-8"))["dateien"]}
fehler = 0


def runde(x, n="0.01"):
    return x.quantize(D(n), ROUND_HALF_UP)


def pruefe(ok, text):
    global fehler
    fehler += not ok
    print("ok    " if ok else "FEHLER", text)


# 1. Rechnungen
A, B, C = D("89.00"), D("95.93"), D("101.74")
for name, neu, alt, soll in (("C über A", C, A, "14.31"), ("C über B", C, B, "6.06"), ("B über A", B, A, "7.79")):
    p = runde((neu - alt) / alt * 100)
    pruefe(p == D(soll) and runde(alt * (1 + p / 100)) == neu, f"{name}: {p} %, Probe {runde(alt * (1 + p / 100))}")
pruefe(runde(B * D("117.4") / D("110.7")) == C, "Brief: 95,93 x 117,4 / 110,7 = 101,74")
pruefe(runde((D("117.4") / D("110.7") - 1) * 100) == D("6.05"), "Brief: Veränderung des Index 6,05 %")


# 2. Zitate
def textfassung(quelle):
    if quelle.startswith("Postfach Nr. 15"):
        name = "15_2026-11-18_Offene_Posten_Kantbogen.eml"
    elif quelle in DATEIEN:
        name = quelle
    else:  # Dateischlüssel: die PDF-Fassung
        name = next(n for n in DATEIEN if n.startswith(quelle + "_") and n.endswith(".pdf"))
    return (REPO / "data/text" / f"{DATEIEN[name]}.txt").read_text(encoding="utf-8")


def abschnitt(text, stelle):
    m = re.match(r"S\. (\d+)", stelle)
    if m:
        kopf = f"--- Seite {m[1]} ---"
    elif stelle.startswith("Blatt "):
        kopf = f"--- Blatt {stelle[6:]} ---"
    else:
        return text
    return re.split(r"^--- (?:Seite|Blatt) .* ---$", text.split(kopf, 1)[1], maxsplit=1, flags=re.M)[0]


anzahl = 0
for klammer in re.findall(r"\[([^\[\]]*„[^\[\]]*)\]", MD):
    for teil in re.split(r";\s+(?=[^„“]*(?:„|$))", klammer):
        m = re.fullmatch(r"(.+?)(?:, (S\. \d+|Blatt [^,]+))?, „(.+)“", teil.strip())
        if not m:
            if "„" in teil:
                pruefe(False, "nicht lesbar: " + teil)
            continue
        quelle, stelle, zitat = m[1], m[2] or "", m[3]
        seite = abschnitt(textfassung(quelle), stelle)
        anzahl += 1
        if not (3 <= len(zitat) <= 120 and any(zitat in z for z in seite.splitlines())):
            pruefe(False, f"{quelle}, {stelle}: „{zitat}“")
print(anzahl, "Zitate geprüft,", fehler, "Fehler")
for zahl in ("95,93", "101,74"):
    treffer = [n for n, i in DATEIEN.items() if (REPO / f"data/text/{i}.txt").exists()
               and zahl in (REPO / f"data/text/{i}.txt").read_text(encoding="utf-8")]
    pruefe(len(treffer) == 1 and treffer[0].startswith("07.24.03.011"), f"{zahl} steht nur in {treffer}")
sys.exit(bool(fehler))
