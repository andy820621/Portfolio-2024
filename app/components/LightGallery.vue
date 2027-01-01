<script setup lang="ts">
import type { LightGallery } from 'lightgallery'

const { images, title } = defineProps<{
  images: string[]
  title?: string
}>()

const lightGalleryContainer = useTemplateRef<HTMLDivElement>('lightGalleryContainer')
const lightGalleryInstance = shallowRef<LightGallery | null>(null)

const lightGalleryDynamicEl = computed(() =>
  images.map(src => ({
    src,
    thumb: src,
    subHtml: `<h4>${title || ''}</h4>`,
  })),
)

function loadGallery() {
  return Promise.all([
    import('lightgallery'),
    import('lightgallery/plugins/thumbnail'),
    import('lightgallery/plugins/zoom'),
    import('lightgallery/plugins/share'),
  ])
}

let modules: Awaited<ReturnType<typeof loadGallery>> | undefined

onMounted(async () => {
  try {
    modules = await loadGallery()
  }
  catch (error) {
    const importFailure = /importing a module script failed|failed to fetch dynamically imported module|error loading dynamically imported module/i
    if (!(error instanceof TypeError) || !importFailure.test(error.message))
      throw error
    console.warn('[LightGallery] 燈箱載入失敗，改用原圖連結', error)
  }
})

function openLightGallery(startIndex: number) {
  if (!modules || !lightGalleryContainer.value)
    return false

  const [{ default: lightGallery }, { default: lgThumbnail }, { default: lgZoom }, { default: lgShare }] = modules
  lightGalleryInstance.value = lightGallery(lightGalleryContainer.value, {
    dynamic: true,
    dynamicEl: lightGalleryDynamicEl.value,
    index: startIndex,
    plugins: [lgThumbnail, lgZoom, lgShare],
    mode: 'lg-slide',
    // lightGallery 3 在手機預設會隱藏縮放按鈕，並改用系統分享且失敗時沒有備援，這裡維持原本的操作
    mobileSettings: { controls: false, showCloseIcon: false, download: false, showGestureButtons: true },
    preferNativeShare: false,
  })

  lightGalleryInstance.value.openGallery(startIndex)
  return true
}

onUnmounted(() => {
  if (lightGalleryInstance.value) {
    lightGalleryInstance.value.destroy()
    lightGalleryInstance.value = null
  }
})

defineExpose({
  openLightGallery,
})
</script>

<template>
  <div ref="lightGalleryContainer" />
</template>

<style>
/* LightGallery CSS will be loaded dynamically when needed */
@import 'lightgallery/css/lightgallery.css';
@import 'lightgallery/css/lg-thumbnail.css';
@import 'lightgallery/css/lg-zoom.css';
@import 'lightgallery/css/lg-share.css';
@import 'lightgallery/css/lg-transitions.css';

.lg-backdrop {
  background-color: color-mix(in oklab, var(--clr-black) 85%, transparent);
  backdrop-filter: blur(2.4px);
}

.lg-outer .lg-thumb-item {
  border-radius: 4px;
  border: 2px solid var(--clr-white);
  transition: border-color 0.25s ease;
}
.lg-outer .lg-thumb-item.active,
.lg-outer .lg-thumb-item:hover {
  border-color: var(--clr-active-border);
  outline: 1px solid var(--clr-active-border);
}
</style>
