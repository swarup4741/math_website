import { getPosts } from '../lib/blog'
import { absoluteUrl, site } from '../lib/seo'
import { postDateTime } from '../lib/blog-format'
import { canViewBlog } from '../lib/blog-visibility'

export const dynamic = 'force-static'

function xml(value: string) {
  return value.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;').replaceAll("'", '&apos;')
}

export function GET() {
  if (!canViewBlog) return new Response(null, { status: 404 })

  const posts = getPosts({ includeDrafts: false })
  const items = posts.map(post => `<item>
<title>${xml(post.title)}</title>
<link>${xml(absoluteUrl(`/blog/${post.slug}`))}</link>
<guid isPermaLink="true">${xml(absoluteUrl(`/blog/${post.slug}`))}</guid>
<description>${xml(post.summary)}</description>
<pubDate>${new Date(postDateTime(post.date)).toUTCString()}</pubDate>
${post.tags.map(tag => `<category>${xml(tag)}</category>`).join('\n')}
</item>`).join('\n')
  const body = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
<channel>
<title>${xml(site.name)} — Blog</title>
<link>${xml(absoluteUrl('/blog'))}</link>
<description>Notes on mathematics and the ideas behind the proofs.</description>
<language>en</language>
<atom:link href="${xml(absoluteUrl('/rss.xml'))}" rel="self" type="application/rss+xml" />
${items}
</channel>
</rss>`
  return new Response(body, { headers: { 'Content-Type': 'application/rss+xml; charset=utf-8', 'X-Content-Type-Options': 'nosniff' } })
}
