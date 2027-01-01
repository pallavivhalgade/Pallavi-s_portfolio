"""Refresh a public contribution calendar; never expose tokens or fabricate counts."""
from __future__ import annotations

import argparse
from datetime import date, datetime, timedelta, timezone
from html.parser import HTMLParser
import json
import os
from pathlib import Path
import re
import urllib.request
import urllib.error

LOGIN = "pallavivhalgade"
PUBLIC_URL = f"https://github.com/{LOGIN}"
CALENDAR_URL = f"https://github.com/users/{LOGIN}/contributions"
GRAPHQL_URL = "https://api.github.com/graphql"
TOOLTIP = re.compile(r"^(No|\d[\d,]*) contributions? on\b", re.I)
TOTAL = re.compile(r"\b(\d[\d,]*) contributions? in the last year\b", re.I)


class CalendarParser(HTMLParser):
    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.cells = {}
        self.tips = {}
        self.headings = []
        self._tip = None
        self._heading = False
        self._text = []
        self._heading_text = []

    def handle_starttag(self, tag, attrs):
        a = dict(attrs)
        if a.get("data-date") and a.get("data-level") is not None and a.get("id"):
            key = a["id"]
            if key in self.cells:
                raise ValueError("duplicate public-calendar cell ID")
            self.cells[key] = (a["data-date"], a["data-level"])
        if tag == "tool-tip" and a.get("for"):
            self._tip = a["for"]
            self._text = []
        if tag == "h2":
            self._heading = True
            self._heading_text = []

    def handle_data(self, text):
        if self._tip is not None:
            self._text.append(text)
        if self._heading:
            self._heading_text.append(text)

    def handle_endtag(self, tag):
        if tag == "tool-tip" and self._tip is not None:
            self.tips[self._tip] = "".join(self._text).strip()
            self._tip = None
        if tag == "h2" and self._heading:
            self.headings.append(" ".join("".join(self._heading_text).split()))
            self._heading = False


def parse_public_calendar(html, today):
    parser = CalendarParser()
    parser.feed(html)
    values = {}
    for cell_id, (raw_date, raw_level) in parser.cells.items():
        day = date.fromisoformat(raw_date)
        if day in values:
            raise ValueError("duplicate public-calendar date")
        m = TOOLTIP.match(parser.tips.get(cell_id, ""))
        if not m:
            raise ValueError("public contribution count tooltip missing or unrecognized")
        count = 0 if m[1].lower() == "no" else int(m[1].replace(",", ""))
        level = int(raw_level)
        if count < 0 or not 0 <= level <= 4 or (count == 0) != (level == 0):
            raise ValueError("public contribution count/level mismatch")
        values[day] = (count, level)
    # GitHub may include up to six calendar padding days; only the exact rolling 365
    # displayed dates are published. Refuse partial/mismatched/stale scrape.
    if not values:
        raise ValueError("no contribution cells")
    end = max(values)
    if abs((today - end).days) > 1:
        raise ValueError("public calendar end date is stale or unexpected")
    start = end - timedelta(days=364)
    days = []
    for offset in range(365):
        day = start + timedelta(days=offset)
        if day not in values:
            raise ValueError(f"missing calendar day {day}")
        count, level = values[day]
        days.append({"date": day.isoformat(), "count": count, "level": level})
    total = sum(d["count"] for d in days)
    matches = [int(m[1].replace(",", "")) for h in parser.headings if (m := TOTAL.search(h))]
    if not matches or any(n != total for n in matches):
        raise ValueError("public profile heading disagrees with rolling-day total")
    return {"start": start.isoformat(), "end": end.isoformat(), "total": total,
            "active_days": sum(d["count"] > 0 for d in days), "days": days}


def fetch(url, data=None, headers=None):
    req = urllib.request.Request(url, data=data, headers={
        "User-Agent": "Pallavi-portfolio-public-calendar",
        **(headers or {})})
    with urllib.request.urlopen(req, timeout=30) as response:
        if response.status != 200:
            raise ValueError(f"GitHub returned HTTP {response.status}")
        return response.read(3_000_000)


def graphql_verified(calendar, token):
    """Try the documented GraphQL calendar with the repository Actions token.

    Never store the token or private-repository data. Only mark GraphQL verification
    if every public daily count agrees with the unauthenticated profile calendar.
    """
    if not token:
        return False
    query = """query($login:String!,$from:DateTime!,$to:DateTime!){
 user(login:$login){contributionsCollection(from:$from,to:$to){
 contributionCalendar{totalContributions weeks{contributionDays{date contributionCount}}}}}}"""
    body = json.dumps({"query": query, "variables": {"login": LOGIN,
        "from": calendar["start"] + "T00:00:00Z", "to": calendar["end"] + "T23:59:59Z"}}).encode()
    try:
        result = json.loads(fetch(GRAPHQL_URL, body, {"Authorization": "Bearer " + token,
                                                      "Content-Type": "application/json"}))
        if result.get("errors"):
            return False
        data = result["data"]["user"]["contributionsCollection"]["contributionCalendar"]
        values = {day["date"]: day["contributionCount"] for week in data["weeks"]
                  for day in week["contributionDays"]}
        return data["totalContributions"] == calendar["total"] and all(
            values.get(d["date"]) == d["count"] for d in calendar["days"])
    except (urllib.error.URLError, ValueError, KeyError, TypeError):
        return False


def refresh(output):
    now = datetime.now(timezone.utc)
    calendar = parse_public_calendar(fetch(CALENDAR_URL).decode("utf-8"), now.date())
    verified = graphql_verified(calendar, os.environ.get("GITHUB_TOKEN"))
    result = {"login": LOGIN, "source_url": PUBLIC_URL, "source": "GitHub public profile contribution calendar",
              "graphql_verified": verified, "refreshed_at": now.isoformat(), **calendar}
    # Atomic local replacement; failed request/parsing never writes zero-filled data.
    output.parent.mkdir(parents=True, exist_ok=True)
    temp = output.with_suffix(".tmp")
    temp.write_text(json.dumps(result, ensure_ascii=False, separators=(",", ":")) + "\n", encoding="utf-8")
    temp.replace(output)
    print(f"Verified {result['total']} public-profile contributions across {len(result['days'])} days; "
          f"GraphQL matching verification: {verified}")


if __name__ == "__main__":
    parser=argparse.ArgumentParser()
    parser.add_argument("--output", type=Path, default=Path("assets/github-contributions.json"))
    refresh(parser.parse_args().output)

