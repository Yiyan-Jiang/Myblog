import { lstat, readFile, readdir } from 'node:fs/promises'
import { join } from 'node:path'
import { compilePost } from './markdown.js'

// The local editor, the Release exporter and Pages share one content format.
const slugPattern = /^[\p{L}\p{N}][\p{L}\p{N}\p{M}._ -]*$/u
const imagePattern = /^(?:[\p{L}\p{N}_ -]+\/)*[\p{L}\p{N}._ -]+\.(?:avif|gif|jpe?g|png|webp)$/iu

function imageName(src) {
  if (!/^(?:\.\/)?post-images\//.test(src)) return
  const name = decodeURIComponent(src.split(/[?#]/)[0].replace(/^(?:\.\/)?post-images\//, ''))
  if (!imagePattern.test(name)) throw new Error('Invalid post image path: ' + src)
  return name
}

export function validateContent(content) {
  if (content?.version !== 1 || !Array.isArray(content.posts) || !Array.isArray(content.images)) {
    throw new Error('Unsupported site-posts.json format')
  }
  const slugs = new Set()
  for (const post of content.posts) {
    if (typeof post?.slug !== 'string' || !slugPattern.test(post.slug) || slugs.has(post.slug)
      || !['title', 'date', 'cover', 'coverAlt', 'html', 'text', 'excerpt'].every(k => typeof post[k] === 'string')
      || !Number.isFinite(post.timestamp)
      || !Array.isArray(post.tags) || !post.tags.every(tag => typeof tag === 'string')
      || !Array.isArray(post.headings) || !post.headings.every((heading, i) =>
        heading?.id === 'section-' + (i + 1) && typeof heading.title === 'string'
        && Number.isInteger(heading.level) && heading.level >= 1 && heading.level <= 6)
      || !/^(?:https?:\/\/|(?:\.\/)?[^:/\\]+(?:\/|$)|$)/i.test(post.cover)) {
      throw new Error('Invalid or duplicate post: ' + post?.slug)
    }
    slugs.add(post.slug)
  }
  for (const { name, data } of content.images) {
    if (typeof name !== 'string' || !imagePattern.test(name) || typeof data !== 'string') {
      throw new Error('Invalid post image: ' + name)
    }
  }
  return content
}

export async function readLocalContent(root) {
  const dir = join(root, 'posts')
  const entries = await readdir(dir, { withFileTypes: true }).catch(error => {
    if (error.code === 'ENOENT') return []
    throw error
  })
  const posts = []
  const names = new Set()
  for (const file of entries) {
    if (!file.isFile() || !file.name.endsWith('.md') || /^readme\.md$/i.test(file.name) || file.name.startsWith('.')) continue
    const path = join(dir, file.name)
    const post = compilePost(await readFile(path, 'utf8'), path, (await lstat(path)).mtime)
    if (!post) continue
    const { images, ...article } = post
    posts.push(article)
    for (const src of images) {
      const name = imageName(src)
      if (name) names.add(name)
    }
  }
  posts.sort((a, b) => b.timestamp - a.timestamp || a.slug.localeCompare(b.slug))
  const images = []
  for (const name of names) {
    let path = join(root, 'public')
    for (const part of ['post-images', ...name.split('/')]) {
      path = join(path, part)
      if ((await lstat(path)).isSymbolicLink()) throw new Error('Linked post image: ' + name)
    }
    images.push({ name, data: await readFile(path, 'base64') })
  }
  return validateContent({ version: 1, posts, images })
}

export async function readRelease(file) {
  const content = validateContent(JSON.parse(await readFile(file, 'utf8')))
  if (!content.posts.length) throw new Error('Empty release. Refusing to replace the published blog.')
  return content
}
