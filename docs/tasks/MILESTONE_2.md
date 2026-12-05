# Milestone 2 — Accounts and persistence

## M2.1 — Database foundation (initial migration)
- Creator profiles linked to authenticated identities; public display name only.
- Draft and published ideas with database constraints and explicit permission intent.
- Row-level security: anonymous readers see published records only; owners alone see or modify their drafts. Client cannot assign ownership or insert a published record directly.
- Supabase/Postgres is proposed for this milestone; no hosted project or paid resources have been provisioned.
- Sample records remain fixtures, not real creator submissions. Do not import fictitious creators as real accounts.
- Before merge, apply migration in disposable Supabase environment and verify role grants and RLS. Existing frontend CI does not exercise SQL.

## M2.2 — Auth and profile
- Add configured Supabase client using public URL and publishable key only; never service-role key in browser.
- Sign-in, sign-out, session restoration, profile creation, auth error states.
- Preserve explicitly labeled prototype mode when backend is not configured.

## M2.3 — Persistent draft and publish workflow
- Replace mock form in connected mode with save/load/edit, preview, explicit publish and unpublish.
- Public archive reads published records; owner dashboard reads own drafts.
- Validate and preserve input on network errors; confirm rights and attribution before publishing.
- Related-idea persistence and public revival publishing deferred to M3; do not imply actual lineage in connected mode until implemented.

## M2.4 — Image attachments
- Private storage by default, owner-scoped writes, controlled published reads, allowed types and size limits, safe removal/unpublish handling.
- Video deferred to M4.

## M2.5 — Release gates
- Test anonymous, creator A and creator B against database directly: no draft leakage, spoofed owner, cross-owner modification, invalid permission, incomplete publication, or unauthorized profile changes.
- Test owner publish/unpublish and persistence after refresh; profile visibility follows published records.
- Confirm public profile IDs and published idea owner IDs are intentionally public identifiers; never expose email.
- Test upload authorization, file validation, keyboard/mobile use and network failures.
- Define minimum reporting/takedown and abuse controls before accepting public submissions.
- CI must include database authorization tests in addition to browser tests.
- Review data retention/account deletion behavior before public launch (current schema cascades account deletion).
- Independent review and user approval before merging/deploying.

M2 is complete only when a real creator can securely save, publish, edit and unpublish an idea with images. M3 adds the revival loop.
