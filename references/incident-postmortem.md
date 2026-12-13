# Incident Response & Blameless Postmortem

Incidents are where senior judgment is most visible: stabilize first, preserve evidence, fix the cause, then prevent recurrence.

---

## 1. Severity & Response

| Severity | Signal | Target |
| :--- | :--- | :--- |
| **SEV-1** | Data loss/security breach, full outage, money corruption | Mitigate now, all hands, status updates frequent |
| **SEV-2** | Major feature down, many users impacted, degraded core flow | Mitigate fast, owner assigned |
| **SEV-3** | Partial degradation, workaround exists | Fix in normal cycle with tracking |

Assign one **incident owner** (decides) and one **comms owner** (updates stakeholders).

## 2. Triage Flow (stabilize, then debug)

1. **Acknowledge & scope.** What is broken, since when, who is impacted, current severity.
2. **Stabilize (reversible first).** Roll back, disable feature flag, scale, shed load, or fail closed. Prefer the smallest action that stops harm.
3. **Preserve evidence.** Request IDs, logs, metrics, deploy SHA, timestamps, sample payload IDs (no secrets/PII dumps).
4. **Diagnose.** Reproduce or correlate (`requestId`, tenant, endpoint, version). Form one hypothesis at a time.
5. **Fix root cause.** Smallest safe change + regression test. Verify in the same signal that detected the incident.
6. **Close & learn.** Confirm recovery, communicate resolution, schedule blameless postmortem.

**Debug production safely:** read-only queries first, scoped by tenant/id/time, with limits; never run destructive commands without a reviewed rollback plan.

## 3. Runbook Minimum (per alert/service)

Every alert should answer: *what it means, how to confirm, how to mitigate, how to roll back, who owns it, and which dashboard/log/query to open.*

```md
# Runbook: <service/alert>
- Owner: <team>
- Severity: SEV-x
- Signal: <alert/metric/log>
- Confirm: <dashboard/query/command>
- Mitigate: <rollback/flag/scale steps>
- Rollback: <exact safe action + verification>
- Escalate: <who/when>
```

## 4. Blameless Postmortem Template

Write within 24–72 hours for SEV-1/2. Blameless = fix systems, not people.

```md
# Postmortem: <incident title>
- Date/Duration: <start - end (TZ)>
- Severity: SEV-x | Owner: <name>
- Impact: <users/tenants/requests/money/data>; what was NOT affected

## Summary
One paragraph: what happened and the user impact.

## Timeline
- HH:MM - signal fired / reported
- HH:MM - mitigated (how)
- HH:MM - recovered / verified

## Root Cause
The precise technical cause (provable). Separate trigger from underlying cause.

## Detection & Response
- How detected? Why not earlier?
- What helped / slowed recovery?

## Contributing Factors
Process/guardrail gaps (missing test, missing alert, risky deploy, unclear ownership).

## Action Items
| Action | Type (prevent/detect/mitigate) | Owner | Due | Status |
| :--- | :--- | :--- | :--- | :--- |

## Lessons
What to repeat; what to change.
```

## 5. Rules

- **No blame, no hand-waving.** "Human error" is not a root cause—ask what made the error possible.
- **Action items need owners and dates.** Untowned actions don't happen.
- **Track reoccurrence.** Link incidents to the regression test/alert/ADR that prevents the class.
