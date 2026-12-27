# How it works: https://faslocalize.com/docs/python
import csv
from fas import translate

with open("products.csv", newline="", encoding="utf-8-sig") as file:
    rows = list(csv.DictReader(file))

vietnamese = translate(
    {row["sku"]: row["name"] for row in rows},
    options={"guide": "Product names in an online shop for tools. Short."},
)

# utf-8-sig: Excel then shows the Vietnamese letters
with open("products.vi.csv", "w", newline="", encoding="utf-8-sig") as file:
    out = csv.DictWriter(file, [*rows[0], "name_vi"])
    out.writeheader()
    for row in rows:
        out.writerow({**row, "name_vi": vietnamese.get(row["sku"], "")})
