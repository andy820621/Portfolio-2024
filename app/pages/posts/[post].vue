<script setup lang="ts">
// 獲取內容數據
const paramName = 'post'
const { contentData, error, collection } = await useContentData({
  basePageName: 'posts',
  paramName,
})

if (error.value || !contentData.value) {
  console.error('Post not found or fetch error:', error.value)
  throw createError({
    statusCode: 404,
    statusMessage: 'Page Not Found',
    message: 'Post not found',
    fatal: false,
  })
}

const contentDetailData = useContentDetailData(contentData, collection)
const { mainData } = contentDetailData
const post = mainData.value

if (!post) {
  throw createError({
    statusCode: 404,
    statusMessage: 'Page Not Found',
    message: 'Post not found',
    fatal: false,
  })
}

useArticleSchema('BlogPosting', post)
</script>

<template>
  <div>
    <RandomBackground :sources="['Silk', 'FlowDots']" />

    <WrapperPost :content-detail-data="contentDetailData" redirect-link="/posts" />
  </div>
</template>
