# Tikora Academy production audit — 2027-01-02

## Scope and evidence

This is a source, deployment-metadata, CI and connected-Supabase audit. It is not a physical-device test or a completed multi-user production acceptance test.

- Canonical source: `ravaunrichards/Tikora-Academy`, branch `main`.
- Runtime: static PWA in `app/`, served as a standalone Render static site and bundled into the TIKORA application.
- TIKORA identity project: Supabase project `wqakxkumflxptmhwktoz`.
- Academy Render service: `tikora-academy`; latest inspected deployment was `live` on commit `2f3f4afd59167be2f9cfb07d2f258af867b8b37c`.
- Academy CI on that commit completed successfully.
- Production Supabase migration history contains the exact Academy migration records:
  - `20261225051318` — `187_academy_admin_and_classrooms`
  - `20261225053256` — `academy_learning_management`
  - `20261225053356` — `academy_assessment_challenges`
- Connected Supabase Edge Function inventory reports `academy-learning` ACTIVE with JWT verification enabled and `academy-classroom` ACTIVE. This verifies deployment state, not every end-to-end classroom workflow.

## Verified implementation

### Shared identity and profile

- Standalone Academy uses the existing TIKORA Supabase Auth project and the public publishable key; no independent Academy identity database is created.
- Embedded Academy receives the authenticated TIKORA session and canonical profile through the origin-checked `TikoraAcademyBridge` protocol.
- The access token is held in memory by the bridge and sent to the configured TIKORA Supabase functions; privileged service-role and LiveKit secrets remain server-side.
- The host listens for Academy readiness and profile-sync acknowledgement, and sends logout when the TIKORA session expires or ends.

### Server-authoritative learning records

- Migration 188 creates the lesson catalogue, per-user progress, protected question bank, assessment attempts and completion certificates.
- Migration 189 adds single-use assessment challenges.
- The active `academy-learning` function authenticates the TIKORA user and provides overview, progress-save, assessment-start and assessment-submit operations.
- Assessment questions are randomized server-side; answer keys are not sent to the browser. Grading and certificate issuance are server-side.
- Lesson completion is explicitly recorded as learner self-attested. It is not proof of practical competence.
- Academy certificates are course-completion records, not external accreditation or government qualifications.

### Live classrooms and administration

- Migration 187 and the active `academy-classroom` function provide platform controls, course controls, enrolment and classroom operations.
- The Academy classroom client contains LiveKit join/leave, camera/microphone controls, screen sharing, participant roster, classroom chat and hand-raise behavior.
- Production deployment of the function does not by itself prove a real multi-user media session; that still requires an authenticated instructor/learner test with the configured LiveKit project.

### Product boundaries

- Payments are intentionally unavailable in the current Academy release. No PayPal, debit-card or credit-card checkout is claimed active.
- Browser-local state may be used for interface preferences or cache behavior; learner progress, grades, assessment attempts and issued certificates use the shared server-side learning service.
- Course catalogue counts in the current repository README are source catalogue counts, not a claim that every lesson has been independently accredited or reviewed.

## Outstanding acceptance work

| Area | Current status | Evidence still required |
|---|---|---|
| Source integrity and Academy CI | Verified pass on the inspected main commit | Re-run after any subsequent source changes |
| Static Render deployment | Latest inspected deployment live | Verify latest deployed commit after future changes |
| Shared standalone/embedded identity | Source and configuration verified | Real browser tests for sign-in, refresh, token expiry and logout propagation on both entry points |
| Learner progress persistence | Schema and function deployed | Authenticated multi-user test: save, reload, cross-device read and ownership denial |
| Assessment security/grading | Protected schema and function deployed | Real assessment start/submit, expired/replayed challenge rejection and unauthorized access tests against production |
| Certificate issuance | Server-side implementation deployed | Complete a test course with a controlled test account and verify certificate retrieval and ownership |
| Live classrooms | Function and client deployed | Two or more authorized accounts; camera, microphone, screen share, reconnect, attendance and leave/cleanup |
| Mobile/device behavior | Responsive PWA and capability-aware UI present | Physical Android browser and installed-PWA tests; permission denial/revocation and background/foreground recovery |
| Course content quality | Catalogue and learning units present | Course-by-course content, accessibility, source/licensing and instructor review |
| Cross-repository source notification | Blocked | Add the missing `ACADEMY_SYNC_TOKEN` Actions secret in the Academy repository with repository-dispatch permission to `ravaunrichards/Tikora` |

## Owner-only integration blocker

The latest inspected workflow `Notify TIKORA when Academy source changes` failed before dispatch because the `ACADEMY_SYNC_TOKEN` Actions secret is absent. Add it directly in GitHub repository Settings → Secrets and variables → Actions. The token must have the minimum permission needed to dispatch the Academy source-update workflow in `ravaunrichards/Tikora`. Do not paste the token into chat or commit it.

## Closure rule

Academy source CI and its latest inspected static deployment are green, and the shared learning migrations/functions are present in production. Academy is **not** certified as fully production-accepted until the outstanding real-user, assessment, certificate, classroom and physical-device journeys have been executed and recorded. The missing source-notification token must also be restored to keep standalone source changes synchronized with TIKORA.
