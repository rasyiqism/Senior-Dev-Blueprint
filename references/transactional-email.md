# Rasyiqi Transactional Email Specification

Transactional email is part of the business flow: verification, password reset, receipts, OTP, order notifications. If it fails or lands in spam, the user is locked out. If it is insecure, your domain gets used for phishing.

This document complements [Background Jobs & Queue](./background-jobs-queue.md) and [Security & Compliance](./security-compliance.md).

---

## 1. Transactional vs Marketing

| | Transactional | Marketing |
| :--- | :--- | :--- |
| Trigger | User action/transaction | Campaign |
| Legal basis | Contract/service | Consent |
| Unsubscribe | Not required (unless local regulation) | Required, one click |
| Domain | Separate subdomain, e.g. `mail.domain.com` | Separate subdomain, e.g. `news.domain.com` |

Separate the **sending subdomain** so marketing reputation does not damage important email. Never send both from the same apex domain.

---

## 2. Domain Authentication

Must-do before production:

- **SPF**: allow only the providers you actually use.
- **DKIM**: sign all outgoing email; rotate keys periodically.
- **DMARC**: start with `p=none` for observation, move to `p=quarantine` then `p=reject` once confident.
- **Return-Path/MAIL FROM** consistent with SPF.
- Monitor aggregate DMARC reports; fix failing sources.

Without all three, transactional email will frequently land in spam or be rejected.

---

## 3. Provider & Failover

- Wrap the provider behind **a single interface** `sendEmail({ to, template, data, idempotencyKey })`.
- **Failover only for critical email** (OTP, password reset, verification) and only on infrastructure failure (5xx/timeout). See the [proportional fallback](./architecture-patterns.md) pattern.
- Do not failover for non-critical email; retry with backoff is better.
- Log provider, message id, status, and error per attempt.

---

## 4. Send Through a Queue, Not in the Request

Email is an external IO operation that can be slow or fail.

```ts
await db.transaction(async (tx) => {
  await tx.insert(users).values({ ... })
  await tx.insert(jobs).values({
    type: 'email.send',
    payload: { template: 'verify-email', userId, token },
    idempotency_key: `email:verify:${userId}`,
  })
})
```

Rules:
- Enqueue **inside the same transaction** as the business data (outbox).
- Idempotent email handler: check `email_log` before sending.
- Retry with backoff; **do not retry permanent 4xx** (invalid address, suppressed).
- Strict timeout (e.g. 10s); do not hold a job waiting on a slow provider.

---

## 5. Content Security

Email is an injection and phishing vector.

- **Never** inject raw user input into HTML. Escape every value.
- Do not reflect user message/complaint content into a public auto-receipt email (spam/phishing relay).
- Use a function replacer so `$&`/`$$` do not corrupt the template:

```ts
html = html.replace('{{name}}', () => escapeHtml(user.name))
```

- Subject is also escaped and length-limited; do not put sensitive PII in the subject.
- Links must be absolute, `https:`, and **domain-allowlisted**—never render a URL from input without validation.
- Reset/verification tokens: random, single-use, short expiry, never logged.
- Attachments: avoid; if needed, restrict type & size, and never execute user content.

---

## 6. Templates

- Every email has **HTML + plain text**. Plain text is not optional.
- Inline CSS; many clients strip external `<style>`. Max width 600px, single column.
- Test dark mode; do not rely on color alone for meaning.
- Use simple table layout for compatibility; avoid modern flex/grid in email.
- Include a preheader, image `alt`, and clear sender identity.
- Footer: business name, address/legal identity, and a help link.
- Do not load assets from domains you do not control (third-party tracking) for sensitive email.

---

## 7. Deliverability

- **Suppression list**: hard bounces, spam complaints, and marketing unsubscribes must never be sent to again.
- Process provider **bounce & complaint webhooks**; update contact status.
- Warm the domain/IP gradually for large volume.
- Keep bounce ratio < 2% and complaint < 0.1%.
- For marketing, provide `List-Unsubscribe` + `List-Unsubscribe-Post` (one-click).
- Do not buy email lists. Do not send marketing to addresses that never opted in.

---

## 8. Email Observability

Log:
- `email_log`: id, userId, template, provider, providerMessageId, status (`queued|sent|delivered|bounced|complained|failed`), errorCode, createdAt.
- Metrics: sent, failed, bounced, complained, send latency, email queue size.
- Alerts: critical provider failure, bounce spikes, OTP send failures.

Do not log email content or tokens in application logs.

---

## 9. Testing

- Preview templates with sample data (including very long names and unicode).
- Test in major clients (Gmail, Outlook, Apple Mail) and dark mode.
- Check every link (status 200, correct domain) before release.
- Test the flow: enqueue → worker → provider mock → `sent` status; then the 5xx provider case → retry → success.
- Test idempotency: the same job twice → one email.
- Test suppression: bounced addresses are not sent to again.

---

## 10. Checklist

- [ ] Transactional subdomain separate from marketing.
- [ ] SPF, DKIM, DMARC installed and monitored.
- [ ] Sent through a queue with idempotency key and `email_log`.
- [ ] Idempotent handler; retry with backoff; permanent 4xx not retried.
- [ ] All input escaped (function replacer); subject length-limited; link allowlist.
- [ ] HTML + plain text, inline CSS, 600px width, dark mode tested.
- [ ] Suppression list + bounce/complaint webhook processed.
- [ ] Email metrics & alerts active; tokens/PII not logged.
- [ ] Templates & links tested before release; failover only for critical email.
