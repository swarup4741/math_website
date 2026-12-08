# Writing mathematical blog posts

Your posts live in `content/blog/`. Write in Markdown (`.md`) or MDX (`.mdx`); use MDX for theorem, proof, equation, and figure components. The rest of the site is unchanged.

## Create, preview, publish

```bash
npm run blog:new -- "My first mathematical post"
npm run dev
```

Open `http://localhost:3000/blog`. Drafts are visible during local development and are marked as previews. The included **Mathematical writing toolkit** is a draft showing the available features.

To publish:

1. Edit your new `.mdx` file and replace the placeholder summary and body.
2. Run `npm run blog:check` to validate metadata, LaTeX, MDX, and all components, including drafts.
3. Set `draft: false` and choose a publication date that is today or earlier.
4. For the first launch, set `publishBlog` to `true` in `app/lib/blog-visibility.ts` to enable the navigation link, blog pages, RSS feed, and sitemap entries.
5. Run `npm run build`. This checks published posts, then builds the site.
6. Commit and push to your Vercel-connected Git repository, or deploy with your existing Vercel workflow.

Production excludes drafts and future-dated posts from the archive, article routes, sitemap, and RSS. Publication dates use India time (`Asia/Kolkata`). Deploy again on or after the publication date to show a future-dated post.

The post filename becomes its URL: `content/blog/my-first-post.mdx` → `/blog/my-first-post`. Use lowercase words separated by hyphens. Keep published slugs stable so existing links continue to work.

## Frontmatter

```yaml
---
title: "A spanning tree calculation"
date: "2026-10-23"
summary: "A concise description for the archive, search engines, and RSS."
tags: [topology, graphs]theorem, proof, equation, and figure components. The rest of the site is unchan
draft: true
---
```

`title`, `date`, and `summary` are required. `tags` and `draft` are optional; an omitted `draft` means published, so the creation command always sets it to `true`. Add `updated: "2026-10-24"` after a substantive revision. Dates must be valid `YYYY-MM-DD` values; the updated date cannot precede the publication date. Quote titles and summaries, especially if they contain colons or quotation marks.

Do not repeat your title as a `#` heading: the page already supplies it. Start body sections with `##`; use `###` for subsections. Headings receive stable, linkable IDs and appear in the automatic table of contents.

## Mathematics

Inline: `$H_1(S^1;\Z) \cong \Z$`.

Display:

```latex
$$
\begin{aligned}
f(x) &= x^2 + 1, \\
f'(x) &= 2x.
\end{aligned}
$$
```

Use normal, single LaTeX backslashes in the actual Markdown file. Math is rendered on the server with KaTeX and includes MathML for assistive technology. Common shortcuts (`\N`, `\Z`, `\Q`, `\R`, `\C`, `\F`, `\Hom`, `\id`) live in `app/lib/math.ts`; add your own macros there. Invalid LaTeX is reported by `blog:check` rather than silently appearing broken.

KaTeX supports a substantial subset of LaTeX, including aligned expressions and matrices; it does not run a complete LaTeX document, load arbitrary packages, or compile TikZ. Use an SVG/PNG diagram for unsupported illustrations. See the [supported functions](https://katex.org/docs/supported.html).

## Statements, proofs, and references

```mdx
<Theorem id="main-theorem" title="A useful result">

State the result using $inline$ or display mathematics.

</Theorem>

<Proof>

Write the proof here.

</Proof>

<Equation id="main-equation" math="\sum_{k=1}^n k = \frac{n(n+1)}{2}" />

See [Theorem 1](#main-theorem) and [Equation (1)](#main-equation).
```

Use blank lines inside components so their contents are parsed as Markdown. `Theorem`, `Lemma`, `Proposition`, `Corollary`, `Definition`, and `Example` share an automatic statement counter. `Equation` has a separate counter. Both accept an explicit `number="2.1"` and an `id` for references. `Remark` and `Proof` are unnumbered. `Proof` adds an end-of-proof square and accepts a custom `title`.

Unnumbered display math can use `$$...$$`. For a manually numbered display, KaTeX also supports `\tag{1}`; automatic linking is provided by the `Equation` component.

## Diagrams, code, tables, and footnotes

Save images in `public/blog/`, then reference them by their public path:

```mdx
<Figure src="/blog/my-diagram.svg" alt="Describe the diagram" caption="An explanatory caption." width="600" height="300" />
```

Standard Markdown images work too: `![A descriptive label](/blog/my-diagram.svg)`. Add useful alt text and supply dimensions on figures to reserve layout space. SVGs work well for mathematical diagrams; PDFs can be linked with `[Download the notes](/blog/notes.pdf)`.

Use fenced code blocks with a language, such as `python`, `latex`, or `javascript`. Every block has a copy button. JavaScript/TypeScript receive syntax highlighting; other languages retain their original formatting. GitHub-style tables, footnotes (`[^name]`), task lists, blockquotes, and standard links work as usual.

For a bibliography, use a numbered list of references with links. Add an explicit anchor such as `<span id="ref-hatcher" />` if you want to link to an entry from the text. Bibliographies are written explicitly; there is no automatic BibTeX processor.

Use `<Callout title="Note">` for an aside or `<details><summary>Details</summary>…</details>` for optional calculations, with blank lines around Markdown inside them.

Posts support Markdown and the provided MDX components, not JavaScript expressions, imports, scripts, styles, or iframes. Keep custom rendering logic in the project’s components. This also avoids confusing MDX braces with LaTeX: put LaTeX inside `$...$`, `$$...$$`, or the `Equation` component’s quoted `math` attribute.

## Discovery and sharing

- `/blog` includes search across titles, summaries, and topics, plus topic filters and reading times.
- `/rss.xml` provides a summary feed of published posts.
- Each published post gets a canonical URL, social preview, article metadata, and BlogPosting structured data.
- Published posts are added to `/sitemap.xml`, using their actual publication/update dates.
- Article pages include a table of contents, links to adjacent posts, a copy-link button, and print/save-PDF support through the browser print dialog.

Run `npm run test:blog` for the blog’s automated checks. Existing homepage and research content is maintained separately from blog posts.
