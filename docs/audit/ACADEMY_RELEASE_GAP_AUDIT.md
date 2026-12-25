# Tikora Academy — release gap audit (2026-12-25)

## Scope

This audit checks the current `main` source tree for the learner-facing runtime, the 35 course directories, the Academy/TIKORA bridge, the shared classroom Edge Function and migration 187, the latest Academy CI run, and static asset references. It is a source/configuration audit; it is not a browser, device, LiveKit credential, or production data acceptance test.

## Verified in source

- The repository contains **35 course directories**, and each has a `course.json` metadata file.
- The Academy README reports 35 courses, 12 categories, 1,506 learning units and 1,064 quiz questions.
- The Academy runtime has a standalone PWA entry point under `app/`; the TIKORA integration is an iframe/SSO bridge with exact-origin message checks.
- TIKORA migration 187 and the `academy-classroom` Edge Function provide server-side platform/course controls, instructor assignment, class scheduling, course enrolment, learner privacy preferences, LiveKit token issuance and class attendance accounting.
- The Academy classroom client contains LiveKit room connection, camera/microphone controls, screen sharing, participant roster, chat and hand-raise interactions.
- The Academy Settings & Privacy and floating-control preferences are present in the runtime.
- All 90 local `src`/`href` references extracted from `app/index.html` resolve against the current `app/` tree.
- The latest Academy CI run on commit `353579e045581d0d0c04b3573a127af041b9dea1` completed successfully.

## Fix made in this release branch

The service-worker precache contained 13 paths that do not exist in `app/`: nine voice WAV files and four old audit/document files. Those entries were removed, the cache key was bumped, and a regression test was added to fail CI if any local HTML reference or precache entry is missing, or if a precache entry is duplicated.

## Critical gaps still requiring implementation

These are not represented as complete merely because the current CI is green:

1. **Server-authoritative learner records:** Academy README and runtime source identify learner progress, grades, certificates and account/profile data as browser-local. These are editable and device-local, not durable cross-device LMS records.
2. **Shared identity for standalone use:** embedded Academy uses TIKORA SSO; the standalone runtime still contains a local account registry/sign-in path. This is not equivalent to a single shared TIKORA identity and must be replaced or explicitly disabled before real learner use.
3. **Learning-management backend:** migration 187 covers course controls, enrolments, class sessions, classroom attendance and privacy preferences. It does not create the complete server-side lesson progress, assessment attempt/grade, certificate issuance, learner activity, assignment/submission, or instructor feedback records required for a full LMS.
4. **End-to-end acceptance:** source and CI do not prove that the deployed iframe handshake, browser media permissions, LiveKit URL/API credentials, two-user classroom media, screen share, attendance reconciliation, or mobile/tablet behavior work in production.
5. **Course delivery review:** directory presence and metadata counts do not establish that every lesson has complete, licensed learning materials, working activities, assessments, instructor resources and accessible media.

## Required architecture for remaining work

- Keep the Academy repository independently deployable.
- Keep Academy-owned database changes in the **main TIKORA repository's Supabase migrations**, not in a separate Academy migration history.
- Use the existing TIKORA Supabase project, Auth session and LiveKit project. Never add a second identity/provider project or expose service-role/LiveKit secrets to the static PWA.
- Keep the standalone and embedded experiences on the same authenticated identity and server-side authorization model.
- Keep payments, banking data and founder personal details out of the product.
- Preserve native device scrolling and the central Academy Settings & Privacy destination.

## Acceptance gates

| Gate | Required evidence | Status from this audit |
|---|---|---|
| Repository structure and course folders | 35 directories with metadata | PASS |
| Local HTML asset references | Automated path check | PASS |
| Offline precache integrity | New automated regression test | Added; CI pending |
| Premium settings and classroom contracts | Existing Academy experience tests | Existing CI PASS |
| TIKORA shared administration/classroom foundation | Migration 187 + Edge Function source | Source verified; live acceptance pending |
| Server-authoritative learner progress and assessment records | Shared TIKORA schema, APIs and integration tests | NOT IMPLEMENTED / NOT VERIFIED |
| Standalone shared SSO | Same TIKORA Auth flow outside iframe | NOT IMPLEMENTED / NOT VERIFIED |
| LiveKit production media and two-user test | Authenticated real-device test with valid shared secrets | NOT TESTED |
| Complete course material/instructor review | Course-by-course content acceptance | NOT TESTED |

A release must not be described as a complete production online school until every required acceptance gate above has evidence. A successful static deployment or syntax/unit CI run is not sufficient.
