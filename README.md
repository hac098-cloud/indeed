# Jobnova full-stack take-home

A responsive job recommendation board plus a reusable Indeed Apply workflow. The UI is a React/TypeScript implementation with search, filters, saved jobs, a job-detail view, application feedback, and a mobile H5 layout. The backend uses Playwright, encrypted browser-state snapshots, and SQLite-backed application state.

> Safety: use only your own profile and only apply to genuinely relevant roles. This project deliberately pauses at CAPTCHA, SMS/email verification, security challenges, and unsupported questions. It does not bypass platform protections.

## Quick start

Requirements: Node.js 20+.

```bash
npm install
npx playwright install chromium
cp .env.example .env
npm run dev
```

Open `http://localhost:5173`. The API runs at `http://localhost:8787`.

Create the session encryption key and paste it into `.env`:

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('base64'))"
```

Copy `profile.example.json` to `profile.json`, use your own information, and point `resumePath` to your resume. `.env`, `profile.json`, the resume, encrypted sessions, and the database should stay private.

## Commands

```bash
npm run workflow -- login       # create/sign in and verify manually
npm run workflow -- discover 3  # store a few relevant jobs
npm run workflow -- run 3       # apply to at most three stored jobs
npm run workflow -- resume      # handle verification in a visible browser
npm run workflow -- status      # inspect durable application status
```

Indeed changes its markup regularly, so selectors are intentionally conservative: only Indeed-hosted Apply flows are supported, unknown required questions stop the application, and a submission is recorded only after confirmation text is detected.

## Architecture

```text
React/Vite job board ── GET /api/applications ── Express API
                                                   │
CLI ── IndeedWorkflow ── Playwright browser         ├── SQLite status + event log
             │                                     │
             ├── manual-check safety gate           └── application repository
             ├── profile validator
             └── SessionVault ── AES-256-GCM encrypted storageState
```

- `src/`: responsive recommendation UI and local demo job data.
- `server/indeed.ts`: discovery and a deliberately bounded Apply state machine.
- `server/session-vault.ts`: authenticated encryption for cookies and local storage.
- `server/manual-check.ts`: CAPTCHA and verification detection before each meaningful step.
- `server/db.ts`: SQLite application records and immutable transition events.
- `server/cli.ts`: explicit login, discover, run, resume, and status operations.

## Session storage and restoration

After login and every workflow operation, Playwright's `storageState()` is serialized and encrypted using AES-256-GCM with a random 96-bit IV. The ciphertext, IV, and authentication tag are stored in `.data/indeed-session.enc`; the 256-bit key exists only in `SESSION_ENCRYPTION_KEY`. The browser is then closed. A later command decrypts the snapshot before creating a fresh browser context, restoring the session without keeping Chrome alive.

For a remote worker, replace the file with private object storage or a secrets database, wrap each user's data-encryption key with KMS, and use short-lived worker credentials. `storageState` is as sensitive as a password and must never be logged or committed.

## Manual verification and failures

The workflow checks the URL, visible text, and CAPTCHA frames/widgets after navigation and before every apply step. When a check is found it records `manual_action_required`, saves the exact step, encrypts the latest browser state, and stops. `resume` opens a visible browser so the user can complete the check themselves.

Unknown questions, missing Apply controls, external ATS redirects, and missing submission confirmation become `failed` with a diagnostic. Normal progression is `pending` → `in_progress` → `submitted`; every transition is appended to `application_events` for auditability. Retries are explicit rather than uncontrolled loops.

## Supporting multiple users

The module is intentionally single-user. To extend it, add `user_id` ownership to applications, events, profiles, and sessions; isolate browser contexts and queues by tenant; store documents in private object storage; use per-user envelope encryption with KMS; enforce authenticated row-level access; cap concurrency; and send short-lived resume links when manual action is needed.

## Verification

```bash
npm run build
npm test
```

The frontend is responsive at 375 px and expands into a two-pane master/detail experience on desktop. Keyboard focus, semantic labels, reduced motion, and empty states are included.

## Demo video checklist

Show desktop/mobile layouts, search, saved jobs, detail/apply feedback, the encrypted session file (never expose its contents or key), `workflow status`, and a manual-verification pause/resume. Redact personal data before sharing.
