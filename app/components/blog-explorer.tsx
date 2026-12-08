'use client'

import React, { useMemo, useState } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import type { PostSummary } from '../lib/blog'
import { PostList } from './posts'

export function BlogExplorer({ posts }: { posts: PostSummary[] }) {
  const searchParams = useSearchParams()
  const router = useRouter()
  const tag = searchParams.get('tag') ?? ''
  const selectTag = (topic: string) => router.replace(topic ? `/blog?tag=${encodeURIComponent(topic)}` : '/blog', { scroll: false })
  const [query, setQuery] = useState('')
  const tags = useMemo(() => Array.from(new Set(posts.flatMap(post => post.tags))).sort(), [posts])
  const filtered = posts.filter(post => {
    const matchesTag = !tag || post.tags.includes(tag)
    const haystack = `${post.title} ${post.summary} ${post.tags.join(' ')}`.toLowerCase()
    return matchesTag && query.trim().toLowerCase().split(/\s+/).every(word => haystack.includes(word))
  })

  return (
    <>
      <div className="blog-filters">
        <label className="blog-search-label" htmlFor="blog-search">Search posts</label>
        <input id="blog-search" className="blog-search" type="search" value={query} onChange={event => setQuery(event.target.value)} placeholder="Title, topic, or phrase…" />
        {tags.length > 0 && <div className="tag-filters" role="group" aria-label="Filter posts by topic">
          <button type="button" aria-pressed={!tag} onClick={() => selectTag('')}>All topics</button>
          {tags.map(topic => <button key={topic} type="button" aria-pressed={tag === topic} onClick={() => selectTag(topic)}>{topic}</button>)}
        </div>}
      </div>
      <p className="post-count" role="status">{filtered.length} {filtered.length === 1 ? 'post' : 'posts'}</p>
      {filtered.length ? <PostList posts={filtered} /> : <div className="blog-empty"><p>No posts match your search.</p><button className="text-button" type="button" onClick={() => { setQuery(''); selectTag('') }}>Clear filters</button></div>}
    </>
  )
}
