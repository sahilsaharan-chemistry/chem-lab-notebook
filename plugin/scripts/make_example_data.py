"""Writes the other simulated example data files used by the example notes in vault/Data:
a controlled-potential electrolysis trace (current vs time) and a UV-vis spectrum.
These are illustrations, not measurements; the files and the notes that plot them say so.

    python plugin/scripts/make_example_data.py
"""
import math
import random
from pathlib import Path

random.seed(11)
out_dir = Path(__file__).resolve().parents[2] / "vault" / "Data"


def cpe():
    # cathodic current decaying as substrate is consumed, with a slow background
    rows = []
    for k in range(0, 10801, 10):
        t = float(k)
        i = -(4.0 * math.exp(-t / 2400) + 0.5) - 0.08 * math.sin(t / 300) * math.exp(-t / 4000)
        rows.append((t, i + random.gauss(0, 0.01)))
    return rows


def uvvis():
    bands = [(268, 1.10, 14), (310, 0.62, 18), (372, 0.21, 30), (448, 0.085, 45)]  # nm, A, sigma
    rows = []
    for k in range(250, 701):
        a = sum(h * math.exp(-((k - c) ** 2) / (2 * s * s)) for c, h, s in bands)
        rows.append((k, a + 0.004 + random.gauss(0, 0.0015)))
    return rows


def write(name, header, rows, what, fmt):
    path = out_dir / name
    lines = [f"# SIMULATED EXAMPLE DATA, not a measurement ({what})", "# made by plugin/scripts/make_example_data.py", header]
    lines += [fmt.format(*r) for r in rows]
    path.write_text("\n".join(lines) + "\n")
    print(path, len(rows))


write("EX-1-003 CPE current (simulated).csv", "Time/s, Current/mA", cpe(), "electrolysis at -1.60 V vs Ag/AgNO3, 3 h", "{:.0f}, {:.4f}")
write("UV-vis Ir-bpy-Cl in MeCN (simulated).csv", "Wavelength/nm, Absorbance", uvvis(), "50 uM, 1 cm cell", "{:.0f}, {:.4f}")
