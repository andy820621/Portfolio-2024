<script setup lang="ts">
const { folder, i18nPrefix } = defineProps<{
  folder: 'posts' | 'projects'
  i18nPrefix: 'blogsPage' | 'projectsPage'
  backgrounds: string[]
  listClass: string
  /** 停用狀態的分頁按鈕是否帶 aria-label */
  labelDisabledPager?: boolean
}>()

const { t, localePath, formattedData } = await useContentDatas(folder)

prerenderRoutes(
  formattedData.value
    .map(post => post.path)
    .filter((path): path is string => Boolean(path)),
)

const { searchText, selectedTags, filteredData, allTags, clearFilters }
  = useContentListsFilter(formattedData)

const elementPerPage = ref(5)
const { pageNumber, totalPage, paginatedData }
  = usePagination(filteredData, elementPerPage)
const isPaginatedPage = computed(() => pageNumber.value > 1)

usePaginationQuerySync({ pageNumber, totalPage })

// 重置分頁當過濾條件改變時 - 使用 watch 代替 watchEffect 避免無限循環
watch([searchText, selectedTags], () => {
  pageNumber.value = 1
})

const { baseUrl, route } = useUrl()

const seoTitle = computed(() => isPaginatedPage.value
  ? t(`${i18nPrefix}.seoTitlePaginated`, {
      title: t(`${i18nPrefix}.seoTitle`),
      page: pageNumber.value,
    })
  : t(`${i18nPrefix}.seoTitle`))

const seoDescription = computed(() => isPaginatedPage.value
  ? t(`${i18nPrefix}.seoDescriptionPaginated`, {
      description: t(`${i18nPrefix}.seoDescription`),
      page: pageNumber.value,
    })
  : t(`${i18nPrefix}.seoDescription`))

const paginatedCanonicalUrl = computed(() => buildCanonicalSiteUrlWithQuery(baseUrl.value, route.path, {
  page: pageNumber.value > 1 ? pageNumber.value : undefined,
}))

usePageSeo({
  title: seoTitle,
  description: seoDescription,
  canonicalUrl: paginatedCanonicalUrl,
  keywords: ['Blog', '文章', 'BarZ', 'BarZ Hsieh', 'Hsieh Yao Tsu', 'ヒカル', '前端', '技術', ...allTags.value],
})

useContentListSchema(folder, formattedData.value, {
  name: t(`${i18nPrefix}.title`),
  description: seoDescription.value,
  url: paginatedCanonicalUrl.value,
})
</script>

<template>
  <div>
    <RandomBackground :sources="backgrounds" />

    <div class="container mx-auto max-w-5xl text-zinc-600">
      <PageHero
        :title="$t(`${i18nPrefix}.title`)"
        :description="$t(`${i18nPrefix}.description`)"
      />

      <FiltersBar
        v-model:search-text="searchText"
        v-model:selected-tags="selectedTags"
        :all-tags="allTags"
        @clear="clearFilters"
      />

      <!-- 內容列表 -->
      <div v-if="paginatedData && paginatedData.length" v-auto-animate class="my-5 space-y-5" :class="listClass">
        <template v-for="post in paginatedData" :key="post.title">
          <postCard
            :path="localePath(post.path!)"
            :title="post.title"
            :date="post.updatedAt ?? post.date"
            :description="post.description"
            :image="post.cover ?? post.image"
            :alt="post.alt"
            :og-image="post.ogImage"
            :tags="post.tags"
            :published="post.published"
            :word-count="post.wordCount"
            :reading-time="post.readingTime"
            :image-class="post.imageClass"
          />
        </template>
      </div>

      <NoResults
        v-else
        :clear-filters="clearFilters"
        :description="$t(`${i18nPrefix}.noResultDescription`)"
      />

      <div v-if="paginatedData && paginatedData.length" class="flex items-center justify-center space-x-6">
        <NuxtLink
          v-if="pageNumber > 1"
          title="Previous page"
          aria-label="Previous page"
          :to="{ query: { ...route.query, page: pageNumber - 1 === 1 ? undefined : String(pageNumber - 1) } }"
        >
          <Icon is="span" name="mdi:code-less-than" size="30" class="min-h-[30px] min-w-[30px] base-btn-disabled" :class="{ 'base-btn': pageNumber > 1 }" />
        </NuxtLink>
        <span v-else title="Previous page" :aria-label="labelDisabledPager ? 'Previous page' : undefined" aria-disabled="true">
          <Icon is="span" name="mdi:code-less-than" size="30" class="min-h-[30px] min-w-[30px] base-btn-disabled" />
        </span>
        <p>{{ pageNumber }} / {{ totalPage }}</p>
        <NuxtLink
          v-if="pageNumber < totalPage"
          title="Next page"
          aria-label="Next page"
          :to="{ query: { ...route.query, page: String(pageNumber + 1) } }"
        >
          <Icon is="span" name="mdi:code-greater-than" size="30" class="min-h-[30px] min-w-[30px] base-btn-disabled" :class="{ 'base-btn': pageNumber < totalPage }" />
        </NuxtLink>
        <span v-else title="Next page" :aria-label="labelDisabledPager ? 'Next page' : undefined" aria-disabled="true">
          <Icon is="span" name="mdi:code-greater-than" size="30" class="min-h-[30px] min-w-[30px] base-btn-disabled" />
        </span>
      </div>
    </div>
  </div>
</template>
