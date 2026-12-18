#!/usr/bin/env python3
"""Prints the block of code for one home's own page on goodpropertymanager.com.

A home's own page is a real Carrot page under Homes for Rent (see README, "A home's own page").
This prints what goes in that page's Inline Script block: the home's address and description as
plain words, so Google and visitors read about the home even before the listing script runs,
followed by the script itself.

The words come from docs/listings.json, which comes from AppFolio. Paragraphs that name a dollar
amount are left out: rent, deposit and fees can change, and the script shows the current ones.

Use: python3 tools/home-page-code.py 257-belaire-drive
"""
import html
import json
import pathlib
import sys

LIST_URL = "/houses-for-rent/"
SCRIPT = "https://gpm-stack.github.io/gpm-listings/gpm-listings.js"
PHONE = "(601) 300-2050"


def block(home):
    e = html.escape
    out = ["<h1>%s</h1>" % e(home["address"])]
    facts = [home.get("bed_bath", "").replace(" / ", ", "), (home.get("sqft") or "") and home["sqft"] + " sq ft"]
    out.append("<p>Home for rent from Good Property Management. %s.</p>" % e(", ".join(f for f in facts if f)))
    for para in home.get("description") or []:
        if "$" in para:
            continue
        lines = [ln.strip() for ln in para.split("\n") if ln.strip()]
        if not lines:
            continue
        items = [ln[2:].strip() for ln in lines[1:] if ln.startswith("- ")]
        if len(lines) > 1 and len(items) == len(lines) - 1:
            out.append("<h2>%s</h2>" % e(lines[0]))
            out.append("<ul>%s</ul>" % "".join("<li>%s</li>" % e(i) for i in items))
        elif len(lines) > 1:
            out.append("<h2>%s</h2>" % e(lines[0]))
            out.append("<p>%s</p>" % "<br>".join(e(ln) for ln in lines[1:]))
        elif len(lines[0]) < 40 and not lines[0].endswith("."):
            out.append("<h2>%s</h2>" % e(lines[0]))
        else:
            out.append("<p>%s</p>" % e(lines[0]))
    out.append('<p><a href="%s">See all homes for rent</a> or call %s.</p>' % (LIST_URL, PHONE))
    return ('<div id="gpm-listings" data-home="%s" data-list="%s">\n%s\n</div>\n<script src="%s" defer></script>'
            % (e(home["slug"]), LIST_URL, "\n".join(out), SCRIPT))


def main():
    if len(sys.argv) != 2:
        sys.exit(__doc__)
    data = json.loads((pathlib.Path(__file__).resolve().parent.parent / "docs" / "listings.json").read_text())
    homes = [h for h in data["homes"] if h["slug"] == sys.argv[1]]
    if not homes:
        sys.exit("No home with that slug is on the list. Slugs: " + ", ".join(h["slug"] for h in data["homes"]))
    print(block(homes[0]))


if __name__ == "__main__":
    main()
