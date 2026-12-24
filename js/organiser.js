/*
 * NaijaOuting organiser page ("My events"), part of the visitor account.
 * Loaded by js/account.js only when a signed-in person opens it or claims an event.
 *
 * What an organiser can do: see their events with views and ticket clicks, ask for a change,
 * claim an event that is already listed, and ask for the Verified organiser badge.
 * Nothing here changes the site by itself: every request goes to the admin's Review queue
 * (docs "corrections/<their id>", kinds claim, orgedit and orgver).
 * Which events are theirs comes from "outcomes/<their id>", which only an admin can write.
 */
(function () {
  "use strict";
  var A = window.ACCT; if (!A || A.org) return;
  var O = A.org = { load: load, view: view, act: act, claim: claim, owns: owns };
  var out = null, wait = [], pend = [], stats = null, ver = null, loading = false, editing = false;
  function e(s) { return esc(s == null ? "" : String(s)); }
  function prof() { return (A.doc && A.doc.org) || null; }
  function fmt(n) { return Number(n || 0).toLocaleString("en-NG"); }
  function st(id) { return document.getElementById(id); }

  var css = document.createElement("style");
  css.textContent = [
    ".ogst{display:grid;grid-template-columns:repeat(3,1fr);gap:10px;margin-top:14px}",
    ".ogst>div{padding:14px;border-radius:16px;background:var(--pn);border:1px solid var(--ln)}.ogst b{display:block;font:700 22px var(--font-numbers,var(--fb));letter-spacing:-.01em}.ogst span{font-size:12.5px;color:var(--mu)}",
    ".ogh{display:flex;align-items:flex-start;gap:12px}.ogh .grow{flex:1;min-width:0}.ogh h2{overflow-wrap:anywhere}.ogh:has(+.oge){margin-bottom:12px}",
    ".ogv{display:inline-flex;align-items:center;gap:5px;margin-top:6px;padding:3px 10px;border-radius:999px;font:600 12px var(--fb);background:color-mix(in srgb,var(--ac) 12%,var(--pn));color:var(--ac)}.ogv.w{background:var(--pn3,var(--ln));color:var(--tx)}",
    ".oge{display:grid;grid-template-columns:64px 1fr;gap:4px 14px;padding:14px 0;border-top:1px solid var(--ln)}.oge:first-of-type{border-top:0}",
    ".oge .im{grid-row:1/3;width:64px;height:80px;border-radius:12px;object-fit:cover;background:var(--pn2);display:grid;place-items:center;color:var(--ac)}",
    ".oge .tt{min-width:0}.oge .tt b{display:block;font-size:15px;line-height:1.3;overflow-wrap:anywhere}.oge .tt .sm{display:block;margin:2px 0 6px}",
    ".oge .nums{display:flex;flex-wrap:wrap;gap:4px 14px;margin-top:6px;font-size:13px;color:var(--mu)}.oge .nums b{display:inline;font-size:13px;color:var(--tx)}",
    ".oge .bt{display:flex;flex-wrap:wrap;gap:8px;margin-top:8px}.oge .bt .btn{min-height:38px;padding:0 14px;font-size:13.5px}",
    ".ogf label{display:block;margin:0 0 12px;font-size:13.5px;font-weight:600}.ogf input,.ogf textarea,.ogf select{display:block;width:100%;box-sizing:border-box;margin-top:5px;min-height:44px;border-radius:12px;border:1px solid var(--ln2,var(--ln));background:var(--bg);color:var(--tx);padding:10px 12px;font:400 16px var(--fb)}.ogf input,.ogf select{min-width:0;max-width:100%}.ogf .two{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:0 12px}.ogf .two label{min-width:0}.ogf input[type=date]{padding:10px 8px;font-size:15px}.ogf .sm{font-weight:400}",
    "#ogm .box{max-width:520px}",
    "@media (max-width:420px){.ogst{gap:8px}.ogst>div{padding:12px 10px}.ogst b{font-size:19px}.ogst span{font-size:11.5px}}"
  ].join("\n");
  document.head.appendChild(css);

  /* ---------- data ---------- */
  function get(path) { return DB.doc(path).get().then(function (s) { return s.exists ? s.data() : null; }).catch(function () { return null; }); }
  function load() {
    if (!A.user || !DB || loading) return Promise.resolve();
    loading = true; var uid = A.user.id;
    return Promise.all([get("outcomes/" + uid), get("corrections/" + uid), get("submissions/" + uid),
      window.NO_SB.rpc("my_event_stats").then(function (r) { return r && !r.error ? r.data || [] : null; }, function () { return null; })
    ]).then(function (r) {
      out = ((r[0] && r[0].items) || []); ver = (r[0] && r[0].ver) || null;
      wait = ((r[1] && r[1].items) || []).filter(function (x) { return /^(claim|orgedit|orgver)$/.test(x.kind || ""); });
      pend = ((r[2] && r[2].items) || []);
      stats = r[3] ? r[3].reduce(function (m, x) { m[x.ev] = { v: +x.views || 0, t: +x.clicks || 0 }; return m; }, {}) : null;
      loading = false; if (S.view === "account" && A.tab === "org") render();
    }, function () { loading = false; if (out === null) out = []; });
  }
  /* the events an admin confirmed as this person's: approved submissions and confirmed claims */
  function mine() {
    var seen = {};
    return (out || []).filter(function (x) { return x.st === "approved" && x.k !== "chg" && x.k !== "ver"; }).map(function (x) {
      var L = all().filter(function (v) { return !v.pend; });
      var v = (x.ev && L.find(function (y) { return y.id === x.ev; })) || (x.sl && L.find(function (y) { return evSlug(y) === x.sl; })) || (!x.ev && L.find(function (y) { return y.name === x.n; })) || null;
      return { o: x, v: v, key: x.ev || x.sl || x.n };
    }).filter(function (m) { if (seen[m.key]) return false; seen[m.key] = 1; return true; });
  }
  function owns(id) { return mine().some(function (m) { return m.v && m.v.id === id; }); }
  function waiting(kind, id) { return wait.some(function (w) { return w.kind === kind && (!id || w.eid === id); }); }

  /* ---------- page ---------- */
  var FMSG = '<p class="acerr" data-oger role="alert" hidden></p>';
  function profForm(p) {
    p = p || {};
    return '<form class="ogf" data-ogform="prof"><label>Organisation or organiser name<input name="n" maxlength="80" required value="' + e(p.n) + '" autocomplete="organization"></label>' +
      '<label>Website or Instagram page<input name="l" type="url" maxlength="200" placeholder="https://" value="' + e(p.l) + '"></label>' +
      '<label>WhatsApp number or email <span class="sm">Only our team sees this, to check requests with you</span><input name="c" maxlength="120" value="' + e(p.c) + '"></label>' + FMSG +
      '<div class="act"><button class="btn p">' + (p.n ? "Save details" : "Open my organiser page") + '</button>' + (p.n ? '<button class="btn g" type="button" data-a="acctogx">Cancel</button>' : "") + '</div></form>';
  }
  function row(m) {
    var v = m.v, x = m.o, im = v && safeImg(v.img), s = stats && (stats[x.ev || ""] || stats[x.sl || ""]), sx = v && stOf(v), ended = !v || (v.e || v.s) < TODAY;
    var chip = ended ? '<span class="acst">' + (x.s && x.s >= TODAY ? "Not listed now" : "Ended") + '</span>' : sx && sx.st !== "ok" && STX[sx.st] ? '<span class="acst no">' + STX[sx.st][0] + '</span>' : '<span class="acst ok">Live</span>';
    return '<div class="oge">' + (im ? '<img class="im" src="' + e(im) + '" alt="" loading="lazy">' : '<span class="im">' + A.ic(MI.events, 24) + '</span>') +
      '<div class="tt"><b>' + e(v ? v.name : x.n) + '</b><span class="sm">' + (v ? fd(v.s, v.e) + " · " + e(v.venue || v.city) : x.s ? fd(x.s, x.s) : "") + '</span>' + chip +
      (v && waiting("orgedit", v.id) ? ' <span class="acst">Change being checked</span>' : "") +
      (s ? '<div class="nums"><span><b>' + fmt(s.v) + '</b> view' + (s.v === 1 ? "" : "s") + '</span><span><b>' + fmt(s.t) + '</b> ticket click' + (s.t === 1 ? "" : "s") + '</span></div>' : "") + '</div>' +
      (ended ? "" : '<div class="bt"><button class="btn" type="button" data-a="acctogopen" data-id="' + e(v.id) + '">View</button><button class="btn" type="button" data-a="acctogedit" data-id="' + e(v.id) + '">Request a change</button><button class="btn g" type="button" data-a="acctoglink" data-id="' + e(v.id) + '">Copy link</button></div>') + '</div>';
  }
  function view() {
    var p = prof();
    if (!p) return '<div class="accard"><h2>Do you organise events?</h2><p class="sm">Set this up once to see how your events are doing and ask for changes. It’s free.</p>' + profForm() + '</div>';
    if (out === null) { load(); return '<div class="accard"><p class="sm" role="status">Loading your events…</p></div>'; }
    var M = mine(), live = M.filter(function (m) { return m.v && (m.v.e || m.v.s) >= TODAY; }).sort(function (a, b) { return a.v.s < b.v.s ? -1 : 1; }),
      past = M.filter(function (m) { return live.indexOf(m) < 0; }), claims = wait.filter(function (w) { return w.kind === "claim"; });
    var tv = 0, tt = 0; if (stats) Object.keys(stats).forEach(function (k) { tv += stats[k].v; tt += stats[k].t; });
    var vchip = ver ? '<span class="ogv">✓ Verified organiser</span>' : waiting("orgver") ? '<span class="ogv w">Badge request being checked</span>' : "";
    return '<div class="accard">' + (editing ? '<h2>Organiser details</h2>' + profForm(p) :
      '<div class="ogh"><div class="grow"><h2>' + e(p.n) + '</h2>' + (p.l ? '<p class="sm" style="margin:0;overflow-wrap:anywhere">' + e(p.l.replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, "")) + '</p>' : "") + vchip + '</div><button class="btn g" type="button" data-a="acctogprof">Edit</button></div>') + '</div>' +
      '<div class="ogst"><div><b>' + fmt(live.length) + '</b><span>Live event' + (live.length === 1 ? "" : "s") + '</span></div><div><b>' + (stats ? fmt(tv) : "–") + '</b><span>Views</span></div><div><b>' + (stats ? fmt(tt) : "–") + '</b><span>Ticket clicks</span></div></div>' +
      '<div class="accard"><div class="ogh"><div class="grow"><h2>Your events</h2></div><button class="btn p" type="button" data-a="submit">Add event</button></div>' +
      (live.length ? live.map(row).join("") : '<p class="sm">No live events yet. Add one, or open an event that’s already on NaijaOuting and tap <b>This is my event</b>.</p>') + '</div>' +
      (pend.length || claims.length ? '<div class="accard"><h2>Waiting for us</h2>' +
        pend.map(function (x) { return '<div class="acsub"><div class="grow"><b>' + e(x.name) + '</b><span class="sm">New event</span></div><span class="acst">Being checked</span></div>'; }).join("") +
        claims.map(function (x) { return '<div class="acsub"><div class="grow"><b>' + e(x.name) + '</b><span class="sm">You said this is your event</span></div><span class="acst">Being checked</span></div>'; }).join("") + '</div>' : "") +
      (past.length ? '<div class="accard"><h2>Past events</h2>' + past.map(row).join("") + '</div>' : "") +
      (!ver && !waiting("orgver") ? '<div class="accard"><h2>Verified organiser badge</h2><p class="sm">Shows people your event really comes from you. We check your website or Instagram page before giving it.</p><button class="btn" type="button" data-a="acctogver"' + (M.length ? "" : " disabled") + '>Ask for the badge</button>' + (M.length ? "" : '<p class="sm" style="margin:8px 0 0">You can ask once one of your events is on NaijaOuting.</p>') + '</div>' : "") +
      (stats ? '<p class="sm" style="margin:14px 4px 0">Views count when someone opens your event on NaijaOuting. Ticket clicks count when they tap through to your ticket or registration page.</p>' : "");
  }

  /* ---------- pop-up: ask for a change, or claim an event ---------- */
  var M = document.createElement("div");
  M.id = "ogm"; M.className = "md"; M.hidden = true; M.setAttribute("role", "dialog"); M.setAttribute("aria-modal", "true"); M.setAttribute("aria-labelledby", "ogmt");
  document.body.appendChild(M);
  var cur = null, busy = false, back = null;
  function open(html) { back = document.activeElement; M.innerHTML = '<div class="box">' + html + '</div>'; M.hidden = false; M.scrollTop = 0; var i = M.querySelector("input,select"); if (i && innerWidth > 700) i.focus(); }
  function close() { M.hidden = true; M.innerHTML = ""; cur = null; busy = false; if (back && back.isConnected) try { back.focus(); } catch (x) {} }
  function head(t, s) { return '<div style="display:flex;align-items:flex-start;gap:10px"><div style="flex:1;min-width:0"><h2 id="ogmt" style="margin:0">' + t + '</h2><p class="sm" style="margin:4px 0 14px;overflow-wrap:anywhere">' + s + '</p></div><button class="btn g" type="button" data-a="acctogclose" aria-label="Close">✕</button></div>'; }
  function evBy(id) { return all().find(function (v) { return v.id === id; }); }
  function edit(id) {
    var v = evBy(id); if (!v) return; cur = v;
    var fee = v.fee && v.fee !== SEE ? v.fee : "", lk = (v.tl && v.tl[0] && v.tl[0][1]) || v.link || "", s = (stOf(v) || {}).st;
    open(head("Request a change", e(v.name)) + '<form class="ogf" data-ogform="edit" novalidate><label>Is it still on?<select name="st"><option value="">Yes, only the details changed</option>' +
      ["postponed", "cancelled", "soldout"].map(function (k) { return '<option value="' + k + '"' + (s === k ? " selected" : "") + '>' + STX[k][0] + '</option>'; }).join("") + (s && s !== "ok" ? '<option value="ok">It’s back on</option>' : "") + '</select></label>' +
      '<div class="two"><label>Start date<input type="date" name="s" value="' + e(v.s) + '"></label><label>End date<input type="date" name="e" value="' + e(v.e || v.s) + '"></label></div>' +
      '<div class="two"><label>Time<input name="time" maxlength="60" value="' + e(v.time) + '" placeholder="e.g. 7 PM"></label><label>Price<input name="fee" maxlength="80" value="' + e(fee) + '" placeholder="e.g. From ₦5,000"></label></div>' +
      (v.online ? "" : '<label>Venue<input name="venue" maxlength="160" value="' + e(v.venue) + '"></label>') +
      '<label>Ticket or registration link<input name="link" type="url" maxlength="400" value="' + e(lk) + '" placeholder="https://"></label>' +
      '<label>New flyer <span class="sm">JPG, PNG or WebP, up to 5 MB</span><input name="fly" type="file" accept="image/jpeg,image/png,image/webp"></label>' +
      '<label>Anything else we should know?<textarea name="note" rows="2" maxlength="400"></textarea></label>' + FMSG +
      '<div class="act"><button class="btn p">Send for review</button></div><p class="acfine">We check changes before they go live.</p></form>');
  }
  function claim(id) {
    var v = evBy(id); if (!v) return;
    if (owns(id)) { edit(id); return; }
    if (waiting("claim", id)) { toast("You already told us. We’re checking it."); return; }
    cur = v; var p = prof() || {};
    open(head("This is my event", e(v.name)) + '<form class="ogf" data-ogform="claim"><label>Organisation or organiser name<input name="n" maxlength="80" required value="' + e(p.n) + '" autocomplete="organization"></label>' +
      '<label>Website or Instagram page that shows this event<input name="l" type="url" maxlength="200" required placeholder="https://" value="' + e(p.l) + '"></label>' +
      '<label>WhatsApp number or email <span class="sm">Only our team sees this</span><input name="c" maxlength="120" required value="' + e(p.c) + '"></label>' + FMSG +
      '<div class="act"><button class="btn p">Send for checking</button></div><p class="acfine">Once we confirm it, you can see its views and ask for changes.</p></form>');
  }

  /* ---------- actions ---------- */
  function err(f, m) { var x = f.querySelector("[data-oger]"); if (x) { x.textContent = m; x.hidden = !m; } busy = false; var b = f.querySelector(".btn.p"); if (b) b.disabled = false; }
  function saveProf(f) {
    var n = f.elements.n.value.trim(), l = f.elements.l.value.trim(), c = f.elements.c.value.trim();
    if (n.length < 2) { err(f, "Add your organisation or organiser name."); return null; }
    if (l && !safeUrl(l)) { err(f, "The link should start with https://"); return null; }
    if (!A.doc) A.doc = {};
    A.doc.org = { n: n, l: l, c: c }; A.save(); return A.doc.org;
  }
  function sent(ok, f, msg) {
    if (ok) { close(); toast(msg); out = out || []; loading = false; load(); }
    else if (ok === null) err(f, "");
    else err(f, "That didn’t send. Check your internet connection and try again.");
  }
  var LAB = { s: "Start date", e: "End date", time: "Time", venue: "Venue", fee: "Price", link: "Ticket link", img: "New flyer", st: "Status" };
  document.addEventListener("submit", function (ev) {
    var f = ev.target.closest && ev.target.closest("[data-ogform]"); if (!f) return;
    ev.preventDefault(); if (busy) return; err(f, "");
    var kind = f.getAttribute("data-ogform"), p;
    if (kind === "prof") { p = saveProf(f); if (p) { editing = false; render(); toast("Saved."); load(); } return; }
    if (kind === "claim") {
      if (!f.elements.l.value.trim() || !f.elements.c.value.trim()) { err(f, "Add a page that shows this event, and how we can reach you."); return; }
      p = saveProf(f); if (!p) return; busy = true; f.querySelector(".btn.p").disabled = true;
      sendItem("corrections", { kind: "claim", eid: cur.id, name: cur.name, org: p.n, url: p.l, contact: p.c, note: p.n + " says this is their event." }).then(function (ok) { sent(ok, f, "Thanks. We’ll check it and add the event to your page."); });
      return;
    }
    /* a change: send only what is different */
    var v = cur, E = f.elements, set = {}, g = function (k) { return E[k] ? E[k].value.trim() : null; }, was = { s: v.s, e: v.e || v.s, time: v.time || "", fee: v.fee && v.fee !== SEE ? v.fee : "", venue: v.venue || "", link: (v.tl && v.tl[0] && v.tl[0][1]) || v.link || "" };
    Object.keys(was).forEach(function (k) { var x = g(k); if (x !== null && x && x !== was[k]) set[k] = x; });
    if (set.s && !set.e && (g("e") || "") < set.s) set.e = set.s;
    var ns = set.s || was.s, ne = set.e || was.e;
    if (ne < ns) { err(f, "The end date is before the start date."); return; }
    if (ne < TODAY) { err(f, "That date has already passed."); return; }
    if (set.link && !safeUrl(set.link)) { err(f, "The ticket link should start with https://"); return; }
    if (g("st") && g("st") !== (stOf(v) || {}).st) set.st = g("st");
    var file = E.fly && E.fly.files[0], note = g("note") || "";
    if (!Object.keys(set).length && !file && !note) { err(f, "Nothing has changed yet. Edit a detail first."); return; }
    busy = true; f.querySelector(".btn.p").disabled = true;
    var up = !file ? Promise.resolve("") : flyCheck(file).then(function (bad) {
      if (bad) throw { msg: bad }; if (!ASSETS) throw { msg: "Flyers can’t be uploaded right now. Try again later." }; if (!rlLeft("up")) throw { msg: "You’ve uploaded a few flyers in the last hour. Please try again later." };
      return flyClean(file).then(function (b) { return ASSETS.upload(b, { type: "image/jpeg" }); }).then(function (u) { rlHit("up"); return "/_blob/" + u.id; });
    });
    up.then(function (img) {
      if (img) set.img = img; p = prof() || {};
      var txt = Object.keys(set).map(function (k) { return k === "img" ? "new flyer" : LAB[k] + ": " + (k === "st" ? STX[set.st][0] : set[k]); }).join("; ");
      return sendItem("corrections", { kind: "orgedit", eid: v.id, name: v.name, set: set, org: p.n || "", contact: p.c || "", msg: note, note: "Organiser change. " + txt + (note ? (txt ? ". " : "") + note : "") });
    }).then(function (ok) { sent(ok, f, "Sent. The change goes live once we’ve checked it."); }, function (x) { err(f, (x && x.msg) || "That didn’t send. Check your internet connection and try again."); });
  });
  document.addEventListener("input", function (ev) { var f = ev.target.closest && ev.target.closest("[data-ogform]"), x = f && f.querySelector("[data-oger]"); if (x) x.hidden = true; });
  function act(a, v, t) {
    var id = t && t.dataset ? t.dataset.id : "";
    if (a === "acctogprof") { editing = true; render(); }
    else if (a === "acctogx") { editing = false; render(); }
    else if (a === "acctogclose") close();
    else if (a === "acctogedit") edit(id);
    else if (a === "acctogopen") { S.open = id; render(); }
    else if (a === "acctoglink") { var x = evBy(id); if (x) navigator.clipboard.writeText(evLink(x)).then(function () { toast("Link copied. Share it with your guests."); }, function () { toast(evLink(x)); }); }
    else if (a === "acctogver") {
      var p = prof(); if (!p || busy) return;
      if (!p.l) { editing = true; render(); toast("Add your website or Instagram page first, so we can check it."); return; }
      busy = true; t.disabled = true;
      sendItem("corrections", { kind: "orgver", eid: "", name: p.n, org: p.n, url: p.l, contact: p.c || "", note: p.n + " asks for the Verified organiser badge." }).then(function (ok) { busy = false; if (ok) { toast("Sent. We’ll check your page and let you know here."); load(); } else { t.disabled = false; if (ok === false) toast("That didn’t send. Check your connection and try again."); } });
    }
  }
  document.addEventListener("keydown", function (ev) { if (ev.key === "Escape" && !M.hidden) { ev.stopPropagation(); close(); } }, true);
  M.addEventListener("click", function (ev) { if (ev.target === M) close(); });
})();
