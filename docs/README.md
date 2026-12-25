# Tikora Academy — Documentation Index

Use this index to find the current technical and operational references.

## Core project documentation

- [Architecture](ARCHITECTURE.md) — application shape, module load order, data flows, and backend boundary.
- [Repository structure](REPOSITORY_STRUCTURE.md) — folder map, module responsibilities, generated files, and naming conventions.
- [Development](DEVELOPMENT.md) — local development and test commands.
- [Operations](OPERATIONS.md) — runtime operation, browser storage, offline behavior, and support notes.
- [Completeness audit](COMPLETENESS_AUDIT.md) — feature inventory and verification status.

## Audit and assurance records

- [Known issues](audit/KNOWN_ISSUES.md) — security, persistence, and verification limitations.
- [Security audit](audit/SECURITY_AUDIT.md) — current client-side security risks and required controls.
- [Database audit](audit/DATABASE_AUDIT.md) — schema and RLS design status.
- [Course content audit](audit/COURSE_CONTENT_AUDIT.md) — catalogue and curriculum review.
- [Integration audit](audit/INTEGRATION_AUDIT.md) — module integration status.
- [Repository inventory](audit/REPOSITORY_INVENTORY.md) — repository inventory.
- [Existing features](audit/EXISTING_FEATURES.md) — current feature reference.
- [Final implementation report](audit/FINAL_IMPLEMENTATION_REPORT.md) — historical implementation report.
- [Reorganization plan](audit/REORGANIZATION_PLAN.md) — rationale for preserving the static PWA runtime layout.
- [Movement manifest](audit/MOVEMENT_MANIFEST.md) — historical runtime relocation record.

## Deployment

- [Deployment guide](deployment/DEPLOYMENT.md) — static hosting and production deployment requirements.

## Important status boundary

The Supabase/PostgreSQL backend is designed but not deployed. Current account, role, progress, and certificate behavior remains client-side. Payments are removed from this release; PayPal is not configured or active.
