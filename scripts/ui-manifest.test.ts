import { describe, expect, test } from 'bun:test'
import { decodeToonPayload, encodeToonPayload } from '../assets/toonPayload'
import { checkContrastPairs, contrastRatio, extractDarkCssColors, formatManifestAsToon, parseHexColor } from './ui-manifest'

describe('ui-manifest contrast and dark-mode helpers', () => {
  test('parseHexColor handles 3-digit, 6-digit, and invalid hex', () => {
    expect(parseHexColor('#fff')).toEqual([255, 255, 255])
    expect(parseHexColor('#0f172a')).toEqual([15, 23, 42])
    expect(parseHexColor('not-a-color')).toBeNull()
  })

  test('contrastRatio computes standard black/white and AA pairs accurately', () => {
    expect(contrastRatio('#000000', '#ffffff')).toBe(21)
    expect(contrastRatio('#767676', '#ffffff')).toBeGreaterThanOrEqual(4.5)
    expect(contrastRatio('#94a3b8', '#ffffff')).toBeLessThan(4.5)
  })

  test('checkContrastPairs passes accessible palettes and flags low-contrast text', () => {
    const good = checkContrastPairs({
      ink: '#0f172a',
      textSecondary: '#475569',
      canvas: '#f8fafc',
      surface: '#ffffff',
      surfaceRaised: '#f1f5f9',
    })
    expect(good.failures).toEqual([])
    expect(good.results.length).toBe(5)

    const bad = checkContrastPairs({
      ink: '#cbd5e1',
      canvas: '#ffffff',
    })
    expect(bad.failures.length).toBe(1)
    expect(bad.results[0].pass).toBe(false)
  })

  test('extractDarkCssColors parses .dark CSS custom properties', () => {
    const css = `
      .dark, [data-theme="dark"] {
        --ds-canvas: #09090b;
        --ds-surface: #18181b;
        --ds-surface-raised: #27272a;
        --ds-text-primary: #f4f4f5;
        --ds-text-secondary: #a1a1aa;
      }
    `
    const extracted = extractDarkCssColors(css)
    expect(extracted).toEqual({
      ink: '#f4f4f5',
      textSecondary: '#a1a1aa',
      canvas: '#09090b',
      surface: '#18181b',
      surfaceRaised: '#27272a',
    })
    const darkCheck = checkContrastPairs(extracted, 'dark')
    expect(darkCheck.failures).toEqual([])
  })

  test('formatManifestAsToon emits compact TOON tables for AI agents', async () => {
    const out = await formatManifestAsToon(
      {
        design: { style: 'SIG-01', radiusCeiling: 8, container: '1240px' },
        components: [
          { name: 'AppIcon', kind: 'primitive', status: 'stable', file: 'src/client/components/AppIcon.vue' },
        ],
        pages: [],
      },
      true,
      [],
      [],
    )
    expect(out).toContain('status: valid')
    expect(out).toContain('style: SIG-01')
    expect(out).toContain('components[1]{name,kind,status,file}:')
    expect(out).toContain('AppIcon,primitive,stable,src/client/components/AppIcon.vue')
  })
})

describe('toonPayload (@toon-format/toon wrapper)', () => {
  test('encodeToonPayload and decodeToonPayload round-trip nested and tabular data', () => {
    const input = {
      users: [
        { id: 1, name: 'Alice, Jr.', role: 'admin' },
        { id: 2, name: 'Bob "B"', role: 'user' },
      ],
    }
    const encoded = encodeToonPayload(input)
    expect(encoded).toContain('users[2]{id,name,role}:')
    expect(decodeToonPayload(encoded)).toEqual(input)
  })
})
