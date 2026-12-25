# CHCN \u2014 Reorganization Plan (v58, executed)

## Existing runtime constraint

The app is a **client-side PWA** whose `index.html` loads ~72 JavaScript files
by **relative path** in a fixed order, and whose `service-worker.js` caches an
explicit list. Scattering these files into `frontend/`, `backend/`, `packages/`
etc. would break both the script order and the offline cache.

## Decision: preserve the self-contained runtime and organize supporting areas

Because every runtime reference (`<script>`, `<link>`, `manifest`, SW register,
image `src`) is **relative and sibling-based**, moving the whole runtime
together into a single folder preserves all of them. So the runtime moved
wholesale into `app/`, the deployable web root:

```
tikora-academy/
  app/        <- ENTIRE runtime (index.html, *.js, *.css, images/, manifest, SW)
  courses/    course-registry.json (generated)
  database/   migrations/ + seeds/ (designed backend, NOT deployed)
  scripts/    build + test tooling (Node)
  tests/      unit/ + integration/
  docs/       architecture, structure, dev, ops, completeness + audit set
  README.md, package.json, .gitignore, .env.example
```

The current structure separates runtime, course registry, database design, tooling, tests, and documentation. This rebrand adds a dedicated `app/assets/brand/` directory and a documentation index. The runtime scripts remain in `app/` because their relative paths and strict script order are part of the working PWA contract.

## External references updated

- `scripts/build-registry.js` and `tests/integration/data-integrity.test.js`
  now read `app/courses-data.js`.
- `scripts/run-tests.sh` now parses `app/*.js scripts/*.js`.
- `app/service-worker.js` cache name bumped to `tikora-academy-v59-rebrand`.

## What remains intentionally unchanged

- **No runtime file renamed, no content rewritten** (only the SW cache-name
  bump). Monkey-patch modules were left intact \u2014 collapsing them risks silent
  behaviour loss (flagged in KNOWN_ISSUES instead).
- **No files deleted.** Only empty placeholder directories were removed, and
  real documentation authored in their place.
- **No bundler introduced.** Adopting Vite/esbuild is a separate migration,
  out of scope for a preserve-everything reorganization.

## Deploy implication

Serve `app/` as the web document root. The folder is self-contained and portable.
