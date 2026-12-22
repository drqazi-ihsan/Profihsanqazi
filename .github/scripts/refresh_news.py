#!/usr/bin/env python3
"""Refresh academic opportunity headlines from public Google News RSS searches.

Only items with an explicit, parseable application deadline are auto-expired.
Items without a clearly stated deadline are retained for human verification.
"""
import datetime as dt
import html
import json
import re
import urllib.parse
import urllib.request
import xml.etree.ElementTree as ET
from pathlib import Path

QUERIES = [
    ("UAP Peshawar", 'site:aup.edu.pk (admission OR admissions OR scholarship OR fellowship OR announcement)'),
    ("Pakistan scholarships", 'Pakistan HEC scholarship fellowship research funding university admissions'),
    ("International scholarships", 'fully funded scholarship fellowship PhD postdoctoral 2027'),
    ("Food Science & Technology", '"food science" OR "food technology" scholarship fellowship PhD postdoctoral'),
    ("Food research funding", 'food science food technology food engineering research grant funding call'),
    ("Starch & cereal research", 'starch research cereal science food processing fellowship funding'),
]
MONTHS = {m.lower(): i for i, m in enumerate(
    ["January", "February", "March", "April", "May", "June",
     "July", "August", "September", "October", "November", "December"], 1)}
DATE_RE = re.compile(
    r'\b(\d{1,2})\s+(January|February|March|April|May|June|July|August|September|October|November|December)\s+(20\d{2})\b',
    re.I
)
DEADLINE_RE = re.compile(
    r'(deadline|last date|apply by|applications? (?:close|closing)|closes on|closing date)',
    re.I
)
TODAY = dt.datetime.now(dt.timezone.utc).date()

def parse_deadline(text):
    # Require deadline language immediately before a complete date. This avoids
    # treating publication dates or unrelated dates as application deadlines.
    for m in DATE_RE.finditer(text):
        context = text[max(0, m.start()-100):m.start()]
        if DEADLINE_RE.search(context):
            try:
                return dt.date(int(m.group(3)), MONTHS[m.group(2).lower()], int(m.group(1)))
            except ValueError:
                pass
    return None

def clean(value):
    return re.sub(r'\s+', ' ', html.unescape(re.sub(r'<[^>]+>', ' ', value or ''))).strip()

def main():
    items = {}
    for category, query in QUERIES:
        url = "https://news.google.com/rss/search?" + urllib.parse.urlencode({
            "q": query, "hl": "en-PK", "gl": "PK", "ceid": "PK:en"
        })
        request = urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0 academic-opportunities-feed/1.0"})
        try:
            with urllib.request.urlopen(request, timeout=25) as response:
                root = ET.fromstring(response.read())
        except Exception as exc:
            print(f"Feed unavailable ({category}): {exc}")
            continue

        for node in root.findall("./channel/item"):
            title = clean(node.findtext("title"))
            link = (node.findtext("link") or "").strip()
            description = clean(node.findtext("description"))
            pub = node.findtext("pubDate") or ""
            source_node = node.find("source")
            source = clean(source_node.text if source_node is not None else "")
            if not title or not link:
                continue
            try:
                published = dt.datetime.strptime(pub, "%a, %d %b %Y %H:%M:%S %Z").replace(tzinfo=dt.timezone.utc).date().isoformat()
            except Exception:
                published = ""
            combined = f"{title}. {description}"
            deadline = parse_deadline(combined)
            if deadline and deadline < TODAY:
                continue
            key = link.split("&ved=")[0]
            item = {
                "title": title,
                "summary": description[:420],
                "url": link,
                "source": source or "Google News result",
                "category": category,
                "published": published,
                "deadline": deadline.isoformat() if deadline else ""
            }
            if key not in items or (category == "Food Science & Technology"):
                items[key] = item

    ranked = sorted(items.values(), key=lambda x: (
        0 if x["category"] == "UAP Peshawar" else
        1 if x["category"] in ("Food Science & Technology", "Starch & cereal research", "Food research funding") else 2,
        x["published"]
    ), reverse=False)
    # Keep the feed useful and compact; the website shows newest entries first.
    ranked.sort(key=lambda x: x["published"], reverse=True)
    Path("news-feed.json").write_text(json.dumps({
        "updated": dt.datetime.now(dt.timezone.utc).isoformat(),
        "items": ranked[:45]
    }, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(f"Wrote {min(len(ranked), 45)} current feed items.")

if __name__ == "__main__":
    main()
