import { mkdir, writeFile } from 'node:fs/promises'
import { existsSync } from 'node:fs'
import path from 'node:path'

const args = process.argv.slice(2)
if (!args.length || args.includes('--help')) {
  console.log('Create a draft: npm run blog:new -- "Post title" [--slug post-slug]')
  process.exit(args.includes('--help') ? 0 : 1)
}
const slugFlag = args.indexOf('--slug')
const title = (slugFlag === -1 ? args : args.slice(0, slugFlag)).join(' ').trim()
const slug = slugFlag === -1
  ? title.normalize('NFKD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
  : args[slugFlag + 1]
if (!title || !slug || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) {
  console.error('Provide a title and a lowercase slug, for example: npm run blog:new -- "My title" --slug my-title')
  process.exit(1)
}
const date = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Kolkata', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date())
const file = path.join(process.cwd(), 'content', 'blog', `${slug}.mdx`)
if (existsSync(file.replace(/\.mdx$/, '.md'))) {
  console.error(`A Markdown post with slug "${slug}" already exists. Choose another slug.`)
  process.exit(1)
}
const body = `---
title: ${JSON.stringify(title)}
date: "${date}"
summary: "Add a short description of this post."
tags: [mathematics]
draft: true
---

Write your introduction here. Inline mathematics works like $x^2 + y^2 = 1$.

## First section

Write your argument here.

<Theorem title="A descriptive name">

State the result here.

</Theorem>

<Proof>

Write the proof here.

</Proof>
`
try {
  await mkdir(path.dirname(file), { recursive: true })
  await writeFile(file, body, { flag: 'wx' })
  console.log(`Created ${path.relative(process.cwd(), file)}\nPreview with npm run dev. Set draft: false and deploy when ready.`)
} catch (error) {
  if (error.code === 'EEXIST') console.error(`A post with slug "${slug}" already exists. Choose another slug.`)
  else console.error(error.message)
  process.exit(1)
}
