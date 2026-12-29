import { afterAll, beforeAll, expect, it, vi } from 'vitest'

let handler: (event: { path: string }) => unknown

beforeAll(async () => {
  vi.stubGlobal('defineEventHandler', (fn: unknown) => fn)
  vi.stubGlobal('createError', (input: object) => Object.assign(new Error('H3Error'), input))
  handler = (await import('../server/middleware/sitemap-not-found')).default as unknown as typeof handler
})

afterAll(() => {
  vi.unstubAllGlobals()
})

it('returns 404 for sitemap files that were not prerendered', () => {
  // 爬蟲從 "Blossoms &amp; Kids" 的 & 斷開網址後，實際送出的請求
  expect(() => handler({ path: '/__sitemap__/%20Kids/Yasukuni%20Shrine_6.webp' }))
    .toThrow(expect.objectContaining({ statusCode: 404 }))
})

it('leaves every other path alone', () => {
  for (const path of ['/', '/sitemap_index.xml', '/zh/gallery/', '/gallery-images/Blossoms%20%26%20Kids.webp'])
    expect(handler({ path })).toBeUndefined()
})
