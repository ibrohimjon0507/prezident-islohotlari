#!/usr/bin/env python3
"""
Hududlar boʻyicha rasmiy statistikani yangilash.
Manba: Oʻzbekiston Respublikasi Prezidenti huzuridagi Statistika agentligi, siat.stat.uz ochiq maʼlumotlari (CC BY 4.0).

Ishlatish:  python3 scripts/hududlar-siat.py > lib/regions-data.ts
"""
import json, sys, urllib.request

API = "https://api.siat.stat.uz/sdmx/{id}/table/download/?download_format=json"
REGION = {  # MHOBT kodi -> xaritadagi id
    "1735": "karakalpakstan", "1703": "andijan", "1706": "bukhara", "1708": "jizzakh",
    "1710": "qashqadaryo", "1712": "navoiy", "1714": "namangan", "1718": "samarqand",
    "1722": "surxondaryo", "1724": "sirdaryo", "1726": "toshkent-shahri", "1727": "toshkent-viloyati",
    "1730": "fergana", "1733": "xorazm", "1700": "uz",
}
SETS = {"pop": 246, "grp": 1299, "grpIdx": 658, "grpPc": 660, "inv": 1326, "invIdx": 406, "ind": 552, "indIdx": 569, "exp": 2360, "house": 4549}
FROM, TO = 2016, 2025


def load(i):
    meta = json.load(urllib.request.urlopen(API.format(id=i), timeout=60))
    d = json.load(urllib.request.urlopen(meta["file"], timeout=60))[0]
    m = {x["name_uz"]: x["value_uz"] for x in d["metadata"]}
    rows = {r["Code"]: r for r in d["data"] if r["Code"] in REGION}
    return m, rows


def chain(row):
    """2017–TO yillik real oʻsish indekslari koʻpaytmasi → 2016 ga nisbatan foiz"""
    v = 1.0
    for y in range(FROM + 1, TO + 1):
        v *= float(row[str(y)]) / 100
    return round((v - 1) * 100, 1)


out, meta = {}, {}
for key, i in SETS.items():
    m, rows = load(i)
    meta[key] = {"id": i, "name": m.get("Ma'lumotlar to'plami nomi"), "unit": m.get("O'lchov birligi"), "updated": m.get("So'nggi o'zgartirilgan sana")}
    for code, rid in REGION.items():
        r = rows[code]
        o = out.setdefault(rid, {})
        if key.endswith("Idx"):
            o[key] = chain(r)
        elif key == "pop":  # yil boshiga: 2016-yil 1-yanvar va 2026-yil 1-yanvar
            o[key] = [float(r[str(FROM)]), float(r[str(TO + 1)])]
        else:
            o[key] = [float(r[str(FROM)]), float(r[str(TO)])]

print("/* Avtomatik yaratilgan: scripts/hududlar-siat.py. Qoʻlda tahrirlamang. */")
print("/* Manba: Statistika agentligi, siat.stat.uz (CC BY 4.0). Maʼlumotlar to'plamlari: " + ", ".join(f"{k}={v['id']}" for k, v in meta.items()) + " */")
print("export type RegionStats = { pop: [number, number]; grp: [number, number]; grpIdx: number; grpPc: [number, number]; inv: [number, number]; invIdx: number; ind: [number, number]; indIdx: number; exp: [number, number]; house: [number, number] };")
print(f"export const STATS_YEARS = {{ from: {FROM}, to: {TO} }} as const;")
print("export const STATS_UPDATED = " + json.dumps(max(v["updated"] for v in meta.values())) + ";")
print("export const STATS_SETS = " + json.dumps({k: v["id"] for k, v in meta.items()}) + " as const;")
print("export const REGION_STATS: Record<string, RegionStats> = {")
for rid, o in out.items():
    print(f"  {json.dumps(rid)}: {json.dumps(o, separators=(',', ':'))},")
print("};")
