<script setup lang="ts">
// 獲取內容數據
const paramName = 'project'
const { contentData, error, collection } = await useContentData({
  basePageName: 'projects',
  paramName,
})

// SSR 友善錯誤處理：直接丟 404，交由 `app/error.vue` 呈現
if (error.value || !contentData.value) {
  console.error('Project not found or fetch error:', error.value)
  throw createError({
    statusCode: 404,
    statusMessage: 'Page Not Found',
    message: 'Project not found',
    fatal: false,
  })
}

const contentDetailData = useContentDetailData(contentData, collection)
const { mainData } = contentDetailData
const project = mainData.value

if (!project) {
  throw createError({
    statusCode: 404,
    statusMessage: 'Page Not Found',
    message: 'Project not found',
    fatal: false,
  })
}

useArticleSchema('Article', project)
</script>

<template>
  <div>
    <RandomBackground :sources="['ArtPlum', 'FlowDots']" />

    <WrapperPost :content-detail-data="contentDetailData" redirect-link="/projects" />
  </div>
</template>
