"""
Duplicate check, shared by every job that adds events to the Review queue.

alike(a, b) compares two events and answers:
  "same"   the same event listed twice (same ticket page, or matching name on matching dates)
  "maybe"  worth a look: same venue and date under another name, or same name on another date
  ""       different events

Run by itself (Actions > Duplicate check) it compares everything waiting in Review with the site and with
each other and prints what it finds. With --clean it takes the "same" ones out of Review, keeping the fuller
copy, and stores what it took out (Supabase: col "inbox", id "dups_removed"), so nothing is lost.
Submissions sent by visitors are compared but never removed.
"""
import argparse
import datetime as dt
import json
import os
import pathlib
import re
import sys
import unicodedata
import urllib.parse

ROOT = pathlib.Path(__file__).resolve().parent.parent
LAGOS = dt.timezone(dt.timedelta(hours=1))
STOP = set("""carnival the and for with from into live edition feat featuring presents event events festival fest concert conference
summit expo exhibition fair party show experience annual tickets ticket nigeria nigerian lagos abuja ibadan enugu calabar kano
kaduna jos uyo owerri harcourt port benin december january february march april 2025 2026 2027 2028 new year""".split())
VSTOP = set("the and hall centre center hotel lagos abuja nigeria street road avenue island victoria lekki ikeja city venue announced confirmed".split())
# One study-abroad fair is often listed under several names ("Study Abroad Expo", "College Fair", "Education Fair")
EDU = re.compile(r"(study abroad|education|college|university|schools?)\b.*\b(fair|expo|tour|exhibition)", re.I)
AUTO = ("sweep", "inbox")  # queues filled by our own jobs


def plain(s):
    s = unicodedata.normalize("NFKD", str(s or "")).encode("ascii", "ignore").decode().lower()
    return re.sub(r"[^a-z0-9]+", " ", s.replace("'", "").replace("&", " and ")).strip()


def toks(s, stop):
    return {w for w in plain(s).split() if len(w) > 1 and w not in stop}


def norm_ev(v):
    s = str(v.get("s") or "")[:10]
    e = str(v.get("e") or s)[:10]
    return {"n": str(v.get("name") or v.get("n") or ""), "s": s, "e": e if re.match(r"\d{4}-", e) and e >= s else s,
            "ci": plain(v.get("city") or v.get("ci")), "ve": v.get("venue") or v.get("ve") or "",
            "lk": link(v.get("link") or v.get("lk"))}


def link(u):
    p = urllib.parse.urlparse(str(u or "").strip().lower())
    path = p.path.rstrip("/")
    if not p.netloc or len(path) < 6 or re.search(r"/(d|events?|discover|search|schedule|tickets?|calendar)$|^/d/", path):
        return ""  # a home or listing page is shared by many events, so it proves nothing
    m = re.search(r"eventbrite\.[a-z.]+/e/.*?(\d{9,})", p.netloc + path)
    return "eventbrite:" + m.group(1) if m else re.sub(r"^www\.", "", p.netloc) + path


def days(a, b):
    try:
        return (dt.date.fromisoformat(a) - dt.date.fromisoformat(b)).days
    except ValueError:
        return 999


def alike(a, b):
    a, b = norm_ev(a), norm_ev(b)
    if not (a["s"] and b["s"]):
        return ""
    near = abs(days(a["s"], b["s"])) <= 1
    multi = a["s"] <= b["e"] and b["s"] <= a["e"]
    city = not a["ci"] or not b["ci"] or a["ci"] == b["ci"]
    if a["lk"] and a["lk"] == b["lk"] and (near or multi):
        return "same"
    x, y = toks(a["n"], STOP), toks(b["n"], STOP)
    if not x or not y:  # names made only of common words ("New Year Party")
        x, y = set(plain(a["n"]).split()), set(plain(b["n"]).split())
    hit = len(x & y)
    small, union = min(len(x), len(y)) or 1, len(x | y) or 1
    strong = hit / union >= .6 or (hit >= 2 and hit / small >= .75)
    va, vb = toks(a["ve"], VSTOP), toks(b["ve"], VSTOP)
    venue = bool(va and vb and len(va & vb) / min(len(va), len(vb)) >= .6)
    if a["s"] == b["s"] and city and venue and EDU.search(a["n"]) and EDU.search(b["n"]):
        return "same"
    if strong and (near or multi):
        return "same" if city else "maybe"
    if near and city and venue:
        return "same" if a["s"] == b["s"] and hit / small >= .67 else "maybe"
    if near and city and hit and hit / small >= .5:
        return "maybe"
    if strong and city and abs(days(a["s"], b["s"])) <= 45:
        return "maybe"
    return ""


def full(v):
    """How complete a listing is, to decide which copy to keep."""
    return (3 * bool(v.get("link")) + 2 * bool(v.get("img")) + bool(v.get("time")) + bool(v.get("venue"))
            + (str(v.get("fee") or "") not in ("", "See organiser")) - ("NOT CHECKED" in str(v.get("about"))))


def site_events(db=None):
    out = []
    today = dt.datetime.now(LAGOS).date().isoformat()
    for f, k in (("data/feed.json", "ev"), ("data/landing.json", "ev")):
        try:
            out += json.load(open(ROOT / f))[k]
        except Exception:
            pass
    if db:
        out += [r["data"] for r in db.col("events")]
    return [v for v in out if str(v.get("e") or v.get("s") or "") >= today]


def queue_events(db):
    """[(document id, event)] for everything waiting in Review, whoever sent it."""
    return [(r["id"], it) for r in db.col("submissions") for it in ((r["data"] or {}).get("items") or []) if isinstance(it, dict)]


def save_new(db, doc, items, limit, keep_from=""):
    """Add items to a Review queue, leaving out anything already on the site, waiting in any queue, or found
    before (so rejected events don't come back). Reads everything again first, because a long search may have
    started before you approved or rejected something. Returns the items really added."""
    others = site_events(db) + [v for _, v in queue_events(db)]
    before = (db.get("inbox", "found_before") or {}).get("items", [])
    added = []
    for it in items:
        if is_new(it, others) and is_new(it, before) and is_new(it, added):
            added.append(it)
    if added:
        cur = [w for w in (db.get("submissions", doc) or {}).get("items", []) if str(w.get("e") or w.get("s") or "") >= keep_from]
        db.put("submissions", doc, {"items": (cur + added)[-limit:]})
        slim = [{k: it.get(k, "") for k in ("name", "s", "e", "city", "venue", "link")} for it in added]
        db.put("inbox", "found_before", {"items": (before + slim)[-1500:]})
    print(f"Duplicate check: {len(items) - len(added)} already listed, waiting or found before; {len(added)} added.")
    return added


def is_new(item, others):
    return not any(alike(item, o) == "same" for o in others)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--clean", action="store_true")
    a = ap.parse_args()
    sys.path.insert(0, str(pathlib.Path(__file__).parent))
    from sweep import DB
    db = DB(os.environ["SUPABASE_URL"], os.environ["SUPABASE_SERVICE_KEY"])
    site, q = site_events(db), queue_events(db)
    nm = lambda v: f"{(v.get('name') or v.get('n') or '')[:70]} | {v.get('s')} | {v.get('city') or v.get('ci') or ''} | {(v.get('venue') or v.get('ve') or '')[:40]}"
    who = lambda d: d if d in AUTO else "visitor"
    print(f"{len(site)} site listings, {len(q)} waiting: " + ", ".join(f"{k} {sum(who(d) == k for d, _ in q)}" for k in ("sweep", "inbox", "visitor")))
    drop, maybe = {}, []
    for i, (d, v) in enumerate(q):
        hits = [(alike(v, s), s) for s in site]
        same = next((s for r, s in hits if r == "same"), None)
        if same:
            drop[i] = "on the site: " + nm(same)
            continue
        maybe += [(i, "site", s) for r, s in hits if r == "maybe"]
    for i in range(len(q)):
        for j in range(i + 1, len(q)):
            if i in drop or j in drop:
                continue
            r = alike(q[i][1], q[j][1])
            if r == "same":
                lose = j if (q[i][0] not in AUTO, full(q[i][1])) >= (q[j][0] not in AUTO, full(q[j][1])) else i
                drop[lose] = "also waiting: " + nm(q[i + j - lose][1])
            elif r == "maybe":
                maybe.append((i, "queue", q[j][1]))
    for i, why in sorted(drop.items()):
        print(f"SAME   [{who(q[i][0])}] {nm(q[i][1])}\n         = {why}")
    said = set()
    for i, w, o in maybe:
        t = (nm(q[i][1]), nm(o))
        if i in drop or t in said:
            continue
        said.add(t)
        print(f"MAYBE  [{who(q[i][0])}] {t[0]}\n         ? {w}: {t[1]}")
    gone = [i for i in drop if q[i][0] in AUTO]
    print(f"{len(drop)} the same, {len(said)} to look at")
    if a.clean and gone:
        old = (db.get("inbox", "dups_removed") or {}).get("items", [])
        db.put("inbox", "dups_removed", {"items": (old + [dict(q[i][1], why=drop[i][:200]) for i in gone])[-300:]})
        ids = {q[i][1].get("iid") for i in gone if q[i][1].get("iid")}
        for doc in AUTO:
            cur = db.get("submissions", doc)  # read again, in case something was approved meanwhile
            if cur and any(it.get("iid") in ids for it in cur.get("items", [])):
                db.put("submissions", doc, {**cur, "items": [it for it in cur["items"] if it.get("iid") not in ids]})
        print(f"Took {len(ids)} duplicates out of Review.")
    left = [v for i, (_, v) in enumerate(q) if i not in drop]
    if not a.clean:
        print("STILL WAITING:")
        for v in sorted(left, key=lambda v: str(v.get("s"))):
            print("  " + nm(v))


if __name__ == "__main__":
    main()
