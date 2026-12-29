import meta from "@/data/image-meta.json"

export interface ImageInfo {
  src: string
  width: number
  height: number
  blurDataURL: string
}

type MetaMap = Record<string, { width: number; height: number; blurDataURL: string }>

const metaMap = meta as MetaMap

/** 1×1 neutral mist JPEG used when a newly-added image has no metadata entry yet. */
const FALLBACK_BLUR =
  "data:image/jpeg;base64,/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDABQODxIPDRQSEBIXFRQYHjIhHhwcHj0sLiQySUBMS0dARkVQWnNiUFVtVkVGZI2lZoupfoeMj4yBhkWTk5L/2wBDARUXFx4aHjshITtGKSYpRkZGRkZGRkZGRkZGRkZGRkZGRkZGRkZGRkZGRkZGRkZGRkZGRkZGRkZGRkZGRkZGRkb/wAARCAABAAEDASIAAhEBAxEB/8QAFQABAQAAAAAAAAAAAAAAAAAAAAf/xAAUEAEAAAAAAAAAAAAAAAAAAAAA/9oADAMBAAIQAxAAAAF//8QAFBABAAAAAAAAAAAAAAAAAAAAAP/aAAgBAQABBQJ//8QAFBEBAAAAAAAAAAAAAAAAAAAAAP/aAAgBAwEBPwF//8QAFBEBAAAAAAAAAAAAAAAAAAAAAP/aAAgBAgEBPwF//8QAFBABAAAAAAAAAAAAAAAAAAAAAP/aAAgBAQAGPwJ//8QAFBABAAAAAAAAAAAAAAAAAAAAAP/aAAgBAQABPyF//9oADAMBAAIAAwAAABD/xAAUEQEAAAAAAAAAAAAAAAAAAAAA/9oACAEDAQE/EH//xAAUEQEAAAAAAAAAAAAAAAAAAAAA/9oACAECAQE/EH//xAAUEAEAAAAAAAAAAAAAAAAAAAAA/9oACAEBAAE/EH//2Q=="

const fallback = (name: string): ImageInfo => {
  if (typeof console !== "undefined") {
    console.warn(`[images] No metadata for "${name}" — using default dimensions. Add it to data/image-meta.json for a real blur placeholder.`)
  }
  return {
    src: `/images/${name}.jpg`,
    width: 1600,
    height: 1067,
    blurDataURL: FALLBACK_BLUR,
  }
}

/**
 * Local stock photo lookup (files live in /public/images, metadata in data/image-meta.json).
 * Missing metadata falls back gracefully so swapping photos only requires dropping a file in.
 */
export function img(name: string): ImageInfo {
  const m = metaMap[name]
  if (!m) return fallback(name)
  return {
    src: `/images/${name}.jpg`,
    width: m.width,
    height: m.height,
    blurDataURL: m.blurDataURL,
  }
}

export function imageExists(name: string): boolean {
  return Boolean(metaMap[name])
}
