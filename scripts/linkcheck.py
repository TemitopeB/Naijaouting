#!/usr/bin/env python3
"""Check that the ticket and official links of events in the next 14 days still open.

Runs after the daily re-check (.github/workflows/recheck.yml) and saves the result in
docs jobs/links, which the admin dashboard reads ("Fix before visitors see it").

Only clear failures are reported, so the admin is never alarmed for nothing:
  - the page is gone (HTTP 404 or 410) - reported straight away
  - the website no longer exists, or its security certificate is broken - reported only
    when it fails two checks in a row (a site can be briefly down)
Anything else (blocked bots, slow sites, server errors, Instagram links) is ignored.
It reads each page once, as a normal visitor would, follows each site's robots.txt and waits
3 seconds between two pages on the same site. Nothing on the site is changed.
"""
import datetime as dt
import os
import socket
import ssl
import sys
import urllib.error
import urllib.request

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from recheck import DB, SKIP_HOSTS, UA, allowed, host, log, polite, site_events, summary  # noqa: E402

DOC = ("jobs", "links")
DAYS = 14
MAX_LINKS = 160


def probe(url):
    """Return (kind, why). kind: ok | gone | dead | unknown."""
    polite(url)
    req = urllib.request.Request(url, headers={"User-Agent": UA, "Accept": "text/html,*/*;q=0.5", "Accept-Language": "en-GB,en;q=0.9"})
    try:
        with urllib.request.urlopen(req, timeout=20) as r:
            r.read(4096)
            return "ok", ""
    except urllib.error.HTTPError as ex:
        if ex.code in (404, 410):
            return "gone", "Page not found"
        return "unknown", f"HTTP {ex.code}"
    except urllib.error.URLError as ex:
        why = ex.reason
        if isinstance(why, socket.gaierror):
            return "dead", "Website doesn't exist anymore"
        if isinstance(why, ssl.SSLCertVerificationError):
            return "dead", "Website's security certificate is broken"
        return "unknown", str(why)[:60]
    except ssl.SSLCertVerificationError:
        return "dead", "Website's security certificate is broken"
    except Exception as ex:  # timeouts, resets, bad responses: not the event's fault
        return "unknown", str(ex)[:60]


def main():
    url, key = os.environ.get("SUPABASE_URL"), os.environ.get("SUPABASE_SERVICE_KEY")
    if not url or not key:
        sys.exit("Set SUPABASE_URL and SUPABASE_SERVICE_KEY.")
    db = DB(url, key)
    prev = db.get(*DOC) or {}
    strikes = prev.get("strikes", {})
    today = dt.date.today()
    soon = (today + dt.timedelta(days=DAYS)).isoformat()

    todo = []
    for e in site_events(db):
        if e["s"] > soon or e["e"] < today.isoformat() or e["st"] == "cancelled":
            continue
        for u in e["u"]:
            if u.startswith("http") and not SKIP_HOSTS.search(host(u)):
                todo.append((e, u))
    todo.sort(key=lambda x: x[0]["s"])
    todo = todo[:MAX_LINKS]
    log(f"checking {len(todo)} links of events in the next {DAYS} days")

    bad, new_strikes, checked, unknown = [], {}, 0, 0
    for e, u in todo:
        try:
            if not allowed(u):
                unknown += 1
                continue
        except Exception:
            unknown += 1
            continue
        kind, why = probe(u)
        checked += 1
        if kind == "unknown":
            unknown += 1
            if u in strikes:
                new_strikes[u] = strikes[u]  # can't tell today: keep yesterday's count
            continue
        if kind == "ok":
            continue
        n = (strikes.get(u) or {}).get("n", 0) + 1
        since = (strikes.get(u) or {}).get("since") or today.isoformat()
        new_strikes[u] = {"n": n, "since": since}
        if kind == "gone" or n >= 2:
            bad.append({"n": e["n"], "u": u, "why": why, "since": since, "s": e["s"]})
            log(f"  BROKEN  {e['n']}: {why}  <{u}>")

    db.put(*DOC, {"at": dt.datetime.now(dt.timezone.utc).isoformat(), "checked": checked,
                  "unknown": unknown, "bad": bad, "strikes": new_strikes})
    summary(f"## Ticket-link check\n\n- Links checked: {checked} (couldn't tell: {unknown})\n- Broken: {len(bad)}"
            + "".join(f"\n  - {b['n']}: {b['why']} — {b['u']}" for b in bad))


if __name__ == "__main__":
    main()
