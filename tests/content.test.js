import test from 'node:test'
import assert from 'node:assert/strict'
import { mkdtemp, mkdir, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { readLocalContent, readRelease, validateContent } from '../scripts/content.js'
import { compilePost } from '../scripts/markdown.js'

async function fixture(t) {
  const root = await mkdtemp(join(tmpdir(), 'site-posts-'))
  t.after(() => rm(root, { recursive: true, force: true }))
  return root
}

test('没有本地文章仍可运行，缺失或空的线上发布包则阻止部署', async t => {
  const root = await fixture(t)
  const empty = await readLocalContent(root)
  assert.deepEqual(empty.posts, [])
  const file = join(root, 'site-posts.json')
  await assert.rejects(readRelease(file), { code: 'ENOENT' })
  await writeFile(file, JSON.stringify(empty))
  await assert.rejects(readRelease(file), /Empty release/)
})

test('只导出已发布文章的 HTML、搜索文本、元数据和引用的图片', async t => {
  const root = await fixture(t)
  const posts = join(root, 'posts')
  const images = join(root, 'public', 'post-images')
  await mkdir(posts)
  await mkdir(images, { recursive: true })
  await writeFile(join(posts, 'README.md'), 'private instructions')
  await writeFile(join(posts, 'draft.md'), '---\ndraft: true\n---\nprivate draft\n![draft](./post-images/private.png)')
  await writeFile(join(posts, '2026-12-26-海.md'), [
    '---', 'cover: ./post-images/cover.jpg', 'internal: private note', '---',
    '## 海边', '', '**落日**', '', '![图](./post-images/海.png)', '![图](./post-images/海.png)',
  ].join('\n'))
  for (const file of ['private.png', 'cover.jpg', '海.png']) await writeFile(join(images, file), file)
  const content = await readLocalContent(root)
  assert.deepEqual(content.images.map(image => image.name).sort(), ['cover.jpg', '海.png'])
  assert.equal(content.posts.length, 1)
  assert.equal(content.posts[0].text.trim(), '海边\n落日')
  assert.match(content.posts[0].html, /<strong>落日<\/strong>/)
  assert.doesNotMatch(JSON.stringify(content), /private|## 海边|\*\*落日\*\*/)
  const output = join(root, 'site-posts.json')
  await writeFile(output, JSON.stringify(content))
  assert.deepEqual(await readRelease(output), content)
  await rm(join(images, '海.png'))
  await assert.rejects(readLocalContent(root), { code: 'ENOENT' })
})

test('拒绝会导致搜索或目录失效的发布包', () => {
  const post = compilePost('## 示例', '2026-12-25-example.md')
  const check = fields => validateContent({ version: 1, posts: [{ ...post, ...fields }], images: [] })
  assert.doesNotThrow(() => check({ tags: ['笔记'] }))
  assert.throws(() => check({ tags: [null] }), /Invalid/)
  assert.throws(() => check({ headings: [null] }), /Invalid/)
  for (const fields of [{ id: 'wrong' }, { title: {} }, { level: 7 }]) {
    assert.throws(() => check({ headings: [{ ...post.headings[0], ...fields }] }), /Invalid/)
  }
})

test('拒绝模糊的草稿标记和不安全的输出路径', () => {
  assert.throws(() => compilePost('---\ndraft: true\n未闭合', 'file.md', new Date()), /draft/)
  for (const draft of ['"true"', 'yes', '1', 'null']) {
    assert.throws(() => compilePost('---\ndraft: ' + draft + '\n---\ntext', 'file.md', new Date()), /draft/)
  }
  const post = compilePost('hello', '2026-12-25-test.md')
  const content = { version: 1, posts: [post], images: [] }
  for (const slug of ['..', 'a/b', 'a\\b', '%2e%2e']) {
    assert.throws(() => validateContent({ ...content, posts: [{ ...post, slug }] }), /Invalid/)
  }
  for (const name of ['../hidden.webp', 'nested/../file.png', 'x.html', 'a\\b.png']) {
    assert.throws(() => validateContent({ ...content, images: [{ name, data: '' }] }), /Invalid/)
  }
  assert.throws(() => validateContent({ ...content, posts: [{ ...post, cover: 'javascript:alert(1)' }] }), /Invalid/)
})
