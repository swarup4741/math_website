import React from 'react'
import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { renderToStaticMarkup } from 'react-dom/server'
import { getPosts, parsePost, isPublished } from '../app/lib/blog'
import { compileBlogPost } from '../app/lib/blog-render'
import { validatePostHtml } from '../app/lib/blog-validation'

function source(overrides: string = '', content: string = 'Some mathematics.') {
  return `---\ntitle: "A mathematical note"\nsummary: "A short summary."\ndate: "2026-01-01"\n${overrides}\n---\n\n${content}`
}

test('validates real calendar dates and frontmatter types', () => {
  assert.equal(parsePost('a-note.mdx', source()).date, '2026-01-01')
  assert.throws(() => parsePost('a-note.mdx', source('draft: "false"')), /draft must be/)
  assert.throws(() => parsePost('a-note.mdx', source().replace('2026-01-01', '2026-02-30')), /calendar date/)
  assert.throws(() => parsePost('a-note.mdx', source('updated: "2025-12-31"')), /earlier/)
  assert.throws(() => parsePost('../a-note.mdx', source()), /lowercase filename/)
  assert.throws(() => parsePost('a-note.mdx', source('tags: mathematics')), /tags must be/)
})

test('production excludes drafts and future posts; local preview can include both', () => {
  const directory = fs.mkdtempSync(path.join(os.tmpdir(), 'math-blog-test-'))
  try {
    fs.writeFileSync(path.join(directory, 'published.mdx'), source())
    fs.writeFileSync(path.join(directory, 'draft.mdx'), source('draft: true'))
    fs.writeFileSync(path.join(directory, 'future.mdx'), source().replace('2026-01-01', '2099-01-01'))
    const now = new Date('2026-10-23T12:00:00Z')
    assert.deepEqual(getPosts({ directory, includeDrafts: false, now }).map(post => post.slug), ['published'])
    assert.equal(getPosts({ directory, includeDrafts: true, now }).length, 3)
    fs.writeFileSync(path.join(directory, 'published.md'), source())
    assert.throws(() => getPosts({ directory }), /Duplicate blog slug/)
  } finally {
    fs.rmSync(directory, { recursive: true, force: true })
  }
})

test('publication starts at midnight in the author’s India timezone', () => {
  const post = parsePost('a-note.mdx', source())
  assert.equal(isPublished(post, new Date('2025-12-31T18:29:59Z')), false)
  assert.equal(isPublished(post, new Date('2025-12-31T18:30:00Z')), true)
})

test('renders accessible math, numbered statements, equations, and stable heading anchors', async () => {
  const post = parsePost('rendering.mdx', source('', String.raw`## A useful identity

Let $x \in \R$.

<Theorem id="identity" title="An identity">

<Equation id="square" math="(x+1)^2=x^2+2x+1" />

</Theorem>

<Proof>

Expand the product.

</Proof>

## A useful identity

| Variable | Value |
| --- | --- |
| $x$ | $1$ |

A footnote.[^one]

[^one]: Extra detail.
`))
  const { content, toc } = await compileBlogPost(post)
  const html = renderToStaticMarkup(content)
  assert.deepEqual(toc.map(entry => entry.id), ['a-useful-identity', 'a-useful-identity-1'])
  assert.match(html, /class="katex"/)
  assert.match(html, /<math/)
  assert.match(html, /Theorem 1/)
  assert.match(html, /id="square"/)
  assert.match(html, /End of proof/)
  assert.match(html, /<table/)
  assert.match(html, /data-footnote-ref/)
  validatePostHtml(post.slug, html)
})

test('invalid mathematics and duplicate anchors fail before publishing', async () => {
  await assert.rejects(compileBlogPost(parsePost('invalid.mdx', source('', '$\\notarealcommand{x}$'))), /notarealcommand/)
  await assert.rejects(compileBlogPost(parsePost('invalid.mdx', source('', '<Theorem id="same">One</Theorem>\n\n<Lemma id="same">Two</Lemma>'))), /duplicate anchor/)
})

test('plain Markdown, fenced code, and external links render without interpreting code as JSX', async () => {
  const post = parsePost('markdown.md', source('', '## Code\n\n```python\nif x < 3:\n    print("hello")\n```\n\n[Reference](https://example.com)'))
  const { content } = await compileBlogPost(post)
  const html = renderToStaticMarkup(content)
  assert.match(html, /x &lt; 3/)
  assert.match(html, /Copy code/)
  assert.match(html, /noopener noreferrer/)
})

test('JavaScript expressions in article content are rejected', async () => {
  await assert.rejects(compileBlogPost(parsePost('expressions.mdx', source('', 'Here is {1 + 1}.'))), /JavaScript expressions/)
})

test('checks references and catches missing local diagrams', () => {
  assert.throws(() => validatePostHtml('links', '<a href="#absent">Result</a>'), /broken reference/)
  assert.throws(() => validatePostHtml('images', '<img src="/blog/does-not-exist.svg" alt="A diagram"/>'), /image not found/)
})
