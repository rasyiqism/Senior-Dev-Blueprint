/**
 * Starter HTML & CSS Sanitizer (DOM-safe + Non-DOM Headless/SSR fallback)
 * Defends against CSS unicode escape bypasses (`\6a\61\76\61...`) and inline XSS.
 */

const BLOCKED_TAGS = ['script', 'iframe', 'object', 'embed', 'form', 'base', 'meta', 'link', 'style'];

/**
 * Decode CSS hex escapes (\6a, \00006a ) before security pattern checks so obfuscated
 * payloads like `url(\6a\61\76\61\73\63\72\69\70\74:alert(1))` cannot evade regex checks.
 */
export function normalizeCssEscapes(css: string): string {
  if (!css) return '';
  let decoded = css
    .replace(/\\([0-9a-fA-F]{1,6})\s?/g, (_m, hex) => {
      const code = parseInt(hex, 16);
      return Number.isFinite(code) && code > 0 && code <= 0x10ffff
        ? String.fromCodePoint(code)
        : '';
    })
    .replace(/\\(.)/g, '$1');
  // Strip CSS comments that can split tokens (e.g. `ja/*x*/vascript:`)
  decoded = decoded.replace(/\/\*[\s\S]*?\*\//g, '');
  return decoded;
}

export function sanitizeCss(rawCss: string): string {
  if (!rawCss) return '';
  const normalized = normalizeCssEscapes(rawCss);
  if (
    /javascript\s*:/i.test(normalized) ||
    /vbscript\s*:/i.test(normalized) ||
    /expression\s*\(/i.test(normalized) ||
    /@import\b/i.test(normalized) ||
    /behavior\s*:/i.test(normalized) ||
    /-moz-binding\s*:/i.test(normalized)
  ) {
    return normalized
      .replace(/javascript\s*:[^;}"']*/gi, '')
      .replace(/vbscript\s*:[^;}"']*/gi, '')
      .replace(/expression\s*\([^)]*\)/gi, '')
      .replace(/@import[^;]*;/gi, '')
      .replace(/behavior\s*:[^;}"']*/gi, '')
      .replace(/-moz-binding\s*:[^;}"']*/gi, '');
  }
  return rawCss;
}

export function isSafeHttpUrl(url: string): boolean {
  if (!url || typeof url !== 'string') return false;
  const trimmed = url.trim();
  if (trimmed.startsWith('/')) return !trimmed.startsWith('//');
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

export function sanitizeHtml(dirty: string): string {
  if (!dirty || typeof dirty !== 'string') return '';

  // Pure JS fallback guarantees sanitization even in Bun/Node SSR tests without window/DOMPurify
  if (typeof DOMParser === 'undefined') {
    let clean = dirty;
    for (const tag of BLOCKED_TAGS) {
      const paired = new RegExp(`<${tag}\\b[^>]*>[\\s\\S]*?<\\/${tag}\\s*>`, 'gi');
      const openOrSelf = new RegExp(`<${tag}\\b[^>]*\\/?>`, 'gi');
      clean = clean.replace(paired, '').replace(openOrSelf, '');
    }
    clean = clean
      .replace(/\ssrcdoc\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi, '')
      .replace(/\son[a-z]+\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi, '')
      .replace(/(href|src|action|formaction)\s*=\s*(["'])\s*(?:javascript|vbscript|data\s*:\s*text\/html)[\s\S]*?\2/gi, '$1="#"')
      .replace(/(href|src|action|formaction)\s*=\s*(?:javascript|vbscript):[^\s>]*/gi, '$1="#"');
    return clean;
  }

  const doc = new DOMParser().parseFromString(dirty, 'text/html');
  doc.querySelectorAll(BLOCKED_TAGS.join(',')).forEach((el) => el.remove());
  doc.querySelectorAll('*').forEach((el) => {
    for (const attr of Array.from(el.attributes)) {
      const name = attr.name.toLowerCase();
      const val = attr.value.trim();
      if (name.startsWith('on') || name === 'srcdoc') {
        el.removeAttribute(attr.name);
        continue;
      }
      if (name === 'style') {
        el.setAttribute('style', sanitizeCss(val));
        continue;
      }
      if ((name === 'href' || name === 'src') && /^(javascript|vbscript|data\s*:\s*text\/html)/i.test(val)) {
        el.removeAttribute(attr.name);
      }
    }
  });
  return doc.body.innerHTML;
}
