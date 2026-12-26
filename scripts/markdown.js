import { basename } from 'node:path'
import MarkdownIt from 'markdown-it'
import { parse } from 'yaml'

// Only local post files pass through this renderer. Keep raw HTML disabled.
const markdown = new MarkdownIt({ html: false, linkify: true })

function plainText(token) {
  return token?.children.map(child => {
    if (child.type === 'softbreak' || child.type === 'hardbreak') return ' '
    return child.type === 'text' || child.type === 'code_inline' ? child.content : ''
  }).join('').trim()
}

export function compilePost(source, filename, modified) {
  const slug = basename(filename, '.md')
  const text = source.replace(/^\uFEFF/, '').replace(/\r\n?/g, '\n')
  const frontMatter = /^---[ \t]*\n([\s\S]*?)\n---[ \t]*(?:\n|$)/.exec(text)
  if (!frontMatter && /^---[ \t]*\n/.test(text) && /^draft\s*:/mi.test(text)) {
    throw new Error(filename + ' 缺少元数据结束标记 ---，无法判断 draft')
  }
  const meta = frontMatter ? parse(frontMatter[1]) ?? {} : {}
  if (Object.hasOwn(meta, 'draft') && typeof meta.draft !== 'boolean') {
    throw new Error(filename + ' 的 draft 必须是布尔值 true 或 false，不能加引号')
  }
  if (meta.draft === true) return null

  let body = text.slice(frontMatter?.[0].length ?? 0).trim()
  const heading = /^#\s+([^\n]+)/.exec(body)
  const title = String(meta.title || heading?.[1] || slug.replace(/^\d{4}-\d{2}-\d{2}-/, ''))
  if (heading?.[1] === title) body = body.slice(heading[0].length).trimStart()
  const date = String(meta.date || slug.match(/^\d{4}-\d{2}-\d{2}/)?.[0] || modified.toISOString())
  const timestamp = Date.parse(date)
  if (!Number.isFinite(timestamp)) throw new Error(filename + ' 的日期无效，请使用 YYYY-MM-DD')
  const tags = Array.isArray(meta.tags) ? meta.tags : String(meta.tags || '').split(/[,，]/)
  const tokens = markdown.parse(body, {})
  const headings = []
  const images = new Set()
  const search = []
  let excerpt, image
  for (const [i, token] of tokens.entries()) {
    if (token.type === 'heading_open' && token.level === 0) {
      const title = plainText(tokens[i + 1])
      if (!title) continue
      const id = 'section-' + (headings.length + 1)
      token.attrSet('id', id)
      token.attrSet('tabindex', '-1')
      headings.push({ id, title, level: Number(token.tag.slice(1)) })
    }
    if (token.type === 'inline') {
      search.push(plainText(token))
      if (tokens[i - 1]?.type === 'paragraph_open') excerpt ||= plainText(token)
      for (const child of token.children) {
        if (child.type !== 'image') continue
        image ||= child
        images.add(child.attrGet('src'))
      }
    }
    if (token.type === 'code_block' || token.type === 'fence') search.push(token.content)
  }
  const cover = String(meta.cover || image?.attrGet('src') || '')
  if (cover) images.add(cover)
  return {
    slug, title, date, timestamp, tags: tags.map(tag => String(tag).trim()).filter(Boolean),
    excerpt: String(meta.summary || excerpt || ''),
    headings,
    cover, images: [...images],
    coverAlt: String(meta.coverAlt || (!meta.cover && image?.content) || ''),
    html: markdown.renderer.render(tokens, markdown.options, {}),
    text: search.join('\n'),
  }
}
