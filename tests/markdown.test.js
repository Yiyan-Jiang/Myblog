import test from 'node:test'
import assert from 'node:assert/strict'
import { compilePost } from '../scripts/markdown.js'

test('日期和标题可以从文件名及正文读取', () => {
  const post = compilePost('# 随笔\r\n\r\n今天有风', '2026-12-26-essay.md')
  assert.equal(post.date, '2026-12-26')
  assert.equal(post.title, '随笔')
  assert.equal(post.html.trim(), '<p>今天有风</p>')
})

test('元数据优先，草稿不进入页面', () => {
  const meta = '---\ntitle: 站点笔记\ndate: 2026-12-25\ntags: [React, 前端]\n---\n'
  const post = compilePost(meta + '**正文**', '2026-11-03-post.md')
  assert.equal(post.title, '站点笔记')
  assert.equal(post.date, '2026-12-25')
  assert.deepEqual(post.tags, ['React', '前端'])
  assert.match(post.html, /<strong>正文<\/strong>/)
  assert.equal(compilePost('---\ndraft: true\n---\n隐藏', 'draft.md'), null)
})

test('渲染表格和围栏代码，转义 HTML 并过滤脚本链接', () => {
  const post = compilePost('|A|B|\n|-|-|\n|1|2|\n\n```js\nconst a = 1\n```\n\n<script>alert(1)</script>\n\n[a](javascript:alert(1))', 'test.md', new Date())
  assert.match(post.html, /<table>/)
  assert.match(post.html, /language-js/)
  assert.doesNotMatch(post.html, /<script|href="javascript:/i)
})

test('首页提取第一段纯文本，也可以手动设置摘要', () => {
  const text = '# 标题\n\n读 **示例** 和 [链接](https://example.com)，使用 `React`。\n\n下一段。'
  const filename = '2026-12-26-散步.md'
  const post = compilePost(text, filename)
  assert.equal(post.excerpt, '读 示例 和 链接，使用 React。')
  assert.equal(post.slug, '2026-12-26-散步')
  assert.match(post.html, /下一段。/)
  assert.equal(compilePost('---\nsummary: 简介\n---\n' + text, filename).excerpt, '简介')
})

test('封面优先用文章配置，目录为同名标题分配独立位置', () => {
  const body = '![海岸](./coast.jpg)\n\n晚风。\n\n## **海边**\n\n### 海边\n\n```\n## 示例\n```'
  const name = '2026-12-26-coast.md'
  const post = compilePost(body, name)
  assert.equal(post.cover, './coast.jpg')
  assert.equal(post.coverAlt, '海岸')
  assert.equal(post.excerpt, '晚风。')
  assert.deepEqual(post.headings, [
    { id: 'section-1', level: 2, title: '海边' },
    { id: 'section-2', level: 3, title: '海边' },
  ])
  assert.match(post.html, /<h3 id="section-2"/)
  assert.equal(compilePost('---\ncover: ./sea.jpg\n---\n' + body, name).cover, './sea.jpg')
})
