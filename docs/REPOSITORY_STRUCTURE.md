# Tikora Academy — Repository Structure

## Repository map

```
tikora-academy/
├── .github/
│   └── workflows/
│       └── tikora-academy-ci.yml         Pull-request and main-branch checks
├── app/                                  Deployable static PWA
│   ├── assets/
│   │   └── brand/
│   │       └── tikora-academy-mark.svg   Official Academy mark
│   ├── images/                           Map-library marker/layer assets
│   ├── index.html                        Single-page application markup
│   ├── manifest.json                     Install name, theme, and app icon
│   ├── service-worker.js                 Offline precache and runtime caching
│   ├── app.js                            Core boot, routing, accounts, map glue
│   ├── courses-data.js                   Canonical course catalogue data
│   ├── quizzes-data.js                   Canonical quiz bank
│   ├── course-integrity.js               Lesson, quiz, and assessment engine
│   ├── *-academy.js                      Specialist learning programmes
│   ├── music-*.js / instrument-*.js      Music curriculum and studio tools
│   ├── dance-academy.js                  Dance curriculum
│   ├── drama-academy.js                  Drama curriculum
│   ├── visual-arts-academy.js            Visual arts curriculum
│   ├── arts-management-academy.js        Arts administration curriculum
│   ├── game-center*.js                   Learning/game-centre modules
│   ├── chcn-*.js                         Legacy-named internal modules
│   ├── global-*.js                       Shared voice, command, settings, UI
│   ├── career-hub.css / global-careers.js Career and employment resources
│   ├── leaflet.js / leaflet.css          Map library
│   ├── *.css                              Application and feature styling
│   └── learning media                    Course uniforms and reference images
├── courses/
│   └── course-registry.json              Generated course registry
├── database/
│   ├── migrations/
│   │   ├── 0001_core_schema.sql
│   │   └── 0002_rls_policies.sql
│   └── seeds/
│       ├── 0001_catalogue_seed.sql
│       └── courses.generated.sql         Generated SQL course catalogue
├── docs/
│   ├── audit/                            Security, data, content, and release audits
│   ├── deployment/                       Hosting and deployment guidance
│   ├── README.md                         Documentation index
│   ├── ARCHITECTURE.md                   Runtime and data-flow design
│   ├── DEVELOPMENT.md                    Developer workflow
│   ├── OPERATIONS.md                     Operational guidance
│   └── REPOSITORY_STRUCTURE.md            This file
├── scripts/
│   ├── build-registry.js                 Build JSON course registry
│   ├── build-sql-seed.js                 Build SQL catalogue seed
│   ├── grading.js                        Canonical assessment pass rule
│   └── run-tests.sh                      Test and build runner
├── tests/
│   ├── unit/grading.test.js              Grading and progression tests
│   └── integration/data-integrity.test.js Catalogue integrity tests
├── .env.example                          Placeholder-only configuration
├── .gitignore
├── package.json                          Project metadata and npm scripts
└── README.md                             Project entry point
```

## Runtime module groups

| Group | Primary files | Responsibility |
|---|---|---|
| Application shell | `index.html`, `app.js`, `style.css` | Page structure, routing, global presentation |
| Course catalogue | `courses-data.js`, `quizzes-data.js`, `courses/course-registry.json` | Course definitions, units, quiz data, generated registry |
| Learning engine | `course-integrity.js`, `chcn-course-integrity.js`, `chcn-quiz-gate.js` | Lessons, quizzes, progress, and 80% pass gate |
| Specialist academies | `academic-music.js`, `music-academy.js`, `dance-academy.js`, `drama-academy.js`, `visual-arts-academy.js`, `arts-management-academy.js` | Subject-specific curricula and learning interfaces |
| Learner tools | `chcn-*.js`, `creator-tools.js`, `media-studio.js` | Documents, office tools, profiles, family tools, accessibility, and creative utilities |
| Games and simulations | `game-center*.js`, `chcn-3d-lab.js` | Interactive learning and simulation features |
| Platform services | `global-services.js`, `global-voice.js`, `global-commands.js`, `global-ui.js`, `voice-accessibility.js` | Shared settings, voice, commands, and accessibility |
| Career and maps | `global-careers.js`, `career-hub.css`, `leaflet.js`, `images/` | Career resources and maps |
| Brand identity | `assets/brand/tikora-academy-mark.svg`, `manifest.json` | Site mark, installation identity, and theme |

## Why runtime modules remain in `app/`

The PWA uses relative sibling paths for its script tags, stylesheets, media, manifest, and service-worker precache. Its modules also depend on a deliberate script evaluation order. The runtime therefore remains together in `app/` until a separately tested migration updates every reference and verifies the offline install path. New assets and documentation should use descriptive subfolders.

## Generated files

- `courses/course-registry.json` is generated from `app/courses-data.js` by `scripts/build-registry.js`.
- `database/seeds/courses.generated.sql` is generated from the course registry by `scripts/build-sql-seed.js`.

Edit the canonical data, then regenerate the derived files. Avoid manual edits to generated output.

## Key configuration

| Path | Purpose |
|---|---|
| `.github/workflows/tikora-academy-ci.yml` | CI syntax, tests, and generated-data build |\n| `package.json` | Test, build, and local serve commands |
| `.env.example` | Safe placeholder configuration |
| `app/manifest.json` | PWA installation metadata |
| `app/service-worker.js` | Offline asset list and cache version |
| `docs/deployment/DEPLOYMENT.md` | Hosting instructions |

## Payment boundary

The previous bank-transfer, donation, receipt-upload, and payment-page features are removed. No banking details or payment credentials belong in the runtime or repository. A future PayPal integration must be implemented as a separate, server-verified project with its own security and test review.
