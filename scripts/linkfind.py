#!/usr/bin/env python3
"""Find the missing ticket or registration link of upcoming events (runs after the Monday sweep).

For each upcoming event with no ticket / official link (only Instagram or nothing), Gemini
searches the web for the page where people buy tickets or register. A link is only suggested
when:
  - it is on an official ticket seller, or on the organiser's / venue's own website
    (never a blog, news story, listing site, search page or social-media post), and
  - the page opens and shows the event's name (and, where it can be read, its date), or the
    page is an event page on a known ticket seller that blocks automated visits (then the
    suggestion says it couldn't be opened, so the admin opens it first).

Where the suggestion goes (nothing is published automatically):
  - events already on the site  -> Review > Corrections ("Ticket link found", with "Add this link")
  - events waiting in Review from the sweep -> the link is filled in on that waiting item, marked
    as found by the link finder, so the admin sees it before approving
State (docs jobs/linkfind) remembers which events were searched, so each is tried at most once
every 14 days. Each page is read once, following robots.txt, at least 3 seconds apart per site.

Usage: python scripts/linkfind.py [--dry-run] [--limit 40] [--only "name contains"]
"""
import argparse
import datetime as dt
import hashlib
import json
import os
import re
import sys
import time
import unicodedata
import urllib.error
import urllib.parse
import urllib.request

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import gemini  # noqa: E402
from recheck import DB, SKIP_HOSTS, UA, allowed, host, log, page_text, polite, site_events, summary  # noqa: E402

LAGOS = dt.timezone(dt.timedelta(hours=1))
TODAY = dt.datetime.now(LAGOS).date()
STATE = ("jobs", "linkfind")
CORR_DOC = "linkfind"          # corrections/<this>: the Review queue reads items from here
RETRY_DAYS = 14
AHEAD_DAYS = 60

# Ticket sellers and registration platforms people in Nigeria use. An event page on one of these
# is "official" by nature. Anything else must be the organiser's or venue's own site.
TICKET_HOSTS = re.compile(
    r"(^|\.)(tix\.africa|tixafrica\.com|eventbrite\.[a-z.]+|nairabox\.com|afrotix\.com|ticketmaster\.[a-z.]+|"
    r"paystack\.(com|shop)|flutterwave\.com|selar\.(co|com)|lu\.ma|luma\.com|tickettailor\.com|"
    r"universe\.com|dice\.fm|ra\.co|fixr\.co|konfhub\.com|zoom\.us|airmeet\.com|forms\.gle|"
    # Nigerian ticket sellers seen on events already on the site
    r"shows\.ng|dot360\.co|igbadun\.com\.ng|egotickets\.com|apitix\.com|anniesticketplug\.com|eventsbag\.com|"
    r"jetronticket\.com|cene\.xyz|cene\.ng|terrakulture\.com|deeboapp\.com|bookwaje\.com|nestuge\.com|gohello\.city|"
    r"thisisvenuo\.com|spektrum\.live|tellerafricatickets\.com|tikkets\.io|mymetickets\.com|eventhive\.ng|"
    r"ticketmaster\.ng|quickteller\.com|flutterwave\.store|paystack\.shop)$", re.I)
# Never official for our purposes: news, blogs, listing/aggregator sites, search and social pages.
NOT_OFFICIAL = re.compile(
    r"(^|\.)(allevents\.in|10times\.com|eventbrite\.com/d/|happeningnext\.com|evvnt\.com|everfest\.com|"
    r"punchng\.com|vanguardngr\.com|guardian\.ng|thenationonlineng\.net|premiumtimesng\.com|pulse\.ng|"
    r"bellanaija\.com|legit\.ng|thecable\.ng|tribuneonlineng\.com|dailypost\.ng|channelstv\.com|allevents\.ng|"
    r"wikipedia\.org|medium\.com|blogspot\.com|wordpress\.com|tripadvisor\.[a-z.]+|nairaland\.com|"
    r"vertexaisearch\.cloud\.google\.com|google\.[a-z.]+|bing\.com|yahoo\.com|linkedin\.com|threads\.net)$", re.I)
GENERIC_PATH = re.compile(r"^/?(|index\.html?|home|events/?|search.*|discover.*|d/.*|explore.*|category/.*)$", re.I)
# listing, search and category pages on ticket sites list many events: never "the" ticket page
LISTING_PATH = re.compile(r"^/(d|search|discover|explore|category|categories|browse|cities|city|tag|tags|o|organizer|organiser)(/|$)", re.I)
STOP = set("the a an of and in at on for with to by live concert show party festival edition night lagos abuja "
           "nigeria 2026 2027 experience presents tour".split())


def plain(s):
    """lower case, accents removed (ORIADÉ -> oriade), only letters and digits"""
    s = unicodedata.normalize("NFKD", s or "").encode("ascii", "ignore").decode().lower()
    return re.sub(r"[^a-z0-9]+", " ", s)


def words(s):
    return [w for w in plain(s).split() if len(w) > 2 and w not in STOP]


def name_match(name, text):
    w = words(name)
    if not w:
        return 0.0
    t = " " + plain(text) + " "
    return sum(1 for x in w if f" {x} " in t) / len(w)


MONTHS = ["january", "february", "march", "april", "may", "june", "july", "august", "september", "october", "november", "december"]


def date_match(iso, text):
    try:
        d = dt.date.fromisoformat(iso)
    except Exception:
        return False
    t = text.lower()
    m = MONTHS[d.month - 1]
    pats = [rf"\b{d.day}(st|nd|rd|th)?\s+(of\s+)?{m[:3]}", rf"{m[:3]}[a-z]*\.?\s+{d.day}\b", d.isoformat(),
            f"{d.day:02d}/{d.month:02d}/{d.year}", f"{d.day}/{d.month}/{d.year}"]
    return any(re.search(p, t) for p in pats)


def official(u):
    h = host(u)
    if not u.startswith("https://") or not h or SKIP_HOSTS.search(h) or NOT_OFFICIAL.search(h):
        return ""
    return "seller" if TICKET_HOSTS.search(h) else "own"


def resolve(u):
    """Gemini sometimes gives Google's own redirect link to a source: follow it to the real page."""
    if "vertexaisearch.cloud.google.com" not in host(u):
        return u
    try:
        req = urllib.request.Request(u, headers={"User-Agent": UA}, method="HEAD")
        with urllib.request.urlopen(req, timeout=20) as r:
            return r.geturl()
    except urllib.error.HTTPError as ex:
        return ex.headers.get("Location") or u
    except Exception:
        return u


def open_page(u):
    """(final_url, text, code). code 200 = read; 'blocked' = site refuses automated visits; '' = failed."""
    try:
        if not allowed(u):
            return u, "", "blocked"
    except Exception:
        pass
    polite(u)
    req = urllib.request.Request(u, headers={"User-Agent": UA, "Accept": "text/html,*/*;q=0.5", "Accept-Language": "en-GB,en;q=0.9"})
    try:
        with urllib.request.urlopen(req, timeout=25) as r:
            raw = r.read(1_200_000).decode(r.headers.get_content_charset() or "utf-8", "replace")
            return r.geturl(), page_text(raw)[:60000], 200
    except urllib.error.HTTPError as ex:
        return u, "", "blocked" if ex.code in (401, 403, 429, 503) else ""
    except Exception:
        return u, "", ""


SELLER_NAMES = ("tix.africa, Eventbrite, Nairabox, Afrotix, Shows.ng, Cene, Dot360 tix, Igbadun, EgoTickets, Apitix, "
                "Terra Kulture tickets, Teller Africa, Tikkets, MyMe Tickets, Selar, Paystack or Flutterwave store pages, Luma")


def ask_link(e, style="plain"):
    where = ", ".join(x for x in [e.get("ve"), e.get("ci")] if x) or ("online" if e.get("on") else "Nigeria")
    prompt = (
        "Find the official web page where people can buy tickets for, or register for, this event in Nigeria.\n"
        f"Event: {e['n']}\nDate: {e['s']}" + (f" to {e['e']}" if e.get("e") and e["e"] != e["s"] else "") + f"\nWhere: {where}\n"
        + (f"Entry: {e['f']}\n" if e.get("f") else "")
        + "Only accept: an event page on a ticket seller (for example tix.africa, Eventbrite, Nairabox, Afrotix), "
          "a registration page (for example a Luma or Google Forms page made by the organiser), or the organiser's or "
          "venue's own website page for THIS event and date. Never a news article, blog, listing or directory site, "
          "search results page, or a social-media post. Never guess or build a link yourself: give only a link you "
          "actually found. If you aren't sure it is this exact event (same name, same date), answer found false.\n"
          'Answer ONLY with JSON: {"found": true|false, "url": "", "kind": "tickets|register|event page", '
          '"seller": "site or organiser name", "why": "one short sentence: where it is and how you know it is this event"}')
    if style == "sellers":
        prompt += ("\nSearch the Nigerian ticket sites one by one for this event name (" + SELLER_NAMES + "), "
                   "and also search the event name together with words like tickets, RSVP and register.")
    elif style == "organiser":
        prompt += ("\nFirst work out who organises or hosts this event (the promoter, brand or venue), then look on THEIR "
                   "own website, and for the ticket link they themselves give (for example on their site's events page). "
                   "Follow it to the actual ticket or registration page for this event.")
    text, sources = gemini.ask(prompt, search=True, temperature=0.1)
    m = re.search(r"\{.*\}", text or "", re.S)
    if not m:
        return None, sources
    try:
        return json.loads(m.group(0)), sources
    except Exception:
        return None, sources


_BROWSER = []


def _close_browser():
    try:
        if _BROWSER:
            _BROWSER[1].close()
            _BROWSER[0].stop()
    except Exception:
        pass


import atexit  # noqa: E402
atexit.register(_close_browser)


def render_text(u):
    """Some ticket pages (Cene, Eventbrite and others) build their text with scripts after loading.
    Open those in a headless browser and read what a person would see. Only for pages robots.txt allows."""
    try:
        if not allowed(u):
            return ""
        from playwright.sync_api import sync_playwright
        if not _BROWSER:
            pw = sync_playwright().start()
            _BROWSER.extend([pw, pw.chromium.launch()])
        pg = _BROWSER[1].new_page(user_agent=UA)
        try:
            pg.goto(u, timeout=30000, wait_until="domcontentloaded")
            pg.wait_for_timeout(3500)
            return (pg.evaluate("()=>document.body?document.body.innerText:''") or "")[:60000]
        finally:
            pg.close()
    except Exception:
        return ""


def slug_words(u):
    p = urllib.parse.urlparse(u).path
    return re.sub(r"[-_/]+", " ", re.sub(r"\b(tickets?|e|event|events|\d{6,})\b", " ", p, flags=re.I))


def verify(e, url):
    """Return (ok, final_url, why_not, opened)."""
    kind = official(url)
    if not kind:
        return False, url, "not an official seller or organiser site", False
    if kind == "seller" and LISTING_PATH.search(urllib.parse.urlparse(url).path):
        return False, url, "a listing or search page, not this event's own page", False
    final, text, code = open_page(url)
    if final != url and not official(final):
        return False, final, "redirects to a page that isn't official", False
    path = urllib.parse.urlparse(final).path
    if kind == "seller" and (LISTING_PATH.search(path) or GENERIC_PATH.match(path)):
        return False, final, "a listing or search page, not this event's own page", False
    ok = lambda nm, dm: nm >= 0.75 and (dm or nm == 1.0) or nm >= 0.6 and dm
    if code == 200:
        nm, dm = name_match(e["n"], text), date_match(e["s"], text)
        if ok(nm, dm):
            return True, final, "", True
        rt = render_text(final)  # the page may fill in its text with scripts
        if rt:
            nm2, dm2 = name_match(e["n"], rt), date_match(e["s"], rt)
            if ok(nm2, dm2):
                return True, final, "", True
            nm, dm = max(nm, nm2), dm or dm2
        return False, final, f"page doesn't clearly show this event (name {int(nm * 100)}%, date {'yes' if dm else 'no'})", True
    # a ticket seller that won't let us read the page: accept only an event-specific address whose own
    # wording names this event (e.g. eventbrite.com/e/abe-all-black-everything-...-tickets-123)
    if kind == "seller" and not GENERIC_PATH.match(path) and len(path) > 3 and name_match(e["n"], slug_words(final)) >= 0.6:
        return True, final, "", False
    return False, final, "page couldn't be opened" if code != "blocked" else "site doesn't allow automated visits", False


def find_link(e, deep):
    """Try up to three searches (deep mode) and Google's own source pages; return (hit, notes).
    hit = (final_url, label, opened, quote) or None."""
    notes, seen = [], set()
    for style in (("plain", "sellers", "organiser") if deep else ("plain",)):
        r, sources = ask_link(e, style)
        cands = []
        if r and r.get("found") and str(r.get("url", "")).startswith("http"):
            cands.append((resolve(str(r["url"]).strip().split()[0].rstrip(").,;")), r))
        if deep:  # the pages Google itself used for the answer, if any is an official seller or organiser page
            for x in (sources or [])[:6]:
                u = resolve(x.get("uri", ""))
                if u.startswith("https://") and official(u):
                    cands.append((u, r or {}))
        for u, rr in cands[:4]:
            if u in seen:
                continue
            seen.add(u)
            ok, final, why, opened = verify(e, u)
            if ok:
                label = "Register" if (rr.get("kind") or "").startswith("reg") else "Tickets" if official(final) == "seller" else "Event page"
                return (final, label, opened, str(rr.get("why") or "")[:240]), notes
            notes.append(f"{host(u)} ({why})")
    return None, notes


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--dry-run", action="store_true")
    ap.add_argument("--limit", type=int, default=int(os.environ.get("LINKFIND_MAX", "40")))
    ap.add_argument("--only")
    ap.add_argument("--deep", action="store_true", default=os.environ.get("LINKFIND_DEEP") == "1",
                    help="retry every event (ignore the 14-day memory), look 4 months ahead, and try three kinds of search")
    a = ap.parse_args()
    url, key = os.environ.get("SUPABASE_URL"), os.environ.get("SUPABASE_SERVICE_KEY")
    if not url or not key or not os.environ.get("GEMINI_API_KEY"):
        sys.exit("Set SUPABASE_URL, SUPABASE_SERVICE_KEY and GEMINI_API_KEY.")
    db = DB(url, key)
    state = db.get(*STATE) or {}
    tried = {k: v for k, v in (state.get("tried") or {}).items() if v >= (TODAY - dt.timedelta(days=RETRY_DAYS)).isoformat()}
    memory = {} if a.deep else tried
    waiting_link = {i.get("name") for i in ((db.get("corrections", CORR_DOC) or {}).get("items") or [])}
    ahead = 120 if a.deep else AHEAD_DAYS
    soon = (TODAY + dt.timedelta(days=ahead)).isoformat()

    # 1. events on the site with no ticket / official link (only social links, or none)
    todo = []
    for e in site_events(db):
        if e["st"] in ("cancelled", "postponed") or e["s"] > soon or e["e"] < TODAY.isoformat():
            continue
        if any(u.startswith("http") and not SKIP_HOSTS.search(host(u)) for u in e["u"]):
            continue
        if e.get("t") in ("free", "invite") and not re.search(r"regist|rsvp", e.get("f") or "", re.I):
            continue  # free walk-in or invitation only: there is no ticket page to find
        k = "s:" + hashlib.md5((e["n"] + e["s"]).encode()).hexdigest()[:10]
        if k in memory or e["n"] in waiting_link:
            continue
        if a.only and a.only.lower() not in e["n"].lower():
            continue
        todo.append(("site", e, k))
    # 2. events from the sweep waiting in Review without a link
    sweep_doc = db.get("submissions", "sweep") or {}
    for it in sweep_doc.get("items", []):
        if it.get("link") or (it.get("s") or "") < TODAY.isoformat() or (it.get("s") or "") > soon:
            continue
        e = {"n": it.get("name", ""), "s": it.get("s", ""), "e": it.get("e") or it.get("s", ""), "ve": it.get("venue", ""),
             "ci": it.get("city", ""), "on": bool(it.get("online")), "f": it.get("fee", "")}
        k = "w:" + hashlib.md5((e["n"] + e["s"]).encode()).hexdigest()[:10]
        if not e["n"] or k in memory or (a.only and a.only.lower() not in e["n"].lower()):
            continue
        todo.append(("sweep", e, k))
    todo.sort(key=lambda x: x[1]["s"])
    todo = todo[:a.limit]
    log(f"looking for ticket links for {len(todo)} events (next {ahead} days{', deep search' if a.deep else ''})")

    found, sweep_found, notes = [], {}, []
    for where, e, k in todo:
        tried[k] = TODAY.isoformat()
        try:
            hit, why_not = find_link(e, a.deep)
        except gemini.GeminiError as ex:
            log(f"  Gemini unavailable ({str(ex)[:120]}); stopping")
            break
        if not hit:
            log(f"  -      {e['n']}: none found" + (f" (rejected: {'; '.join(why_not)[:200]})" if why_not else ""))
            notes += [f"{e['n']}: rejected {w}" for w in why_not]
            continue
        final, label, opened, quote = hit
        r = {"why": quote}
        log(f"  FOUND  {e['n']}: {final}" + ("" if opened else " (site blocks automated visits: admin should open it)"))
        if where == "sweep":
            sweep_found[(e["n"], e["s"])] = (final, label, opened)
            continue
        found.append({
            "iid": f"{int(time.time() * 1000)}-{hashlib.md5((e['n'] + final).encode()).hexdigest()[:5]}",
            "eid": e["id"], "name": e["n"], "kind": "link", "by": "links", "url": final, "label": label,
            "seller": host(final), "note": "Link finder: " + label.lower() + " page on " + host(final),
            "quote": str(r.get("why") or "")[:240], "opened": opened, "contact": "", "found": TODAY.isoformat()})

    if a.dry_run:
        log(f"dry run: {len(found)} links for site events, {len(sweep_found)} for waiting sweep items")
        return
    if found:
        doc = db.get("corrections", CORR_DOC) or {}
        db.put("corrections", CORR_DOC, {"items": (doc.get("items") or []) + found})
    if sweep_found:  # fill the link on the waiting items (re-read just before writing)
        doc = db.get("submissions", "sweep") or {}
        n = 0
        for it in doc.get("items", []):
            f = sweep_found.get((it.get("name", ""), it.get("s", "")))
            if f and not it.get("link"):
                it["link"], it["linkl"] = f[0], f[1]
                it["link_note"] = "Link found by the link finder" + ("" if f[2] else " (the site blocks automated visits: open it to check)")
                n += 1
        if n:
            db.put("submissions", "sweep", doc)
    db.put(*STATE, {"tried": tried, "at": dt.datetime.now(dt.timezone.utc).isoformat(), "searched": len(todo),
                    "found": len(found) + len(sweep_found)})
    summary(f"## Ticket-link finder\n\n- Searched: {len(todo)} events\n- Links found for events on the site: {len(found)} "
            f"(waiting in Review)\n- Links filled in on waiting sweep items: {len(sweep_found)}"
            + "".join(f"\n  - {x['name']}: {x['url']}" for x in found))


if __name__ == "__main__":
    main()
