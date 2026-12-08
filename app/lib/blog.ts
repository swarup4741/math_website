import fs from 'node:fs'
import path from 'node:path'
import { parse as parseYaml } from 'yaml'
import { publicationDay } from './blog-format'

export type BlogPost = {
  slug: string
  title: string
  summary: string
  date: string
  updated?: string
  tags: string[]
  draft: boolean
  readingTime: number
  content: string
  format: 'md' | 'mdx'
}

export type PostSummary = Omit<BlogPost, 'content' | 'format'>
export const blogDirectory = path.join(process.cwd(), 'content', 'blog')

function dateValue(value: unknown, field: string, filename: string): string {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    throw new Error(`${filename}: ${field} must be a date in YYYY-MM-DD format.`)
  }
  const date = new Date(`${value}T00:00:00.000Z`)
  if (!Number.isFinite(date.getTime()) || date.toISOString().slice(0, 10) !== value) {
    throw new Error(`${filename}: ${field} is not a valid calendar date.`)
  }
  return value
}

export function parsePost(filename: string, source: string): BlogPost {
  const slug = filename.replace(/\.(md|mdx)$/, '')
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) {
    throw new Error(`${filename}: use a lowercase filename with words separated by hyphens.`)
  }
  const match = source.replace(/^\uFEFF/, '').match(/^---[ \t]*\r?\n([\s\S]*?)\r?\n---[ \t]*(?:\r?\n|$)/)
  if (!match) throw new Error(`${filename}: add YAML frontmatter between two --- lines.`)
  let metadata: Record<string, unknown>
  try {
    metadata = parseYaml(match[1], { maxAliasCount: 20 })
  } catch (error) {
    throw new Error(`${filename}: invalid YAML frontmatter. ${String(error)}`)
  }
  if (!metadata || typeof metadata !== 'object' || Array.isArray(metadata)) {
    throw new Error(`${filename}: frontmatter must be a YAML object.`)
  }
  for (const key of ['title', 'summary']) {
    if (typeof metadata[key] !== 'string' || !(metadata[key] as string).trim()) {
      throw new Error(`${filename}: ${key} must be a nonempty string.`)
    }
  }
  if (metadata.draft !== undefined && typeof metadata.draft !== 'boolean') {
    throw new Error(`${filename}: draft must be true or false, without quotes.`)
  }
  if (metadata.tags !== undefined && (!Array.isArray(metadata.tags) || metadata.tags.some(tag => typeof tag !== 'string' || !tag.trim()))) {
    throw new Error(`${filename}: tags must be a list of nonempty strings.`)
  }
  const date = dateValue(metadata.date, 'date', filename)
  const updated = metadata.updated === undefined ? undefined : dateValue(metadata.updated, 'updated', filename)
  if (updated && updated < date) throw new Error(`${filename}: updated cannot be earlier than date.`)
  const content = source.replace(/^\uFEFF/, '').slice(match[0].length).trim()
  if (!content) throw new Error(`${filename}: the post body is empty.`)
  const words = content.replace(/<[^>]+>/g, ' ').trim().split(/\s+/).length
  return {
    slug,
    title: (metadata.title as string).trim(),
    summary: (metadata.summary as string).trim(),
    date,
    updated,
    tags: Array.from(new Set(((metadata.tags ?? []) as string[]).map(tag => tag.trim().toLowerCase()))),
    draft: metadata.draft === true,
    readingTime: Math.max(1, Math.ceil(words / 200)),
    content,
    format: filename.endsWith('.mdx') ? 'mdx' : 'md',
  }
}

export function isPublished(post: BlogPost, now = new Date()): boolean {
  return !post.draft && post.date <= publicationDay(now)
}

export function getPosts({
  includeDrafts = process.env.NODE_ENV === 'development',
  directory = blogDirectory,
  now = new Date(),
}: { includeDrafts?: boolean; directory?: string; now?: Date } = {}): BlogPost[] {
  if (!fs.existsSync(directory)) return []
  const slugs = new Set<string>()
  return fs.readdirSync(directory)
    .filter(filename => /\.(md|mdx)$/.test(filename))
    .sort()
    .map(filename => {
      const post = parsePost(filename, fs.readFileSync(path.join(directory, filename), 'utf8'))
      if (slugs.has(post.slug)) throw new Error(`Duplicate blog slug: ${post.slug}. Keep only one .md or .mdx file.`)
      slugs.add(post.slug)
      return post
    })
    .filter(post => includeDrafts || isPublished(post, now))
    .sort((a, b) => b.date.localeCompare(a.date) || a.slug.localeCompare(b.slug))
}

export function getPost(slug: string): BlogPost | undefined {
  return getPosts().find(post => post.slug === slug)
}

export function postSummary({ content, format, ...summary }: BlogPost): PostSummary {
  return summary
}

