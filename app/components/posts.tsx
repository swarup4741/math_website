import React from 'react'
import Link from 'next/link'
import type { PostSummary } from '../lib/blog'
import { formatPostDate, publicationDay } from '../lib/blog-format'

export function PostList({ posts }: { posts: PostSummary[] }) {
  return (
    <ol className="blog-list">
      {posts.map(post => (
        <li key={post.slug}>
          <div className="post-list-meta">
            <time dateTime={post.date}>{formatPostDate(post.date)}</time>
            <span>{post.readingTime} min read</span>
            {post.draft && <span className="draft-label">Draft</span>}
            {!post.draft && post.date > publicationDay() && <span className="draft-label">Scheduled</span>}
          </div>
          <h2><Link href={`/blog/${post.slug}`}>{post.title}</Link></h2>
          <p>{post.summary}</p>
          {post.tags.length > 0 && <ul className="post-tags" aria-label="Topics">{post.tags.map(tag => <li key={tag}><Link href={`/blog?tag=${encodeURIComponent(tag)}`}>{tag}</Link></li>)}</ul>}
        </li>
      ))}
    </ol>
  )
}
