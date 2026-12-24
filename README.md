# SE-INTELLECT

A complete, production-style academic learning platform for **Cambridge International** (IGCSE, O Level, AS Level, A Level) and **Uganda National Curriculum / UNEB** (UCE, UACE) students — revision notes, exam-style practice, past-paper library, a full student dashboard, and a **private Administrator Portal with a real content management system (CMS)**.

Built as a single repository: a React single-page application served by an Express API with a SQLite database and local file storage.

---

## 1. Quick start

**Requirements:** Node.js **22.5 or newer** (the backend uses Node's built-in `node:sqlite` module), npm, and a modern browser. Chrome or Edge is only needed for the automated end-to-end tests.

```bash
cd "ELAM'S WORK"
npm install

# 1. Create the database, generate the seed PDFs and load the original SE-INTELLECT library
npm run seed:reset

# 2. Create the first administrator (there are NO default or hard-coded admin accounts)
npm run admin:create -- --email admin@your-school.org --password "YourStrongPass123" --name "Your Name"

# 3. Build the frontend and start the server
npm run build
npm start
```

Then open:

| Portal | URL |
| --- | --- |
| Student site | http://localhost:4173 |
| Administrator Portal | http://localhost:4173/admin/login |

The administrator password must be at least 10 characters and include a letter and a number. You can create more administrators either from the CLI or from **Admin Settings → Administrators** (an existing administrator must re-enter their own password to authorise the invitation).

### Development mode

```bash
npm run dev
```

Runs the API on `http://localhost:4000` (with auto-reload) and the Vite dev server on `http://localhost:5173`, which proxies `/api` to the backend.

### Useful scripts

| Script | What it does |
| --- | --- |
| `npm run seed:reset` | Deletes the local database and uploaded resources, then re-seeds curricula, subjects, topics, questions, original PDFs and 51 library resources. |
| `npm run seed` | Seeds only if the database is empty. |
| `npm run admin:create -- --email … --password … --name …` | Creates (or authorises) an administrator account through the secure server CLI. |
| `npm run generate:pdfs` | Regenerates the seed PDFs in `server/uploads/seed/`. |
| `npm run build` | Builds the React app into `dist/`. |
| `npm start` | Serves the API and the built app on port `4173` (`PORT` to override). |
| `npm run test:e2e` | Runs the browser end-to-end suite in `tests/e2e.mjs` against a running server. |
| `npm run test:sessions` | Runs `tests/session-persistence.mjs` — verifies persistent login across refresh, browser close/reopen, session restoration, logout and HTTPS cookie flags. |

### Environment variables

| Variable | Default | Purpose |
| --- | --- | --- |
| `PORT` | `4173` (`4000` in dev API) | HTTP port. |
| `SEINTELLECT_DB` | `server/data/se-intellect.db` | SQLite database file. |
| `E2E_BASE_URL` | `http://localhost:4173` | Target for the e2e suite. |
| `E2E_ADMIN_EMAIL` / `E2E_ADMIN_PASSWORD` | test admin created by the suite | Administrator used by the e2e suite. |
| `CHROME_PATH` | auto-detected Chrome/Edge | Browser executable for the e2e suite. |
| `AI_API_KEY` | _(not set)_ | Optional. An OpenAI-compatible API key. When set, ELAM answers open-ended questions with that language model; when empty, ELAM answers from the built-in SE-INTELLECT library. |
| `AI_BASE_URL` | `https://api.openai.com/v1` | Optional. Base URL for the OpenAI-compatible provider (e.g. Groq, OpenRouter, Gemini). |
| `AI_MODEL` | `gpt-4o-mini` | Optional. Model name used when `AI_API_KEY` is set. |

---

## 2. A note on Supabase

The original brief asked for Supabase (Auth, Postgres, Storage, RLS). In this build environment the managed Supabase/cloud service could not be activated, so **the platform ships with a self-contained backend that implements the same schema, rules and security requirements locally** — it is fully working, not a mock:

| Supabase concept | Local implementation in this project |
| --- | --- |
| `auth.users` + `profiles` | `users` table (`server/db.js`) with scrypt-hashed passwords |
| `user_roles` | `user_roles` table (`student`, `admin`); never writable from the student site |
| Auth sessions / JWTs | `user_sessions` table storing **SHA-256 hashes** of session tokens, delivered as separate `httpOnly` cookies (`sei_session`, `sei_admin_session`) |
| `login_activity` | `login_activity` table (successful and failed attempts, reason, IP, device, linked session) |
| `admin_audit_logs` | `admin_audit_logs` table (who, what, entity, details JSON, IP, time) |
| Postgres tables | SQLite (WAL mode, foreign keys) with the tables `curricula`, `qualifications`, `subjects`, `topics`, `resource_categories`, `resources`, `videos`, `questions`, `attempts`, `saved_notes`, `saved_resources`, `bookmarks`, `activity_log`, `donations`, `settings` |
| Storage bucket `educational-resources` | Folder `server/uploads/resources/` served **only** through permission-checked API endpoints (`/api/resources/:id/file`, `/download`) |
| RLS policies | Server-side authorisation on every endpoint: `requireStudent`, `requireAdmin`, `canAccessResource()` (public / registered students), ownership checks on student records |
| Service-role key | Not needed — no privileged credentials exist in frontend code or configuration |

Nothing in the React app talks to the database directly, and no secrets are shipped to the browser. Every `/api/admin/*` route verifies the administrator role on the server on every request.

If you later move to hosted Supabase, the table and column names were chosen to map almost one-to-one (see `server/db.js`), and the API routes in `server/routes/` are the only place that would need to change.

### Free Supabase Storage persistence (survive Render restarts)

Render's free tier has an **ephemeral filesystem**, so its local SQLite file and uploads are wiped on every deploy/restart; Render's own persistent disk requires a **paid** plan. To make accounts, sessions and uploads survive Render restarts **for free**, the app can mirror its SQLite DB and uploaded files to a **Supabase Storage** bucket (Supabase's free tier is enough). The email/password auth system, password hashes, accounts and all 306 DB queries stay exactly the same — `server/supabase-sync.js` simply persists the DB file and uploads:

1. Create a **free** project at [supabase.com](https://supabase.com).
2. In **Storage → Buckets**, create a bucket named `educational-resources` (leave it **Private**).
3. In **Settings → API Keys**, copy the **Project URL** and the **Secret key** (`sb_secret_...`; or the legacy `service_role` key if your project still uses legacy keys). Both formats are supported — server-side only, never put it in frontend code.
4. In the **Render Dashboard → your service → Environment**, add:
   - `SUPABASE_URL` = `https://<your-project-ref>.supabase.co`
   - `SUPABASE_SERVICE_ROLE_KEY` = `<your sb_secret_... secret key>`
   - `SUPABASE_STORAGE_BUCKET` = `educational-resources` (optional, this is the default)
5. Redeploy. On boot the server restores `state/se-intellect.db` and `uploads/*` from the bucket (or seeds a fresh DB on first run), and mirrors every write back to Supabase Storage (debounced 900 ms, plus flushed on SIGTERM). `/api/health` will report `"persistentStorage": "supabase-storage"` when enabled.

If the three variables are absent, persistence is a no-op and the app works exactly as before. Verify with `npm run test:sync` (uses a local mock Storage API to simulate a full server restart with the local disk wiped).

---

## 3. What is included

### Student experience

- **Home page** with the headline *"Your Journey to Academic Excellence Starts Here."*, instant search, curriculum overview and featured subjects.
- **12 subjects**, each with its own page and topic list: Mathematics, Biology, Chemistry, Physics, English, Business Studies, Economics, Computer Science, ICT, Geography, History, Additional Mathematics.
- **Topic learning pages** with revision notes, highlighted definitions, step-by-step explanations, worked examples, formula lists, exam tips, common mistakes, diagrams, KaTeX-rendered maths, embedded practice questions with model answers and mark schemes.
- **Past Papers library** and **Study Resources** with filters (curriculum, qualification, subject, category, year, session, paper, search) and an in-site **PDF viewer** (zoom, page navigation, fit-to-width, download, mobile reading). Word/PowerPoint/image resources open in a viewer or download sheet depending on type.
- **Practice & Exam mode**: multiple-choice, short-answer and structured questions; practice mode marks each answer instantly with feedback; exam mode runs a countdown timer and marks the whole paper at the end. Attempts are saved with total marks, percentage, per-question review, weak topics and time taken.
- **Revision Notes library**: searchable, grouped by subject, downloadable as PDF.
- **Student dashboard**: greeting, curriculum, selected subjects, topic progress, recent attempts, saved notes/resources, bookmarked questions, performance charts (Chart.js) and activity.
- **Powerful search** (navbar button, `/` shortcut or `/search`) across subjects, topics, notes, past papers, questions, formulas and definitions.
- **Accounts**: registration with curriculum, qualification and subject selection; secure login; password reset via a security question; profile editing.
- **Donate page** (`/pricing`, also reachable at `/donate`; the navbar link is labelled **Donate**): SE-INTELLECT is free — there are no premium plans or paywalls. The page shows two ways to support the platform, both going to **0701 160 820**: **Airtel Mobile Money** (USSD steps, copy-number button) and **Debit / Credit Card (Mastercard)**. A donate form records a pledge with a reference (e.g. `SEI-D-0001`), chosen amount and method, then shows step-by-step completion instructions. Card numbers, PINs and OTPs are never collected on the site.
- **ELAM — AI study assistant**: a floating "Ask ELAM" chat widget on every public page. ELAM greets students, answers questions about any of the 12 subjects (explanations from the revision notes, definitions, formulas with rendered maths, worked examples, model answers from the question bank), gives revision and exam technique advice, does quick calculations (arithmetic, percentages, square roots) and links each answer to the matching revision note and practice session. See the section below for how it answers.
- Fully responsive (desktop, laptop, tablet, Android, iPhone) with reduced-motion support and print styles for results.

### ELAM — the AI study assistant

ELAM lives in `server/ai-tutor.js` (the brain) and `src/components/ElamAssistant.jsx` (the chat widget), served by `POST /api/ai/chat` and `GET /api/ai/status`.

- **Works out of the box, no API key needed.** In `library` mode ELAM answers from the platform's own content: the 79 revision topics, 168 questions, a built-in glossary of ~130 school terms (osmosis, photosynthesis, Ohm's law, the quadratic formula, the Cold War, …) and study-skills guidance. It recognises greetings ("hello", "hi ELAM", "good morning"), thanks and goodbyes, explains what it can do, lists the subjects, matches practice questions from the bank and does safe arithmetic.
- **Optional full LLM mode.** Set `AI_API_KEY` (plus `AI_BASE_URL` and `AI_MODEL` for non-OpenAI providers such as Groq, OpenRouter or Gemini's OpenAI-compatible endpoint) and ELAM sends open-ended questions to that model with a school-tutor system prompt, while still linking relevant revision notes. If the provider fails or times out, ELAM falls back to the library answer automatically.
- **Animated avatar**: ELAM's portrait (`public/elam-avatar.webp` — a friendly young tutor with light brown skin and a wolfcut hairstyle) appears in the "Ask ELAM" launcher, the chat header and beside every reply, with a gentle floating motion, a pulsing orange ring and a playful wiggle on hover (all animations switch off for `prefers-reduced-motion`).
- **Chat widget**: "Ask ELAM" floating button → chat panel with typing indicator, clickable suggestion chips, links to notes and practice, chat history kept in the browser (`localStorage`), a "new chat" reset, keyboard support (Esc closes) and a mobile layout that fits a 390 px screen.
- **Rate limiting**: `POST /api/ai/chat` accepts up to 40 messages per 5 minutes per IP address and rejects empty or over-long (1000+ characters) messages.

### Administrator Portal (`/admin/login`)

A private portal completely separate from the student experience, with its own login page, its own session cookie and server-side role checks.

| Section | Capabilities |
| --- | --- |
| **Overview** | Registered students, active users right now, total login sessions, new registrations, students registered today/this week, failed logins today, published resources, active administrators; registration trend, logins (success vs failed), curriculum distribution, subject popularity; recent registrations, sign-in attempts and admin actions. |
| **Registered Students** | Search, filter by curriculum/status, sort by registration date, last login or name; Student ID, full name, email, curriculum, registration date, last login, account status; **View profile** shows subjects, learning progress, practice attempts, saved notes/resources, activity, login history and sessions; suspend/reactivate with an audited reason. |
| **Login Activity** | Chronological record of every student and admin sign-in attempt with date, time, status, failure reason, session information, device and IP. Filters: Today, Yesterday, Last 7 days, Last 30 days, custom range, All/Successful/Failed (failed shown separately), portal and search. Passwords and tokens are never stored or shown. |
| **Live Activity** | Authenticated sessions that are active right now (respecting the configurable inactivity timeout), auto-refreshing every 10 seconds, with session start, last activity, idle/active status, device/IP and an **End session** action. |
| **Student Progress** | Topic completion and practice performance per student, with averages and “active this week”. |
| **Content Management (CMS)** | See below. |
| **Video Studies** | Upload video lessons (MP4, WebM, MOV, M4V, OGG; up to 250 MB) with title, description, curriculum, subject, level, visibility (Public / Registered Students Only) and publish/draft status. Includes stats, search, watch preview, edit metadata, publish/unpublish, replace file and delete. Published videos appear immediately in the student **Video Studies** section (`/videos`). |
| **Examination Management** | Create, edit, preview and delete multiple-choice, short-answer and structured questions with options, marking schemes, keywords, model answers and explanations. |
| **Admin Settings** | Platform name, support email, inactivity timeout, registration availability, site announcement; administrator accounts (invite with your own password, suspend/reactivate); curricula & qualifications; resource categories; subjects & topics (including full revision-note content editing); the donation number (default `0701160820`); **Donations** tab listing every pledge with confirmed total, Airtel/Mastercard counts, status (pledged → confirmed → cancelled) and delete. |
| **Audit Logs** | Every administrative action with administrator, action, entity, details JSON and IP address. Entries are written by the server only. |
| **Logout** | Revokes the admin session on the server. |

### Content Management System (CMS)

- **Add New Resource**: drag-and-drop or browse for a file (PDF, DOCX, DOC, PPTX, PPT, JPG, PNG; max 60 MB), automatic detection from the file name (category, qualification, subject, year, session, paper number, board), title, description, curriculum → qualification → subject → topic cascade, category, exam year, session, paper number, linked past paper (for mark schemes), visibility (**Public / Registered Students Only** — every resource is free for registered students; rows saved earlier as “premium” are treated as registered-only) and **Save as draft** or **Publish resource**.
- **Bulk upload**: up to 25 files at once with per-file validation, duplicate detection, auto-categorisation, editable metadata per file, batch defaults, upload progress, per-file results and the option to upload flagged duplicates anyway or return to fix failed files.
- **Resource library**: search and filters (curriculum, qualification, subject, category, status, visibility, year, sort), pagination, and actions **Preview, Download, Edit metadata, Replace file, Publish/Unpublish, Delete**. Replacing a file increments the resource version while keeping its placement and links.
- **Content organisation tree**: curriculum → qualification → subject → category with live counts; selecting a category filters the library.
- **Content statistics**: totals per category, storage used, downloads and recently uploaded files.
- **Automatic integration**: a published resource is immediately searchable and visible on the matching student subject page, the Past Papers / Study Resources / Revision Notes libraries and site search, subject to its visibility. Drafts are never visible to students.
- **Duplicate detection** uses the SHA-256 checksum of the file; an identical file returns a clear warning (`DUPLICATE_FILE`) instead of silently overwriting.

### Video Studies

Students can watch teacher-uploaded video lessons at `/videos` (linked in the navbar, footer and Home page) using an HTML5 player with HTTP byte-range streaming for smooth seeking, subject/search filters, a lesson list and view counts. Administrators manage lessons at `/admin/videos`: upload a video file, set its title, description, curriculum, subject, level, visibility and publish status, then watch a preview, edit details, replace the file, publish/unpublish or delete it. A published video appears in the student section immediately; drafts stay hidden. Videos are stored under `server/uploads/videos/` (excluded from git) and tracked in the `videos` table with full audit logging.

### Authentic materials policy

The library contains **only original SE-INTELLECT practice materials** generated by the platform (practice papers, mark schemes, revision notes, worksheets, formula sheets, study guides) — no official examination papers are fabricated. Resources are marked as “SE-INTELLECT original” unless an administrator explicitly ticks *“This is a genuine official examination paper or mark scheme”* when uploading legitimately sourced material.

---

## 4. Security model

- Passwords hashed with **scrypt** and a per-user salt; verification is timing-safe.
- Session tokens are random 256-bit values stored **only as SHA-256 hashes** in `user_sessions`; cookies are `httpOnly`, `SameSite=Lax`, and `Secure` when served over HTTPS (Render / custom domain).
- **Persistent sessions:** "Remember me" is checked by default for both students and administrators. Signing in (or registering) sets a persistent `Max-Age=2592000` (30-day) httpOnly cookie and a matching 30-day server-side session, so closing the browser or restarting the computer does **not** sign the user out. The session's server-side expiry slides forward on every authenticated request and the persistent cookie is refreshed on API calls, so an active user stays signed in. On app load the site automatically calls `/api/auth/me` (and `/api/admin/auth/me`) to restore the session, and visiting `/login` or `/admin/login` with a valid session redirects straight to the dashboard. Only an explicit logout, revocation (e.g. password reset or admin "End session"), account suspension, or 30 days of inactivity ends a persistent session. Unticking "Remember me" still gives a browser-session-only cookie for shared devices.
- Separate cookies for students (`sei_session`) and administrators (`sei_admin_session`) — signing out of one portal never affects the other.
- Role checks on the server for every admin endpoint (`requireAdmin`), student endpoint (`requireStudent`) and resource download (`canAccessResource`).
- Students cannot promote themselves: `PATCH /api/profile` ignores role fields; roles live in `user_roles`.
- Failed sign-in attempts are rate limited (student 6 per 15 minutes, admin 5 per 15 minutes) and logged with the reason, IP and device.
- Uploads are validated by extension, MIME type, size (60 MB) and stored under random UUID names; the original file name is kept only as metadata.
- Admin accounts exist only through the server CLI (`npm run admin:create`) or an invitation confirmed with the inviter's own password. There are no default credentials and no credentials in frontend code.
- Every administrative change is written to `admin_audit_logs` (including logins, publish/unpublish, uploads, deletes, suspensions, settings and role changes).

---

## 5. Testing

```bash
# terminal 1 — fresh database, admin, build and server
npm run seed:reset
npm run admin:create -- --email admin@your-school.org --password "YourStrongPass123" --name "Admin"
npm run build
npm start

# terminal 2
npm run test:e2e
npm run test:sessions   # persistent login across browser restarts (25 checks)
npm run test:sync       # Supabase Storage persistence across a simulated Render redeploy (12 checks)
```

`tests/e2e.mjs` drives the real app in Chrome/Edge with `playwright-core` and covers **190 checks**:

- API health and rejection of unauthenticated admin requests
- Administrator login page, invalid credentials, show/hide password, successful login, sidebar and all ten portal pages, settings tabs, question preview
- Student registration, role/cookie isolation, appearance in Registered Students, profile modal
- Failed vs successful logins recorded separately in Login Activity
- Students blocked from `/admin/*`, all `/api/admin/*` endpoints and role escalation
- Live Activity sessions
- CMS single upload with auto-categorisation → visible on the student subject page, search, PDF viewer (canvas render, zoom), download permissions, unpublish/publish, edit metadata, replace file (version 2)
- Bulk upload of two PDFs → visible on the Biology and Chemistry pages
- Practice session with instant marking → results page and dashboard
- Public/student pages render, KaTeX maths, revision-note PDF download, past-paper library
- 3D animated logo: six-face cube with the SE-INTELLECT emblem on every face and a running rotation animation
- Donate page: navbar link renamed, no premium/paid content, both methods (Airtel Mobile Money + Mastercard) show 0701 160 820, copy-number button, Airtel and Mastercard pledges → receipts with references and instructions, validation, private admin API, old plan-interest endpoint gone
- Admin Donations tab: pledges listed, status changed to confirmed, confirmed total updates, test pledges deleted in cleanup
- Video Studies: admin upload, public API, byte-range streaming (200 + 206), admin page listing, student player and navbar link, unpublish hides / re-publish restores, test video deleted in cleanup
- ELAM AI assistant: status endpoint, input validation, greeting, "hi" reply, illustrated animated avatar (launcher, header, replies), photosynthesis explanation with topic link, quadratic formula with rendered KaTeX, all 12 subjects listed, quick calculation, polite fallback, new-chat reset, History topic answer, link navigation, and a 390 px mobile layout check
- LLM mode (`tests/llm-mock.mjs`, run separately with `node tests/llm-mock.mjs`): mock OpenAI-compatible provider — model call, key/base URL/model, ELAM system prompt, history forwarding, local greetings without a model call, and fallback to the library when the provider is down
- Mobile (390 px) and tablet (820 px) overflow checks for the student site, donate page/modal and admin portal
- Audit log entries, admin logout and session revocation, cleanup of test resources, test videos and test donation pledges

`tests/session-persistence.mjs` (run with `npm run test:sessions`, or `E2E_BASE_URL=... npm run test:sessions` against a running server) uses a real persistent Chrome profile and covers **25 checks**: registration/login persistent httpOnly cookies, default "Remember me", page refresh, closing and reopening the browser, automatic session restoration on `/login`, explicit logout revoking the server-side session and surviving browser reopen, the same lifecycle for the administrator portal, opt-out session-only cookies, and `Secure` + `Max-Age` cookie attributes for HTTPS deployments.

The suites create uniquely named test students (which remain in a development database) and delete the test resources they upload. Run them against a fresh seeded database, then `npm run seed:reset` again if you want a completely clean library.

---

## 6. Project structure

```
ELAM'S WORK/
├── index.html                 Vite entry
├── package.json
├── vite.config.js
├── public/favicon.svg
├── scripts/generate-pdfs.js   Generates original seed PDFs with pdfkit
├── server/
│   ├── index.js               Express app, API mounts, static dist/, SPA fallback
│   ├── db.js                  SQLite schema + helpers (node:sqlite)
│   ├── security.js            scrypt hashing, tokens, validation
│   ├── middleware.js          Cookies, session resolution, requireStudent / requireAdmin
│   ├── user-service.js        Sessions, login activity, user serialisation
│   ├── helpers.js             Upload handling, error helpers
│   ├── grading.js             Keyword-based auto-marking
│   ├── pdf-utils.js / pdf-builders.js   Generated notes and practice papers
│   ├── seed.js                Curricula, subjects, topics, questions, resources
│   ├── create-admin.js        Secure CLI for administrator accounts
│   ├── content/               Curricula, subjects, topics, questions, seed resources
│   ├── routes/
│   │   ├── auth.js            Student auth, password reset, /me
│   │   ├── admin-auth.js      Admin login, logout, /me
│   │   ├── admin.js           Monitoring, CMS, exams, settings, audit logs
│   │   ├── public.js          Subjects, topics, resources, search, meta
│   │   └── student.js         Practice, attempts, bookmarks, progress, profile, dashboard
│   ├── uploads/seed/          51 generated original PDFs
│   ├── uploads/resources/     Uploaded files (the "educational-resources" storage)
│   └── data/se-intellect.db     SQLite database (created by seed)
├── src/
│   ├── main.jsx, App.jsx
│   ├── styles/                base.css (design system), public.css, admin.css
│   ├── lib/                   api.js, hooks.js, format.js, charts.js, icons.js
│   ├── context/               AuthContext, AdminAuthContext, ToastContext
│   ├── components/            Navbar, Footer, Logo (3D animated), SearchOverlay, PdfViewer, ResourceViewer, ResourceCard, ResourceLibrary, MathText, Modal, Ui…
│   └── pages/
│       ├── Home, Subjects, SubjectDetail, Topic, PastPapers, StudyResources,
│       │   RevisionNotes, SearchPage, Practice, AttemptResult, Pricing,
│       │   Dashboard, Profile, Login, Register, ForgotPassword, NotFound
│       └── admin/
│           ├── AdminLogin, AdminLayout, AdminOverview, AdminStudents,
│           │   AdminLoginActivity, AdminLiveActivity, AdminProgress, AdminContent,
│           │   AdminExaminations, AdminSettings, AdminAuditLogs
│           ├── StudentDetailsModal, QuestionFormModal, TopicFormModal, AdminUi
│           ├── content/       ResourceFormModal, BulkUploadModal, ReplaceFileModal
│           └── settings/      PlatformTab, AdminsTab, TaxonomyTab, SubjectsTab, DonationsTab
└── tests/e2e.mjs              Browser end-to-end suite
```

---

## 7. Routes

**Student site:** `/` · `/subjects` · `/subjects/:slug` · `/subjects/:slug/topics/:topicSlug` · `/past-papers` · `/study-resources` · `/revision-notes` · `/practice` · `/pricing` (Donate, also `/donate`) · `/search` · `/dashboard` · `/results/:id` · `/profile` · `/login` · `/register` · `/forgot-password`

**Administrator Portal:** `/admin/login` · `/admin/dashboard` · `/admin/students` · `/admin/login-activity` · `/admin/live-activity` · `/admin/progress` · `/admin/content` · `/admin/examinations` · `/admin/settings` · `/admin/audit-logs`

---

## 8. Design

- Math-paper background (subtle green grid) with paper-white surfaces.
- Palette: light green `#A8D5B5`, deep green `#286B4B`, soft green `#E8F3EB`, paper `#FAFCF9`, white `#FFFFFF`, text `#26352D`, borders `#DCE8DF`; light-only, no bright yellow/orange and no dark page backgrounds.
- Typography: **Fraunces** (display) and **Manrope** (interface), bundled locally via `@fontsource-variable`.
- Branding: **SE-INTELLECT** wordmark with an animated 3D logo cube (CSS 3D transforms, floating spark, shadow ring) used in the navbar, footer and both login pages.
- Icons: Lucide. Charts: Chart.js. Maths: KaTeX. PDF rendering: pdf.js (bundled worker).

---

## 9. Known limitations

- **Local backend instead of hosted Supabase** — see section 2. All security requirements are enforced server-side. Optional free Supabase Storage mirroring (section 2) makes data survive Render free-tier restarts without a paid disk.
- **Auto-marking of written answers is keyword-based** (one mark per matched marking point). It is consistent and explainable, but it is not a human examiner; model answers and explanations are always shown after marking.
- **Single-server deployment**: uploads live on local disk under `server/uploads/resources`, so horizontal scaling would require shared storage.
- **E2E test students** are not deleted (there is no delete-student endpoint by design; accounts are suspended, not erased). Reset the database with `npm run seed:reset` for a clean state.
- Official past papers are not included; only original SE-INTELLECT materials ship with the platform. Administrators can upload legitimately sourced official papers and mark them as official.

---

## 10. Publishing the project on GitHub

This folder is already a Git repository with an initial commit and a `.gitignore` that keeps out `node_modules/`, the `dist/` build, the local SQLite database (`server/data/*.db*`) and uploads. Those are recreated automatically the first time the server runs (`npm install`, `npm run build`, `npm start` — the library seeds itself if the database is empty).

### Push it to your own GitHub account

1. Create an empty repository on GitHub (no README, no .gitignore): go to <https://github.com/new>, name it e.g. `se-intellect`, and click **Create repository**.
2. In a terminal inside this folder (`ELAM'S WORK`), connect the repository and push:

```bash
git remote add origin https://github.com/<your-username>/se-intellect.git
git branch -M main
git push -u origin main
```

If Git asks for a password, use a **Personal Access Token** (GitHub → Settings → Developer settings → Personal access tokens → Fine-grained tokens, with *Contents: Read and write* on that repository) as the password, or sign in with Git Credential Manager.

Afterwards, `git add .`, `git commit -m "..."` and `git push` publish any new changes.

### Hosting the live site (for example on Render)

GitHub stores the code; to run the full platform online, connect the repository to a host that runs Node.js (Render, Railway, Fly.io or a VPS). With [Render](https://render.com):

1. Sign in at Render with GitHub → **New +** → **Web Service** → choose the `SE-INTELLECT` repository.
2. Settings:
   - **Runtime:** Node
   - **Build command:** `npm install --include=dev && npm run build`
   - **Start command:** `node server/index.js`
   - **Instance type:** Free (for testing) or Starter (for a permanent site)
3. Environment variables:
   - `NODE_VERSION` = `22.23.4` (must be **22.5 or newer** — the app uses the built-in `node:sqlite` module; the `.node-version` file also pins this)
   - `ADMIN_EMAIL` and `ADMIN_PASSWORD` — optional, used **only on first boot** when no administrator exists yet, to create the first admin account automatically. `ADMIN_PASSWORD` needs at least 10 characters with a letter and a number.
4. Click **Create Web Service**. The first boot seeds the library (12 subjects, 79 topics, 168 questions, 51 resources) and creates the admin from the environment variables. Your site is live at `https://<service-name>.onrender.com` and the portal at `/admin/login`.

Notes:

- **No database server is needed** — SQLite is embedded in the app.
- On hosts with an **ephemeral filesystem** (Render's free instance type), the database and uploads reset whenever the service restarts or redeploys. For a permanent site, attach a **persistent disk** (e.g. mounted at `server/data` and `server/uploads`) on a paid instance type.
- After the first administrator exists, `ADMIN_EMAIL` / `ADMIN_PASSWORD` are ignored; further admins are added from the Administrator Portal (Settings → Admins) or with `npm run admin:create`.
