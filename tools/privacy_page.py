"""Makes privacy/index.html (the plain page Google and other services link to) from the
wording in events/index.html (privacyView), so both always say the same thing.
Run it again after changing that wording:  python3 tools/privacy_page.py   (needs Playwright)"""
import asyncio, pathlib, re
from playwright.async_api import async_playwright
ROOT = pathlib.Path(__file__).resolve().parent.parent
SITE = "https://naijaouting-ng.vercel.app"

async def body():
    async with async_playwright() as p:
        b = await p.chromium.launch(); pg = await b.new_page()
        await pg.goto((ROOT / "events/index.html").as_uri()); await pg.wait_for_timeout(1500)
        r = await pg.evaluate("()=>{window.NO_CONFIG=Object.assign({},window.NO_CONFIG,{accounts:true});const d=document.createElement('div');d.innerHTML=privacyView();return [d.querySelector('.prose').innerHTML,(d.innerText.match(/Last updated[^.]*\\./)||[''])[0]]}")
        await b.close(); return r

html, upd = asyncio.run(body())
html = re.sub(r'<(button|a)[^>]*data-a="contact"[^>]*>(.*?)</\1>', r'<a href="/events/#v=contact">\2</a>', html, flags=re.S)
html = re.sub(r'<(button|a)[^>]*data-a="go"[^>]*data-v="(\w+)"[^>]*>(.*?)</\1>', r'<a href="/events/#v=\2">\3</a>', html, flags=re.S)
html = re.sub(r'<button[^>]*>(.*?)</button>', r'\1', html, flags=re.S)
assert "If you sign in" in html and "Terms of use" in html and upd
(ROOT / "privacy").mkdir(exist_ok=True)
(ROOT / "privacy/index.html").write_text(f'''<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="color-scheme" content="only light">
<title>Privacy and terms | NaijaOuting</title>
<meta name="description" content="What NaijaOuting keeps, why, where it is stored, and how to see or delete it.">
<link rel="canonical" href="{SITE}/privacy/"><meta name="theme-color" content="#0B6B4C">
<link rel="stylesheet" href="/fonts/type-v2.css"><style>
*{{box-sizing:border-box}}html{{-webkit-text-size-adjust:100%}}body{{margin:0;background:#fff;color:#141614;font:16px/1.65 'Plus Jakarta Sans','Noto Sans',system-ui,-apple-system,'Segoe UI',Roboto,sans-serif}}
main{{max-width:680px;margin:0 auto;padding:16px 18px 56px}}a{{color:#0B6B4C}}a:focus-visible{{outline:2.5px solid #0B6B4C;outline-offset:3px;border-radius:4px}}
.top{{display:inline-block;padding:10px 0 18px;font-weight:600;font-size:14px;text-decoration:none}}
h1{{margin:0;font:700 clamp(27px,7vw,36px)/1.15 'Space Grotesk','Plus Jakarta Sans',system-ui,sans-serif;letter-spacing:-.02em}}.up{{margin:8px 0 0;color:#5A605C;font-size:14.5px}}
h2{{margin:32px 0 6px!important;font:700 20px/1.3 'Space Grotesk','Plus Jakarta Sans',system-ui,sans-serif}}p{{margin:0 0 12px}}ul{{margin:0 0 12px;padding-left:20px}}li{{margin:0 0 6px}}
footer{{margin-top:36px;padding-top:18px;border-top:1px solid #E4E2DC;display:flex;flex-wrap:wrap;gap:8px 20px;font-size:14px}}</style></head>
<body><main><a class="top" href="/">← NaijaOuting home</a>
<h1>Privacy and terms</h1><p class="up">{upd} NaijaOuting is a free guide to events and places in Nigeria.</p>
{html}
<footer><a href="/">Home</a><a href="/events/">Events</a><a href="/events/#v=contact">Contact us</a></footer>
</main></body></html>
''')
print("privacy/index.html written")
