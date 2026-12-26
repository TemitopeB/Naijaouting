"""
Smart Monday sweep (GitHub Actions + Google Gemini; no Claude needed).

For each region and theme, Gemini searches Google for upcoming public events in Nigeria and
returns them as structured data. We then:
  - keep only events with a date in the next 8 weeks, a city, and a source page Google actually used;
  - drop anything already on the site or already waiting for review;
  - add the rest to the site's Review queue (Supabase docs: col "submissions", id "sweep").
Nothing goes live until an admin approves it.

Ticket links: the source page is only used as the event's link when it's an official ticket
seller's page; otherwise it's shown in the description for the admin to check.

Run:      SUPABASE_URL=... SUPABASE_SERVICE_KEY=... GEMINI_API_KEY=... python scripts/smart_sweep.py
Dry run:  GEMINI_API_KEY=... python scripts/smart_sweep.py --dry-run
"""
import argparse
import datetime as dt
import json
import os
import pathlib
import random
import re
import sys
import time

ROOT = pathlib.Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT / "scripts"))
import gemini  # noqa: E402
from sweep import DB, key, norm, guess_city, log, summary, MAX_WAITING  # noqa: E402
import linkfind as lf  # noqa: E402  (page opener and name/date matching)

MAX_PAGE_CHECKS = 80   # pages opened per run to confirm events Google's source list didn't include
CHECKED = [0]

LAGOS = dt.timezone(dt.timedelta(hours=1))
TODAY = dt.datetime.now(LAGOS).date()
# Which dates to search. Monday ("near") looks at the next 4 weeks, Thursday ("far") at weeks 5 to 12, so busy
# weeks can't crowd out later ones. "custom" uses --start/--end (e.g. a one-off January to March sweep).
START, END = TODAY, TODAY + dt.timedelta(days=28)
PART = "near"


def set_window(part, start=None, end=None):
    global START, END, PART
    PART = part
    if part == "far":
        START, END = TODAY + dt.timedelta(days=29), TODAY + dt.timedelta(days=84)
    elif part == "custom":
        START = max(TODAY, dt.date.fromisoformat(start)) if start else TODAY
        END = dt.date.fromisoformat(end) if end else START + dt.timedelta(days=90)
    else:
        START, END = TODAY, TODAY + dt.timedelta(days=28)

CATS = ["Music", "Arts & Culture", "Business", "Tech", "Fashion", "Faith", "Civic", "Sports", "Comedy",
        "Nightlife & Parties", "Food & Drink", "Festivals & Carnivals", "Film & Theatre", "Careers & Education",
        "Kids & Family", "Health & Fitness", "Expos & Trade Fairs", "Workshops & Classes", "Markets & Pop-ups",
        "Gaming & Esports", "Books & Literature", "Charity & Volunteering", "Agriculture"]
REGIONS = ["Lagos", "Abuja (FCT)", "Port Harcourt and Rivers State", "Ibadan, Abeokuta and the South West",
           "Enugu, Calabar, Uyo, Owerri and Benin City", "Kano, Kaduna, Jos and the North"]
THEMES = [
    ["Music", "Nightlife & Parties", "Comedy", "Festivals & Carnivals", "Film & Theatre"],
    ["Business", "Tech", "Careers & Education", "Expos & Trade Fairs", "Workshops & Classes"],
    ["Arts & Culture", "Fashion", "Food & Drink", "Books & Literature", "Sports", "Faith", "Kids & Family", "Markets & Pop-ups"],
]
# What the dashboard's "Where" list sends (events/index.html FINDW) and the regions it searches
WHERE = {"lagos": [REGIONS[0]], "abuja": [REGIONS[1]], "ph": [REGIONS[2]], "southwest": [REGIONS[3]],
         "southeast": [REGIONS[4]], "north": [REGIONS[5]], "online": []}
# Online events and webinars by Nigerian organisers (searched once each, nationwide)
WEB_THEMES = [
    ["Business", "Tech", "Careers & Education"],
    ["Health & Fitness", "Arts & Culture", "Books & Literature", "Workshops & Classes", "Faith"],
]
# "Online events" on the dashboard searches every category, a few at a time
WEB_ALL = [
    ["Business", "Expos & Trade Fairs", "Civic"],
    ["Tech", "Gaming & Esports"],
    ["Careers & Education", "Workshops & Classes", "Kids & Family"],
    ["Health & Fitness", "Food & Drink", "Agriculture", "Sports"],
    ["Arts & Culture", "Books & Literature", "Fashion", "Film & Theatre", "Markets & Pop-ups"],
    ["Faith", "Charity & Volunteering", "Music", "Comedy", "Nightlife & Parties", "Festivals & Carnivals"],
]
PLATS = ["Zoom", "Google Meet", "Microsoft Teams", "YouTube Live", "LinkedIn Live", "X Spaces", "Instagram Live", "Online"]
# Listing rules (README, "Webinar and listing rules"): anything matching these is never sent to Review.
RISK_REJECT = [re.compile(p, re.I) for p in (
    r"\bearn\s*(₦|n|#)?\s*[\d,.]+\s*k?\s*(daily|weekly|per day|a day|every day|per week)\b",
    r"\bguaranteed\s+(returns?|profits?|income|visa|jobs?\s+abroad|employment)\b",
    r"\bdouble\s+your\s+(money|investment|capital)\b",
    r"\b(forex|crypto|binary\s+options?)\s+(signals?|account\s+management)\b",
    r"\btrading\s+signals?\b", r"\bcopy\s+(my\s+)?trades?\b",
    r"\b(100|99)\s*%\s*(win|profit|accuracy|guaranteed)\b", r"\bdownlines?\b",
    r"\brefer\s+\d+\s+(people|persons|friends)\b",
    r"\b(registration|processing|activation)\s+fee\b[^.]{0,40}\b(grant|loan)\b",
    r"\bpay\b[^.]{0,30}\bto\s+(receive|get|access)\s+(the\s+|your\s+)?(grant|loan|funds?)\b",
    r"\b(cures?|reverses?)\s+(diabetes|hiv|aids|infertility|cancer|hypertension|stroke)\b",
    r"\b(sure\s+odds|fixed\s+matches?|betting\s+tips?)\b", r"\b(bvn|card\s+details|account\s+password|atm\s+pin)\b",
    r"\b(forex|crypto|bitcoin|trading)\b.*\bmasterclass\b|\bmasterclass\b.*\b(forex|crypto|bitcoin|trading)\b",
)]

# Official ticket sellers: a source on these sites can be used as the event's ticket link.
SELLERS = ("tix.africa", "nairabox.com", "dottix.com", "dottix.ng", "cene.ng", "cene.africa", "eventbrite.com",
           "eventbrite.co.uk", "eventskona.com", "shows.ng", "selar.com", "selar.co", "jetronticket.com",
           "ticketmaster.com", "flutterwave.com", "paystack.com", "lu.ma", "luma.com", "afrotix.com", "zikoko.com/tickets")
# Sites never accepted as a source (resellers, social posts that can't be checked, generic listings).
SKIP = ("viagogo", "stubhub", "facebook.com", "instagram.com", "tiktok.com", "x.com", "twitter.com", "youtube.com")

PROMPT = """Today is {today} in Lagos, Nigeria.
Use Google Search to find specific public events taking place in {region}, Nigeria, starting between {start} and {end}.
Categories to look for: {cats}.

Rules:
- Only events whose date has been published by the organiser, an official ticket seller, or a reputable news outlet.
- No online-only events, no past events, no "call for vendors/entries" posts, no recurring weekly club nights without a specific date.
- If you are not sure of a field, leave it as an empty string. Never guess a price or a venue.
- "about" is one or two plain sentences in your own words.
- "source" is the web address of the page where you confirmed the date.

Answer with ONLY a JSON array (no other text), up to 12 items, each:
{{"name":"","category":"one of: {allcats}","start":"YYYY-MM-DD","end":"YYYY-MM-DD","time":"","venue":"","city":"","state":"","price":"","about":"","source":""}}"""


WEB_PROMPT = """Today is {today} in Lagos, Nigeria.
Use Google Search to find specific public ONLINE events and webinars (Zoom, Google Meet, Microsoft Teams, YouTube Live,
LinkedIn Live and similar) hosted by Nigerian organisers or for a Nigerian audience, taking place between {start} and {end}.
Topics to look for: {cats}.

Rules:
- Only webinars whose date and time were published by the organiser or an official event platform (Eventbrite, Luma, LinkedIn events, the organiser's own site).
- Prefer FREE webinars from companies, banks, universities, NGOs, tech hubs, government agencies and professional bodies.
- Never include: trading or crypto signals, "earn money daily", investment schemes, network marketing, paid grants or loans, visa or job-abroad offers, miracle health cures, betting.
- No past events. If you are not sure of a field, leave it as an empty string. Never guess a price or a time.
- "time" is in Lagos time (WAT). "platform" is one of: {plats}.
- "about" is one or two plain sentences in your own words. "source" is the web address where you confirmed the date.

Answer with ONLY a JSON array (no other text), up to 10 items, each:
{{"name":"","category":"one of: {allcats}","start":"YYYY-MM-DD","end":"YYYY-MM-DD","time":"","platform":"","organiser":"","price":"","about":"","source":""}}"""


def risky(*texts):
    t = " ".join(str(x or "") for x in texts)
    return any(r.search(t) for r in RISK_REJECT)


def same_event(name, s, known_names):
    """True when a listed event has nearly the same name within a day of this date (e.g. "Healthy Food Summit
    Abuja 2027" and "Healthy Food Summit: Chefs, Nutritionists...")."""
    w = set(lf.words(name))
    for n, d in known_names:
        try:
            near = abs((dt.date.fromisoformat(d) - dt.date.fromisoformat(s)).days) <= 1
        except ValueError:
            continue
        k = set(lf.words(n))
        if near and w and k and len(w & k) >= max(min(2, len(w), len(k)), 0.7 * min(len(w), len(k))):
            return True
    return False


NAMES = []  # (name, date) of everything on the site or waiting


def clean_item(e, srcs, known, now_iso, online=False):
    """Validate one event from Gemini. Returns a Review-queue item, or (None, reason)."""
    if not isinstance(e, dict):
        return None, "not an object"
    name = str(e.get("name", "")).strip()[:160]
    s, en = str(e.get("start", "")).strip()[:10], str(e.get("end", "")).strip()[:10]
    try:
        sd = dt.date.fromisoformat(s)
    except ValueError:
        return None, "no valid date"
    try:
        ed = dt.date.fromisoformat(en) if en else sd
    except ValueError:
        ed = sd
    if ed < sd:
        ed = sd
    if not name:
        return None, "no name"
    if sd < START or sd > END:
        return None, "outside the dates searched"
    if risky(name, e.get("about"), e.get("price"), e.get("organiser")):
        return None, "breaks the listing rules"
    if online:
        city = "Online"
    else:
        city = str(e.get("city", "")).strip()
        city = guess_city(city, str(e.get("venue", "")), str(e.get("state", "")), fallback=city)[:60]
        if not city:
            return None, "no city"
    k = key({"name": name, "s": s})
    nk = norm(name)
    if k in known or any(len(n) >= 10 and (n in nk or nk in n) for n, d in known if d == s):
        return None, "already on the site or waiting"
    if same_event(name, s, NAMES):
        return None, "already on the site or waiting"
    # The source must be a page Google really returned. Open it (respecting robots.txt) and check that it shows
    # this event and date. Pages that refuse automated visits are kept, with a note for the reviewer.
    url = str(e.get("source", "")).strip()
    bare = lambda u: re.sub(r"^https?://(www\.)?|[?#].*$|/$", "", u.strip().lower())
    match = next((x for x in srcs if bare(x["uri"]) == bare(url)), None)
    if not match:
        return None, "source not among the pages Google used"
    url = match["uri"]
    dom = gemini.domain(url)
    if any(b in dom for b in SKIP):
        return None, f"source site not accepted ({dom})"
    note = "Check the details there before approving."
    if CHECKED[0] < MAX_PAGE_CHECKS:
        CHECKED[0] += 1
        final, text, code = lf.open_page(url)
        if code == 200 and len(text) > 600:
            nm, dm = lf.name_match(name, text), lf.date_match(s, text)
            if not dm or nm < 0.6:
                return None, "source page doesn't show this event and date"
            url, dom = final, gemini.domain(final) or dom
            note = "The page was opened and shows this name and date."
        else:
            note = "NOT CHECKED: this page couldn't be read automatically, so open it and confirm the date before approving."
    cat = str(e.get("category", "")).strip()
    if cat not in CATS:
        cat = next((c for c in CATS if c.lower() in cat.lower()), "Festivals & Carnivals")
    price = str(e.get("price", "")).strip()[:60] or "See organiser"
    about = str(e.get("about", "")).strip()[:500]
    org = str(e.get("organiser", "")).strip()[:80]
    if online and org:
        about = (about + " " if about else "") + f"Hosted by {org}."
    official = any(dom == sdom or dom.endswith("." + sdom) for sdom in SELLERS) or lf.official(url) == "seller"
    if lf.LISTING_PATH.search(lf.urllib.parse.urlparse(url).path):
        official = False  # a search or listing page is never "the" ticket page
    src_note = f"Source: {dom}" + (f" ({url})" if url and not official else "") + f". {note}"
    known.add(k)
    NAMES.append((name, s))
    return {
        "iid": f"{int(time.time() * 1000)}-{random.randrange(36**5):05x}",
        "name": name, "cat": cat, "s": s, "e": ed.isoformat(), "time": str(e.get("time", "")).strip()[:30],
        "venue": str(e.get("venue", "")).strip()[:160], "city": city, "state": str(e.get("state", "")).strip()[:40],
        "fee": price, "about": (about + " " if about else "") + src_note,
        "link": url if (official or (online and lf.official(url))) else "", "img": "", "src": "smart-sweep", "at": now_iso,
        **({"online": 1, "plat": next((p for p in PLATS if p.lower() == str(e.get("platform", "")).strip().lower()), "Online"),
            "venue": ""} if online else {}),
    }, "ok"


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--dry-run", action="store_true")
    ap.add_argument("--max-calls", type=int, default=int(os.environ.get("SMART_MAX_CALLS", "20")))
    ap.add_argument("--probe", action="store_true", help="one tiny request per model, to see which ones have free quota")
    ap.add_argument("--part", choices=["near", "far", "custom", "auto"], default=os.environ.get("SWEEP_PART") or "auto",
                    help="near = next 4 weeks, far = weeks 5-12, custom = --start/--end, auto = near on Mondays, far otherwise")
    ap.add_argument("--start", default=os.environ.get("SWEEP_START") or None)
    ap.add_argument("--end", default=os.environ.get("SWEEP_END") or None)
    ap.add_argument("--where", choices=["all", *WHERE], default=os.environ.get("SWEEP_WHERE") or "all")
    args = ap.parse_args()

    if not os.environ.get("GEMINI_API_KEY"):
        log("GEMINI_API_KEY is not set: smart sweep skipped.")
        summary("## Smart sweep\n\nSkipped: add the `GEMINI_API_KEY` secret to turn it on.")
        return

    if args.probe:
        log("Models to try: " + ", ".join(m.split("/")[-1] for m in gemini.candidates()))
        for m in gemini.candidates():
            for srch in (False, True):
                try:
                    gemini._model = m
                    body = {"contents": [{"role": "user", "parts": [{"text": "Reply with OK."}]}]}
                    if srch:
                        body["tools"] = [{"google_search": {}}]
                    gemini._call("POST", f"/{m}:generateContent", body, tries=1, timeout=45)
                    log(f"  {m.split('/')[-1]:<28} {'with Google Search' if srch else 'plain':<20} OK")
                except gemini.GeminiError as ex:
                    log(f"  {m.split('/')[-1]:<28} {'with Google Search' if srch else 'plain':<20} {type(ex).__name__}: {str(ex)[:160]}")
                time.sleep(4)
        return

    db = None
    if not args.dry_run:
        url, k_ = os.environ.get("SUPABASE_URL"), os.environ.get("SUPABASE_SERVICE_KEY")
        if not url or not k_:
            sys.exit("Set SUPABASE_URL and SUPABASE_SERVICE_KEY.")
        db = DB(url, k_)

    known = set()
    try:
        for e in json.load(open(ROOT / "data" / "landing.json"))["ev"]:
            known.add(key(e))
            NAMES.append((e.get("name") or e.get("n") or "", e.get("s") or ""))
    except Exception:
        pass
    waiting = []
    if db:
        for r in db.col("events"):
            known.add(key(r["data"]))
            NAMES.append((r["data"].get("name") or r["data"].get("n") or "", r["data"].get("s") or ""))
        waiting = (db.get("submissions", "sweep") or {}).get("items", [])
        for it in waiting:
            known.add(key(it))
            NAMES.append((it.get("name") or "", it.get("s") or ""))

    log("Models to try: " + ", ".join(m.split("/")[-1] for m in gemini.candidates()))
    now_iso = dt.datetime.now(dt.timezone.utc).isoformat()
    part = args.part
    if part == "auto":
        part = "custom" if (args.start or args.end) else ("near" if TODAY.weekday() == 0 else "far")
    set_window(part, args.start, args.end)
    log(f"Dates searched: {START} to {END} ({PART})")
    # webinars are announced late, so they're only searched on the near-term sweep
    # (or when asked for from the dashboard)
    web = PART == "near" or args.where == "online" or (PART == "custom" and args.where == "all")
    jobs = ([(r, t) for t in THEMES for r in WHERE.get(args.where, REGIONS)] + ([("Online", t) for t in (WEB_ALL if args.where == "online" else WEB_THEMES)] if web else []))[:args.max_calls]
    status = {"state": "running", "from": START.isoformat(), "to": END.isoformat(), "where": args.where, "total": len(jobs),
              "done": 0, "kept": 0, "by": "button" if os.environ.get("SWEEP_BUTTON") == "1" else "timer", "started": now_iso}

    def tell(**kw):
        """Progress for the dashboard's "Find new events" box (docs: jobs/search)."""
        status.update(kw, at=dt.datetime.now(dt.timezone.utc).isoformat())
        if db:
            try:
                db.put("jobs", "search", status)
            except Exception as ex:
                log(f"Couldn't save the progress: {ex}")

    if END < START:
        tell(state="error", why="Those dates have passed. Pick later ones.")
        return
    blocked = gemini.gate()
    if blocked:
        tell(state="paused", why=blocked.replace("Paused: ", ""))
        return
    tell()
    items, reasons, report = [], {}, ["| Region | Themes | Found | Kept |", "|---|---|---|---|"]
    for i, (region, cats) in enumerate(jobs):
        online = region == "Online"
        tell(done=i, now="online events" if online else region.split(" (")[0], kept=len(items))
        if online:
            prompt = WEB_PROMPT.format(today=TODAY.isoformat(), start=START.isoformat(), end=END.isoformat(),
                                       cats=", ".join(cats), plats=", ".join(PLATS), allcats=" | ".join(CATS))
        else:
            prompt = PROMPT.format(today=TODAY.isoformat(), start=START.isoformat(), end=END.isoformat(), region=region,
                                   cats=", ".join(cats), allcats=" | ".join(CATS))
        try:
            text, srcs = gemini.ask(prompt, search=True)
            if not srcs:  # now and then Google returns no pages at all: ask once more before moving on
                time.sleep(7)
                text, srcs = gemini.ask(prompt, search=True)
            if not srcs:
                status["missed"] = status.get("missed", 0) + 1
        except (gemini.QuotaError, gemini.SlowError) as ex:
            log(f"- {region} / {cats[0]}…: stopped: {ex}")
            report.append(f"| {region} | {cats[0]}… | stopped | 0 |")
            status["why"] = "Gemini stopped answering part of the way (limit or credit), so this search is not complete."
            if gemini.QUOTA_LOG and all("Google Search" in q for q in gemini.QUOTA_LOG):
                log("Google refused web search on every model. Searching with Gemini needs billing turned on "
                    "for the Google AI Studio project (see README). Nothing was changed.")
                summary("**Web search isn't allowed on this Gemini key's free tier.** Turn on billing for the "
                        "Google AI Studio project to use the smart sweep; the news lead pre-fill keeps working for free.")
            break  # nothing left to try today
        except gemini.GeminiError as ex:
            log(f"- {region} / {cats[0]}…: Gemini error: {ex}")
            report.append(f"| {region} | {cats[0]}… | error | 0 |")
            status["missed"] = status.get("missed", 0) + 1
            if "HTTP 401" in str(ex) or "HTTP 403" in str(ex):
                status["why"] = "Google refused the Gemini key. Check the key and its billing."
                break  # key problem: no point trying the rest
            continue
        found = gemini.parse_json(text) or []
        if isinstance(found, dict):
            found = found.get("events") or [found]
        kept = 0
        for e in found:
            it, why = clean_item(e, srcs, known, now_iso, online=online)
            if it:
                items.append(it)
                kept += 1
            else:
                reasons[why] = reasons.get(why, 0) + 1
        log(f"- {region} / {', '.join(cats[:2])}…: {len(found)} found, {kept} kept, {len(srcs)} sources")
        report.append(f"| {region} | {cats[0]}… | {len(found)} | {kept} |")
        if i < len(jobs) - 1:
            time.sleep(7)  # stay under the free tier's per-minute limit

    for q in gemini.QUOTA_LOG:
        log(f"Quota: {q}")
    log(f"Google searches that returned pages: {gemini.SEARCH_LOG['searched']} of {gemini.SEARCH_LOG['asked']} ({gemini.SEARCH_LOG['pages']} pages)")
    log(f"Model used: {gemini.model() if not gemini.QUOTA_LOG or len(gemini._dead) < len(gemini.candidates()) else 'none'}")
    log(f"\n{len(items)} new events for review. Skipped: " + ", ".join(f"{v} {k}" for k, v in sorted(reasons.items(), key=lambda x: -x[1])))
    for it in items[:60]:
        log(f"  {it['s']}  {it['city']:<14} {it['cat']:<22} {it['name'][:70]}  [{it['about'].split('Source: ')[-1][:40]}]")
    summary(f"## Smart sweep (Gemini): {START} to {END}\n\n" + "\n".join(report) + f"\n\n**{len(items)} new events** added to the Review queue."
            + ("\n\nSkipped: " + ", ".join(f"{v} {k}" for k, v in reasons.items()) if reasons else "")
            + ("\n\nQuota notes:\n" + "\n".join("- " + q for q in gemini.QUOTA_LOG) if gemini.QUOTA_LOG else ""))
    added = []
    if db and items:
        import dups
        added = dups.save_new(db, "sweep", items, MAX_WAITING, TODAY.isoformat())
        log("Saved to the Review queue.")
    tell(state="done", done=len(jobs), now="", kept=len(added))


if __name__ == "__main__":
    main()
