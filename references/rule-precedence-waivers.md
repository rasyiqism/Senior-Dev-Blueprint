# Rule Precedence, Scope Calibration & Explicit Waivers

> **Purpose:** rules will conflict. This guide decides which one wins, how much ceremony a change deserves, and how to record an intentional departure instead of silently skipping a gate or over-engineering a small task.

This is not another workflow mode. It is the tie-breaker layer above the `SDB-*` gates.

---

## 1. Precedence Ladder

When two instructions disagree, the higher layer wins:

| Layer | Priority | Examples |
| :--- | :--- | :--- |
| **0. Human safety, law, secrets, irreversible data** | Highest | Never delete production data, leak credentials, bypass consent, or hide a data-loss risk. |
| **1. Security & tenant isolation** | 1 | AuthZ, IDOR, SSRF, webhook HMAC, secret handling, rate limits. |
| **2. Data integrity & correctness** | 2 | Transactions, idempotency, money in minor units, migration safety, race conditions. |
| **3. User intent & acceptance criteria** | 3 | The requested behavior, scope, and definition of done. |
| **4. Existing repo conventions & contracts** | 4 | Runtime, framework, ORM, naming, folder structure, `docs/ui-manifest.json`, env manifest. |
| **5. Blueprint defaults** | 5 | Default stack, open layout, token system, style presets, line budgets. |
| **6. Aesthetic preference / agent taste** | Lowest | "I would have written it differently." |

Rules:

- A higher layer may waive a lower layer. A lower layer never silently overrides a higher one.
- Inside the same layer, prefer the **smallest reversible change**.
- Existing repo conventions beat blueprint defaults. Blueprint defaults exist for greenfield and for gaps, not for rewriting a working stack.
- If the conflict is a one-way door, ask the human. If it is reversible, decide, record the assumption, and proceed.

---

## 2. Scope Calibration: Ceremony Scales With Blast Radius

Match process to risk, not to a label. The same project can move between classes as evidence appears.

| Change class | Examples | Required process | Evidence |
| :--- | :--- | :--- | :--- |
| **Micro / reversible** | Typo, copy fix, one token, one-line bug, small style correction | Scope read, smallest diff, relevant check only. No mini-spec unless ambiguous. | Command run + result, or `NOT RUN` with reason. |
| **Normal feature** | New endpoint, page, component, full-stack flow | Relevant guides, file map, static gates, browser check for UI, handoff. | Gate output + browser evidence for UI. |
| **High-risk / one-way door** | Auth, money, tenant boundary, migration, deletion, production deploy, secret rotation | Mini-spec, 5-line threat model, human approval, ADR-lite for hard-to-reverse choices, baseline, review. | Full verification report + rollback path. |

This is not permission to skip a gate that the change actually touches. A micro copy fix does not need a migration plan; a "small" auth change still needs security evidence.

---

## 3. Common Conflicts and Resolutions

| Conflict | Resolution |
| :--- | :--- |
| `SDB-03` smallest diff vs `SDB-06` dead-code deletion | Do not delete unrelated dead code during an unrelated task. If the dead code is inside the file you must change and is safe to remove, remove it; otherwise record it as a finding. |
| Existing UI is slop vs `SDB-09` anti-slop ban | Do not refactor the whole product unrequested. Apply the anti-slop rules to the surface you touch; write wider findings to the audit doc and wait for approval. |
| Existing stack vs `SDB-05` greenfield default | Existing stack wins. Adapt the blueprint idiomatically; never force a migration to Bun/Vue/Drizzle. |
| Absolute performance target vs existing baseline | Baseline first. Use delta/regression budgets on existing apps; keep absolute targets as greenfield goals. Record the gap instead of claiming a pass. |
| Speed pressure vs verification | Speed never outranks security, data integrity, or honest evidence. Cut scope, not verification. |
| Brand colors vs signature style | Brand wins the accent. Keep the style's layout, type, radius, and motion unless the brand guidelines explicitly forbid them. |
| Client design system vs blueprint tokens | Client system wins on token names and values. Blueprint laws still govern accessibility, hierarchy, and anti-slop. |
| Style preset vs no visual brief | Neutral foundation is the default. Do not pick `SIG-01` by reflex. Run the style discovery brief first. |

---

## 4. Explicit Waiver Protocol

A waiver is a recorded decision, not a silent skip.

Use [`assets/blueprint-waivers.md`](../assets/blueprint-waivers.md) and keep it at `docs/blueprint-waivers.md` in the project.

Required fields:

| Field | Meaning |
| :--- | :--- |
| **ID** | `WV-001`, ascending. |
| **Rule / gate** | The `SDB-*` ID or named rule being waived. |
| **Scope** | File, feature, environment, or date range. |
| **Reason** | Concrete constraint, not "not enough time". |
| **Risk** | What can break, who is affected. |
| **Mitigation** | Compensating control or monitoring. |
| **Owner** | Human or role accountable. |
| **Expires** | Date or milestone. A waiver without an expiry is a hidden policy. |
| **Approval** | Who approved, or `self` for a reversible, non-security waiver. |

Hard limits:

- **Never waive:** secret handling, authZ/tenant isolation, data-loss protection, destructive-action approval, honest evidence, or test/type suppression to make a gate green.
- If a gate cannot be met and no human is available for a one-way-door decision, **stop and report blocked**. Do not invent a pass.
- Reference the waiver ID in the handoff. Review waivers at expiry; close them or renew with a new reason.

Examples of acceptable waivers:

- Existing app cannot reach LCP < 1.2s this sprint; baseline is 2.8s, target is no regression and a 10% improvement, owner: performance lead, expires: next release.
- Legacy module exceeds the 250-line component budget; extracting it is out of scope for this bug fix, mitigation: no new logic added, follow-up ticket linked, expires: refactor milestone.

---

## 5. Decision Flow

```text
Request
  -> read repo and intent
  -> classify blast radius (micro / normal / high-risk)
  -> identify which guides and gates actually apply
  -> if rules conflict: apply the precedence ladder
  -> if a departure is still needed: waiver, or stop for approval
  -> implement the smallest correct diff
  -> run the evidence for that class
  -> hand off with the verification report
```

If the route changes because of new evidence, say so in one line and update the plan. Adaptive does not mean unrecorded.

---

## 6. Review Checklist

- [ ] Conflicts were named, not hidden.
- [ ] The higher-precedence rule won.
- [ ] Ceremony matches blast radius.
- [ ] Every intentional departure has a waiver with owner and expiry.
- [ ] No security, tenant, data-loss, or evidence gate was waived.
- [ ] Evidence matches the claims in the handoff.

Related: [Verification Evidence & Baseline Gates](./verification-evidence.md), [Senior Engineer Operating Model](./engineering-judgment.md), [Decision Records](./decision-records-adr.md), [Code Review & Mentoring](./code-review-mentoring.md).
