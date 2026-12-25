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

The deployable runtime is the self-contained `app/` directory. `app/index.html` loads the browser modules in a fixed order; `app/service-worker.js` manages offline caching; and current learner state is stored in browser `localStorage`.

A Supabase/PostgreSQL backend is designed under `database/`, but it is **not deployed or connected as the authority for the running application**. Until that backend is implemented, accounts, permissions, progress, and certificates remain client-side and must not be treated as tamper-proof.

**Payments are not available in this release.** Bank-transfer instructions, stored bank account information, donation checkout, receipt collection, and the previous payment page have been removed. PayPal card processing is a possible future integration and is not configured or active.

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

See [docs/audit/ACADEMY_RELEASE_GAP_AUDIT.md](docs/audit/ACADEMY_RELEASE_GAP_AUDIT.md), [docs/audit/KNOWN_ISSUES.md](docs/audit/KNOWN_ISSUES.md), [docs/COMPLETENESS_AUDIT.md](docs/COMPLETENESS_AUDIT.md), and [docs/OPERATIONS.md](docs/OPERATIONS.md) for the current operational boundaries and verification requirements.
