import { describe, expect, it } from 'vitest'
import { getCodeHighlighter, highlightCode, plainCode } from '../../app/utils/highlighting'

const highlighter = await getCodeHighlighter()

describe('syntax highlighting', () => {
  it('reuses the highlighter', () => {
    expect(getCodeHighlighter()).toBe(getCodeHighlighter())
  })
  for (const [language, code] of [
    ['json', '{"name": "crateview", "enabled": true}'],
    ['sh', 'docker pull example.com/team/image:latest'],
    ['yaml', 'services:\n  registry: {}'],
    ['dockerfile', 'FROM alpine:latest'],
    ['dotenv', 'NUXT_REGISTRY_UPSTREAM=https://example.com'],
    ['js', 'const enabled = true'],
    ['ts', 'const enabled: boolean = true'],
    ['html', '<div>Hello</div>'],
    ['css', 'body { color: red; }'],
    ['sql', 'SELECT * FROM images'],
    ['md', '# Heading'],
  ]) {
    it(`highlights ${language} with both color palettes`, () => {
      const html = highlightCode(highlighter, code!, language)
      expect(html).toContain('--shiki-light:')
      expect(html).toContain('--shiki-dark:')
      expect(html).toContain('<code>')
    })
  }
  it('escapes untrusted text and falls back for missing or unknown languages', () => {
    const code = '<script>alert("x")</script> & text'
    for (const language of ['', 'unknown', 'constructor', '__proto__']) {
      const html = highlightCode(highlighter, code, language)
      expect(html).toBe(plainCode(code))
      expect(html).not.toContain('<script>')
      expect(html).toContain('&lt;script&gt;')
      expect(html).toContain('&amp;')
    }
    expect(highlightCode(highlighter, code, 'html')).not.toContain('<script>')
  })
  it('preserves empty input, whitespace and long lines', () => {
    for (const code of ['', '  leading\n\ntrailing  \n', 'x'.repeat(10000)]) {
      const html = highlightCode(highlighter, code, 'bash')
      expect(Array.from(html.matchAll(/>([^<]*)/g), ([, text]) => text).join('')).toBe(code)
    }
  })
})
