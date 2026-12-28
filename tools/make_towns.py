#!/usr/bin/env python3
"""Make public/tv/towns.tsv: the towns of "Turniere in der Nähe".

Nutzer 28.12.2026: enter your town, GoTV sorts the tournaments by distance.
The list ships with GoTV, so the town never leaves the computer. Run by hand
when the list should be renewed (towns hardly change), not in the daily import:

  curl -O https://download.geonames.org/export/dump/cities500.zip        (unzip)
  curl -O https://download.geonames.org/export/dump/alternateNamesV2.zip (unzip)
  curl -O https://download.geonames.org/export/dump/admin1CodesASCII.txt
  python3 tools/make_towns.py <folder with the three .txt files>

Source: GeoNames (geonames.org), CC BY 4.0 - named in the file, in "Über
GoTV" and in the README.

One line per town, the largest first:
  name <tab> country <tab> region code <tab> latitude <tab> longitude <tab> other names, "|"
and before them the regions: @DE.02 <tab> Bayern
"""

import collections
import os
import sys

OUT = os.path.join(os.path.dirname(__file__), "..", "public", "tv", "towns.tsv")

# Europe and the other members of the EGF
COUNTRIES = frozenset(
    "AD AL AM AT AZ BA BE BG BY CH CY CZ DE DK EE ES FI FR GB GE GR HR HU IE IL IS IT KZ LI"
    " LT LU LV MC MD ME MK MT NL NO PL PT RO RS RU SE SI SK SM TR UA XK".split()
)
MIN_POPULATION = 1000
# districts, abandoned and historical places
NO_TOWN = frozenset({"PPLX", "PPLH", "PPLQ", "PPLW", "PPLCH"})
# Names in all languages of the app for the larger towns, English and German
# (and the country's own in Cyrillic) for the rest.
LARGE = 50000
APP_LANGUAGES = frozenset("de en fr es it pl ru uk ja zh ko".split())
SMALL_LANGUAGES = frozenset({"de", "en"})
OWN_LANGUAGE = {
    "AT": "de", "CH": "de", "DE": "de", "LI": "de", "FR": "fr", "ES": "es", "IT": "it",
    "PL": "pl", "NL": "nl", "PT": "pt", "RU": "ru", "BY": "ru", "UA": "uk",
}
HEADER = (
    "# Towns of Europe with at least 1000 inhabitants, for GoTV's \"Turniere in der Nähe\".\n"
    "# Source: GeoNames (https://www.geonames.org), CC BY 4.0"
    " (https://creativecommons.org/licenses/by/4.0/);\n"
    "# selected and shortened by tools/make_towns.py.\n"
)


def read_towns(lines):
    towns = {}
    for line in lines:
        f = line.rstrip("\n").split("\t")
        population = int(f[14] or 0)
        if f[8] not in COUNTRIES or f[7] in NO_TOWN or population < MIN_POPULATION:
            continue
        towns[f[0]] = {
            "name": f[1], "country": f[8], "region": f[10], "population": population,
            "lat": float(f[4]), "lon": float(f[5]),
        }
    return towns


def read_regions(lines):
    """geonameid -> (code "DE.02", English name) of the regions in COUNTRIES."""
    regions = {}
    for line in lines:
        code, name, _ascii, geoname_id = line.rstrip("\n").split("\t")
        if code.split(".")[0] in COUNTRIES:
            regions[geoname_id] = (code, name)
    return regions


def read_names(lines, towns, regions):
    """Other names of the towns, and the regions by their own country's name
    ("Bayern", not "Bavaria")."""
    others = collections.defaultdict(set)
    region_names = {code: name for code, name in regions.values()}
    preferred = set()
    for line in lines:
        f = line.rstrip("\n").split("\t") + [""] * 8
        geoname_id, language, name = f[1], f[2], f[3].strip()
        colloquial, historic = f[6] == "1", f[7] == "1"
        if historic or "|" in name or not name:
            continue
        if geoname_id in regions and not colloquial:
            code = regions[geoname_id][0]
            if language == OWN_LANGUAGE.get(code[:2]) and code not in preferred:
                region_names[code] = name
                if f[4] == "1":
                    preferred.add(code)
        town = towns.get(geoname_id)
        if not town or name == town["name"]:
            continue
        languages = APP_LANGUAGES if town["population"] >= LARGE else SMALL_LANGUAGES
        if language in languages or language == OWN_LANGUAGE.get(town["country"]):
            others[geoname_id].add(name)
    return others, region_names


def write_list(towns, others, region_names):
    used = {town["country"] + "." + town["region"] for town in towns.values()}
    lines = ["@%s\t%s" % (code, name) for code, name in sorted(region_names.items()) if code in used]
    for geoname_id, town in sorted(
        towns.items(), key=lambda item: (-item[1]["population"], int(item[0]))
    ):
        lines.append("\t".join([
            town["name"], town["country"], town["region"],
            "%.2f" % town["lat"], "%.2f" % town["lon"], "|".join(sorted(others.get(geoname_id, ()))),
        ]))
    return HEADER + "\n".join(lines) + "\n"


def main():
    folder = sys.argv[1]
    def lines(name):
        return open(os.path.join(folder, name), encoding="utf-8")
    with lines("cities500.txt") as file:
        towns = read_towns(file)
    with lines("admin1CodesASCII.txt") as file:
        regions = read_regions(file)
    with lines("alternateNamesV2.txt") as file:
        others, region_names = read_names(file, towns, regions)
    text = write_list(towns, others, region_names)
    with open(OUT, "w", encoding="utf-8", newline="\n") as file:
        file.write(text)
    print("%d towns, %d bytes" % (len(towns), len(text.encode("utf-8"))))


if __name__ == "__main__":
    main()
