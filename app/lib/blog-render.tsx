import React from 'react'
import GithubSlugger from 'github-slugger'
import remarkGfm from 'remark-gfm'
import remarkMath from 'remark-math'
import rehypeKatex from 'rehype-katex'
import katex from 'katex'
import type { BlogPost } from './blog'
import { mathOptions } from './math'
import { blogComponents } from '../components/mdx'

export type TocEntry = { id: string; title: string; depth: number }
type AstNode = {
  type: string
  value?: string
  depth?: number
  name?: string
  children?: AstNode[]
  attributes?: { type: string; name?: string; value?: unknown }[]
  data?: Record<string, unknown> & { hProperties?: Record<string, unknown> }
}

const statements = new Set(['Theorem', 'Lemma', 'Proposition', 'Corollary', 'Definition', 'Example'])

function plainText(node: AstNode): string {
  return node.value ?? (node.children ?? []).map(plainText).join('')
}

function documentPlugin(toc: TocEntry[]) {
  return function plugin() {
    return function transform(tree: AstNode) {
      const slugger = new GithubSlugger()
      const ids = new Set<string>()
      let statementNumber = 0
      let equationNumber = 0
      const walk = (node: AstNode, callback: (node: AstNode) => void) => {
        callback(node)
        node.children?.forEach(child => walk(child, callback))
      }
      const attribute = (node: AstNode, name: string) => node.attributes?.find(item => item.name === name)
      const setAttribute = (node: AstNode, name: string, value: string) => {
        node.attributes ??= []
        node.attributes.push({ type: 'mdxJsxAttribute', name, value })
      }
      const automaticId = (text: string) => {
        let id = slugger.slug(text) || 'section'
        while (ids.has(id)) id = slugger.slug(text || 'section')
        ids.add(id)
        return id
      }
      walk(tree, node => {
        if (['mdxFlowExpression', 'mdxTextExpression', 'mdxjsEsm'].includes(node.type)) {
          throw new Error('JavaScript expressions and imports are not supported in posts. Use Markdown, $math$, and components with quoted attributes.')
        }
        if (node.attributes?.some(item => item.type !== 'mdxJsxAttribute' || (item.value && typeof item.value === 'object'))) {
          throw new Error('Use quoted MDX attributes, for example title="Euler characteristic"; JavaScript attributes are not supported.')
        }
        if (['script', 'style', 'iframe'].includes(node.name ?? '')) throw new Error(`${node.name} elements are not supported in posts.`)
        const id = attribute(node, 'id')?.value
        if (id !== undefined) {
          if (typeof id !== 'string' || !/^[^\s#?]+$/u.test(id) || ids.has(id)) throw new Error(`Invalid or duplicate anchor id: ${String(id)}`)
          ids.add(id)
        }
      })
      const options = mathOptions()
      walk(tree, node => {
        if (node.type === 'heading') {
          if (node.depth === 1) throw new Error('The post title is already an H1. Start body headings with ##.')
          const title = plainText(node)
          const id = automaticId(title)
          node.data = { ...node.data, hProperties: { ...node.data?.hProperties, id } }
          if (node.depth === 2 || node.depth === 3) toc.push({ id, title, depth: node.depth })
        }
        if (node.type === 'math' || node.type === 'inlineMath') {
          katex.renderToString(node.value ?? '', { ...options, displayMode: node.type === 'math' })
        }
        if (statements.has(node.name ?? '')) {
          statementNumber += 1
          if (!attribute(node, 'number')) setAttribute(node, 'number', String(statementNumber))
          if (!attribute(node, 'id')) setAttribute(node, 'id', automaticId(`${node.name?.toLowerCase()}-${statementNumber}`))
        }
        if (node.name === 'Equation') {
          equationNumber += 1
          const number = attribute(node, 'number')?.value ?? String(equationNumber)
          const math = attribute(node, 'math')?.value
          if (typeof math !== 'string' || !math.trim()) throw new Error('Equation requires a quoted math="..." attribute.')
          if (typeof number !== 'string' || !/^[a-zA-Z0-9.-]+$/.test(number)) throw new Error('Equation number must contain only letters, digits, dots, or hyphens.')
          katex.renderToString(`${math}\\tag{${number}}`, { ...options, displayMode: true })
          if (!attribute(node, 'number')) setAttribute(node, 'number', number)
          if (!attribute(node, 'id')) setAttribute(node, 'id', automaticId(`equation-${equationNumber}`))
        }
      })
    }
  }
}

export async function compileBlogPost(post: Pick<BlogPost, 'slug' | 'content' | 'format'>) {
  const toc: TocEntry[] = []
  try {
    const { compileMDX } = await import('next-mdx-remote/rsc')
    const result = await compileMDX({
      source: post.content,
      components: blogComponents,
      options: {
        blockJS: true,
        mdxOptions: {
          format: post.format,
          remarkPlugins: [remarkGfm, remarkMath, documentPlugin(toc)],
          rehypePlugins: [[rehypeKatex, mathOptions()]],
        },
      },
    })
    return { content: result.content, toc }
  } catch (error) {
    throw new Error(`Blog post "${post.slug}": ${error instanceof Error ? error.message : String(error)}`)
  }
}
