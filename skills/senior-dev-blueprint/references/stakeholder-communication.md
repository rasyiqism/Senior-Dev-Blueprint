# Stakeholder Communication & Risk Escalation

Senior engineers translate ambiguity into decisions and keep non-technical stakeholders aligned without hiding risk.

---

## 1. Translate Requests into Acceptance Criteria

Turn "build X" into testable outcomes before coding:

```text
Story: As <actor>, I want <capability>, so that <outcome>.
Acceptance criteria:
- Given <context>, when <action>, then <observable result>.
- Error/edge: <what happens>.
- Out of scope: <what this does NOT include>.
```

For vibecoder prompts, produce the 1-screen Mini-Spec (see `engineering-judgment.md`) and confirm only one-way-door choices.

## 2. Status Updates (short, factual)

```text
Status: green | yellow | red
Done: <shipped/verified>
Next: <next concrete step>
Risk/Blocker: <what could slip; owner; decision needed>
ETA: <range or checkpoint, not false precision>
```

Report bad news early. A late surprise is worse than an early constraint.

## 3. Saying No (with an alternative)

When a request is risky or unclear:

1. Acknowledge the goal.
2. State the risk in 1-2 sentences (impact, not judgment).
3. Offer the smallest safe alternative / phased option.
4. Ask for the decision only when it is truly a one-way door.

Example: "I can ship the UI now behind a feature flag, but deleting old records is irreversible. Safe option: soft-delete + 30-day restore window. Which do you want?"

## 4. Escalation Triggers (ask a human)

Escalate before acting when:
- Destructive/irreversible data action, production deploy, or secret rotation.
- Security/privacy/legal/compliance uncertainty.
- Requirements conflict or acceptance criteria cannot be inferred safely.
- Cost/rate-limit/money impact is material.
- You lack access/credentials needed to verify.

Escalation message should include: context, options, recommendation, risk, and the exact decision needed.

## 5. Handoff for Non-Technical Users

End with the Vibecoder-Safe Handoff (`SDB-04`): plain-language change summary, 30-second test steps, missing env keys, and checkpoint commit SHA. No jargon-only answers.
