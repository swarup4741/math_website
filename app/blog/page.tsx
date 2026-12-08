import React, { Suspense } from 'react'
import { notFound } from 'next/navigation'
import { getPosts, postSummary } from '../lib/blog'
import { canViewBlog } from '../lib/blog-visibility'
import { absoluteUrl, pageMetadata, site } from '../lib/seo'
import { BlogExplorer } from '../components/blog-explorer'
import { PostList } from '../components/posts'
import { JsonLd } from '../components/json-ld'

const description = 'Notes on mathematics, low-dimensional topology, and the ideas behind the proofs, by Swarup Kumar Das.'
export const metadata = {
  ...pageMetadata({ title: `Mathematical Blog | ${site.name}`, description, path: '/blog' }),
  alternates: { canonical: absoluteUrl('/blog'), types: { 'application/rss+xml': absoluteUrl('/rss.xml') } },
}

export default function BlogPage() {
  if (!canViewBlog) notFound()

  const posts = getPosts().map(postSummary)
  return (
    <section className="blog-page">
      <JsonLd data={{ '@context': 'https://schema.org', '@type': 'Blog', name: `${site.name} — Blog`, description, url: absoluteUrl('/blog'), author: { '@type': 'Person', name: site.name, url: absoluteUrl('/') } }} />
      <header className="blog-header">
        <div><h1 className="page-title">Blog</h1><p className="blog-description">Notes on mathematics and the ideas behind the proofs.</p></div>
        <a className="rss-link" href="/rss.xml">RSS</a>
      </header>
      {posts.length ? (
        <Suspense fallback={<PostList posts={posts} />}><BlogExplorer posts={posts} /></Suspense>
      ) : <p className="blog-empty">No posts yet. New notes will appear here.</p>}
    </section>
  )
}
