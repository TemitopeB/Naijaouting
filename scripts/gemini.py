"""
Small helper for Google's Gemini API, used by the smart sweep and the news leads.

- Uses the key in the GEMINI_API_KEY secret (new "AQ." keys and older "AIza" keys both work),
  sent in the x-goog-api-key header to the native Gemini endpoint.
- Picks the newest available "Flash" model automatically, so it keeps working when Google
  retires old model names. Set GEMINI_MODEL to force one.
- search=True lets Gemini run Google searches ("grounding"); the pages it used come back as
  sources, which are resolved to their real web addresses here.
"""
import atexit
import datetime as dt
import json
import os
import socket
import re
import sys
import time
import urllib.error
import urllib.parse
import urllib.request

API = "https://generativelanguage.googleapis.com/v1beta"
UA = "NaijaOutingBot/1.0 (+https://github.com/TemitopeB/Naijaouting)"
_model = None
QUOTA_LOG = []  # which models ran out, and which limit (for the run summary)


class GeminiError(RuntimeError):
    pass


def key():
    k = os.environ.get("GEMINI_API_KEY", "").strip()
    if not k:
        raise GeminiError("GEMINI_API_KEY secret is not set")
    return k


class QuotaError(GeminiError):
    pass


class SlowError(GeminiError):
    """The model didn't answer in time (or the connection failed)."""


def _quota_info(raw):
    """Short description of which Google limit was hit, from the error body."""
    try:
        err = json.loads(raw).get("error", {})
    except Exception:
        return raw[:200]
    bits = []
    for d in err.get("details", []):
        for v in d.get("violations", []) or []:
            bits.append(f"{v.get('quotaId') or v.get('quotaMetric', '')} (limit {v.get('quotaValue', '?')})")
        if d.get("retryDelay"):
            bits.append("retry after " + d["retryDelay"])
    return "; ".join(bits) or err.get("message", "")[:200]


def _call(method, path, body=None, tries=3, timeout=45):
    data = json.dumps(body).encode() if body is not None else None
    for n in range(tries):
        req = urllib.request.Request(API + path, data=data, method=method,
                                     headers={"x-goog-api-key": key(), "Content-Type": "application/json"})
        try:
            with urllib.request.urlopen(req, timeout=timeout) as r:
                return json.load(r)
        except urllib.error.HTTPError as e:
            raw = e.read().decode("utf-8", "replace")
            if e.code == 429:
                info = _quota_info(raw)
                per_minute = "PerMinute" in info and "PerDay" not in info and "limit 0" not in info
                if per_minute and n < tries - 1:
                    time.sleep(30)
                    continue
                raise QuotaError(info)
            if e.code in (500, 503) and n < tries - 1:
                time.sleep(10 * (n + 1))
                continue
            if e.code in (404, 500, 503):
                try:
                    why = json.loads(raw).get("error", {}).get("message", "")[:160]
                except Exception:
                    why = raw[:160]
                raise SlowError(f"HTTP {e.code}: model not available right now ({why})")
            raise GeminiError(f"HTTP {e.code}: {raw[:300]}")
        except (urllib.error.URLError, TimeoutError, socket.timeout, ConnectionError) as e:
            if n < tries - 1 and not isinstance(e, (TimeoutError, socket.timeout)):
                time.sleep(5)
                continue
            raise SlowError(f"no answer: {e}")


def _ver(name):
    nums = re.findall(r"(\d+(?:\.\d+)?)", name)
    return float(nums[0]) if nums else 0.0


_candidates = None
_dead = set()


def candidates():
    """Flash models, newest first; Flash-Lite ones at the end as a last resort."""
    global _candidates
    if _candidates is not None:
        return _candidates
    forced = os.environ.get("GEMINI_MODEL", "").strip()
    if forced:
        _candidates = [forced if forced.startswith("models/") else "models/" + forced]
        return _candidates
    names, token = [], ""
    while True:
        j = _call("GET", "/models?pageSize=200" + (f"&pageToken={token}" if token else ""))
        for m in j.get("models", []):
            if "generateContent" in m.get("supportedGenerationMethods", []):
                names.append(m["name"])
        token = j.get("nextPageToken", "")
        if not token:
            break
    bad = re.compile(r"image|tts|audio|live|embed|vision|thinking|exp|preview|learnlm|gemma|aqa|robotics|computer", re.I)
    flash = [n for n in names if "flash" in n and not bad.search(n)]
    order = lambda n: (_ver(n), "latest" not in n, -len(n))
    full = sorted([n for n in flash if "lite" not in n], key=order, reverse=True)
    lite = sorted([n for n in flash if "lite" in n], key=order, reverse=True)
    _candidates = full + lite
    if not _candidates:
        raise GeminiError("No Gemini Flash model is available to this key")
    return _candidates


def model():
    """The model currently in use (the first candidate that hasn't run out of quota)."""
    global _model
    if _model and _model not in _dead:
        return _model
    for m in candidates():
        if m not in _dead:
            _model = m
            return m
    raise QuotaError("every available Gemini model is out of free quota for now")


# Web searches use the newest Flash models. On the paid plan they include 5,000 free searches a
# month (shared across Gemini 3 and newer); the free plan has no web search on them. The old
# 2.5 Flash models that once allowed free searches are no longer open to new users.
def search_models():
    """The two newest full Flash models this key can use."""
    newest = [m for m in candidates() if "lite" not in m][:2]
    print("  search order:", ", ".join(x.split("/")[-1] for x in newest))
    return newest


# Gemini "thinks" before it answers, and that thinking is billed like written output. Pulling
# event details from a page or checking for a cancellation needs little reasoning, so the site
# asks for the lowest useful setting. GEMINI_THINKING=high (or default) turns it back up.
THINKING = os.environ.get("GEMINI_THINKING", "low").strip().lower()
_no_thinking_cfg = set()  # models that refused the setting: asked again without it


def _thinking(m):
    if THINKING in ("", "default") or m in _no_thinking_cfg:
        return None
    v = _ver(m)
    if v >= 3:
        return {"thinkingLevel": THINKING}
    if v >= 2.5 and THINKING in ("low", "minimal"):
        return {"thinkingBudget": 0 if "flash" in m else 128}
    return None


# ---------------- dashboard switches and monthly budget ----------------
# The admin dashboard saves docs jobs/switches: {"pause": bool, "off": {"recheck": bool, ...},
# "budget": dollars a month (0 = no limit), "resume": "YYYY-MM" (keep going this month anyway)}.
# Before its first Gemini request, each script reads it once. If Gemini is paused for every job,
# switched off for this script, or this month's estimated spend has reached the budget, every
# request raises GeminiError("Paused: ...") at once (no request is sent, nothing is billed), and
# the scripts stop their Gemini steps as they already do when Gemini is unavailable.
DEFAULT_BUDGET = 5.0
JOB = re.sub(r"[^a-z0-9_]", "", os.path.basename(sys.argv[0]).rsplit(".", 1)[0].lower()) or "script"
_GATE = None


def price(m, day):
    """(input, output) dollars per million tokens, from Google's published prices (estimate)."""
    mt = re.search(r"gemini-(\d+(?:\.\d+)?)", m or "")
    v = float(mt.group(1)) if mt else 0
    if v >= 3.6:
        return (0.75, 3.75) if day < "2027-01-01" else (1.5, 7.5)
    if v >= 3.5:
        return (1.5, 9.0)
    if v >= 3:
        return (0.5, 3.0)
    if v >= 2.5:
        return (0.3, 2.5)
    return (1.5, 7.5)


def month_spend(rows, month):
    """Estimated dollars spent this month, from the gem-* usage docs (same sums as the dashboard)."""
    c, searches = 0.0, 0
    for r in rows:
        if not str(r.get("id", "")).startswith("gem-"):
            continue
        for day, models in ((r.get("data") or {}).get("days") or {}).items():
            if not day.startswith(month):
                continue
            for m, u in models.items():
                pi, po = price(m, day)
                c += (u.get("in", 0) * pi + (u.get("out", 0) + u.get("think", 0)) * po) / 1e6
                searches += u.get("searches", 0)
    return c + max(0, searches - 5000) * 0.014


def gate():
    """'' when this script may use Gemini, else the reason it may not (read once per run)."""
    global _GATE
    if _GATE is not None:
        return _GATE
    _GATE = ""
    url, skey = os.environ.get("SUPABASE_URL", "").rstrip("/"), os.environ.get("SUPABASE_SERVICE_KEY", "")
    if not url or not skey:
        return _GATE
    try:
        q = "select=id,data&col=eq.jobs&or=(id.eq.switches,id.like.gem-*)"
        req = urllib.request.Request(f"{url}/rest/v1/docs?{q}", headers={"apikey": skey, "Authorization": f"Bearer {skey}"})
        with urllib.request.urlopen(req, timeout=30) as r:
            rows = json.load(r)
        sw = next((x.get("data") or {} for x in rows if x.get("id") == "switches"), {})
        month = (dt.datetime.now(dt.timezone.utc) + dt.timedelta(hours=1)).strftime("%Y-%m")
        if sw.get("pause"):
            _GATE = "Paused: Gemini is switched off for every job in the dashboard"
        elif (sw.get("off") or {}).get(JOB):
            _GATE = f"Paused: this job ({JOB}) is switched off in the dashboard"
        else:
            budget = float(sw.get("budget", DEFAULT_BUDGET) or 0)
            if budget > 0 and sw.get("resume") != month:
                spent = month_spend(rows, month)
                if spent >= budget:
                    _GATE = f"Paused: this month's Gemini budget (${budget:.2f}) is used up (about ${spent:.2f} so far)"
    except Exception as ex:  # can't read the switches: carry on (Google's own spending cap still applies)
        print(f"Couldn't read the dashboard switches ({ex}); carrying on")
    if _GATE:
        print(_GATE)
    return _GATE


def _gen(m, body):
    """generateContent with the thinking setting; if a model rejects it, ask again without."""
    g = gate()
    if g:
        raise GeminiError(g)
    b = json.loads(json.dumps(body))
    t = _thinking(m)
    if t:
        b["generationConfig"]["thinkingConfig"] = t
    try:
        j = _call("POST", f"/{m}:generateContent", b)
    except GeminiError as ex:
        if t and "HTTP 400" in str(ex) and re.search(r"thinking", str(ex), re.I):
            _no_thinking_cfg.add(m)
            j = _call("POST", f"/{m}:generateContent", body)
        else:
            raise
    _note(m, j, bool(body.get("tools")))
    return j


# ---------------- usage record for the admin dashboard ("Gemini spend") ----------------
# Every answer says how many tokens it used. We add them up per model and, when the script
# ends, save them in docs jobs/gem-<script> (last 45 days). The dashboard turns them into an
# estimated cost with Google's published prices. Nothing about the events is stored here.
USAGE = {}


def _note(m, j, search):
    try:
        u = j.get("usageMetadata") or {}
        d = USAGE.setdefault(m.split("/")[-1], {"calls": 0, "in": 0, "out": 0, "think": 0, "searches": 0})
        d["calls"] += 1
        d["in"] += int(u.get("promptTokenCount") or 0)
        d["out"] += int(u.get("candidatesTokenCount") or 0)
        d["think"] += int(u.get("thoughtsTokenCount") or 0)
        if search:
            g = ((j.get("candidates") or [{}])[0].get("groundingMetadata") or {})
            d["searches"] += len(g.get("webSearchQueries") or [])
    except Exception:
        pass


def save_usage(job=None):
    url, skey = os.environ.get("SUPABASE_URL", "").rstrip("/"), os.environ.get("SUPABASE_SERVICE_KEY", "")
    if not USAGE or not url or not skey or "--dry-run" in sys.argv:
        return
    job = job or os.path.basename(sys.argv[0]).rsplit(".", 1)[0] or "script"
    doc_id = "gem-" + re.sub(r"[^a-z0-9_]", "", job.lower())[:30]
    h = {"apikey": skey, "Authorization": f"Bearer {skey}", "Content-Type": "application/json"}
    try:
        req = urllib.request.Request(f"{url}/rest/v1/docs?select=data&col=eq.jobs&id=eq.{doc_id}", headers=h)
        with urllib.request.urlopen(req, timeout=30) as r:
            rows = json.load(r)
        days = (rows[0]["data"] if rows else {}).get("days", {})
        today = (dt.datetime.now(dt.timezone.utc) + dt.timedelta(hours=1)).date().isoformat()  # Lagos day
        day = days.setdefault(today, {})
        for m, d in USAGE.items():
            t = day.setdefault(m, {"calls": 0, "in": 0, "out": 0, "think": 0, "searches": 0})
            for k, v in d.items():
                t[k] = t.get(k, 0) + v
        days = {k: days[k] for k in sorted(days)[-45:]}
        body = json.dumps([{"col": "jobs", "id": doc_id, "data": {"days": days, "job": job}}]).encode()
        req = urllib.request.Request(f"{url}/rest/v1/docs?on_conflict=col,id", data=body, method="POST",
                                     headers=dict(h, Prefer="resolution=merge-duplicates,return=minimal"))
        urllib.request.urlopen(req, timeout=30).read()
        tot = sum(d["calls"] for d in USAGE.values())
        print(f"Gemini usage saved for the dashboard: {tot} requests, "
              f"{sum(d['in'] for d in USAGE.values())} in / {sum(d['out'] + d['think'] for d in USAGE.values())} out tokens")
    except Exception as ex:
        print(f"Couldn't save Gemini usage: {ex}")


atexit.register(save_usage)


def ask(prompt, search=False, temperature=0.2, models=None):
    """Returns (text, sources). sources = [{'title': domain, 'uri': grounding link}].
    models: try only these (in order), without affecting the shared model choice."""
    body = {"contents": [{"role": "user", "parts": [{"text": prompt}]}],
            "generationConfig": {"temperature": temperature}}
    if search:
        body["tools"] = [{"google_search": {}}]
    if models:
        last = None
        for m in models:
            try:
                j = _gen(m, body)
                break
            except GeminiError as ex:  # quota, slow-down or "not available on this plan": try the next one
                last = ex
                QUOTA_LOG.append(f"{m.split('/')[-1]}{' + Google Search' if search else ''}: {ex}")
        else:
            raise QuotaError(f"no listed model could answer ({last})")
    else:
      while True:
        m = model()
        try:
            j = _gen(m, body)
            break
        except (QuotaError, SlowError) as ex:
            _dead.add(m)
            QUOTA_LOG.append(f"{m.split('/')[-1]}{' + Google Search' if search else ''}: {ex}")
            continue
    cands = j.get("candidates") or []
    if not cands:
        raise GeminiError("Empty answer: " + json.dumps(j.get("promptFeedback", {}))[:200])
    c = cands[0]
    text = "".join(p.get("text", "") for p in (c.get("content") or {}).get("parts", []))
    srcs = []
    for ch in (c.get("groundingMetadata") or {}).get("groundingChunks", []) or []:
        w = ch.get("web") or {}
        if w.get("uri"):
            srcs.append({"title": (w.get("title") or "").lower(), "uri": w["uri"]})
    return text, srcs


_resolved = {}


def real_url(uri):
    """Grounding links are Google redirects; follow one hop to the real page address."""
    if uri in _resolved:
        return _resolved[uri]
    out = ""
    if "grounding-api-redirect" not in uri:
        out = uri
    else:
        class NoRedirect(urllib.request.HTTPRedirectHandler):
            def redirect_request(self, *a, **k):
                return None
        op = urllib.request.build_opener(NoRedirect)
        try:
            op.open(urllib.request.Request(uri, method="HEAD", headers={"User-Agent": UA}), timeout=20)
        except urllib.error.HTTPError as e:
            out = e.headers.get("Location", "") if e.code in (301, 302, 303, 307, 308) else ""
        except Exception:
            out = ""
    if out and not out.startswith("https://"):
        out = ""
    _resolved[uri] = out
    return out


def domain(u):
    try:
        h = urllib.parse.urlparse(u if "://" in u else "https://" + u).hostname or ""
    except Exception:
        return ""
    return h.lower().removeprefix("www.")


def parse_json(text):
    """Pull the first JSON array or object out of a model answer (handles ```json fences)."""
    t = re.sub(r"^```(?:json)?|```$", "", text.strip(), flags=re.M).strip()
    for opener, closer in (("[", "]"), ("{", "}")):
        i = t.find(opener)
        j = t.rfind(closer)
        if i != -1 and j > i:
            chunk = t[i:j + 1]
            try:
                return json.loads(chunk)
            except Exception:
                try:
                    return json.loads(re.sub(r",\s*([}\]])", r"\1", chunk))
                except Exception:
                    continue
    return None
