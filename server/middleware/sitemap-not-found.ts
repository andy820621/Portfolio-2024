// 正式站的 sitemap 在建置時就產生成靜態檔，正常的 sitemap 請求不會進到伺服器。
// 其他 /__sitemap__/* 會被 @nuxtjs/sitemap 的 zeroRuntime 回 500，這裡先回 404，避免被當成伺服器錯誤。
// 只有建置時會用到的 nuxt-content-urls.json 也一併擋掉。
export default defineEventHandler((event) => {
  if (import.meta.dev || import.meta.prerender)
    return

  if (event.path.startsWith('/__sitemap__/'))
    throw createError({ statusCode: 404, statusMessage: 'Not Found' })
})
