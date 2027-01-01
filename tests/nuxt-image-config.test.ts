import { fileURLToPath } from 'node:url'
import ipxProvider from '@nuxt/image/runtime/providers/ipx'
import { loadNuxtConfig } from '@nuxt/kit'
import { afterEach, describe, expect, it, vi } from 'vitest'
import staticProvider from '../app/providers/static'

const projectRoot = fileURLToPath(new URL('..', import.meta.url))

afterEach(() => {
  vi.unstubAllEnvs()
  vi.unstubAllGlobals()
})

async function loadConfigWithEnv(env: Record<string, string>) {
  vi.resetModules()

  for (const [key, value] of Object.entries(env))
    vi.stubEnv(key, value)

  return await loadNuxtConfig({ cwd: projectRoot })
}

describe('nuxt image config', () => {
  it('preserves literal ampersands in IPX filenames across Nitro prerendering', async () => {
    vi.stubGlobal('defineNitroPlugin', (plugin: unknown) => plugin)
    const { normalizeIpxPrerenderHeader } = await import('../server/plugins/ipx-prerender')
    const src = '/gallery-images/Blossoms & Kids/Yasukuni Shrine_4.webp'
    const { url } = ipxProvider().getImage(src, { modifiers: { width: 338 }, baseURL: '/_ipx' }, {} as never)
    const other = encodeURIComponent('/posts/a%26b/')
    const header = normalizeIpxPrerenderHeader(`${other}, ${encodeURIComponent(url)}`)
    const [unchanged, image] = header.split(', ')

    expect(unchanged).toBe(other)
    const request = encodeURI(decodeURI(decodeURIComponent(image!)))
    expect(decodeURIComponent(request)).toBe(`/_ipx/w_338${src}`)
  })

  it('avoids runtime-only image transforms during Netlify prerender', async () => {
    const config = await loadConfigWithEnv({
      NODE_ENV: 'production',
      NETLIFY: 'true',
    })

    if (!config.image)
      throw new Error('Expected Nuxt Image config to be enabled.')

    expect(config.image.provider).toBe('static')
    expect(config.nitro?.prerender?.failOnError).toBe(true)
  })

  it('encodes spaces so srcset does not cut image URLs short', () => {
    const { getImage } = staticProvider()
    const getUrl = (src: string) => getImage(src, { modifiers: {} }, {} as never).url

    expect(getUrl('/gallery-images/Blossoms & Kids.webp')).toBe('/gallery-images/Blossoms%20&%20Kids.webp')
    expect(getUrl('/gallery-images/Sakura%20Park.webp')).toBe('/gallery-images/Sakura%20Park.webp')
  })
})
