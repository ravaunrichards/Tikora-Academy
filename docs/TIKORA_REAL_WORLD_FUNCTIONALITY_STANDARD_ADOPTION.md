# TIKORA engineering standard adoption — Tikora Academy

This repository is governed by the mandatory [TIKORA Real-World Functionality, Device Resource Integration & Zero-Dead-Feature Standard](https://github.com/ravaunrichards/Tikora/blob/main/docs/TIKORA_REAL_WORLD_FUNCTIONALITY_STANDARD.md).

## Repository-owned acceptance scope

Course discovery, lesson access, learning progress, completion and administrator-controlled course operations.

No dead controls, fake data or simulated operational states may be presented as real. Use real backend/data integrations and supported device APIs with permission. Preserve working behavior. A build or deployment alone does not prove a user workflow. This repository starts in **audit-required** status. Verified status requires current commit-linked evidence for every applicable category. The release gate remains blocked until verified.

Local ledger: `quality/tikora-functional-acceptance.json`. Validator: `scripts/check-tikora-functional-standard.mjs`.
