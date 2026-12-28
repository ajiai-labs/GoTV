import unittest

from tools import make_towns


def city(geoname_id, name, code, country, region, population, lat="50.94", lon="6.96"):
    f = [""] * 19
    f[0], f[1], f[2], f[4], f[5] = geoname_id, name, name, lat, lon
    f[7], f[8], f[10], f[14] = code, country, region, population
    return "\t".join(f) + "\n"


CITIES = [
    city("2", "Dörverden", "PPLA4", "DE", "06", "9710", "52.85", "9.23"),
    city("1", "Köln", "PPLA2", "DE", "07", "1024621"),
    city("3", "Ehrenfeld", "PPLX", "DE", "07", "35000"),
    city("4", "Weiler", "PPL", "DE", "07", "600"),
    city("5", "Tokyo", "PPLC", "JP", "40", "8336599"),
]
REGIONS = [
    "DE.06\tLower Saxony\tLower Saxony\t60\n",
    "DE.07\tNorth Rhine-Westphalia\tNorth Rhine-Westphalia\t70\n",
    "DE.02\tBavaria\tBavaria\t20\n",
    "JP.40\tTokyo\tTokyo\t99\n",
]
NAMES = [
    "1\t1\ten\tCologne\t1\t\t\t\t\t\n",
    "2\t1\tpl\tKolonia\t\t\t\t\t\t\n",
    "3\t1\tde\tColonia Agrippina\t\t\t\t1\t\t\n",
    "4\t2\tpl\tNur gross\t\t\t\t\t\t\n",
    "5\t70\tde\tNordrhein-Westfalen\t1\t\t\t\t\t\n",
    "6\t70\tde\tNRW\t\t\t1\t\t\t\n",
    "7\t60\tde\tNiedersachsen\n",
]


class MakeTownsTest(unittest.TestCase):
    def test_largest_first_with_names_and_regions(self):
        towns = make_towns.read_towns(CITIES)
        regions = make_towns.read_regions(REGIONS)
        text = make_towns.write_list(towns, *make_towns.read_names(NAMES, towns, regions))
        self.assertIn("GeoNames", text)
        self.assertIn("CC BY 4.0", text)
        self.assertEqual(
            [line for line in text.splitlines() if not line.startswith("#")],
            [
                "@DE.06\tNiedersachsen",
                "@DE.07\tNordrhein-Westfalen",
                "Köln\tDE\t07\t50.94\t6.96\tCologne|Kolonia",
                "Dörverden\tDE\t06\t52.85\t9.23\t",
            ],
        )


if __name__ == "__main__":
    unittest.main()
