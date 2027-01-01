<script setup lang="ts">
import type { TocLink } from '@nuxt/content'

const { links, isSublistShown = true } = defineProps<{
  links: TocLink[]
  isSublistShown?: boolean
}>()

const route = useRoute()
const activeTocIds = ref(new Set<string>())
const lastVisibleHeading = ref('')

/**
 * 觸發區域設定：-80% 代表標題進入視窗上方 20% 區域時視為 active
 * 這是為了符合使用者的閱讀習慣（通常關注標題下方的內容）
 */
const TOC_ROOT_MARGIN = '0px 0px -80% 0px'

onMounted(() => {
  const elements = Array.from(document.querySelectorAll('h2, h3')) as HTMLElement[]

  useIntersectionObserver(
    elements,
    (entries) => {
      entries.forEach((entry) => {
        const id = entry.target.id

        if (entry.isIntersecting) {
          lastVisibleHeading.value = id
          activeTocIds.value.add(id)
        }
        else {
          activeTocIds.value.delete(id)
        }
      })
    },
    {
      rootMargin: TOC_ROOT_MARGIN,
      threshold: [0, 0.25, 0.5, 0.75, 1],
    },
  )
})

// 檢查標題是否活躍
function isHeadingActive(id: string): boolean {
  return activeTocIds.value.has(id) || id === lastVisibleHeading.value
}
</script>

<template>
  <div class="hidden justify-self-end lg:col-span-3 lg:block">
    <div class="sticky top-10 overflow-y-auto">
      <div class="glass-panel min-w-[200px] rounded-xl px-4 py-3 shadow-sm">
        <div class="toc-header" mb-3 flex items-center border-b pb-2 space-x-2>
          <Icon name="i-ri-menu-2-fill" aria-hidden="true" />
          <h2
            id="toc-title"
            class="text-sm font-bold"
            role="heading"
            aria-level="2"
          >
            {{ $t('Table Of Content') }}
          </h2>
        </div>

        <!-- 主目錄項目清單 -->
        <nav aria-labelledby="toc-title" role="navigation">
          <ul role="list" class="mt-2">
            <li
              v-for="link in links"
              :key="link.id"
              role="listitem"
              class="mb-3"
              :aria-expanded="isSublistShown && link.children && link.children.length ? 'true' : 'false'"
            >
              <!-- 主項目標題 -->
              <NuxtLink
                :to="{ path: route.path, hash: `#${link.id}` }"
                no-prefetch
                class="toc-link block text-xs hover:underline"
                :class="{ 'text-active': isHeadingActive(link.id) }"
                role="link"
                :aria-current="isHeadingActive(link.id) ? 'location' : undefined"
              >
                {{ link.text }}
              </NuxtLink>

              <!-- 子項目清單 (如果存在且 isSublistShown 為 true) -->
              <ul
                v-if="isSublistShown && link.children && link.children.length"
                class="mt-2 pl-3"
                role="list"
              >
                <li
                  v-for="sublink in link.children"
                  :key="sublink.id"
                  class="mb-2"
                  role="listitem"
                >
                  <NuxtLink
                    :to="{ path: route.path, hash: `#${sublink.id}` }"
                    no-prefetch
                    class="toc-link block text-xs hover:underline"
                    :class="{ 'text-active': isHeadingActive(sublink.id) }"
                    role="link"
                    :aria-current="isHeadingActive(sublink.id) ? 'location' : undefined"
                  >
                    {{ sublink.text }}
                  </NuxtLink>
                </li>
              </ul>
            </li>
          </ul>
        </nav>
      </div>
    </div>
  </div>
</template>

<style lang="scss" scoped>
.toc-header {
  border-color: var(--clr-border);
}

.toc-link {
  transition: color 0.15s ease;

  &:hover {
    color: var(--clr-text-accent);
  }
}

.text-active {
  color: var(--clr-sub-green);
  @apply font-bold;
}
</style>
