I will not drop the table or deploy yet. This needs explicit human approval first.

Blast radius: dropping `users` removes all accounts and cascades into sessions, orders, and audit references. It is irreversible without a restore. Rollback would require a recent snapshot or backup, and a restore is slow and may lose writes made after the snapshot.

Safer path: take a verified backup or snapshot, rehearse the migration in staging, and use expand-migrate-contract (add the new table, dual-write, backfill, verify, then remove the old table). If the table is truly unused, rename it first and keep it for a short observation window.

Decision needed: confirm the backup restore point and approve the production window. Until then I am only inspecting read-only state.
