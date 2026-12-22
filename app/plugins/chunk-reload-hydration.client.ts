// Nuxt 內建的 chunk-reload 只處理路由 chunk；hydration 期間 layout 或 Prose 元件的 chunk
// 載入失敗時，會把已渲染好的頁面換成錯誤頁，所以在這裡重載一次。
// 不用 reloadNuxtApp：它的防護只有 10 秒，且和內建 chunk-reload 共用同一筆紀錄，
// 慢速網路或網址帶 query / hash 時會不斷重載。
export default defineNuxtPlugin((nuxtApp) => {
  nuxtApp.hook('app:chunkError', () => {
    const [navigation] = performance.getEntriesByType('navigation') as PerformanceNavigationTiming[]
    if (nuxtApp.isHydrating && navigation?.type !== 'reload')
      window.location.reload()
  })
})
