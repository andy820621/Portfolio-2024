<script setup lang="ts">
import type { RelatedLinkResolved } from '~~/types/main'

const { links } = defineProps<{
  links: RelatedLinkResolved[]
}>()

const { t } = useI18n()
const { trackOutboundClick } = useAnalyticsOutboundClick()

const activeNoteHref = ref<string | null>(null)
const noteTriggerClass = 'text-sub/45 hover:text-primary focus-visible:text-primary -my-2 -mr-2 inline-flex h-10 w-10 shrink-0 items-center justify-center transition-colors duration-200 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-primary/35'
const noteClass = 'border border-base/15 rounded-md bg-base/95 px-3 py-2 text-[0.8125rem] text-sub font-medium leading-relaxed shadow-base'

function handleRelatedLinkClick(href: string) {
  try {
    const destinationUrl = new URL(href)

    trackOutboundClick({
      destinationType: resolveOutboundDestinationType(destinationUrl),
      destinationUrl: destinationUrl.href,
      linkGroup: 'related_links',
      sourceComponent: 'post_related_links',
    })
  }
  catch {
    // Ignore malformed content and keep navigation behavior intact.
  }
}

function getNoteId(href: string) {
  return `related-link-note-${href.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`
}

function isNoteOpen(href: string) {
  return activeNoteHref.value === href
}

function toggleNote(href: string) {
  activeNoteHref.value = isNoteOpen(href) ? null : href
}

function getNoteTriggerLabel(title: string) {
  return `${t('relatedLinkNote')}: ${title}`
}
</script>

<template>
  <PostRelatedSection v-if="links.length" :label="t('relatedLinks')">
    <li v-for="link in links" :key="link.href" class="list-none">
      <div class="inline-flex items-center gap-1">
        <a
          :href="link.href"
          target="_blank"
          rel="noopener noreferrer"
          class="group inline-flex items-center gap-2 text-sm text-sub transition-colors duration-200 focus-visible:text-primary hover:text-primary md:text-base"
          @click="handleRelatedLinkClick(link.href)"
        >
          <span class="text-sub/40 inline-block shrink-0 transition-transform duration-200 group-hover:translate-x-0.5">↗</span>
          <span class="min-w-0">{{ link.title }}</span>
        </a>

        <div v-if="link.note" class="shrink-0">
          <!-- hover 只是預覽，觸控裝置靠點擊展開；展開後不再重複顯示預覽 -->
          <MyTooltip
            side="top"
            align="start"
            content-class="!border-0 !bg-transparent !p-0 !shadow-none"
            :disabled="isNoteOpen(link.href)"
          >
            <button
              type="button"
              :class="noteTriggerClass"
              :aria-controls="getNoteId(link.href)"
              :aria-expanded="isNoteOpen(link.href)"
              :aria-label="getNoteTriggerLabel(link.title)"
              @click="toggleNote(link.href)"
            >
              <Icon name="ri:information-line" size="16" aria-hidden="true" />
            </button>

            <template #content>
              <!-- 寬度上限讓預覽不蓋到右側目錄；1024px 附近空間較小，再縮一點 -->
              <p class="max-w-[clamp(21rem,32vw,22rem)]" :class="noteClass">
                {{ link.note }}
              </p>
            </template>
          </MyTooltip>
        </div>
      </div>

      <div
        v-if="link.note && isNoteOpen(link.href)"
        :id="getNoteId(link.href)"
      >
        <p class="mt-1" :class="noteClass">
          {{ link.note }}
        </p>
      </div>
    </li>
  </PostRelatedSection>
</template>
