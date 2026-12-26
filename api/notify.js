/*
 * Admin alerts on Telegram: /api/notify/
 *
 * A Supabase "database webhook" on public.docs (Insert + Update) calls this with the header
 * x-notify-secret. It compares the document's items with the previous version, keeps only the
 * items that are new (visitor reports, the daily check's changes, ticket links found, new events,
 * messages) and sends the admin one Telegram message with an "Open Review" button.
 * Between 22:00 and 07:00 Lagos time the message arrives silently (no sound), to read in the morning.
 *
 * Setup page (open in your own browser): /api/notify/?setup=<NOTIFY_SECRET>
 *   - shows who has messaged the bot, with their chat id (to put in TELEGRAM_CHAT_ID)
 *   - once TELEGRAM_CHAT_ID is set, sends a test message
 *
 * Vercel environment variables: TELEGRAM_BOT_TOKEN, TELEGRAM_CHAT_ID, NOTIFY_SECRET
 * Optional NOTIFY_SKIP: comma list of alert types to leave out: report, check, link, event, sweep, message
 * Nothing is stored here; the token and secret never leave Vercel.
 */
const crypto = require("crypto");
const GH = require("./_gh.js");

const SITE = "https://naijaouting-ng.vercel.app";
const REVIEW = SITE + "/events/#rev=1";
const COLS = new Set(["corrections", "submissions", "messages"]);
/* public project address and public (anon) key, the same ones the site itself uses: enough to read
   the admin's "pause alerts" switch (docs overrides/notify), which anyone may read but only the admin can change */
const SB_URL = "https://fcdebtyopthaikonnfsd.supabase.co";
const SB_ANON = process.env.SUPABASE_ANON_KEY || "";
const SYSTEM_IDS = new Set(["autocheck", "linkfind", "sweep", "import"]);
const ST = { ok: "still on", cancelled: "cancelled", postponed: "postponed", venue: "venue changed", soldout: "sold out",
  moved: "moved", time: "time changed", date: "date changed", relocated: "moved to a new venue" };

const esc = s => String(s == null ? "" : s).replace(/[&<>]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" }[c]));
const cut = (s, n) => { s = String(s == null ? "" : s).replace(/\s+/g, " ").trim(); return s.length > n ? s.slice(0, n - 1) + "…" : s; };
const host = u => { try { return new URL(u).hostname.replace(/^www\./, ""); } catch (e) { return ""; } };
const skip = () => new Set(String(process.env.NOTIFY_SKIP || "").toLowerCase().split(/[\s,]+/).filter(Boolean));

function same(a, b) {
  const x = Buffer.from(String(a || "").trim()), y = Buffer.from(String(b || "").trim());
  return x.length > 0 && x.length === y.length && crypto.timingSafeEqual(x, y);
}

function night() { const h = (new Date().getUTCHours() + 1) % 24; return h >= 22 || h < 7; }

async function tg(method, body) {
  const r = await fetch(`https://api.telegram.org/bot${process.env.TELEGRAM_BOT_TOKEN}/${method}`, {
    method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body || {})
  });
  return r.json().catch(() => ({ ok: false }));
}

function newItems(rec, old) {
  const now = (rec && rec.data && Array.isArray(rec.data.items)) ? rec.data.items : [];
  const before = new Set(((old && old.data && Array.isArray(old.data.items)) ? old.data.items : []).map(x => x && x.iid));
  return now.filter(x => x && x.iid && !before.has(x.iid));
}

/* one line per new item: [type, text] */
function describe(col, id, x) {
  const nm = "<b>" + esc(cut(x.name || x.title || "an event", 80)) + "</b>";
  if (col === "corrections") {
    if (x.by === "check") {
      const st = ST[x.st] || cut(x.st || "changed", 30);
      return ["check", x.applied
        ? "🔄 Daily check marked " + nm + " as <b>" + esc(st) + "</b>. It's already on the site: Undo in Review if it's wrong."
        : "🔎 Daily check thinks " + nm + " is <b>" + esc(st) + "</b>. Please confirm." + (host(x.url) ? " (" + esc(host(x.url)) + ")" : "")];
    }
    if (x.kind === "link" || x.by === "links") return ["link", "🔗 Ticket link found for " + nm + " on " + esc(host(x.url) || "a ticket site") + "."];
    if (x.kind === "claim") return ["report", "🙋 " + esc(cut(x.org || "Someone", 60)) + " says " + nm + " is their event. Please confirm."];
    if (x.kind === "orgver") return ["report", "🏅 " + esc(cut(x.org || "An organiser", 60)) + " asks for the Verified organiser badge."];
    if (x.kind === "orgedit") return ["report", "✏️ " + esc(cut(x.org || "An organiser", 60)) + " asks to change " + nm + ": " + esc(cut(String(x.note || "").replace(/^Organiser change\.\s*/, ""), 180))];
    if (x.kind === "scam") return ["report", "🚩 Scam report on " + nm + ": " + esc(cut(x.note, 180))];
    if (x.kind === "status") return ["report", "⚠️ A visitor says " + nm + ": <b>" + esc(cut(String(x.note || "").replace(/^Status report:\s*/i, ""), 60)) + "</b>"];
    return ["report", "✏️ Correction for " + nm + ": " + esc(cut(x.note, 180))];
  }
  if (col === "submissions") {
    if (id === "sweep" || x.src === "sweep") return ["sweep", nm];
    const when = x.s ? " · " + esc(x.s) : "", where = x.city ? " · " + esc(cut(x.city, 30)) : "";
    return ["event", "🆕 New event sent in: " + nm + when + where];
  }
  if (col === "messages") return ["message", "✉️ Message from " + esc(cut(x.name || "a visitor", 40)) + (x.topic ? " (" + esc(cut(x.topic, 30)) + ")" : "") + ": " + esc(cut(x.msg, 200))];
  return null;
}

function compose(col, id, items) {
  const off = skip(), rows = items.map(x => describe(col, id, x)).filter(r => r && !off.has(r[0]));
  if (!rows.length) return "";
  const sweep = rows.filter(r => r[0] === "sweep"), other = rows.filter(r => r[0] !== "sweep");
  const out = other.slice(0, 5).map(r => r[1]);
  if (other.length > 5) out.push("…and " + (other.length - 5) + " more.");
  if (sweep.length) out.push("🗂 The event sweep added <b>" + sweep.length + "</b> event" + (sweep.length === 1 ? "" : "s") + " to Review" +
    (sweep.length <= 3 ? ": " + sweep.map(r => r[1]).join(", ") : "") + ".");
  return out.join("\n\n");
}

async function paused() {
  try {
    let key = SB_ANON;
    if (!key) {  // fall back to the key published in the site's own config file
      const t = await fetch(SITE + "/js/config.js").then(r => r.text());
      const m = t.match(/supabaseAnonKey\s*:\s*"([^"]+)"/); key = m ? m[1] : "";
    }
    if (!key) return false;
    const r = await fetch(SB_URL + "/rest/v1/docs?select=data&col=eq.overrides&id=eq.notify", { headers: { apikey: key, Authorization: "Bearer " + key } });
    const rows = await r.json();
    return !!(Array.isArray(rows) && rows[0] && rows[0].data && rows[0].data.pause);
  } catch (e) { return false; }  // can't tell: alert as normal
}

async function anonKey() {
  if (SB_ANON) return SB_ANON;
  try { const t = await fetch(SITE + "/js/config.js").then(r => r.text()); const m = t.match(/supabaseAnonKey\s*:\s*"([^"]+)"/); return m ? m[1] : ""; }
  catch (e) { return ""; }
}

/* is the person calling signed in as an admin? (their own Supabase sign-in token, checked against the admins table) */
async function isAdmin(req) {
  const jwt = String(req.headers.authorization || "").replace(/^Bearer\s+/i, "");
  if (!jwt) return false;
  const key = await anonKey(); if (!key) return false;
  try {
    const u = await fetch(SB_URL + "/auth/v1/user", { headers: { apikey: key, Authorization: "Bearer " + jwt } }).then(r => r.ok ? r.json() : null);
    if (!u || !u.id || u.is_anonymous) return false;
    const rows = await fetch(SB_URL + "/rest/v1/admins?select=user_id&user_id=eq." + encodeURIComponent(u.id), { headers: { apikey: key, Authorization: "Bearer " + jwt } }).then(r => r.ok ? r.json() : []);
    return Array.isArray(rows) && rows.some(x => x.user_id === u.id);
  } catch (e) { return false; }
}

async function send(text, opts) {
  return tg("sendMessage", Object.assign({
    chat_id: process.env.TELEGRAM_CHAT_ID, text, parse_mode: "HTML", disable_web_page_preview: true,
    disable_notification: night(), reply_markup: { inline_keyboard: [[{ text: "Open Review", url: REVIEW }]] }
  }, opts || {}));
}

function page(res, code, title, body) {
  res.status(code).setHeader("Content-Type", "text/html; charset=utf-8");
  res.setHeader("Cache-Control", "no-store");
  res.setHeader("X-Robots-Tag", "noindex");
  res.send(`<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(title)}</title>` +
    `<body style="font:16px/1.55 system-ui,sans-serif;max-width:640px;margin:32px auto;padding:0 18px;color:#14201a"><h1 style="font-size:22px">${esc(title)}</h1>${body}</body>`);
}

async function setup(req, res) {
  if (!process.env.NOTIFY_SECRET || !same(req.query.setup, process.env.NOTIFY_SECRET))
    return page(res, 401, "Not allowed", "<p>This link needs the secret phrase you saved as NOTIFY_SECRET in Vercel.</p>");
  if (!process.env.TELEGRAM_BOT_TOKEN)
    return page(res, 200, "Almost there", "<p>Add <b>TELEGRAM_BOT_TOKEN</b> in Vercel → Settings → Environment Variables, redeploy, then open this page again.</p>");
  const me = await tg("getMe");
  if (!me.ok) return page(res, 200, "The bot token didn't work", "<p>Telegram didn't accept the token. Copy it again from @BotFather into TELEGRAM_BOT_TOKEN, redeploy, and reload this page.</p>");
  let html = `<p>Your bot: <b>@${esc(me.result.username)}</b></p>`;
  if (process.env.TELEGRAM_CHAT_ID) {
    const r = await send("✅ <b>NaijaOuting alerts are connected.</b>\nYou'll get a message here when a visitor reports a change, the daily check changes an event, or something new waits in Review." +
      (night() ? "\n\n(Between 22:00 and 07:00 these arrive silently.)" : ""));
    html += r.ok ? "<p style=\"color:#0E6B45\"><b>Test message sent.</b> Check Telegram. Alerts are on.</p>"
      : `<p style="color:#9B2A17"><b>The test message didn't send:</b> ${esc(r.description || "unknown reason")}. Check TELEGRAM_CHAT_ID, and that you've sent the bot a message.</p>`;
    return page(res, 200, "Telegram alerts", html);
  }
  const up = await tg("getUpdates", { limit: 50, allowed_updates: ["message"] });
  const seen = new Map();
  ((up.ok && up.result) || []).forEach(u => { const c = u.message && u.message.chat; if (c && c.type === "private") seen.set(c.id, c); });
  html += seen.size
    ? "<p>People who have messaged your bot. Find yourself and copy your <b>chat id</b>:</p><ul>" +
      [...seen.values()].map(c => `<li>${esc([c.first_name, c.last_name].filter(Boolean).join(" "))}${c.username ? " (@" + esc(c.username) + ")" : ""}: chat id <b><code>${esc(c.id)}</code></b></li>`).join("") +
      "</ul><p>Save it in Vercel as <b>TELEGRAM_CHAT_ID</b>, redeploy, then reload this page to get a test message.</p>"
    : `<p>No messages yet. Open Telegram, find <b>@${esc(me.result.username)}</b>, press Start or send "hi", then reload this page.</p>`;
  return page(res, 200, "Telegram alerts: find your chat id", html);
}

module.exports = async (req, res) => {
  const q = req.query || {};
  if (req.method === "GET" && q.setup !== undefined) return setup(req, res);
  res.setHeader("Cache-Control", "no-store");
  /* dashboard button: "Publish now" and friends. Only for a signed-in admin. */
  if (q.kick !== undefined) {
    if (req.method !== "POST") return res.status(405).json({ ok: false, why: "Use POST" });
    const find = q.kick === "search", file = find ? "sweep.yml" : GH.KICK[String(q.kick)];
    if (!file) return res.status(400).json({ ok: false, why: "unknown job" });
    if (!(await isAdmin(req))) return res.status(401).json({ ok: false, why: "sign in as admin first" });
    return res.status(200).json(find ? await GH.search(q) : await GH.kick(file));
  }
  /* Supabase timer, every 15 minutes: start any job GitHub's own timer has missed */
  if (q.tick !== undefined) {
    if (req.method !== "POST") return res.status(405).json({ ok: false, why: "Use POST" });
    if (!process.env.NOTIFY_SECRET || !same(req.headers["x-notify-secret"], process.env.NOTIFY_SECRET))
      return res.status(401).json({ ok: false, why: "wrong or missing secret" });
    return res.status(200).json(await GH.tick());
  }
  if (req.method !== "POST") return res.status(405).send("Use POST");
  if (!process.env.NOTIFY_SECRET || !same(req.headers["x-notify-secret"], process.env.NOTIFY_SECRET))
    return res.status(401).json({ ok: false, why: "wrong or missing secret" });
  let p = req.body;
  if (typeof p === "string") { try { p = JSON.parse(p); } catch (e) { p = null; } }
  if (!p || p.table !== "docs" || !["INSERT", "UPDATE"].includes(p.type)) return res.status(200).json({ ok: true, sent: 0, why: "not a docs change" });
  const rec = p.record || {}, col = rec.col, id = rec.id;
  /* an event was added or changed on the site: rebuild the landing data and event pages now, not at the next timer */
  if (col === "events" || (col === "overrides" && id !== "notify")) {
    const k = GH.token() ? await GH.kick("landing-data.yml").catch(e => ({ ok: false, why: String(e) })) : { ok: false, why: "no GitHub token" };
    return res.status(200).json({ ok: true, sent: 0, publish: k });
  }
  if (!COLS.has(col)) return res.status(200).json({ ok: true, sent: 0, why: "not a review collection" });
  const items = newItems(rec, p.type === "UPDATE" ? p.old_record : null);
  let text = items.length ? compose(col, id, items) : "";
  /* one visitor sending a lot (spam?): after their 3rd waiting item, only alert at 5, 10, 20 and 30 */
  const total = (rec.data && Array.isArray(rec.data.items)) ? rec.data.items.length : 0;
  if (text && !SYSTEM_IDS.has(id) && total > 3) {
    if (![5, 10, 20, 30].includes(total)) return res.status(200).json({ ok: true, sent: 0, why: "same visitor, held back" });
    text = "👀 <b>One visitor now has " + total + " items waiting.</b> Could be spam: check them in Review.\n\n" + text;
  }
  if (!text) return res.status(200).json({ ok: true, sent: 0, why: "nothing new" });
  if (!process.env.TELEGRAM_BOT_TOKEN || !process.env.TELEGRAM_CHAT_ID) return res.status(200).json({ ok: false, why: "Telegram not set up" });
  if (await paused()) return res.status(200).json({ ok: true, sent: 0, why: "alerts paused in the dashboard" });
  const r = await send(text);
  return res.status(200).json({ ok: !!r.ok, sent: r.ok ? 1 : 0, why: r.ok ? "" : r.description || "" });
};

/* exported for tests */
module.exports._t = { newItems, compose, describe };
