import React from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { getPosts } from '../app/lib/blog'
import { compileBlogPost } from '../app/lib/blog-render'
import { validatePostHtml } from '../app/lib/blog-validation'

async function main() {
  const publishedOnly = process.argv.includes('--published')
  const posts = getPosts({ includeDrafts: !publishedOnly })
  for (const post of posts) {
    const { content } = await compileBlogPost(post)
    validatePostHtml(post.slug, renderToStaticMarkup(content))
    console.log(`✓ ${post.slug}${post.draft ? ' (draft)' : ''}`)
  }
  console.log(`Validated ${posts.length} ${publishedOnly ? 'published ' : ''}post${posts.length === 1 ? '' : 's'}: metadata, MDX, mathematics, references, and local images.`)
}

main().catch(error => {
  console.error(error instanceof Error ? error.message : error)
  process.exitCode = 1
})
