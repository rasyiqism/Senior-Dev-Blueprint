/**
 * TOON (Token-Oriented Object Notation) wrapper powered by `@toon-format/toon`.
 * Use at the LLM prompt boundary to compact structured JSON payloads (~30-60% fewer tokens)
 * with lossless round-tripping.
 */
import { decode, encode } from '@toon-format/toon'

export { decode as decodeToon, encode as encodeToon }

/**
 * Encodes structured data (objects or uniform arrays) into TOON format for LLM prompts.
 */
export function encodeToonPayload(data: unknown): string {
  return encode(data)
}

/**
 * Decodes a TOON payload back into plain JavaScript values.
 */
export function decodeToonPayload<T = unknown>(toon: string): T {
  return decode(toon) as T
}
