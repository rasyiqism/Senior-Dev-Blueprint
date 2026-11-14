import crypto from 'node:crypto';

export interface VerifyWebhookHmacOptions {
  /** Raw request body as Buffer or UTF-8 string (NEVER re-stringified JSON) */
  rawBody: Buffer | string;
  /** Secret key shared with the webhook provider */
  secret: string;
  /** Signature string provided in the request header */
  signature: string;
  /** Encoding of the expected HMAC digest and incoming signature (default: 'hex') */
  digestEncoding?: 'hex' | 'base64';
  /** Optional timestamp header value to guard against replay attacks */
  timestamp?: string | number;
  /** Maximum acceptable age of the webhook in seconds (default: 300 = 5 minutes) */
  toleranceSeconds?: number;
  /** Hashing algorithm, defaults to sha256 */
  algorithm?: 'sha256' | 'sha512';
  /** Optional signature prefix (e.g. 'sha256=', 'HMACSHA256=', or 'v1=') */
  signaturePrefix?: string;
}

export interface WebhookVerificationResult {
  isValid: boolean;
  error?: 'SIGNATURE_MISMATCH' | 'TIMESTAMP_TOO_OLD' | 'TIMESTAMP_IN_FUTURE' | 'INVALID_INPUT';
  message?: string;
}

/**
 * Timing-safe string comparison using UTF-8 byte buffers so multi-byte inputs
 * never throw RangeError on timingSafeEqual.
 */
export function safeCompareStrings(a: string, b: string): boolean {
  const bufA = Buffer.from(a, 'utf-8');
  const bufB = Buffer.from(b, 'utf-8');
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

/**
 * Timing-safe cryptographic HMAC webhook signature verifier.
 * Defends against timing attacks, UTF-8 byte-length mismatches, and replay attacks.
 */
export function verifyWebhookHmac(options: VerifyWebhookHmacOptions): WebhookVerificationResult {
  const {
    rawBody,
    secret,
    signature,
    digestEncoding = 'hex',
    timestamp,
    toleranceSeconds = 300,
    algorithm = 'sha256',
    signaturePrefix = ''
  } = options;

  if (!rawBody || !secret || !signature) {
    return {
      isValid: false,
      error: 'INVALID_INPUT',
      message: 'rawBody, secret, and signature are required.'
    };
  }

  // 1. Guard against Replay Attacks if timestamp is provided
  if (timestamp !== undefined) {
    const tsNum = typeof timestamp === 'string' ? Number.parseInt(timestamp, 10) : timestamp;
    if (Number.isNaN(tsNum)) {
      return {
        isValid: false,
        error: 'INVALID_INPUT',
        message: 'Invalid timestamp header value.'
      };
    }

    const currentEpoch = Math.floor(Date.now() / 1000);
    if (tsNum > currentEpoch + 30) {
      return {
        isValid: false,
        error: 'TIMESTAMP_IN_FUTURE',
        message: 'Webhook timestamp is in the future.'
      };
    }

    if (currentEpoch - tsNum > toleranceSeconds) {
      return {
        isValid: false,
        error: 'TIMESTAMP_TOO_OLD',
        message: `Webhook timestamp expired (older than ${toleranceSeconds} seconds).`
      };
    }
  }

  // 2. Normalize Signature
  let cleanSignature = signature.trim();
  if (signaturePrefix && cleanSignature.startsWith(signaturePrefix)) {
    cleanSignature = cleanSignature.slice(signaturePrefix.length);
  }

  // 3. Compute Expected HMAC Digest over raw body bytes
  const hmac = crypto.createHmac(algorithm, secret);
  const payloadBuffer = typeof rawBody === 'string' ? Buffer.from(rawBody, 'utf-8') : rawBody;
  hmac.update(payloadBuffer);
  const expectedDigest = hmac.digest(digestEncoding);

  // 4. Timing-safe comparison on UTF-8 byte buffers (safe against multi-byte mismatch)
  if (!safeCompareStrings(cleanSignature, expectedDigest)) {
    return {
      isValid: false,
      error: 'SIGNATURE_MISMATCH',
      message: 'Webhook signature verification failed.'
    };
  }

  return { isValid: true };
}

/**
 * Validate settled currency and amount before marking an order PAID.
 * Rejects wrong currencies (e.g. non-IDR test payloads) or underpaid webhooks.
 */
export function verifySettledAmountAndCurrency(
  paidAmount: number,
  expectedAmount: number,
  currency?: string,
  expectedCurrency: string = 'IDR',
  tolerance: number = 1
): { valid: boolean; reason?: string } {
  if (currency && currency.trim().toUpperCase() !== expectedCurrency.toUpperCase()) {
    return { valid: false, reason: `Currency mismatch: got ${currency}, expected ${expectedCurrency}` };
  }
  if (!Number.isFinite(paidAmount) || paidAmount + tolerance < expectedAmount) {
    return { valid: false, reason: `Amount mismatch: got ${paidAmount}, expected >= ${expectedAmount}` };
  }
  return { valid: true };
}

export function generateWebhookHmac(
  rawBody: Buffer | string,
  secret: string,
  algorithm: 'sha256' | 'sha512' = 'sha256',
  digestEncoding: 'hex' | 'base64' = 'hex'
): string {
  const hmac = crypto.createHmac(algorithm, secret);
  const payloadBuffer = typeof rawBody === 'string' ? Buffer.from(rawBody, 'utf-8') : rawBody;
  hmac.update(payloadBuffer);
  return hmac.digest(digestEncoding);
}
