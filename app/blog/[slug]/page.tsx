import React from 'react'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import type { Metadata } from 'next'
import { getPost, getPosts, isPublished } from '../../lib/blog'
import { canViewBlog } from '../../lib/blog-visibility'
import { formatPostDate, postDateTime } from '../../lib/blog-format'
import { compileBlogPost } from '../../lib/blog-render'
import { absoluteUrl, pageMetadata, site } from '../../lib/seo'
import { JsonLd } from '../../components/json-ld'
import { CopyButton, PrintButton } from '../../components/blog-actions'

export const dynamic = 'force-static'
export const dynamicParams = false

export function generateStaticParams() {
  if (!canViewBlog) return []

  return getPosts().map(post => ({ slug: post.slug }))
}

export function generateMetadata({ params }: { params: { slug: string } }): Metadata {
  if (!canViewBlog) notFound()

  const post = getPost(params.slug)
  if (!post) notFound()
  const metadata = pageMetadata({ title: `${post.title} | ${site.name}`, description: post.summary, path: `/blog/${post.slug}` })
  return {
    ...metadata,
    openGraph: { ...metadata.openGraph, type: 'article', publishedTime: postDateTime(post.date), modifiedTime: postDateTime(post.updated ?? post.date), authors: [absoluteUrl('/')], tags: post.tags },
    ...(!isPublished(post) ? { robots: { index: false, follow: false } } : {}),
  }
}

export default async function BlogPostPage({ params }: { params: { slug: string } }) {
  if (!canViewBlog) notFound()

  const post = getPost(params.slug)
  if (!post) notFound()
  const { content, toc } = await compileBlogPost(post)
  const posts = getPosts()
  const position = posts.findIndex(item => item.slug === post.slug)
  const newer = posts[position - 1]
  const older = posts[position + 1]
  const url = absoluteUrl(`/blog/${post.slug}`)

  return (
    <article className="blog-post">
      {isPublished(post) && <JsonLd data={{
        '@context': 'https://schema.org', '@type': 'BlogPosting', headline: post.title, description: post.summary,
        url, mainEntityOfPage: url, datePublished: postDateTime(post.date), dateModified: postDateTime(post.updated ?? post.date),
        author: { '@type': 'Person', name: site.name, url: absoluteUrl('/') },
        publisher: { '@type': 'Person', name: site.name, url: absoluteUrl('/') },
        image: absoluteUrl(`/og?title=${encodeURIComponent(post.title)}`), keywords: post.tags.join(', '), inLanguage: 'en',
      }} />}
      <Link className="back-link" href="/blog">← All posts</Link>
      {!isPublished(post) && <p className="draft-notice">{post.draft ? 'Draft preview' : 'Scheduled post preview'} · Visible only in local development.</p>}
      <header className="article-header">
        <h1 className="page-title">{post.title}</h1>
        <p className="article-summary">{post.summary}</p>
        <div className="article-meta"><time dateTime={post.date}>{formatPostDate(post.date)}</time><span>{post.readingTime} min read</span><span>{site.name}</span></div>
        {post.updated && <p className="article-updated">Updated <time dateTime={post.updated}>{formatPostDate(post.updated)}</time></p>}
        {post.tags.length > 0 && <ul className="post-tags" aria-label="Topics">{post.tags.map(tag => <li key={tag}><Link href={`/blog?tag=${encodeURIComponent(tag)}`}>{tag}</Link></li>)}</ul>}
      </header>
      {toc.length > 0 && <details className="article-toc" open><summary>On this page</summary><ol>{toc.map(entry => <li key={entry.id} className={entry.depth === 3 ? 'toc-nested' : undefined}><a href={`#${entry.id}`}>{entry.title}</a></li>)}</ol></details>}
      <div className="blog-content">{content}</div>
      <div className="article-actions">{isPublished(post) && <CopyButton value={url} label="Copy post link" copiedLabel="Link copied" />}<PrintButton /><a href="/rss.xml">Subscribe via RSS</a></div>
      {(newer || older) && <nav className="post-pagination" aria-label="More posts">
        <div>{older && <Link href={`/blog/${older.slug}`}><span>Older post</span>{older.title}</Link>}</div>
        <div>{newer && <Link href={`/blog/${newer.slug}`}><span>Newer post</span>{newer.title}</Link>}</div>
      </nav>}
    </article>
  )
}
