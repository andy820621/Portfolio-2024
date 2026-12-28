import type { DateLike } from '~~/types/main'
import type { GalleryImagesMetadata } from './galleryImageMetadata'
import { queryCollection } from '#imports'
import galleryImagesMetadata from '../../public/gallery-images-metadata.json' with { type: 'json' }
import { enrichGalleryAlbumsWithCoverDimensions } from './galleryImageMetadata'
import { findGalleryAlbumByRouteSegment, validateGallerySlugs } from './gallerySlug'

export interface GalleryAlbum {
  albumId: string
  slug: string
  order: number
  title: string
  chTitle?: string
  coverImage?: string
  coverImageWidth?: number
  coverImageHeight?: number
  description?: string
  tags: string[]
  updatedAt?: DateLike
  published: boolean
}

const galleryImagesMetadataMap = galleryImagesMetadata as GalleryImagesMetadata

export function sortGalleryAlbums(albums: GalleryAlbum[]) {
  return [...albums].sort((a, b) => a.order - b.order)
}

export async function fetchGalleryAlbums(): Promise<GalleryAlbum[]> {
  const albums = await queryCollection('gallery')
    .where('published', '=', true)
    .all() as unknown as GalleryAlbum[]

  validateGallerySlugs(albums)

  return sortGalleryAlbums(
    enrichGalleryAlbumsWithCoverDimensions(albums, galleryImagesMetadataMap),
  )
}

export async function resolveGalleryAlbumRouteSegment(segment: string): Promise<GalleryAlbum | null> {
  const albums = await fetchGalleryAlbums()

  return findGalleryAlbumByRouteSegment(albums, segment)
}
