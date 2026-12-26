import { mkdir, writeFile } from 'node:fs/promises'
import { readLocalContent } from './content.js'

const content = await readLocalContent(process.cwd())
if (!content.posts.length) throw new Error('没有可发布的文章，未生成发布包。')
await mkdir('output', { recursive: true })
await writeFile('output/site-posts.json', JSON.stringify(content))
console.log('已导出到 output/site-posts.json，尚未上传。请核对这些将公开的文章和配图。')
for (const post of content.posts) console.log(post.slug, post.title)
for (const image of content.images) console.log('post-images/' + image.name)
