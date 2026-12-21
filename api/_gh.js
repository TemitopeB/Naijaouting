/*
 * Starting GitHub jobs from Vercel, so the site doesn't depend on GitHub's own timer (which runs hours late
 * or skips days) and so pages update soon after an event is added or changed.
 *
 * Needs one Vercel environment variable: GITHUB_DISPATCH_TOKEN, a fine-grained GitHub token limited to the
 * TemitopeB/Naijaouting repository with "Actions: Read and write". It can only start and read job runs.
 */
const REPO = "TemitopeB/Naijaouting";
const API = "https://api.github.com/repos/" + REPO + "/actions";

/* jobs that write data files share one GitHub queue ("data-commits"). GitHub keeps one running and one waiting
   there and silently cancels any older waiting one, so we never start a second one while one is waiting or running. */
const DATA = new Set(["Refresh exchange rates", "Refresh landing data", "News and event leads", "Publish event pages", "Monthly tidy-up", "Update spreadsheet library"]);

/* when each job should run (UTC, the same times as the GitHub timers). dow: 1 = Monday; dom: day of month */
const JOBS = {
  "fx.yml":           { name: "Refresh exchange rates", at: ["04:37"], data: true },
  "publish.yml":      { name: "Publish event pages", at: ["04:37", "10:37", "15:37", "20:37"], data: true },
  "landing-data.yml": { name: "Refresh landing data", at: ["05:11"], data: true },
  "news.yml":         { name: "News and event leads", at: ["05:23"], data: true },
  "reminders.yml":    { name: "Event reminders", at: ["06:41"] },
  "recheck.yml":      { name: "Daily event re-check", at: ["07:13", "16:13"] },
  "sweep.yml":        { name: "Monday event sweep", at: ["06:37"], dow: [1, 4] },
  "linkfind.yml":     { name: "Find missing ticket links", at: ["07:37"], dow: 1 },
  "tidy.yml":         { name: "Monthly tidy-up", at: ["04:17"], dom: 1, data: true }
};
/* what the dashboard buttons may start */
const KICK = { publish: "landing-data.yml", recheck: "recheck.yml", news: "news.yml", sweep: "sweep.yml", linkfind: "linkfind.yml", fx: "fx.yml" };
const BUSY = new Set(["queued", "in_progress", "pending", "waiting", "requested"]);

const token = () => process.env.GITHUB_DISPATCH_TOKEN || "";

async function gh(path, opt) {
  const r = await fetch(API + path, Object.assign({
    headers: { Authorization: "Bearer " + token(), Accept: "application/vnd.github+json", "X-GitHub-Api-Version": "2022-11-28", "User-Agent": "naijaouting-site" }
  }, opt || {}));
  if (r.status === 204) return { ok: true };
  const j = await r.json().catch(() => ({}));
  return Object.assign({ ok: r.ok, status: r.status }, j);
}

async function recentRuns() {
  const r = await gh("/runs?per_page=60");
  return r.ok ? (r.workflow_runs || []) : null;
}

/* is a data job running or waiting? then starting another would cancel the waiting one */
const dataBusy = runs => runs.some(x => DATA.has(x.name) && BUSY.has(x.status));

async function dispatch(file) {
  const r = await gh("/workflows/" + file + "/dispatches", { method: "POST", headers: {
    Authorization: "Bearer " + token(), Accept: "application/vnd.github+json", "X-GitHub-Api-Version": "2022-11-28",
    "User-Agent": "naijaouting-site", "Content-Type": "application/json" }, body: JSON.stringify({ ref: "main" }) });
  return r.ok ? { ok: true } : { ok: false, why: r.message || ("GitHub said " + r.status) };
}

/* start one job now, unless it would cancel a waiting data job */
async function kick(file) {
  if (!token()) return { ok: false, why: "GITHUB_DISPATCH_TOKEN is not set in Vercel" };
  const job = JOBS[file] || {};
  const runs = await recentRuns();
  if (!runs) return { ok: false, why: "couldn't read the job list from GitHub (check the token)" };
  if (runs.some(x => x.name === job.name && (x.status === "queued" || x.status === "pending" || x.status === "waiting")))
    return { ok: true, started: false, why: "already waiting to run" };
  if (job.data && dataBusy(runs)) return { ok: true, started: false, why: "another page job is running; it will be picked up next" };
  const d = await dispatch(file);
  return d.ok ? { ok: true, started: true } : d;
}

/* the most recent planned time (UTC) at or before now */
function lastSlot(job, now) {
  let best = 0;
  for (let back = 0; back <= 31; back++) {
    const day = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() - back));
    if (job.dow !== undefined && ![].concat(job.dow).includes(day.getUTCDay())) continue;
    if (job.dom !== undefined && day.getUTCDate() !== job.dom) continue;
    for (const hm of job.at) {
      const [h, m] = hm.split(":").map(Number), t = day.getTime() + (h * 60 + m) * 60000;
      if (t <= now.getTime() && t > best) best = t;
    }
    if (best) return best;
  }
  return best;
}

/* every 15 minutes (Supabase timer): start any job whose planned time passed 20+ minutes ago with no run since.
   At most one data job per tick, so they never cancel each other; the rest follow on the next ticks. */
async function tick() {
  if (!token()) return { ok: false, why: "GITHUB_DISPATCH_TOKEN is not set in Vercel" };
  const runs = await recentRuns();
  if (!runs) return { ok: false, why: "couldn't read the job list from GitHub (check the token)" };
  const now = new Date(), started = [], waiting = [];
  let busy = dataBusy(runs);
  for (const [file, job] of Object.entries(JOBS)) {
    const slot = lastSlot(job, now);
    if (!slot || now - slot < 20 * 60000 || now - slot > 20 * 3600000) continue;  // not due yet, or too old to matter
    const ran = runs.some(x => x.name === job.name && new Date(x.created_at).getTime() >= slot - 5 * 60000);
    if (ran) continue;
    if (job.data && busy) { waiting.push(file); continue; }
    const d = await dispatch(file);
    if (d.ok) { started.push(file); if (job.data) busy = true; } else waiting.push(file + " (" + d.why + ")");
  }
  return { ok: true, started, waiting };
}

module.exports = { kick, tick, KICK, JOBS, lastSlot, token };
