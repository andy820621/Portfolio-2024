// Nuxt Image 分別編碼路徑與標頭。Nitro 的 decodeURI 會保留 %26，接著 encodeURI 又把它變成 %2526。
export function normalizeIpxPrerenderHeader(header: string) {
  return header.split(',').map(route =>
    route.trimStart().startsWith('%2F_ipx%2F') ? route.replaceAll('%2526', '%26') : route,
  ).join(',')
}

export default defineNitroPlugin((nitroApp) => {
  if (!import.meta.prerender)
    return

  nitroApp.hooks.hook('beforeResponse', (event) => {
    const header = getResponseHeader(event, 'x-nitro-prerender')?.toString()
    if (!header?.includes('%2526'))
      return

    setResponseHeader(event, 'x-nitro-prerender', normalizeIpxPrerenderHeader(header))
  })
})
