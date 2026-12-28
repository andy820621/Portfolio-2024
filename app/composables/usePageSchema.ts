import type { DemoCollectionItem, PostsCollectionItem, ProjectsCollectionItem } from '~~/types/main'
import { createPersonReference } from '~~/data'

type SchemaNodes = Extract<Parameters<typeof useSchemaOrg>[0], unknown[]>

interface PageSchema {
  '@type'?: 'WebPage' | 'CollectionPage'
  'name'?: string
  'description'?: string
  'url'?: string
  'inLanguage'?: string
}

interface ListSchema {
  nodeName?: string
  items: { name?: string, item: object }[]
}

/** 輸出 WebPage 節點；有 list 時一併輸出 ItemList，並設為頁面的 mainEntity */
function usePageSchema(page: PageSchema, list?: ListSchema, extraNodes: SchemaNodes = []) {
  const { localeProperties } = useI18n()
  const { baseUrl, route } = useUrl()
  const url = page.url ?? buildCanonicalSiteUrl(baseUrl.value, route.path)
  const listId = `${url}#${list?.nodeName ?? 'itemlist'}`

  useSchemaOrg([
    defineWebPage({
      '@id': `${url}#webpage`,
      '@type': 'WebPage',
      url,
      'inLanguage': localeProperties.value.language,
      'isPartOf': { '@id': buildSchemaNodeId(baseUrl.value, 'website') },
      ...list ? { mainEntity: { '@id': listId } } : {},
      ...page,
    }),
    ...list
      ? [defineItemList({
          '@id': listId,
          '@type': 'ItemList',
          'numberOfItems': list.items.length,
          'itemListElement': list.items.map((entry, index) => ({
            '@type': 'ListItem',
            'position': index + 1,
            ...entry,
          })),
        })]
      : [],
    ...extraNodes,
  ])
}

/** 相簿與專案圖片共用的授權欄位 */
function useLicenseFields() {
  const { locale } = useI18n()
  const { baseUrl } = useUrl()

  return {
    license: locale.value === 'en'
      ? 'https://creativecommons.org/licenses/by-nc-sa/4.0/'
      : 'https://creativecommons.org/licenses/by-nc-sa/4.0/deed.zh-Hant',
    acquireLicensePage: buildCanonicalSiteUrl(baseUrl.value, useLocalePath()('license')),
    creditText: 'BarZ Hsieh',
    creator: createPersonReference({ baseUrl: baseUrl.value }),
    copyrightNotice: '2024-PRESENT © BarZ Hsieh',
  }
}

/** 文章與專案列表頁 */
export function useContentListSchema(folder: 'posts' | 'projects', contents: FormattedPost[], page: PageSchema) {
  const { baseUrl } = useUrl()

  const items = contents.map((content) => {
    const modifiedDate = content.updatedAt ?? content.date
    const common = {
      headline: content.title,
      url: buildCanonicalSiteUrl(baseUrl.value, content.path),
      ...content.date ? { datePublished: new Date(content.date).toISOString() } : {},
      image: {
        '@type': 'ImageObject',
        'url': resolveStaticOgImageUrl(baseUrl.value, content.ogImage, content.cover ?? content.image),
      },
      author: createPersonReference({ baseUrl: baseUrl.value, includeName: folder === 'posts' }),
    }

    return {
      item: folder === 'posts'
        ? {
            '@type': 'BlogPosting',
            ...common,
            ...modifiedDate ? { dateModified: new Date(modifiedDate).toISOString() } : {},
          }
        : {
            '@type': 'WebApplication',
            ...common,
            'name': content.title,
            'applicationCategory': 'WebApplication',
            'operatingSystem': 'Web-based',
          },
    }
  })

  // 列表頁原本就不輸出 inLanguage
  usePageSchema({ '@type': 'CollectionPage', 'inLanguage': undefined, ...page }, { items })
}

/** 文章（BlogPosting）與專案（Article，另附帶授權資訊的主圖）詳情頁 */
export function useArticleSchema(type: 'BlogPosting' | 'Article', content: PostsCollectionItem | ProjectsCollectionItem) {
  const { localeProperties } = useI18n()
  const { baseUrl, route } = useUrl()
  const { getBreadcrumbListSchema } = useBreadcrumb()

  const description = content.seoDescription || content.description
  const imageUrl = content.image && resolveStaticOgImageUrl(baseUrl.value, content.ogImage, content.image)
  const nodes: SchemaNodes = [defineBreadcrumb(getBreadcrumbListSchema(content.title))]

  // 只有在有日期的情況下才加入 Article schema
  if (content.date) {
    const publishDate = new Date(content.date)
    const pageReference = { '@id': buildSchemaPageNodeId(baseUrl.value, route.path, 'webpage') }
    const person = createPersonReference({ baseUrl: baseUrl.value })

    nodes.push(defineArticle({
      '@type': type,
      '@id': buildSchemaPageNodeId(baseUrl.value, route.path, 'article'),
      'headline': content.title,
      description,
      'isPartOf': pageReference,
      'mainEntityOfPage': pageReference,
      'datePublished': publishDate.toISOString(),
      'dateModified': new Date(content.updatedAt || content.date).toISOString(),
      'author': createPersonReference({ baseUrl: baseUrl.value, includeName: true }),
      'publisher': person,
      'image': imageUrl ? [imageUrl] : undefined,
      'wordCount': content.wordCount,
      'keywords': content.tags || [],
      'articleSection': content.tags || [],
      'inLanguage': localeProperties.value.language,
      'copyrightYear': publishDate.getFullYear().toString(),
      'copyrightHolder': person,
    }))
  }
  else if (import.meta.dev) {
    console.warn(`[SEO Warning] "${content.title}" is missing a date field`)
  }

  if (type === 'Article' && imageUrl) {
    nodes.push(defineImage({
      '@type': 'ImageObject',
      'contentUrl': imageUrl,
      'url': imageUrl,
      ...useLicenseFields(),
    }))
  }

  usePageSchema({ name: content.title, description }, undefined, nodes)
}

/** 相簿總覽 */
export function useGallerySchema(albums: GalleryAlbum[]) {
  const { t } = useI18n()
  const { baseUrl } = useUrl()
  const localePath = useLocalePath()
  const licenseFields = useLicenseFields()

  usePageSchema({
    '@type': 'CollectionPage',
    'name': t('galleryPage.title'),
    'description': t('galleryPage.seoDescription'),
  }, {
    items: albums.map(album => ({
      item: {
        '@type': 'CreativeWork',
        'name': album.title,
        'url': buildCanonicalSiteUrl(baseUrl.value, localePath(`/gallery/${album.slug}`)),
        'thumbnail': resolveStaticOgImageUrl(baseUrl.value, album.coverImage),
        'description': album.description || t('galleryPage.title'),
        'keywords': album.tags || undefined,
        ...licenseFields,
      },
    })),
  })
}

/** 單一相簿 */
export function useAlbumSchema(album: GalleryAlbum, imagePaths: string[]) {
  const { localeProperties } = useI18n()
  const { baseUrl, route } = useUrl()
  const { getBreadcrumbListSchema } = useBreadcrumb()
  const licenseFields = useLicenseFields()
  const stableYear = useStableYear()

  const images = imagePaths.map((path, index) => {
    const url = resolveStaticOgImageUrl(baseUrl.value, path)

    return {
      '@id': buildSchemaPageNodeId(baseUrl.value, route.path, `image-${index + 1}`),
      '@type': 'ImageObject' as const,
      'contentUrl': url,
      url,
      'name': `${album.title} - Image ${index + 1}`,
      'description': `${album.title} gallery image ${index + 1}`,
      'representativeOfPage': index === 0,
      'encodingFormat': 'image/webp',
      'inLanguage': localeProperties.value.language,
      ...licenseFields,
      'copyrightYear': stableYear.value,
      'copyrightHolder': licenseFields.creator,
    }
  })

  usePageSchema(
    { name: album.title, description: album.description },
    { nodeName: 'imagelist', items: images.map(image => ({ item: { '@id': image['@id'] } })) },
    [defineBreadcrumb(getBreadcrumbListSchema(album.title)), ...images.map(image => defineImage(image))],
  )
}

interface DemoSchemaItem {
  baseName: string
  title: string
  thumbnailType: string
  content: Pick<DemoCollectionItem, 'link' | 'github' | 'codepen' | 'description'>
}

export function useDemosSchema(demos: DemoSchemaItem[]) {
  const { t } = useI18n()
  const { baseUrl, route } = useUrl()

  usePageSchema({
    '@type': 'CollectionPage',
    'name': t('demosPage.title'),
    'description': t('demosPage.seoDescription'),
  }, {
    items: demos.map(({ baseName, title, thumbnailType, content }) => ({
      name: title,
      item: {
        '@type': 'WebApplication',
        'name': title,
        'description': content.description || '',
        'applicationCategory': 'WebApplication',
        // 與 demo/item.vue 相同的連結優先順序
        'url': content.link || content.github || content.codepen || buildCanonicalSiteUrl(baseUrl.value, route.path),
        'operatingSystem': 'Any',
        'screenshot': thumbnailType === 'webp'
          ? `${normalizeBaseSiteUrl(baseUrl.value)}/demos/thumbnail/${baseName}.webp`
          : undefined,
      },
    })),
  })
}
