# DABS Co. — Website (Vercel edition)

A commission-based, e-commerce-style storefront for DABS Co., an artisan studio in Baguio City,
Philippines — hand-painting needlepoint designs on Zweigart canvas for companies abroad, and
hand-crafting crochet tokens and portraiture for local events. Built to deploy on **Vercel**, with
a separate **admin dashboard** for managing commissions, messages, and everything shown on the
public site.

## What's inside

```
/                     ← public storefront (static, served by Vercel directly)
  index.html, gallery.html, services.html, commission.html, about.html, contact.html
  css/style.css       ← design system (purple palette, see below)
  js/                 ← page behavior + API calls
  images/logo.png     ← the DABS Co. logo

/admin                ← the separate admin dashboard (its own login, not linked from the public site)
  login.html, index.html, css/, js/

/api                  ← Vercel serverless functions (the "backend")
  commission.js, contact.js            ← public submission endpoints
  commissions.js, commissions/[reference].js   ← admin: list/update commission requests
  messages.js, messages/[id].js        ← admin: list/delete contact messages
  content/gallery.js, gallery/[id].js       ← gallery CRUD
  content/products.js, products/[id].js     ← commission package CRUD ("shop" items)
  content/services.js, services/[id].js     ← services page copy CRUD
  auth/login.js, logout.js, session.js ← admin login (signed cookie session)
  _lib/store.js, auth.js, helpers.js   ← shared backend code

/data                 ← seed content + local-dev fallback storage (see Storage below)
```

## Deploying to Vercel

1. Push this project to a GitHub/GitLab/Bitbucket repo (or use the Vercel CLI directly).
2. In the [Vercel dashboard](https://vercel.com/new), import the repo. No build command or
   output directory is needed — Vercel will detect the static files at the project root and the
   `/api` folder as serverless functions automatically.
3. Before your first deploy, set these **Environment Variables** in Project Settings →
   Environment Variables (see `.env.example` for the full list):
   - `ADMIN_PASSWORD` — the password used to log into `/admin`
   - `ADMIN_SESSION_SECRET` — a random string (`openssl rand -hex 32`) used to sign login sessions
4. **Connect Vercel KV** so commission requests, messages, and content edits actually persist:
   Project → Storage → Create Database → KV, then connect it to this project. Vercel injects
   `KV_REST_API_URL` and `KV_REST_API_TOKEN` automatically — you don't need to type them in.
   - Without a connected KV store, the API silently falls back to writing local JSON files in
     `/data`. That works for local development but **will not persist in production**, because
     Vercel's serverless filesystem is read-only/ephemeral once deployed.
5. Deploy. Vercel gives you a `*.vercel.app` URL (and you can attach a custom domain in Project
   Settings → Domains).

## How to open the admin dashboard

Once deployed (or running locally):

1. Go to `https://<your-site>/admin/login.html`. This page is intentionally not linked from the
   public storefront's navigation — bookmark it or share the URL directly with whoever manages
   the studio's back office.
2. Enter the password you set as `ADMIN_PASSWORD` in Vercel's environment variables.
3. You'll land on `/admin/index.html`, the dashboard itself, with tabs for:
   - **Overview** — quick counts of commissions, messages, and active packages
   - **Commissions** — every commission request, with a status dropdown (New / Quoted / In
     Progress / Completed / Declined) and a "View" button for full details
   - **Messages** — general contact-form inquiries, deletable once handled
   - **Commission Packages** — add, edit, delete, or hide the packages customers browse on the
     Commission page (name, craft, starting price, turnaround, summary)
   - **Gallery** — add, edit, or delete the work samples shown on the public Gallery page
   - **Services Copy** — edit the wording shown for each craft on the Services page
4. **Log Out** in the sidebar clears your session. Sessions also expire automatically after 12
   hours.

If you haven't deployed yet and want to preview this locally first: install the Vercel CLI
(`npm i -g vercel`), run `vercel dev` from this folder, add an `.env.local` (copy `.env.example`
and fill in `ADMIN_PASSWORD` / `ADMIN_SESSION_SECRET`), then open
`http://localhost:3000/admin/login.html`.

## The color palette

The site's palette is built from the DABS Co. logo — a deep plum for headings and dark bands, a
vivid purple as the primary accent (buttons, links, active states), and a softer mauve/rose as a
secondary accent, over a light lavender-tinted canvas background. It's defined entirely as CSS
variables at the top of `css/style.css`, so it can be re-tuned in one place without touching the
rest of the stylesheet.

## The commission flow (e-commerce style, without payment processing)

The Commission page now opens with a **package catalog** — cards pulled live from
`/api/content/products`, each with a craft tag, a starting price, and a turnaround estimate.
Picking one scrolls down and pre-fills the existing multi-step intake form (client type → craft
details → contact info → review). This deliberately stops short of a shopping cart with live
payment: DABS Co.'s actual process is quote-after-review, so submitting still produces a
reference number (e.g. `DABS-2026-0001`) rather than charging a card. If you'd like real checkout
and deposits later, that's a distinct addition (e.g. Stripe Checkout) layered on top of the
`package` field already captured in each submission.

## Managing content without touching code

Everything editable from `/admin` — commission packages, gallery items, and services copy — is
read live by the public pages via the `/api/content/*` endpoints, with each page falling back to
its original bundled copy if the API is briefly unreachable, so the site never shows a blank
section.

## Storage

See `api/_lib/store.js`. In short: Vercel KV in production, local JSON files in `/data` for
`vercel dev`. Swapping in a different database later (Postgres, Supabase, etc.) only requires
changing that one file — every API route calls `readCollection` / `addRecord` / `updateRecord` /
`deleteRecord` rather than touching storage directly.

## Notes

- **Placeholder artwork:** gallery and product images are optional — add an image URL from the
  admin dashboard, or leave it blank to keep the generated SVG motif placeholder.
- **Email notifications:** submissions are stored, not emailed. To notify the studio on each new
  commission/message, add a mail provider (e.g. Resend, Nodemailer + SMTP) inside
  `api/commission.js` and `api/contact.js`.
- **Admin security:** this uses a single shared password and a signed session cookie — enough for
  a small studio team. For multiple admin accounts or stronger auth, swap in a proper auth
  provider (e.g. Clerk, Auth.js) behind the same `requireAdmin` check in `api/_lib/auth.js`.
