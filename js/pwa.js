/*
 * NaijaOuting: install as an app.
 * Any element with data-install becomes an "Install the app" button:
 *  - Android / Chrome / Edge: shows the browser's own install prompt.
 *  - iPhone / iPad (Safari): shows how to use Share -> Add to Home Screen.
 *  - Already installed: the buttons hide themselves.
 */
(function () {
  "use strict";
  if ("serviceWorker" in navigator) {
    var hadController = !!navigator.serviceWorker.controller;
    /* first visit: wait a few seconds, so saving files for later doesn't compete with loading the events */
    addEventListener("load", function () { setTimeout(function () {
      navigator.serviceWorker.register("/sw.js").then(function (reg) {
        /* look for a new version when the tab comes back into view, and every 30 minutes */
        function check() { try { reg.update(); } catch (x) {} }
        document.addEventListener("visibilitychange", function () { if (!document.hidden) check(); });
        setInterval(check, 30 * 60 * 1000);
      }).catch(function () {});
    }, hadController ? 0 : 6000); });
    /* a new version has taken over (or the page opened from a saved copy that has since changed):
       offer a refresh, or refresh quietly if the tab is in the background */
    navigator.serviceWorker.addEventListener("message", function (e) { if (e.data && e.data.t === "page-updated") updated(); });
    navigator.serviceWorker.addEventListener("controllerchange", function () {
      if (!hadController) { hadController = true; return; }
      updated();
    });
    function updated() {
      var busy = document.querySelector('#modal:not([hidden]), [role="dialog"]:not([hidden]), input:focus, textarea:focus');
      if (document.hidden && !busy) { location.reload(); return; }
      if (document.getElementById("no-upd")) return;
      var b = document.createElement("div");
      b.id = "no-upd"; b.setAttribute("role", "status");
      b.style.cssText = "position:fixed;left:50%;bottom:calc(env(safe-area-inset-bottom,0px) + 96px);transform:translateX(-50%);z-index:2147483000;display:flex;align-items:center;gap:12px;padding:10px 10px 10px 16px;border-radius:999px;background:#0F1A15;color:#fff;font:500 14px/1.2 system-ui,sans-serif;box-shadow:0 10px 30px rgba(0,0,0,.25);max-width:calc(100vw - 24px)";
      b.innerHTML = '<span>NaijaOuting has been updated.</span><button type="button" style="border:0;border-radius:999px;padding:8px 14px;background:#1E9E6A;color:#fff;font:600 14px/1 system-ui,sans-serif;cursor:pointer">Refresh</button>';
      b.querySelector("button").addEventListener("click", function () { location.reload(); });
      document.body.appendChild(b);
    }
  }
  var deferred = null;
  var standalone = matchMedia("(display-mode: standalone)").matches || navigator.standalone === true;
  var ios = /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
  if (standalone) document.documentElement.classList.add("installed");

  function refresh() {
    document.querySelectorAll("[data-install]").forEach(function (b) {
      b.hidden = standalone || !(deferred || ios);
      if (b.hasAttribute("data-install-always") && !standalone) b.hidden = false;
    });
  }
  addEventListener("beforeinstallprompt", function (e) { e.preventDefault(); deferred = e; refresh(); });
  addEventListener("appinstalled", function () { deferred = null; standalone = true; refresh(); });

  function sheet(html) {
    var d = document.createElement("div");
    d.className = "no-ish";
    d.setAttribute("role", "dialog");
    d.setAttribute("aria-modal", "true");
    d.setAttribute("aria-label", "Install NaijaOuting");
    d.innerHTML = '<div class="no-ish-sc" data-close></div><div class="no-ish-p">' + html +
      '<button type="button" class="no-ish-ok" data-close>Got it</button></div>';
    document.body.appendChild(d);
    var close = function () { d.remove(); removeEventListener("keydown", esc); };
    var esc = function (e) { if (e.key === "Escape") close(); };
    addEventListener("keydown", esc);
    d.addEventListener("click", function (e) { if (e.target.closest("[data-close]")) close(); });
    setTimeout(function () { var b = d.querySelector(".no-ish-ok"); if (b) b.focus(); }, 30);
  }
  var SHARE = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3v12M8 7l4-4 4 4"/><path d="M5 12v7a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-7"/></svg>';
  var PLUS = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><rect x="4" y="4" width="16" height="16" rx="4"/><path d="M12 8v8M8 12h8"/></svg>';

  function install() {
    if (standalone) return;
    if (deferred) {
      deferred.prompt();
      deferred.userChoice.finally(function () { deferred = null; refresh(); });
      return;
    }
    if (ios) {
      sheet('<h3>Add NaijaOuting to your Home Screen</h3><ol>' +
        '<li>Tap the <b>Share</b> button ' + SHARE + ' at the bottom of Safari (top on iPad).</li>' +
        '<li>Scroll down and tap <b>Add to Home Screen</b> ' + PLUS + '.</li>' +
        '<li>Tap <b>Add</b>. NaijaOuting appears on your Home Screen like any app.</li></ol>' +
        '<p>Using Chrome on iPhone? Open this page in Safari first.</p>');
      return;
    }
    sheet('<h3>Install NaijaOuting</h3><ol>' +
      '<li>Open your browser’s menu (<b>⋮</b> or <b>⋯</b>).</li>' +
      '<li>Choose <b>Install app</b> or <b>Add to Home screen</b>.</li></ol>' +
      '<p>On a computer, look for the install icon at the right end of the address bar.</p>');
  }
  window.NO_INSTALL = install;
  document.addEventListener("click", function (e) {
    var b = e.target.closest("[data-install]");
    if (b) { e.preventDefault(); install(); }
  });

  var st = document.createElement("style");
  st.textContent = ".no-ish{position:fixed;inset:0;z-index:9999;display:grid;align-items:end;justify-items:center}" +
    ".no-ish-sc{position:absolute;inset:0;background:rgba(31,26,22,.55)}" +
    ".no-ish-p{position:relative;width:min(440px,100%);margin:12px;background:#fff;color:#1F1A16;border-radius:24px;padding:22px 22px 18px;font:400 15px/1.55 var(--font-interface,'Plus Jakarta Sans',system-ui,sans-serif);box-shadow:0 30px 60px -20px rgba(0,0,0,.45)}" +
    "html.installed [data-install]{display:none!important}" +
    "html.installed [data-install]{display:none!important}" +
    ".no-ish-p h3{margin:0 0 10px;font-size:18px}.no-ish-p ol{margin:0 0 10px;padding-left:20px}.no-ish-p li{margin:6px 0}.no-ish-p svg{vertical-align:-3px;color:#0B6B4C}" +
    ".no-ish-p p{margin:0 0 14px;color:#6B625A;font-size:13.5px}" +
    ".no-ish-ok{width:100%;height:46px;border:0;border-radius:999px;background:#0B6B4C;color:#fff;font:600 15px/1 var(--font-interface,'Plus Jakarta Sans',system-ui,sans-serif);cursor:pointer}" +
    "@media (min-width:700px){.no-ish{align-items:center}}";
  document.head.appendChild(st);
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", refresh); else refresh();
})();

/*
 * Visitor counter for the admin dashboard (supabase/stats.sql).
 * Only adds 1 to daily totals: no names, no IP addresses, no cookies, nothing per person is stored.
 * The admin's own browser and automated test browsers are not counted.
 * window.noHit(["ev:<event>"]) lets the events page count event opens and ticket clicks.
 */
(function () {
  "use strict";
  var C = window.NO_CONFIG || {}, Q = [], T = null;
  var off = /bot|crawl|spider|headless|lighthouse|playwright|sitecheck/i.test(navigator.userAgent) || navigator.webdriver;
  function own() { try { return localStorage.getItem("ne_adm") === "1"; } catch (x) { return false; } }
  function send() {
    T = null; if (!Q.length) return;
    var ks = Q.splice(0, 12);
    try {
      fetch(C.supabaseUrl + "/rest/v1/rpc/hit", {
        method: "POST", keepalive: true,
        headers: { "Content-Type": "application/json", apikey: C.supabaseAnonKey, Authorization: "Bearer " + C.supabaseAnonKey },
        body: JSON.stringify({ ks: ks })
      }).catch(function () {});
    } catch (x) {}
    if (Q.length) T = setTimeout(send, 400);
  }
  window.noHit = function (ks) {
    if (off || own() || !C.supabaseUrl || !C.supabaseAnonKey) return;
    (ks || []).forEach(function (k) { if (Q.indexOf(k) < 0) Q.push(k); });
    if (!T) T = setTimeout(send, 1500);
  };
  addEventListener("pagehide", function () { if (Q.length) send(); });
  /* once per browser per day: a visitor, phone or computer, new or returning */
  try {
    var day = new Date(Date.now() + 36e5).toISOString().slice(0, 10), last = localStorage.getItem("ne_hd");
    var ks = ["pv"];
    if (last !== day) {
      ks.push("v", matchMedia("(max-width: 760px)").matches ? "dev:phone" : "dev:desktop");
      if (last) ks.push("ret");
      localStorage.setItem("ne_hd", day);
    }
    window.noHit(ks);
  } catch (x) {}
})();
