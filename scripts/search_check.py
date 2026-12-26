"""
Search check: asks Gemini the same event question in a few ways and prints what Google Search really returned
(searches run, pages listed), so a silent "no pages" fault can be found quickly. Saves nothing to the site.
Run from Actions > Monday event sweep > part = check.
"""
import datetime as dt
import json
import gemini
import smart_sweep as sw

TODAY = dt.date.today()
S, E = max(TODAY, dt.date(2027, 1, 2)), TODAY + dt.timedelta(days=45)
PROSE = (f"Today is {TODAY}. Search Google for public events in Lagos, Nigeria between {S} and {E}: concerts, festivals, "
         "theatre, exhibitions, conferences, expos. Run several different searches. List each event on its own line with "
         "its name, date, venue and price if published, and cite the page each one came from.")
JSONP = sw.PROMPT.format(today=TODAY, start=S, end=E, region="Lagos", cats="Music, Festivals & Carnivals, Expos & Trade Fairs",
                         allcats=" | ".join(sw.CATS))


def one(label, m, prompt, think):
    body = {"contents": [{"role": "user", "parts": [{"text": prompt}]}], "tools": [{"google_search": {}}],
            "generationConfig": {"temperature": 0.2}}
    if think:
        body["generationConfig"]["thinkingConfig"] = {"thinkingLevel": think}
    try:
        j = gemini._call("POST", f"/{m}:generateContent", body, timeout=170)
    except gemini.GeminiError as ex:
        print(f"[{label}] {m} ERROR {str(ex)[:200]}")
        return
    gemini._note(m, j, True)
    c = (j.get("candidates") or [{}])[0]
    g = c.get("groundingMetadata") or {}
    text = "".join(p.get("text", "") for p in (c.get("content") or {}).get("parts", []))
    ch = [x.get("web", {}).get("title", "?") for x in g.get("groundingChunks") or []]
    u = j.get("usageMetadata") or {}
    print(f"\n[{label}] {m.split('/')[-1]} thinking={think or 'default'}: {len(g.get('webSearchQueries') or [])} searches, "
          f"{len(ch)} pages, {u.get('candidatesTokenCount')} out, {u.get('thoughtsTokenCount')} thinking, finish {c.get('finishReason')}")
    print("  metadata keys:", sorted(g), "| queries:", (g.get("webSearchQueries") or [])[:6])
    print("  pages:", ch[:20])
    print("  text:", json.dumps(text[:700]))


if __name__ == "__main__":
    g = gemini.gate()
    if not g:
        m = gemini.candidates()[0]
        one("data only, as now", m, JSONP, "low")
        one("data only, more thinking", m, JSONP, "medium")
        one("plain list", m, PROSE, "low")
        one("plain list, more thinking", m, PROSE, "medium")
