import { describe, it, expect } from 'vitest'
import { readFileSync, existsSync } from 'node:fs'
import { resolve } from 'node:path'

const src = (f: string) => readFileSync(resolve(__dirname, f), 'utf8')
const cssFiles = ['jarvis-theme.css', 'jarvis-ui.css', 'jarvis-charts.css', 'jarvis-maps.css', 'jarvis-os.css', 'jarvis-fonts.css']

describe('stylesheets', () => {
  it.each(cssFiles)('%s has no self-referencing custom property', (f) => {
    expect(src(f)).not.toMatch(/(--[\w-]+)\s*:\s*var\(\s*\1\s*[,)]/)
  })

  it('built dist css (if present) has no self-referencing custom property', () => {
    const p = resolve(__dirname, '../../dist/jarvis-ui.css')
    if (!existsSync(p)) return
    expect(readFileSync(p, 'utf8')).not.toMatch(/(--[\w-]+)\s*:\s*var\(\s*\1\s*[,)]/)
  })

  it('--j-font and --j-font-mono are real font stacks', () => {
    const t = src('jarvis-theme.css')
    expect(t).toMatch(/--j-font:\s*'Rajdhani'/)
    expect(t).toMatch(/--j-font-mono:\s*'Share Tech Mono'/)
  })

  it('declares Rajdhani 300/400/500/600 and Share Tech Mono', () => {
    const f = src('jarvis-fonts.css')
    for (const w of ['300', '400', '500', '600']) expect(f).toMatch(new RegExp(`Rajdhani[^}]*font-weight:${w}`))
    expect(f).toContain('Share Tech Mono')
    expect(f).not.toMatch(/https?:/)
  })

  it('no hard-coded Courier New except the mono stack fallback', () => {
    for (const f of cssFiles) {
      const lines = src(f).split('\n').filter((l) => /Courier/.test(l))
      for (const l of lines) expect(l).toContain('--j-font-mono')
    }
  })
})
