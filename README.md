# Akoizo

[![Akoizo. Free Science Olympiad prep for Divisions A, B, and C.](documents/readme/banner.png)](https://akoizo.app)

A free Science Olympiad study space with separate student and instructor accounts, a chrome-and-pixel visual identity, and Ako the animated lab rat.

[Open Akoizo](https://akoizo.app) · [Browse study tools](https://akoizo.app/study-tools)

## Contents

- [Working pages](#working-pages)
- [Run locally](#run-locally)
- [Verification](#verification)
- [Events](#events)
- [Structure](#structure)
- [Ako pixel companion](#ako-pixel-companion)
- [Event attendance](#event-attendance)

## Working pages

Firebase handles email/password and Google authentication. Turso stores schools, verified school membership, student divisions, assignments, and progress records. There are no public preview dashboards or fictional students and scores.

- `/login/student` and `/login/instructor`: login, signup, password reset, and recovery of unfinished enrollment.
- `/dashboard/student`: saved A/B/C division, searchable event catalog, assignments, and progress.
- `/dashboard/student/events/[eventId]`: redirects to Lessons. Event cards link directly to Lessons; Rules is always last in the event toolkit.
- `/dashboard/student/events/[eventId]/[toolId]`: study-tool pages, including a locally hosted event PDF section for Rules, with its original PDF page range beside the title.
- Video Grader and Course Generator: all 17 supported Division B/C build-event combinations now have rule-grounded Gemini video feedback, generated course diagrams, exports/imports, and direct course handoff. See [build event tools](documents/BUILD_TOOLS.md).
- `/dashboard/instructor`: school credentials, student roster, lesson/test/points totals, progress by event, and saved practice/ranked assignments with due dates.
- `/rankings`: earned points only, using generated public learner names. Empty until students earn points in ranked tests.
- `/` and `/mission`: public landing and mission pages.
- `/support`, `/donate`, `/contact`: what Akoizo costs to run, PayPal/card donations, school sign-up email
  (set `NEXT_PUBLIC_PAYPAL_DONATE_ID`).
- `/study-tools`: public Science Olympiad study-tools guide and division event catalog.
- `/sitemap.xml` and `/robots.txt`: generated crawler files for Google Search Console; see [SEO setup](documents/SEO.md).

Instructor enrollment checks the private invitation setting before creating school membership. Each campus shares one roster across its instructors. Enrollment passwords are supplied through private server environment settings; see the empty setting names in `.env.example`. Students obtain their campus joining password from their instructor. Instructors can reveal their campus student joining password from their authenticated dashboard or settings. Verification uses salted hashes. Instructors can view and manage only their campus students.

Add or update communities in [`communitypasswords.json`](communitypasswords.json). See [adding communities](documents/COMMUNITIES.md) for the entry format and private password setup. Normal builds automatically update the community selector and enrollment rules.

On the first service request after this update, a one-time migration merges existing active groups within each campus and sets its password. Student IDs, progress and assignments are preserved; previously closed groups remain closed. The migration does not run again after a campus is deleted or recreated.

Practice Tests has searchable libraries, embedded papers and answer sheets, saved attempts, points/percentage scores, green multiple-choice corrections and written rubric feedback. All 46 Division B/C events have at least five 2027-topic papers: 291 active papers and 10,887 answer fields, including clearly labeled original curriculum forms and repaired archived editions. Written build/skill exercises supplement practical preparation. Prior source IDs and scoring remain available for saved attempts. Written explanations receive provisional scores pending Auto Grade or instructor rubric review; exact short answers, numerical answers and multiple choice grade immediately. See [practice catalog and scoring](documents/PRACTICE_TESTS.md) for coverage and source limitations. Submissions complete one pending practice assignment and increase practice totals without awarding ranked points.

## Run locally

Use Node.js 24+ and npm. Copy `.env.example` to `.env.local` and configure Firebase and Turso as described in [service setup](documents/SERVICE_SETUP.md). Existing local credentials are reused.

```sh
npm ci
npm run dev
```

Open the address printed by Next.js (normally `http://127.0.0.1:3000`).

```sh
npm run typecheck
npm test
npm run build
npm start
```

The schema and season catalog initialize idempotently on the first service request. No sample accounts or scores are seeded. All private APIs verify Firebase tokens and school membership independently of browser navigation.

## Verification

`npm test` covers enrollment, password hashing/rotation, cross-school and cross-role authorization, assignment dates and divisions, persistent division changes, progress queries, the mascot rig, practice scoring, catalog integrity, submission retries, and instructor rubric review.

The browser check expects a local server on port 3002 by default; set `TEST_BASE_URL` to use another address. It requires installed Google Chrome.

```sh
npm run start -- --port 3002
npm run test:browser
```

For an integration run that creates and then deletes its own temporary Firebase and Turso records:

```sh
node scripts/browser-check.mjs --live
```

Use a staging project for repeated live verification. Screenshots are saved under ignored `documents/qa/`. See [verification](documents/VERIFICATION.md).

## Events

Division B and C each use the official 2027 slate of 23 events. Division A follows the supplied **2027 Florida Elementary Science Olympiad manual**: 15 regular events and 2 explicitly marked special events. Special event availability varies by tournament. Event types guide preparation; they do not replace competition rules. See [product scope and sources](documents/FEATURES.md).

## Structure

The three 2027 rulebooks and 63 event sections are checked in under `public/rules/2027/`, so Rules does not depend on external PDF URLs. `src/lib/event-rule-pages.json` defines inclusive, one-based PDF page ranges (including cover pages in the count). With Python and `pypdf` installed, run `python scripts/extract-event-rules.py` after replacing a manual or updating the ranges. The script preserves original pages and verifies every extracted page against its source. See [rulebook sources](documents/RULEBOOKS.md).

`src/app/` contains pages and server APIs; `src/components/` contains UI; `src/lib/` contains the event catalog, authorization, data model, and school services. `tests/` covers business rules and persistence with an isolated SQLite database. Feature documentation lives in `documents/`.

The Next.js application is ready for standard server deployment. It has not been deployed by this task. Configure service secrets and Firebase authorized domains on the host; do not use a static export. Remaining content and release work is tracked in [BACKLOG.md](BACKLOG.md).

Akoizo is independent and is not affiliated with Science Olympiad, Inc.

## Ako pixel companion

<img src="documents/readme/ako-companion.png" alt="Ako the pixel-art lab rat beside a speech bubble that reads Ask Ako" width="660">

Ako is original code-drawn, 48×48 pixel artwork, shared by the page mascots and the roaming companion. Animation design references [PerfectPixel Studio](https://github.com/gykim80/perfectpixel-studio), especially its `internal/sprite/presets.go` motion catalog and fixed-frame, shared-palette, stable-anchor approach. No external generation service or API key is required.

- Click the roaming Ako for expression previews and controls. Right-click him (or focus him and press M) to toggle encouragement; the preference survives reloads.
- Triple left-click a spot to drop cheese. Ako runs there, eats, and celebrates. Typing fields are excluded. The Give cheese button (or F while focused on Ako) also works with touch and keyboard.
- Encouragement appears as text bubbles at most once every 75 seconds after the greeting. Reduced-motion preferences and the site's motion setting disable roaming and frame animation; feeding remains available.
- Clips: idle, wave, thinking, angry (red), happy (sparkles), sad, walk, run, eat, sleep, and surprised. Click an expression to preview it.
- Future chat code can import `setAkoMood` from `src/lib/ako-motion.ts`, call `setAkoMood('thinking', 30000)` while waiting, and `setAkoMood('happy')` when finished. These are animation hooks; there is no chatbot backend in this change.

Run `node scripts/ako-browser-check.mjs` against the development server at port 3000 (or supply `TEST_BASE_URL`) to verify feeding, emotions, mute persistence, keyboard controls, and mobile bounds.

On a practice test, **Ask Ako** beside any question (or **Study this test with Ako** in his controls) opens a study chat powered by Gemini (`GEMINI_API_KEY`). Ako reads the open question and its published key on the server, and after giving an answer he asks the student to explain why. A wrong explanation makes him mad until it is corrected; after three misses he explains it himself. `node scripts/ako-chat-browser-check.mjs` verifies the chat and his reactions with mocked accounts and a scripted model.

### Account settings and placement

The signed-in header and mobile navigation link to `/settings/student` or `/settings/instructor`. Students can edit their full name, configure Ako, and leave a community. Instructors can reveal the campus joining password, rename students in their campus roster, and close the shared campus community after typing its group name. Closure affects every student and instructor in that campus.

Community closure is a logical deletion: it invalidates joining passwords and memberships and removes assignments. Leaving also removes the student's assignments and roster access. Authentication accounts and individual learning records are retained so the same account can re-enroll without losing progress. Every authenticated request checks active membership; closed/departed members are excluded from rankings. The new membership tables are created by the existing idempotent schema initialization.

Ako is now the only page character. Dragging him anchors him and saves his screen position in this browser. The panel's Anchor in place / Release anchor button controls roaming; when anchored, feeding happens at his current position. The student settings controls share the same saved browser preferences for visibility, encouragement, and anchoring.

`node scripts/settings-browser-check.mjs` checks placement and both settings interfaces using mocked account APIs (no real account changes). `npm test` checks name authorization, membership revocation, preserved progress, password invalidation, and re-enrollment with an isolated SQLite database.

## Event attendance

Signed-in members can open **Attendance** from the top navigation at `/attendance`. Instructors can also use **Attendance** in their dashboard toolkit. Teachers schedule individual event days with a title, opening/closing date and time, and a map location. Every day receives an independent eight-character code. Teachers can copy or rotate codes, cancel events, review per-student attendance and event check-ins, export the full roster report as CSV, and see community members active in a visible tab within the last 90 seconds.

Students check in with the event code and a fresh browser location during the teacher's window. The authenticated server enforces school and saved-roster membership, code, time, and the 804.672-meter (0.5-mile) boundary, including reported position uncertainty. Location accuracy must be 200 meters or better and the sample must be at most 60 seconds old. Repeated submissions count once. Only check-in time, distance, and accuracy are stored; exact student coordinates are not retained. Browser location is permission based and can be spoofed; it is a practical proximity check, not proof of physical presence. Production location access requires HTTPS (localhost works for development).

Events snapshot the current student roster when created, so later enrollees do not accumulate retroactive absences. Attendance percentages use completed, non-cancelled events from that roster. Upcoming and cancelled days do not affect rates. Community presence uses a 30-second heartbeat throughout the signed-in app; it does not request or track location.

The popup map uses Leaflet and attributed OpenStreetMap tiles without an API key. For the address search bar, set the **server-only** `GEOAPIFY_API_KEY` in `.env.local` and your deployment's environment, then restart/redeploy. Obtain a key from [Geoapify](https://www.geoapify.com/geocoding-api/), which offers a free tier. Without this key, map clicking and the teacher's current-location button still work, and address search explains the missing setup. Public OpenStreetMap tiles are subject to the [tile usage policy](https://operations.osmfoundation.org/policies/tiles/); use an appropriate hosted tile provider if traffic grows. The attendance tables are installed automatically by the existing database initializer.

`npm test` includes attendance authorization, timing, geofence, accuracy, duplicates, analytics, code rotation, cancellation, throttling, and presence checks using an isolated SQLite database. With the local app running, `node --experimental-strip-types scripts/attendance-browser-check.mjs` checks the teacher/student screens and location workflow using mocked sign-in and address search plus the real attendance service. Set `TEST_BASE_URL` if the app is not on port 3006.

Teachers can permanently delete an event from its detail panel, including past and cancelled events. The confirmation explains that deletion removes its attendance records from schedules, analytics, and exports for the entire community.
