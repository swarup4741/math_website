import React, { type ReactNode, type ReactElement } from 'react'
import Link from 'next/link'
import katex from 'katex'
import { highlight } from 'sugar-high'
import { mathOptions } from '../lib/math'
import { CopyButton } from './blog-actions'

function ArticleLink({ href = '', children, ...props }: React.AnchorHTMLAttributes<HTMLAnchorElement>) {
  if (/^[a-z][a-z0-9+.-]*:/i.test(href) && !/^(https?:|mailto:)/i.test(href)) {
    throw new Error(`Unsupported link protocol: ${href}`)
  }
  if (href.startsWith('/') && !href.startsWith('//') && !/\.[a-z0-9]+(?:[?#]|$)/i.test(href)) return <Link href={href} {...props}>{children}</Link>
  const external = /^(https?:)?\/\//.test(href)
  return <a href={href} {...props} target={external ? '_blank' : props.target} rel={external ? 'noopener noreferrer' : props.rel}>{children}</a>
}

function Heading({ level, id, children }: { level: 2 | 3 | 4 | 5 | 6; id?: string; children?: ReactNode }) {
  const Tag = `h${level}` as keyof React.JSX.IntrinsicElements
  return <Tag id={id}>{id ? <a className="heading-link" href={`#${id}`}>{children}</a> : children}</Tag>
}

function escapeHtml(text: string) {
  return text.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;')
}

function CodeBlock({ children }: { children?: ReactNode }) {
  const child = React.Children.toArray(children)[0] as ReactElement<{ className?: string; children?: string }>
  const code = String(child?.props?.children ?? '').replace(/\n$/, '')
  const language = child?.props?.className?.replace('language-', '') ?? 'text'
  const html = /^(javascript|js|typescript|ts|jsx|tsx)$/.test(language) ? highlight(code) : escapeHtml(code)
  return (
    <div className="code-block">
      <div className="code-toolbar"><span>{language}</span><CopyButton value={code} label="Copy code" /></div>
      <pre tabIndex={0}><code className={`language-${language}`} dangerouslySetInnerHTML={{ __html: html }} /></pre>
    </div>
  )
}

function MathStatement({ kind, title, number, id, children }: { kind: string; title?: string; number?: string; id?: string; children?: ReactNode }) {
  return (
    <aside className={`math-statement math-${kind.toLowerCase()}`} id={id} aria-label={`${kind}${number ? ` ${number}` : ''}${title ? `: ${title}` : ''}`}>
      <p className="statement-heading">
        <a className="heading-link" href={id ? `#${id}` : undefined}>{kind}{number ? ` ${number}` : ''}{title ? ` · ${title}` : ''}</a>
      </p>
      <div>{children}</div>
    </aside>
  )
}

function statement(kind: string) {
  return function Statement(props: Omit<React.ComponentProps<typeof MathStatement>, 'kind'>) {
    return <MathStatement kind={kind} {...props} />
  }
}

function Proof({ title = 'Proof', children }: { title?: string; children?: ReactNode }) {
  return <div className="math-proof"><p className="statement-heading">{title}</p><div>{children}</div><span className="proof-end" aria-label="End of proof">∎</span></div>
}

function Equation({ math, number, id }: { math: string; number?: string; id?: string }) {
  const html = katex.renderToString(number ? `${math}\\tag{${number}}` : math, { ...mathOptions(), displayMode: true })
  return <div className="numbered-equation" id={id} dangerouslySetInnerHTML={{ __html: html }} />
}

function Figure({ src, alt, caption, width, height }: { src: string; alt: string; caption?: string; width?: string | number; height?: string | number }) {
  if (!src || !alt?.trim()) throw new Error('Figure requires src and descriptive alt attributes.')
  return (
    <figure>
      <img src={src} alt={alt} width={width} height={height} loading="lazy" decoding="async" />
      {caption && <figcaption>{caption}</figcaption>}
    </figure>
  )
}

function MarkdownImage(props: React.ImgHTMLAttributes<HTMLImageElement>) {
  if (!props.alt?.trim()) throw new Error('Blog images need descriptive alt text: ![description](/blog/image.svg).')
  return <img {...props} loading="lazy" decoding="async" />
}

export const blogComponents = {
  a: ArticleLink,
  h2: (props: React.HTMLAttributes<HTMLHeadingElement>) => <Heading level={2} {...props} />,
  h3: (props: React.HTMLAttributes<HTMLHeadingElement>) => <Heading level={3} {...props} />,
  h4: (props: React.HTMLAttributes<HTMLHeadingElement>) => <Heading level={4} {...props} />,
  h5: (props: React.HTMLAttributes<HTMLHeadingElement>) => <Heading level={5} {...props} />,
  h6: (props: React.HTMLAttributes<HTMLHeadingElement>) => <Heading level={6} {...props} />,
  pre: CodeBlock,
  img: MarkdownImage,
  table: ({ children, ...props }: React.TableHTMLAttributes<HTMLTableElement>) => (
    <div className="table-scroll" tabIndex={0} role="region" aria-label="Table"><table {...props}>{children}</table></div>
  ),
  Theorem: statement('Theorem'),
  Lemma: statement('Lemma'),
  Proposition: statement('Proposition'),
  Corollary: statement('Corollary'),
  Definition: statement('Definition'),
  Example: statement('Example'),
  Remark: statement('Remark'),
  Proof,
  Equation,
  Figure,
  Callout: ({ title = 'Note', children }: { title?: string; children?: ReactNode }) => (
    <aside className="blog-callout"><p className="statement-heading">{title}</p>{children}</aside>
  ),
}
