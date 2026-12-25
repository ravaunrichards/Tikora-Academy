# Tikora Academy — TIKORA Platform Integration

## Product boundary
Tikora Academy remains an independently deployable product in `ravaunrichards/Tikora-Academy`. This repository owns the Academy UI, course catalogue, course-specific curricula, assessments, learner progress model, Academy migrations, tests and releases. TIKORA exposes it as a first-party feature; do not copy this repository into the TIKORA monorepo or merge release lifecycles.

## Shared providers
Academy reuses TIKORA's existing providers through the TIKORA API gateway and trusted session handoff:
- Identity and SSO: TIKORA Identity + shared Supabase Auth.
- Database and realtime: shared Supabase project, Academy-owned tables and RLS.
- Storage: shared Supabase Storage with private Academy-scoped paths and signed URLs.
- API: TIKORA API Gateway under `/api/academy/v1`.
- Notifications, messaging and media: existing TIKORA services with Academy feature namespace.
- Virtual classrooms: shared LiveKit project, optional; server-issued tokens and `academy-` room namespace.
- Hosting: independent Render service and deploy lifecycle.

Provider accounts and server credentials are shared infrastructure, not copied into Academy. Identity is shared; course permissions, enrolments, progress, records and room membership remain Academy-specific.

## Secure host handshake
1. TIKORA authenticates the user and issues a short-lived, audience-restricted Academy token.
2. Academy sends `TIKORA_ACADEMY_READY` to the exact configured TIKORA origin.
3. TIKORA responds with `TIKORA_ACADEMY_SESSION` containing protocolVersion, accessToken, expiresAt and user.
4. Academy keeps the token in memory only; never in URL, localStorage or source control.
5. Logout/revocation clears Academy memory. No provider secrets are sent to the browser.
6. The API gateway verifies the token, Academy feature scope and user role on every request.

## Runtime public configuration
```js
window.TIKORA_ACADEMY_CONFIG = {
  platformOrigin: "https://tikora-main.onrender.com",
  apiBaseUrl: "https://tikora-api-gateway-v2-qec5.onrender.com",
  featureKey: "academy",
  protocolVersion: 1
};
```
These are public endpoints only. Load canonical endpoint values from TIKORA's provider/service inventory.

## Academy API contract
- `GET /api/academy/v1/catalog`
- `GET /api/academy/v1/courses/:courseId`
- `GET /api/academy/v1/courses/:courseId/lessons`
- `POST /api/academy/v1/enrolments`
- `GET /api/academy/v1/me/progress`
- `PUT /api/academy/v1/me/progress/:courseId`
- `POST /api/academy/v1/assessments/:assessmentId/attempts`
- `GET /api/academy/v1/me/certificates`
- Optional LiveKit: `POST /classrooms/:courseId/sessions` and `POST /classrooms/:sessionId/token`

All routes require server authorization and RLS. Hiding controls is not authorization. LiveKit tokens are server-issued only after checking Academy enrolment/instructor permissions. Disconnecting an Academy classroom must not disconnect TIKORA LIVE, calls or MeetWave.

## Status
This repository now defines the feature contract and browser handshake. The existing Academy app is a static PWA and its Supabase schema is designed but not deployed. The companion TIKORA navigation/SSO entry point, gateway routes, provider-backed persistence, migrations and live provider verification remain required before production-connected status can be claimed.