// 正式站的 sitemap 在建置時就產生成靜態檔，會進到伺服器的 /__sitemap__/* 都是不存在的檔案。
// @nuxtjs/sitemap 的 zeroRuntime 對這些請求一律回 500，這裡先回 404，避免被當成伺服器錯誤。
export default defineEventHandler((event) => {
  if (import.meta.dev || import.meta.prerender)
    return

  if (event.path.startsWith('/__sitemap__/'))
    throw createError({ statusCode: 404, statusMessage: 'Not Found' })
})
