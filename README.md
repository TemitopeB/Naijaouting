# NaijaOuting

Website that gathers events from ticket sites, organisers and flyers, checks them, and sends you to the official seller.

- `/` landing page (`index.html`, reads `data/landing.json`)
- `/events/` the main site: map, list, calendar, event pages, Add event, Review queue
- `/admin/` admin sign-in

Hosting: **Vercel** (free). Database, logins and flyer uploads: **Supabase** (free tier). Scheduled jobs: **GitHub Actions** (free).

---

## One-time setup

### 1. Create the Supabase project
1. Sign in at [supabase.com](https://supabase.com) (you can use GitHub) → **New project**.
   Name: `naijaouting`. Region: **West EU (London)** or the closest one offered. Save the database password somewhere safe.
2. When it's ready, open **SQL Editor → New query**, paste everything from [`supabase/schema.sql`](supabase/schema.sql), press **Run**.
3. New query again: paste [`supabase/import.sql`](supabase/import.sql) and press **Run**. This copies your current events and fixes.
4. New query again: paste [`supabase/security.sql`](supabase/security.sql) and press **Run**. This adds anti-spam limits (size and count limits for visitors, a cap on daily flyer uploads) and keeps scam reports private.

### 2. Allow visitors to submit without an account
**Authentication → Sign In / Providers** (may be called "Auth Providers") → turn on **Allow anonymous sign-ins** → Save.
Visitors get an invisible guest session, so they can send events and corrections without signing up.

### 3. Connect the website to Supabase
**Project Settings → API** (or the **Connect** button). Copy:
- **Project URL** (looks like `https://abcd1234.supabase.co`)
- **anon / publishable key** (safe to publish)

Put both in [`js/config.js`](js/config.js), and put the project URL in [`vercel.json`](vercel.json) in place of `YOUR-PROJECT`.
**Never** put the `service_role` / secret key in the website files.

### 4. Put the site online with Vercel
1. Sign in at [vercel.com](https://vercel.com) with GitHub → **Add New → Project** → import **Naijaouting**.
2. Framework preset: **Other**. No build command. Press **Deploy**.
3. Optional: **Settings → Domains** to set `naijaouting.vercel.app`, and later your own domain.
Every change saved to GitHub now goes live automatically in about a minute.

### 5. Make yourself an admin
1. Supabase → **Authentication → Users → Add user → Create new user**: your email and a strong password, tick **Auto confirm**.
2. SQL Editor, run (with your email):
   ```sql
   insert into public.admins (user_id) select id from auth.users where email = 'you@example.com';
   ```
3. Open `https://YOUR-SITE.vercel.app/admin/`, sign in, then press **Review** on the site.

### 6. Turn on the scheduled jobs
GitHub → this repository → **Settings → Secrets and variables → Actions → New repository secret**:

| Secret | Value | Used by |
|---|---|---|
| `SUPABASE_URL` | Project URL | both jobs |
| `SUPABASE_ANON_KEY` | anon / publishable key | daily landing refresh |
| `SUPABASE_SERVICE_KEY` | **service_role / secret key** (keep private) | Monday sweep |
| `EVENTBRITE_TOKEN` | optional, Eventbrite private token | Monday sweep, Eventbrite sources |
| `GEMINI_API_KEY` | Google AI Studio API key (starts with `AQ.`) | smart sweep and news lead pre-fill |

Then **Actions** tab → enable workflows if asked. Test each with **Run workflow**.

---

## What runs automatically

| When | Job | What it does |
|---|---|---|
| Every morning, 06:23 Lagos | **News and event leads** | Refreshes the news ticker (`data/news.json`) from Nigerian news feeds, and lists articles that look like upcoming event announcements on `/admin/` as leads. |
| Every morning, 06:11 Lagos | **Refresh landing data** | Rebuilds `data/landing.json` from the site + database, so landing numbers stay current. |
| Every morning, 07:41 Lagos | **Event reminders** | Emails signed-in visitors about saved events that start tomorrow (needs the email secrets). |
| 1st of each month, 05:17 Lagos | **Monthly tidy-up** | Moves ended built-in events out of the page into `data/past-events.json` (ids stay the same), then the **12-month clean-up**: permanently deletes events that ended more than 12 months ago, their unused flyer pictures and old Review items. The run summary lists what was deleted. |
| Mondays, 07:37 Lagos | **Monday event sweep** | Reads the sources in `scripts/sources.json`, then the **smart sweep** has Google Gemini search the web for upcoming Nigerian events (next 8 weeks, 6 regions × 3 themes). New events go to the **Review queue**; each shows where it was found. |
| Any time | Visitors | "Add event" and corrections go to the Review queue. |
| Any time | You | Approve, edit or hide events on the site after signing in at `/admin/`. Approved events go live instantly. |

Nothing from the sweep or from visitors goes live until an admin approves it.

## Visitor accounts (sign in with Google or an email code)
Optional for visitors. Signing in gives them saved events, tourism list and trip on every device, an email reminder the day before a saved event, and **Your account → My submissions** (waiting / approved / not approved). Anything saved or sent in as a guest moves into the account. Code: `js/account.js`, rules: `supabase/accounts.sql`, reminders: `scripts/reminders.py`.

Until it's switched on, only admins see **Sign in** (so you can test with your own email). Setup, once:

1. **Database rules.** Supabase → SQL Editor → New query → paste [`supabase/accounts.sql`](supabase/accounts.sql) → Run.
2. **Website address.** Supabase → Authentication → URL Configuration: Site URL `https://naijaouting-ng.vercel.app`; add Redirect URL `https://naijaouting-ng.vercel.app/**`.
3. **Email service (needed for codes and reminders).** Supabase's built-in email only sends to your own team. Create a free account with an email service such as Brevo (300 emails a day free), verify the sender address, and copy its SMTP details.
   - Supabase → Authentication → Emails → SMTP Settings → turn on custom SMTP and paste them.
   - Supabase → Authentication → Emails → Templates: in **Magic Link** and **Confirm signup**, add the code line `Your NaijaOuting code is {{ .Token }}` so visitors get a 6-digit code.
   - GitHub → Settings → Secrets → Actions: add `SMTP_HOST`, `SMTP_PORT` (usually 587), `SMTP_USER`, `SMTP_PASS`, `MAIL_FROM` (e.g. `NaijaOuting <you@yourmail.com>`) for the reminder emails.
4. **Google sign-in (optional but recommended).** Google Cloud Console → APIs & Services → OAuth consent screen (External, app name NaijaOuting) → Credentials → Create OAuth client ID (Web application) with Authorized redirect URI `https://fcdebtyopthaikonnfsd.supabase.co/auth/v1/callback`. Paste the Client ID and secret into Supabase → Authentication → Sign In / Providers → Google → Enable.
5. **Test** on the site as admin: Sign in (top right) with another email, save an event, check Your account.
6. **Switch on for everyone:** in [`js/config.js`](js/config.js) set `accounts: true`.

The sign-in window only shows the methods that are switched on in Supabase. Reminder emails run every morning at 07:41 Lagos (**Event reminders** in the Actions tab); without the email secrets the job only counts.

## Online events and webinars
Online events sit inside Events with an **Online** badge (sidebar → **Online**, or the **Online and webinars** filter). They show the platform and Lagos time, a **Register** button to the official page and a safety note, and are left out of Map and Near me. In **Add event**, tick "Online event or webinar" and pick the platform. The smart sweep also searches for webinars by Nigerian organisers (next 4 weeks).

### Webinar and listing rules
- **Never listed** (visitors can't send them; the sweep drops them): "earn ₦X daily", guaranteed returns, double your money, trading or crypto signals and account management, network marketing (downlines, "refer 2 people"), fees to receive a grant or loan, guaranteed visas or jobs abroad, miracle cures, betting tips, anything asking for BVN, card details or passwords.
- **Check carefully** (red or amber tag in Review): money talk (forex, crypto, investment, side hustle…), grants, loans, scholarships or travel, pressure tactics ("limited slots", "DM to register"), weak registration links (WhatsApp, Telegram, link shorteners, Google Forms), big claims, masterclasses, and paid webinars (list only known organisers).
- **Block organiser** (button in Review) saves the link, phone numbers and Instagram handle; future submissions from them are tagged "Blocked organiser: reject".
- When in doubt, leave it out.

### Inbox (events found by hand or by Claude)
Put a JSON file in `data/inbox/` (see `scripts/inbox.py` for the fields). On save, **Inbox to Review** adds the events to the Review queue, skipping anything already listed, already waiting, sent before, past, or against the listing rules. The run summary shows what happened to each event.

## Venues: dig before listing

Many posts and listings don't name the venue. Before an event found on the internet is sent to Review
(data/inbox/), search for the venue: the organiser's website and socials, the ticket page (Tix, Eventbrite,
Paystack/Selar pages), news write-ups and city guides. Only use a venue a source actually states, and say
where it came from at the end of "about" ("Source: <page>").

For events already on the site that show "Venue to be confirmed", put found venues in
`data/venue-suggestions.json` (name, venue, src, optional note). The Review panel shows them first in
"Venues to confirm", pre-filled with the source link; nothing changes until an admin presses Save.
Remove entries once they are saved. If no source names a venue, leave it as "to be confirmed": many organisers
only reveal it later or to ticket buyers.

## Events that have ended
- They disappear from the site the day after they end, but stay stored for 12 months.
- An old shared link (`#e=...`) shows **"This event has ended"** with the event's details and similar upcoming events.
- Visitors only download upcoming events; ended ones are fetched only when someone opens an old link.
- After 12 months they're deleted for good by the monthly tidy-up (see the table above).

## News feeds and event leads
The feeds are listed in [`scripts/news_feeds.json`](scripts/news_feeds.json) (Premium Times, Vanguard, The Guardian Nigeria, Channels TV, Punch, TheCable, Daily Post, BusinessDay, BellaNaija, Notjustok, TechCabal). Set `"on": false` to stop using one.
Only headlines and links are used, always credited to the outlet. Leads appear on `/admin/` after you sign in: read the article, then **Add as event** or **Dismiss**.

## Smart sweep (Gemini)
`scripts/smart_sweep.py` uses the `GEMINI_API_KEY` secret. Gemini searches Google and returns events; an event is kept only if its source is one of the pages Google actually returned, its date is in the next 8 weeks, and it isn't already listed. A source on an official ticket site becomes the ticket link; any other source is shown in the description for you to check. Free tier: about 18 requests per Monday. Set `GEMINI_MODEL` (repository variable or env) to force a model.

**Web search needs billing.** On Google's free tier Gemini can read text (used for the news lead pre-fill) but cannot search Google. To use the smart sweep, turn on billing for the Google AI Studio project: Gemini 3+ models include 5,000 free web searches a month, which covers the sweep (about 80 a month); the AI's reading costs well under $1 a month at this size. Set a budget alert in Google Cloud billing. Without billing, the smart sweep stops at once and the rest keeps working.

## Adding sweep sources
Edit [`scripts/sources.json`](scripts/sources.json) on GitHub, set `"on": true`, save. Supported:
- `page`: a website that publishes schema.org Event data (many organiser and venue sites do)
- `ics`: a public calendar feed
- `eventbrite_organizer`: an organiser on Eventbrite, through the official API (needs `EVENTBRITE_TOKEN`)

Only add sources whose terms allow automated reading. The sweep respects robots.txt and waits between requests.
Each run's summary (Actions tab → the run) shows how many events each source gave.

## Security notes
- Secrets (service key, Gemini key, email password) live only in GitHub secrets, never in site files. The anon key in `js/config.js` is public by design.
- Scam reports never switch an event off by themselves: in Review, choose **Show warning** to warn visitors, **Hide now**, or **Not a scam**.
- Security headers are set in `vercel.json`; `.vercelignore` keeps scripts and SQL off the website.
- Turn on two-step verification for GitHub, Vercel, Supabase and Google, and use a strong unique admin password.

## Notes
- Reading flyers automatically with AI isn't available on this version; type details in, or add an AI service later.
- Flyers uploaded through the site are stored in Supabase Storage (bucket `flyers`) and shown at `/_blob/...`.
- Flyers from the Claude version are in `_blob/` and `events/flyers/`.

## Event pages, calendar feeds and weekend picks

`scripts/publish.py` runs four times a day (`.github/workflows/publish.yml`, using the same
`SUPABASE_URL` and `SUPABASE_ANON_KEY` secrets as the landing data). It builds:

- `e/<event>/`: a light page per event with the preview tags WhatsApp, Facebook, X and Google
  read, and a 1200x630 preview picture in `e/img/`. The app's share buttons link here. People who
  have used the app before go straight into it; new visitors see the light page first. An event
  approved since the last run still works: `/e/<event>/` falls back to `e/_/`, which opens the app.
- `data/feed.json`: the checked events behind the calendar feeds (`api/cal.js`, served as
  `/cal/<city>/<kinds>.ics`, for example `/cal/lagos/music,comedy.ics`) and the installed
  app's reminders.
- `weekend/`: this weekend's picks per city, with a "Copy for WhatsApp" button. WhatsApp has no
  official way to post to a Channel automatically, so paste the copied message into the Channel.
- `sitemap.xml` for search engines.

Nothing in these files invents a price, venue or date; unknown details are left out.


## Admin dashboard

Signed in as the admin, press **Dashboard** at the top of the events page (or open `/events/#v=dash`).
It shows what's waiting in Review, the latest activity, events live, the daily check and other jobs, and visitor numbers.

**Turn on visitor counting once:** in Supabase open **SQL Editor → New query**, paste everything in `supabase/stats.sql`, and press **Run**.
It stores only daily totals (visitors, phone or computer, returning, event opens, ticket-link clicks, cities chosen),
never names, IP addresses or cookies. Your own browser (signed in as admin) and automated test browsers aren't counted.

## Jobs on time, and pages that update by themselves

GitHub's own timer often starts jobs hours late, and some days not at all. Two things fix that; both go
through `api/notify.js` and `api/_gh.js` on Vercel, which start jobs with GitHub's "run now" button.

- **When an event is added or changed** (a new event, an approval, an edit, a hide, the daily check's change),
  the Supabase webhook that already sends Telegram alerts also starts *Refresh landing data*, which then
  runs *Publish event pages*. The landing page, event pages, calendar feeds and weekend picks update in about
  3 minutes. Several changes close together share one run.
- **Every 15 minutes** a Supabase timer asks Vercel whether any job missed its time by 20 minutes or more, and
  starts it. Page jobs start one at a time so they never cancel each other. If GitHub's late timer run turns
  up afterwards, the Gemini jobs see they already ran and skip, so credit isn't spent twice.
- The dashboard warnings have **Publish now / Run it now** buttons (admin only).

One-time setup:

1. **GitHub token.** github.com → Settings → Developer settings → Personal access tokens → Fine-grained tokens →
   Generate new token. Name: `naijaouting-jobs`. Expiration: 1 year. Repository access: *Only select
   repositories* → `Naijaouting`. Permissions → Repository permissions → **Actions: Read and write**
   (nothing else). Generate, and copy it.
2. **Vercel.** Project → Settings → Environment Variables → add `GITHUB_DISPATCH_TOKEN` with that token
   (Production). Then Deployments → ⋯ on the latest → Redeploy.
3. **Supabase timer.** SQL Editor → New query → paste this, put your `NOTIFY_SECRET` (the same phrase as in
   the Telegram webhook) where it says, and Run:

```sql
create extension if not exists pg_cron;
create extension if not exists pg_net;
select cron.schedule(
  'naijaouting-jobs-on-time',
  '*/15 * * * *',
  $$ select net.http_post(
       url     := 'https://naijaouting-ng.vercel.app/api/notify/?tick=1',
       headers := jsonb_build_object('Content-Type', 'application/json',
                                     'x-notify-secret', 'PASTE-YOUR-NOTIFY_SECRET-HERE'),
       body    := '{}'::jsonb) $$
);
```

To stop the timer later: `select cron.unschedule('naijaouting-jobs-on-time');`
When the token expires, the dashboard's Publish now button says so; make a new one and replace it in Vercel.

## Telegram alerts for the admin

`api/notify.js` sends the admin a Telegram message when something new needs Review: a visitor
report (venue changed, postponed, cancelled, scam), a change the daily check made or suggests,
a ticket link found, a new event, a sweep batch or a contact message. Between 22:00 and 07:00
(Lagos) messages arrive silently. Each has an "Open Review" button (`/events/#rev=1`).

Setup (once):
1. Telegram → @BotFather → `/newbot` → copy the token. Message your new bot once ("hi").
2. Vercel → Settings → Environment Variables: `TELEGRAM_BOT_TOKEN` (the token) and
   `NOTIFY_SECRET` (a long random phrase). Redeploy.
3. Open `https://naijaouting-ng.vercel.app/api/notify/?setup=<NOTIFY_SECRET>` → copy your chat id →
   add `TELEGRAM_CHAT_ID` in Vercel → redeploy → open the setup link again for a test message.
4. Supabase → Database → Webhooks → Create: table `docs`, events Insert + Update, HTTP Request, POST,
   URL `https://naijaouting-ng.vercel.app/api/notify/` (keep the final slash), header
   `x-notify-secret: <NOTIFY_SECRET>`.
Optional `NOTIFY_SKIP` (e.g. `sweep,link`) leaves those alert types out.
