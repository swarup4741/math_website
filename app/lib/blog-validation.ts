import fs from 'node:fs'
import path from 'node:path'

function decodeHtml(value: string) {
  return value.replaceAll('&amp;', '&').replaceAll('&quot;', '"').replaceAll('&#x27;', "'")
}

export function validatePostHtml(slug: string, html: string, publicDirectory = path.join(process.cwd(), 'public')) {
  const ids = new Set(Array.from(html.matchAll(/\sid="([^"]+)"/g)).map(match => decodeHtml(match[1])))
  for (const [, encoded] of Array.from(html.matchAll(/\shref="#([^"]+)"/g))) {
    const id = decodeURIComponent(decodeHtml(encoded))
    if (!ids.has(id)) throw new Error(`Blog post "${slug}": broken reference #${id}. Add that id or correct the link.`)
  }
  for (const [, source] of Array.from(html.matchAll(/<img\b[^>]*\ssrc="([^"]+)"/g))) {
    const src = decodeHtml(source)
    if (/^https?:\/\//.test(src)) continue
    if (!src.startsWith('/') || src.startsWith('//')) throw new Error(`Blog post "${slug}": use a /public-path or an HTTPS URL for images: ${src}`)
    const pathname = decodeURIComponent(new URL(src, 'https://blog.invalid').pathname)
    const asset = path.resolve(publicDirectory, `.${pathname}`)
    if (!asset.startsWith(path.resolve(publicDirectory) + path.sep) || !fs.existsSync(asset) || !fs.statSync(asset).isFile()) {
      throw new Error(`Blog post "${slug}": image not found in public/: ${src}`)
    }
  }
}
