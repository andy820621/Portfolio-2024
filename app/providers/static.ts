import { defineProvider } from '@nuxt/image/runtime'

// 內建的 none provider 不編碼空白，會讓 srcset 的網址在空白處被截斷。
export default defineProvider({
  getImage: src => ({ url: src.replaceAll(' ', '%20') }),
})
