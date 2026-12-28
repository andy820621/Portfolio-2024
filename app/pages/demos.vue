<script setup lang="ts">
import type { DemoCollectionItem, DemoCollectionsKey } from '~~/types/main'
import { breakpointsTailwind } from '@vueuse/core'

const { t, locale } = useI18n()

// Regular expressions at module scope
const LEADING_NUMBER_REGEX = /^\d+\./
const SEPARATOR_REGEX = /[-_]/g
const MD_EXTENSION_REGEX = /\.md$/
const NUMBER_EXTRACT_REGEX = /^(\d+)\./

// 格式化標題函數
function formatTitle(fileName: string): string {
  return fileName
    .replace(LEADING_NUMBER_REGEX, '') // 移除開頭數字
    .replace(SEPARATOR_REGEX, ' ') // 替換連字符和底線
    .replace(MD_EXTENSION_REGEX, '') // 移除 .md 副檔名
    .split(' ')
    .map(word => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
    .join(' ')
}

// 查詢 Demos 的邏輯
const { data: demoItems } = await useAsyncData(`demos-${locale.value}`, async () => {
  const collection = `demos_${locale.value}` as DemoCollectionsKey

  const docsQuery = await queryCollection(collection)
    .all()
    .then(sortDemos)

  return docsQuery.map(transformDemoItem)
}, {
  watch: [locale],
})

// 排序 Demos 的獨立函數
// 排序 Demos 的獨立函數
function sortDemos(docs: DemoCollectionItem[]) {
  return docs.sort((a, b) => {
    function getNumber(item: DemoCollectionItem) {
      // 從 stem 屬性中提取數字
      if (typeof item.stem === 'string') {
        // 從路徑中提取檔案名稱部分
        const fileName = item.stem.split('/').pop() || ''
        // 提取檔案名稱中的數字部分
        const numStr = fileName.match(NUMBER_EXTRACT_REGEX)?.[1] ?? '0'
        return Number.parseInt(numStr, 10)
      }
      return 0
    }

    // 降序排列（數字大的在前）
    return getNumber(b) - getNumber(a)
  })
}

// 轉換 Demo 項目的獨立函數
function transformDemoItem(doc: DemoCollectionItem) {
  const stemPath = doc.stem || ''
  const fileName = stemPath.split('/').pop() || ''
  const baseName = fileName.replace(LEADING_NUMBER_REGEX, '').toLowerCase()

  return {
    baseName,
    content: doc,
    title: doc.title || formatTitle(fileName),
    tags: doc.tags || [],
    thumbnailType: doc.thumbnailType || 'img',
  }
}

// 篩選邏輯
const searchText = ref('')
const selectedTags = ref<string[]>([])

const allTags = computed(() => {
  if (!demoItems.value)
    return []
  const tagSet = new Set<string>()
  demoItems.value.forEach((item) => {
    if (item.tags && item.tags.length) {
      item.tags.forEach(tag => tagSet.add(tag))
    }
  })
  return Array.from(tagSet)
})

const debouncedFilteredDemoItems = shallowRef(demoItems.value || [])

const updateFilteredItems = useDebounceFn(() => {
  debouncedFilteredDemoItems.value = (demoItems.value || []).filter((item) => {
    const lowerTitle = item.title.toLocaleLowerCase()
    const titleMatch = lowerTitle.includes(searchText.value.toLocaleLowerCase())
    const tagMatch = selectedTags.value.length === 0
      || (item.tags && selectedTags.value.every(tag => item.tags.includes(tag)))
    return titleMatch && tagMatch
  }) as ReturnType<typeof transformDemoItem>[]
}, 400)

watch([searchText, selectedTags, demoItems], updateFilteredItems, { immediate: true })

// 響應式斷點和列數計算
const breakpoints = useBreakpoints(breakpointsTailwind)

const cols = computed(() => {
  if (breakpoints['2xl'].value)
    return 4
  if (breakpoints.xl.value || breakpoints.lg.value)
    return 3
  if (breakpoints.md.value || breakpoints.sm.value)
    return 2
  if (breakpoints.smaller('sm'))
    return 1
  return 1
})

const { isHydrating } = useNuxtApp()
const cardGrid = useTemplateRef<HTMLElement>('cardGrid')
const hasHydrated = shallowRef(false)
onMounted(async () => {
  hasHydrated.value = true

  if (!isHydrating)
    return

  // 換成瀑布流時部分卡片會重新掛載，直接結束進場動畫，避免已經看得到的卡片閃爍
  await nextTick()
  cardGrid.value?.getAnimations({ subtree: true })
    .filter(animation => 'animationName' in animation && animation.animationName === 'slide-enter')
    .forEach(animation => animation.finish())
})

const parts = computed(() => {
  const items = debouncedFilteredDemoItems.value
  if (!items)
    return []

  // 伺服器不知道螢幕寬度，先讓每張卡片自成一欄，由 CSS grid 依斷點排列；掛載後多欄才換成瀑布流
  const colCount = hasHydrated.value && cols.value > 1 ? cols.value : items.length
  const columns: typeof items[] = Array.from({ length: colCount }).fill(null).map(() => [])
  items.forEach((item, index) => {
    const col = index % colCount
    columns[col]!.push(item)
  })
  return columns
})

// 清除篩選器
function clearFilters() {
  searchText.value = ''
  selectedTags.value = []
}

// SEO 優化
usePageSeo({
  title: t('demosPage.seoTitle'),
  description: t('demosPage.seoDescription'),
  keywords: [
    'Demos',
    'BarZ',
    'Hsieh Yao Tsu',
    'Nuxt',
    'Vue',
    '前端',
    '作品集',
    ...allTags.value,
  ],
})

// Schema.org
const { localeProperties } = useI18n()
const { baseUrl, route } = useUrl()
const websiteId = buildSchemaNodeId(baseUrl.value, 'website')
const nowPageId = buildSchemaPageNodeId(baseUrl.value, route.path, 'webpage')
const itemListId = buildSchemaPageNodeId(baseUrl.value, route.path, 'itemlist')

const itemListElement = demoItems.value?.map((item, index) => {
  // 參考 item.vue 中的邏輯，確定最佳 URL
  let bestUrl = buildCanonicalSiteUrl(baseUrl.value, route.path)

  // 按優先級檢查可用連結
  if (item.content.link) {
    bestUrl = item.content.link
  }
  else if (item.content.github) {
    bestUrl = item.content.github
  }
  else if (item.content.codepen) {
    bestUrl = item.content.codepen
  }

  return {
    '@type': 'ListItem',
    'name': item.title,
    'position': index + 1,
    'item': {
      '@type': 'WebApplication',
      'name': item.title,
      'description': item.content.description || '',
      'applicationCategory': 'WebApplication',
      'url': bestUrl,
      'operatingSystem': 'Any',
      'screenshot': item.thumbnailType && item.thumbnailType === 'webp'
        ? `${normalizeBaseSiteUrl(baseUrl.value)}/demos/thumbnail/${item.baseName}.${item.thumbnailType}`
        : undefined,
    },
  }
})

useSchemaOrg([
  defineWebPage({
    '@id': nowPageId,
    '@type': 'CollectionPage',
    'name': t('demosPage.title'),
    'description': t('demosPage.seoDescription'),
    'url': buildCanonicalSiteUrl(baseUrl.value, route.path),
    'inLanguage': localeProperties.value.language,
    'isPartOf': {
      '@id': websiteId,
    },
    'mainEntity': {
      '@id': itemListId,
    },
  }),

  defineItemList({
    '@id': itemListId,
    '@type': 'ItemList',
    'numberOfItems': demoItems.value?.length || 0,
    'itemListElement': itemListElement || [],
  }),
])
</script>

<template>
  <div>
    <RandomBackground :sources="['FlickeringGrid', 'Silk', 'Universe']" />

    <div class="container mx-auto mb-5 max-w-5xl text-zinc-600">
      <PageHero
        :title="$t('demosPage.title')"
        :description="$t('demosPage.description')"
      />

      <FiltersBar
        v-model:search-text="searchText"
        v-model:selected-tags="selectedTags"
        :all-tags="allTags"
        @clear="clearFilters"
      />
    </div>

    <div
      v-if="debouncedFilteredDemoItems && parts && debouncedFilteredDemoItems.length"
      ref="cardGrid"
      grid="~ cols-1 gap-4 2xl:cols-4 lg:cols-3 sm:cols-2"
      class="max-w-10xl container mx-auto mt-10 text-zinc-600"
    >
      <div v-for="(items, idx) in parts" :key="idx" flex="~ col gap-4">
        <div v-for="item in items" :key="item.baseName">
          <DemoItem
            :base-name="item.baseName"
            :content="item.content as DemoCollectionItem"
            :title="item.title"
            :thumbnail-type="item.thumbnailType"
            class="slide-enter"
            :style="{
              '--enter-stage': idx + 1,
            }"
          />
        </div>
      </div>
    </div>

    <NoResults
      v-else
      :clear-filters="clearFilters"
      :description="$t('demosPage.noResultDescription')"
    />
  </div>
</template>
