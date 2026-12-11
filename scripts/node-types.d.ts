interface MinimalDirent {
  name: string
  isDirectory(): boolean
  isFile(): boolean
}

declare module 'node:fs' {
  export const constants: { F_OK: number; R_OK: number; W_OK: number; X_OK: number }
  export function existsSync(path: string): boolean
  export function accessSync(path: string, mode?: number): void
  export function readFileSync(path: string): Uint8Array
  export function readFileSync(path: string, encoding: 'utf-8' | 'utf8'): string
  export function writeFileSync(path: string, data: string, encoding?: 'utf-8' | 'utf8'): void
  export function statSync(path: string): { isFile(): boolean; isDirectory(): boolean }
  export function rmSync(path: string, options?: { recursive?: boolean; force?: boolean }): void
  export function mkdirSync(path: string, options?: { recursive?: boolean }): void
  export function cpSync(src: string, dest: string, options?: { recursive?: boolean; force?: boolean }): void
  export function readdirSync(path: string): string[]
  export function readdirSync(path: string, options: { withFileTypes: true }): MinimalDirent[]
  const fsDefault: {
    constants: typeof constants
    existsSync: typeof existsSync
    accessSync: typeof accessSync
    readFileSync: typeof readFileSync
    writeFileSync: typeof writeFileSync
    statSync: typeof statSync
    rmSync: typeof rmSync
    mkdirSync: typeof mkdirSync
    cpSync: typeof cpSync
    readdirSync: typeof readdirSync
  }
  export default fsDefault
}

declare module 'node:path' {
  export function dirname(p: string): string
  export function extname(p: string): string
  export function join(...paths: string[]): string
  export function relative(from: string, to: string): string
  export function resolve(...paths: string[]): string
  const pathDefault: {
    dirname: typeof dirname
    extname: typeof extname
    join: typeof join
    relative: typeof relative
    resolve: typeof resolve
  }
  export default pathDefault
}

declare const __dirname: string

declare const Buffer: {
  compare(buf1: Uint8Array, buf2: Uint8Array): number
}

declare const process: {
  argv: string[]
  cwd(): string
  exit(code?: number): never
}

interface ImportMeta {
  readonly main: boolean
  readonly dir: string
}

declare module 'bun:test' {
  export function describe(name: string, fn: () => void): void
  export function test(name: string, fn: () => void): void
  export function expect(actual: unknown): {
    toBe(expected: unknown): void
    toEqual(expected: unknown): void
    toBeGreaterThanOrEqual(expected: number): void
    toBeLessThan(expected: number): void
    toContain(expected: unknown): void
    toBeNull(): void
  }
}
