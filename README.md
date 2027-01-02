# Tikora Academy

A client-side Progressive Web App (PWA) for technical, vocational, academic, and creative learning. Tikora Academy brings structured courses, lessons, knowledge checks, assessments, completion records, career resources, creative academies, maps, and learner tools into one installable experience.

## Platform overview

- **35 courses**, **12 categories**, **1,506 learning units**, and **1,064 quiz questions** in the current catalogue.
- **80% assessment pass threshold** with an attempt registry.
- Self-paced learning with course-specific lesson and assessment flows.
- Creative and specialist learning areas, including music, dance, drama, visual arts, career development, and practical learning tools.
- Progressive Web App support with a service worker and offline caching.
- Accessibility features including adjustable typography, display zoom, voice features, and device-native scrolling.

## Architecture and current boundaries

The deployable runtime is the self-contained `app/` directory. `app/index.html` loads browser modules in a fixed order; `app/service-worker.js` manages offline caching; and the standalone PWA remains independently deployable.

**Identity is shared with TIKORA.** Standalone Academy uses the same TIKORA Supabase Auth project through `app/academy-auth.js`. When embedded in TIKORA, the host passes the current session and canonical profile through the origin-checked `TikoraAcademyBridge`; Academy does not create a separate identity store. The access token stays in memory and is sent only to the configured TIKORA Supabase functions.

**Learning records are server-authoritative.** The shared TIKORA Supabase project contains the Academy LMS schema and the active `academy-learning` Edge Function. Authenticated operations cover learner overview, lesson progress, randomized assessment challenges, server-side grading, assessment attempts and completion certificates. The active `academy-classroom` function handles course controls, enrolment and live classroom operations. Browser-local state may support interface preferences or caching; it is not the authority for learner progress, grades or issued certificates. Lesson completion is learner self-attested, not independent proof of practical competence. Certificates are Academy course-completion records and do not imply HEART/NSTA or government accreditation.

The standalone repository also contains a `database/` design directory for reference and development. Production Academy schema changes belong in the main TIKORA repository's ordered Supabase migrations and use the existing TIKORA project. Do not create a separate Academy Supabase or LiveKit project.

**Payments are not available in this release.** Bank-transfer instructions, stored bank account information, donation checkout, receipt collection, and the previous payment page have been removed. PayPal card processing is not configured or active.

## Repository layout

```
app/                         Deployable PWA runtime and browser modules
  assets/
    brand/                   Tikora Academy identity assets
  images/                    Map-library marker and layer assets
  index.html                 PWA entry point and page markup
  manifest.json              Install metadata and app icon
  service-worker.js          Offline cache and asset lifecycle
  *.js                       Ordered application and feature modules
  *.css                      Global and feature styles
  *.jpg                      Course and learning media
courses/                     Generated course registry
database/
  migrations/                PostgreSQL schema and RLS migrations
  seeds/                     Catalogue seed data
docs/
  audit/                     Audits, inventories, and known limitations
  deployment/                Hosting and deployment instructions
  README.md                  Documentation index
scripts/                     Registry, seed, grading, and test utilities
tests/
  unit/                      Focused module tests
  integration/               Catalogue and data-integrity tests
.env.example                 Placeholder-only configuration template
package.json                 Project metadata and npm scripts
```

See [docs/REPOSITORY_STRUCTURE.md](docs/REPOSITORY_STRUCTURE.md) for the annotated tree and module responsibilities.

The browser modules remain at the root of `app/` intentionally: the PWA currently uses sibling-relative script, asset, and service-worker paths. Moving those files into subfolders before updating every runtime reference would break the application. New brand assets are organized under `app/assets/brand/`.

## Contact

**Academy email:** CreatorHubCreatorNetwork@Gmail.Com

## Development

Use Node.js 16 or newer.

```bash
npm install
npm test
npm run build
npm run serve
```

- `npm test` runs the syntax, unit, integration, and build checks.
- `npm run build` regenerates the course registry and SQL seed from the canonical course data.
- `npm run serve` serves `app/` locally for browser testing.

Run tests after any change to course data, module load order, app routing, or the service-worker asset list. Browser rendering, native-device behavior, database application, and deployment must be tested in their actual target environments; Node checks alone do not verify those surfaces.

## Configuration and secrets

`.env.example` contains placeholders and the Academy contact email only. Do not commit a real `.env`, database URL, service-role key, payment credential, or other secret. Private backend keys must never be placed in browser JavaScript.

## Deployment boundary

Serve **`app/`** as the HTTPS web document root. The Node tools, tests, database design, and documentation remain outside the deployable web root. See [docs/deployment/DEPLOYMENT.md](docs/deployment/DEPLOYMENT.md).

## Project status

The current source, deployment and shared-backend evidence is recorded in [docs/audit/ACADEMY_PRODUCTION_AUDIT_2027-01-02.md](docs/audit/ACADEMY_PRODUCTION_AUDIT_2027-01-02.md). Historical audit records are retained for traceability. See also [docs/audit/ACADEMY_RELEASE_GAP_AUDIT.md](docs/audit/ACADEMY_RELEASE_GAP_AUDIT.md), [docs/audit/KNOWN_ISSUES.md](docs/audit/KNOWN_ISSUES.md), [docs/COMPLETENESS_AUDIT.md](docs/COMPLETENESS_AUDIT.md), and [docs/OPERATIONS.md](docs/OPERATIONS.md) for the current operational boundaries and verification requirements.
