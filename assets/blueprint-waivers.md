# Blueprint Waivers

> Record every intentional departure from a `SDB-*` gate or blueprint default. A waiver is a decision with risk, owner, and expiry, not a silent skip.

## Hard Limits

- Never waive: secret handling, authZ/tenant isolation, data-loss protection, destructive-action approval, honest evidence, or test/type suppression to make a gate green.
- If a high-risk gate cannot be met and no human is available to approve, stop and report `blocked`.
- Review expired waivers. Close them or renew with a new reason.

## Waiver Log

| ID | Rule / Gate | Scope | Reason | Risk | Mitigation | Owner | Expires | Approval |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| WV-001 | `SDB-12` LCP < 1.2s | Public pricing page | Existing baseline is 2.8s; full redesign is out of scope | Slower LCP on mobile | No regression beyond 10%; image preload shipped; follow-up ticket | Performance lead | v1.8.0 | self (reversible) |
| WV-002 | `SDB-06` component line budget | `LegacyInvoiceTable.vue` | 420 lines; extraction is a separate refactor | Harder to review | No new logic; file untouched except the bug line | Frontend lead | Refactor milestone | self (reversible) |

## Closed Waivers

| ID | Closed | Outcome | Follow-up |
| :--- | :--- | :--- | :--- |
|  |  |  |  |
