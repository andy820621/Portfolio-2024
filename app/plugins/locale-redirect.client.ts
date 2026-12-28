// 首頁預渲染成英文，但 i18n 會在 hydration 前就換成偵測到的語系，
// 英文 DOM 的 class 與 href 因此留在中文頁：排版錯位，選單也連到英文頁。
// 所以先用預設語系完成 hydration 再轉址；i18n 只有在純靜態部署時才會自己這麼做。
export default defineNuxtPlugin({
  name: 'locale-redirect',
  enforce: 'pre',
  setup(nuxtApp) {
    let redirecting = false

    nuxtApp.hook('i18n:beforeLocaleSwitch', (localeSwitch) => {
      const { defaultLocale } = nuxtApp.$i18n
      const detectedLocale = localeSwitch.newLocale
      if (!nuxtApp.isHydrating || window.location.pathname !== '/' || detectedLocale === defaultLocale)
        return

      localeSwitch.newLocale = defaultLocale
      if (redirecting)
        return

      redirecting = true
      // i18n 會把暫用的預設語系寫進 cookie；轉址前就離開或重新整理時也要寫回，否則下次會停在英文
      const restoreCookie = () => nuxtApp.$i18n.setLocaleCookie(detectedLocale)
      window.addEventListener('pagehide', restoreCookie)
      nuxtApp.hooks.hookOnce('app:suspense:resolve', () => {
        window.removeEventListener('pagehide', restoreCookie)
        restoreCookie()
        nuxtApp.runWithContext(() => navigateTo(nuxtApp.$switchLocalePath(detectedLocale), { replace: true }))
      })
    })
  },
})
