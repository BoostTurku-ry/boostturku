# boostturku.com

The new website for **Boost Turku ry**, Turku's student-run entrepreneurship society. It replaces the old Webflow site with a community-first design built on real photos from Boost events.

**Stack:** Next.js 16 (App Router, Turbopack, Cache Components) · React 19 · TypeScript · Tailwind CSS v4 · [motion](https://motion.dev) · animated components from [reactbits.dev](https://reactbits.dev)

> Next.js 16 differs from older versions. Read `node_modules/next/dist/docs/` before using an API you're unsure about (see `AGENTS.md`).

## Getting started

```bash
npm install
npm run dev     # http://localhost:3000
npm run build   # production build (must pass before merging)
npm run lint
```

## Project structure

```
src/
├── app/                    Routes only: pages, layouts, metadata, icon
│   ├── layout.tsx          Root layout (html, fonts, theme script)
│   ├── (site)/             Public website: layout with header and footer, all public pages
│   ├── (admin)/admin/      Board admin: login, overview, applications, members, messages, board access
│   ├── auth/callback/      Where the board's sign-in link lands
│   ├── api/cron/daily/     Daily maintenance job (Vercel Cron)
│   └── globals.css         Design tokens (@theme) and base styles
├── components/
│   ├── brand/              Boost logo and other brand marks
│   ├── layout/             SiteHeader, SiteFooter, ScrollBar (the site's own page scrollbar)
│   ├── motion/             Our own small animation helpers (Reveal…)
│   ├── reactbits/          Third-party React Bits components (vendored, see its README)
│   ├── magicui/            Third-party Magic UI components (vendored, MIT)
│   ├── sections/<page>/    Page sections, grouped by page (home, about, alumni, boosther, programs, forms)
│   ├── sections/shared/    Sections used on several pages (PageHero, FAQ, Join, EventCard…)
│   └── ui/                 Reusable primitives: Button, Badge, Container, Photo, SectionHeading
├── content/                All copy and data, typed. No JSX here.
│   └── events-snapshot.json  Fallback archive if lu.ma is unreachable
├── hooks/                  Reusable React hooks (useMediaQuery…)
├── lib/                    Helpers: markdown, luma (live events), forms (server actions), email, env, dates, theme
│   ├── supabase/           Supabase clients (signed-in board member, and secret-key client for trusted writes)
│   └── admin/              Admin access check, data queries and server actions
├── proxy.ts                Refreshes the board's session on /admin pages
├── styles/                 Font setup
supabase/                   Local Supabase config, migrations (schema, row level security) and local seed data
└── assets/fonts/           Self-hosted font files (Axis)
public/images/
├── community/              Event and community photos (resized originals)
├── people/                 Portraits
└── alumni/                 Alumni company logos
```

### Rules of thumb

- **Content lives in `src/content/`.** If you're changing wording, dates, links or photos, you shouldn't need to touch a component.
- **`app/` only wires things together.** Page files import sections; sections import `ui/` and `content/`.
- **Sections belong to a page** (`sections/home/…`). When a section is needed on a second page, move it to `sections/shared/`.
- **`reactbits/` stays close to upstream.** Wrap it rather than restyling it in place. Lint rules are relaxed only for that folder.
- **Photos:** add them to `public/images/community/`, at most 2000px on the long side and as JPG, with a descriptive kebab-case name. Register each one in `src/content/photos.ts` with real alt text, then use it from page content or `gallery.ts`.

## Design language

Professional and minimal, with a community feel that comes from the photography rather than decoration.

- **Colours** (from the Boost brandbook, `../Boost Turku Brandbook + Guidelines.pdf`):
  - Text is Boost Burgundy `#25031A` on white pages, with light warm-grey surfaces `#F6F5F3`.
  - The one accent is Boost Red `#D52636`.
  - Always-dark sections (Impact, Join, Partners, footer) are flat burgundy.
  - Dark mode uses a neutral warm near-black, not the brandbook's burgundy tints.
  - **No gradients.** The brandbook's gradient glows were tried and dropped.
  - Tokens live in `globals.css`.
- **Type:**
  - **Alata** is for headings (`heading`), the hero headline and big numbers (`heading-display`). It has a single weight, so the site turns off the browser's fake bold.
  - **Instrument Sans** is for body text, interface text and small caps labels (`meta-label`).
  - Both are under the SIL Open Font License, loaded with `next/font/google` and served from our own domain. The brandbook fonts (Clash Display, Switzer) aren't used.
- **Icons:** Material Symbols in solid Boost red, used sparingly next to headlines (`components/brand/BrandIcon`).
- **Photos:** real community photos, used on every page, with rounded corners and no captions. Page headers show a small stack of prints (the only tilt). Set `focus` on a photo when a crop would cut someone off.
  - The originals are in `../Boost High Res Pics`. Resized copies (2000px max) are registered in `src/content/photos.ts`.
  - Extra page sets (mosaics and strips) are in `src/content/gallery.ts`.
  - Use `PhotoMosaic` (one large photo plus two or four) or `PhotoMarquee` (a slow strip that pauses on hover).
- **Editorial structure:** every section opens with a hairline rule and a numbered label, e.g. `(03) PROGRAMS`. The title and intro sit in a two-column "magazine" header (`SectionHeading`). Small labels, dates and meta use `meta-label`.
- **Signature moments** (keep these few, and don't add more):
  - The hero is a centred statement whose last word rotates (`RotatingText`), over an edge-to-edge strip of community photos that drifts slowly and pauses on hover (`HeroPhotoStrip`, photos set in `hero.strip`).
  - The manifesto resolves word by word as you scroll (`ScrollReveal`).
  - The programs index shows a red marquee band on hover (`FlowingMenu`).
- **Button order:** one primary (red) and one secondary (outline) per block, at most. Anything else, such as the Telegram and WhatsApp links, is a tertiary text button (`ghost`), set apart by a hairline. `CommunityButtons` takes `emphasis="secondary" | "tertiary"` for this.
- **Components:** flat, square-cornered buttons (`rounded-sm`), thin borders, no heavy shadows or stickers. Anything wrapping a button uses a radius of 4px plus its padding (the header is `rounded-xl` around 8px of padding).
- **Header:** a floating glass pill (`position: fixed`), so **every page's first section must reserve top space** (the home hero uses `pt-28`).
- **Atmosphere:** none. Clean white pages; the community photos carry the mood. No grain, gradients, glows or cursor effects.
- **Themes:** light and dark via `<html data-theme>`. Every colour token is redefined in `globals.css`. Use the `night` token for always-dark sections.
- **Motion:** subtle, and everything respects `prefers-reduced-motion`.

## Content source

The text, photos and history behind this site come from the knowledgebase in `../knowledgebase` (outside this repo): a full scrape of the old site, the lu.ma events archive and outside sources.

## Data sources

- **Events** come live from the public lu.ma calendar (`src/lib/luma.ts`) and are cached for an hour. If lu.ma can't be reached, the archive falls back to `events-snapshot.json`, and upcoming events show a link to lu.ma rather than claiming nothing is scheduled.
- **Community chats** (the Telegram channel and the WhatsApp community) are in `site.community` in `src/content/site.ts`.
- **Programs, board, partners and alumni** are typed data in `src/content/`. Update program `status` and dates each season.

## Backend and admin

Forms save to **Supabase** (free plan), emails go through **Resend**, and the site runs on **Vercel**. The board manages members, messages, applications and the blog at `/admin`.

**How it fits together**
- Public forms (`src/lib/forms.ts`) validate input, drop spam (hidden field and a per-email rate limit), and insert with the secret key.
- Every table has row level security. Only emails in `public.admins` can read or change anything, so even a leaked publishable key exposes nothing.
- Board members sign in with an emailed one-time link. Pages check access in `src/lib/admin/auth.ts` before loading data.
- `/api/cron/daily` runs every morning. It keeps the free Supabase project from pausing, deletes contact messages and ex-members after 12 months (as the privacy pages promise), and on Mondays emails a CSV backup of the member register to `BACKUP_EMAIL`.

**Applications** (`/admin/applications`)
- Each round is for one of: Startup Journey, Startup Marathon, OmaHomma, PoC grant, volunteer, board or chairperson. Each has a fixed public address, e.g. `/apply/startup-journey` or `/apply/volunteer`.
- The header's **Apply** menu lists all of them, grouped as Programs and Get involved, and marks open or upcoming rounds ("Open · closes 30 Jun"). It loads that status from `/api/apply-status` after the page appears, so the header stays static.
- A new round starts as an unpublished draft with that program's usual questions (`src/content/applications.ts`). Edit the title, Finnish-time dates, a Markdown introduction and the questions, then tick **Published**.
- While a published round is open, the program page shows "Applications open · closes …" with an Apply button, and the Get involved page shows board and chair calls to action. The public pages update as soon as you save.
- Review: statuses (new, reviewing, shortlisted, accepted, declined), board notes, email, delete, and CSV export with one column per question. Applicants who reapply with the same email update their answers.
- Chair rounds: applicants can agree to be published. With "Candidates page" on, candidates you approve appear at `/apply/chair/candidates` with only the answers marked public.

**Blog** (`/admin/blog`)
- **New post** starts a draft. Write in the editor (Markdown, with a toolbar for headings, lists, links and images, and a preview tab), add a cover image, excerpt and author, then **Publish**. It appears at `/blog/<address>` straight away.
- Images are resized in the browser and stored in the public `blog` bucket in Supabase Storage. Paste or drop images straight into the text.
- The publish date can be changed to backdate a post. **Unpublish** turns it back into a draft.
- Links from the old Webflow site keep working: `/post/<slug>` redirects to `/blog/<slug>`, and `/blogs` and `/resources` go to `/blog`. The 103 old Webflow posts keep their original addresses.
- Applications are deleted 12 months after their round closes. Rounds with no closing date (e.g. volunteering) delete each application 12 months after it was sent.

**One-time setup**

*Now (no domain needed)*
1. **Supabase:** create a project in the **EU North (Stockholm)** region, under a Boost-owned login (not a personal one).
   - Create the tables by running **all five** files in `supabase/migrations/`, oldest first, in the SQL editor (`…_init.sql`, `…_applications.sql`, `…_volunteer_applications.sql`, `…_blog.sql`, `…_open_ended_rounds.sql`). Or from this folder: `npx supabase link --project-ref <project ref>`, then `npx supabase db push`.
   - Add the first board member: `insert into public.admins (email, name) values ('you@boostturku.com', 'Your Name');`. Add the rest of the board from `/admin/access`.
   - Authentication → URL Configuration: set the Site URL to the live address (the `.vercel.app` one for now) and add these redirect URLs: `https://www.boostturku.com/auth/callback`, the production `.vercel.app` address plus `/auth/callback`, `https://*-<vercel-team-slug>.vercel.app/auth/callback` (preview branches like staging; the team slug is the last part of a preview URL) and `http://localhost:3000/auth/callback`. Don't allow every `*.vercel.app`: that would accept other people's sites too.
   - Until Resend is connected, Supabase's built-in sender only emails members of your Supabase team, and only a few per hour. Sign in with an address that's on the team until then.
2. **Vercel:** import the GitHub repo under a Boost-owned account. `vercel.json` sets the server region to Stockholm and schedules the daily job.
   - Add the variables from `.env.example` (Project → Settings → Environment Variables) for Production and Preview: the three Supabase keys, `CRON_SECRET` (any long random string) and `NOTIFY_EMAIL`.
   - `NEXT_PUBLIC_SITE_URL` can be left out: production uses the project's production domain and previews use their own URL. If you set it, set it for Production only.
   - Redeploy after changing variables. The admin overview lists anything still missing.

*When the domain is available*
3. **Domain:** in Vercel → Settings → Domains, add `www.boostturku.com` as the main domain and `boostturku.com` redirecting to it, then create the DNS records Vercel shows. In Supabase, change the Site URL to `https://www.boostturku.com`.
4. **Resend:** add the `mail.boostturku.com` subdomain (EU region), add the DNS records it shows (DKIM, plus SPF and MX on `send.mail`) in Squarespace DNS, wait until it says Verified, and create an API key with sending access. Using a subdomain keeps the Google Workspace mail on `boostturku.com` untouched; its existing DMARC policy also covers the subdomain, so skip Resend's optional DMARC record.
   - In Vercel, add `RESEND_API_KEY` and `EMAIL_FROM` (an address on the verified domain, e.g. `Boost Turku <noreply@mail.boostturku.com>`), optionally `BACKUP_EMAIL`, and redeploy.
   - In Supabase, Authentication → Emails → SMTP settings: turn on custom SMTP with host `smtp.resend.com`, port 465, user `resend`, the API key as password, and the same sender address. Sign-in links then reach any board member.
   - Optional: to let sign-in links open on a different device than the one that requested them, change the Magic Link template's link to `{{ .RedirectTo }}?token_hash={{ .TokenHash }}&type=email`.
   - Test: send yourself a message through the contact form and check that `NOTIFY_EMAIL` gets the note.
5. **Local development** uses a local Supabase in Docker (needs Docker Desktop running):
   - `npm run db:start` starts it, applies the migrations and seeds a test admin. It prints the local URL and keys.
   - Copy `.env.example` to `.env.local` and fill in those local values (`NEXT_PUBLIC_SUPABASE_URL=http://127.0.0.1:54321` plus the printed publishable and secret keys).
   - `npm run dev`, then sign in at `http://localhost:3000/admin/login` as `admin@boostturku.local`. The sign-in email lands in the local mail viewer at `http://127.0.0.1:54324`.
   - The database dashboard (Supabase Studio) is at `http://127.0.0.1:54323`. `npm run db:reset` wipes local data and re-runs migrations and the seed; `npm run db:stop` stops the containers.
   - Without Supabase keys the site still runs: forms show an "email us instead" message and `/admin` says it isn't connected.

**Board handover each year:** add the new board in `/admin/access`, remove the old one, and move the Supabase, Resend and Vercel logins to the new board.

## Status

- [x] Home, About, Programs (+ Startup Journey, Startup Marathon, OmaHomma, PoC Grant), Events, Alumni, BoostHer, Get involved, Contact, 404, sitemap
- [x] Forms, member register and board admin (Supabase, Resend, Vercel): code complete; needs the one-time setup above before launch
- [x] Application rounds for programs, board and chairperson, with public apply pages and a chair candidates page
- [x] Privacy policy and member register notice (`/privacy`, `/privacy/members`)

## Licence

The **source code** is released under the [MIT licence](LICENSE), © Boost Turku ry. You're welcome to learn from it or reuse it, for example for another student entrepreneurship society.

Not covered by the MIT licence:

- **Content:** texts, program descriptions and the privacy pages are © Boost Turku ry.
- **Photos** in `public/images` belong to Boost Turku ry and the photographers, and show real people. Don't reuse them.
- **The Boost name, logo and brand** are Boost Turku ry's and may not be used to represent another organisation.
- **Fonts:** Alata and Instrument Sans are under the SIL Open Font License and are downloaded by Next.js at build time; no font files are stored in this repo.
- **Partner and alumni company logos** (`public/images/partners`, `public/images/alumni`) are trademarks of their owners, shown only to identify them.
- **React Bits components** (`src/components/reactbits/`) are © David Haz under their own licence (MIT + Commons Clause, see the folder's `LICENSE.md`).
- **Magic UI components** (`src/components/magicui/`) are © Magic UI under the MIT licence (see the folder's `LICENSE.md`).
- **Icons:** Material Symbols paths in `src/components/brand/BrandIcon.tsx` are © Google under the Apache License 2.0. The Telegram and WhatsApp glyphs come from Simple Icons (CC0) and are trademarks of their owners.

Dependencies are installed from npm and aren't stored in this repo. They're MIT-licensed except GSAP, which uses its own [no-charge licence](https://gsap.com/standard-license) that allows use on websites.
