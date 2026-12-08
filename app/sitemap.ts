import type { MetadataRoute } from 'next'
import { absoluteUrl } from './lib/seo'
import { getPosts } from './lib/blog'
import { publishBlog } from './lib/blog-visibility'

export default function sitemap(): MetadataRoute.Sitemap {
  const pages = ['/', '/research'].map(path => ({ url: absoluteUrl(path) }))
  if (!publishBlog) return pages

  return [
    ...pages,
    { url: absoluteUrl('/blog') },
    ...getPosts({ includeDrafts: false }).map(post => ({
      url: absoluteUrl(`/blog/${post.slug}`),
      lastModified: post.updated ?? post.date,
    })),
  ]
}
