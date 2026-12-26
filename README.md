# Myblog

一个用 React 和 Vite 构建的静态个人网站，包含唱片首页、Markdown 博客、项目列表和交互画廊。支持中英文界面、明暗主题和无井号的文章链接。

## 本地运行

建议使用 Node.js 24 和 npm。在项目根目录运行以下命令。

```sh
npm ci
npm run dev
```

`npm test` 运行测试，`npm run build` 生成静态网站到 `dist/`，`npm run preview` 可预览构建结果。没有本地文章也能运行，文章列表会显示空状态。

## 修改站点

| 位置 | 用途 |
| --- | --- |
| [src/profile.js](src/profile.js) | GitHub 用户名、显示名、英文简介、精选项目说明及离线数据 |
| [src/github.js](src/github.js) | 请求公开 GitHub 数据并筛选原创项目 |
| [src/Weather.jsx](src/Weather.jsx) | 天气坐标、时区及城市文案 |
| [src/blogTabs.js](src/blogTabs.js) 和 [blogs.json](blogs.json) | 栏目、博客友链及可选图标 |
| [gallery.json](gallery.json) | 画廊图片、缩略图和双语说明 |
| [src/music/README.md](src/music/README.md) | 本地音乐选取和打包说明 |

复用网站时也请替换 `index.html` 的标题与描述、关于页和页脚文案以及 `public/` 中的个人素材。浏览器会请求 GitHub、Open-Meteo 和友链图标。不需要把访问令牌写入前端。

## 写文章

在项目根目录创建 `posts/`，每篇文章写成一个 Markdown 文件，例如 `posts/2026-12-27-散步.md`。文件名决定永久链接，建议用日期、文字和短横线。以下是一篇草稿。

```markdown
---
title: 散步
date: 2026-12-27
tags: [随笔, 深圳]
summary: 下班后去海边走了走。
draft: true
---

## 海边

晚风把云吹散了。
```

- `draft: true` 会排除整篇文章。准备发布时改为 `draft: false`。**没有 draft 字段也会发布**。布尔值请勿加引号。
- 可以省略标题和日期。标题依次取正文一级标题和文件名，日期依次取文件名开头的日期和修改时间。正文的二级、三级等标题自动生成目录。
- 插图放进 `public/post-images/`。正文写 `![海边](./post-images/coast.jpg)`，封面可写 `cover: ./post-images/coast.jpg`，并用 `coverAlt` 描述。支持 PNG、JPEG、WebP、GIF、AVIF。只导出已发布文章引用的本地插图。其他 `public/` 文件会整体公开。
- `posts/README.md`、点号开头的文件和子目录不会作为文章收录。Markdown 原始 HTML 会被转义。

Git 忽略 `posts/`、`public/post-images/`、本地音频、`output/`、`dist/` 及环境文件。请单独备份文章源码和图片。不要用 `git add -f` 强制添加。可以用 `git ls-files -- posts public/post-images output dist` 核对，正常应无输出。

## 发布到 GitHub Pages

代码在默认分支，文章从同一仓库的 GitHub Release 读取，Pages 通过 Actions 部署。无需提交构建目录或创建 `gh-pages` 分支。

1. 将代码推送到自己的公开仓库，默认分支使用 `main` 或 `master`。到 **Settings → Pages → Build and deployment → Source** 选择 **GitHub Actions**。
2. 本地运行 `npm run posts:export`，核对终端列出的所有文章和配图。命令只在本机生成 `output/site-posts.json`，不会上传。每次导出都是完整快照。
3. 打开仓库的 **Releases → Draft a new release**，从默认分支创建一个以 `posts-` 开头的新标签，例如 `posts-20261227-01`。附上刚生成的 **site-posts.json**，保持文件名不变，点击 **Publish release**。以后更新文章重复第 2、3 步，每次使用新标签。
4. 在 **Actions → GitHub Pages** 查看构建结果和网址。工作流使用默认分支的代码及发布时间最新的 `posts-*` Release。推送默认分支或手动 **Run workflow** 也会重新部署。若环境限制只允许默认分支部署，可在默认分支手动运行工作流。

推送时若还没有文章 Release，工作流只测试和构建，跳过部署。发布首个内容包后会再次触发。找不到附件、内容包为空或校验失败时，也不会用空博客覆盖线上内容。

**公开范围**　Release 附件可被任何人下载，包括已发布文章的 HTML、搜索文本、标题、标签、摘要和配图。Markdown 源文件、草稿和未使用的文章配图不会进入发布包。图片按原文件发布，请自行检查定位等元数据。下架文章时还需检查旧 Release 中保留的快照。

项目站和用户站的路径由 [Pages 工作流](.github/workflows/pages.yml) 自动读取。可以在 PowerShell 中这样模拟项目站构建。

```powershell
npm run posts:export
$env:POST_BUNDLE = (Resolve-Path output/site-posts.json).Path
npm run build -- --base=/demo/
Remove-Item Env:POST_BUNDLE
npm run preview -- --base=/demo/
```

## 许可

本项目的原创程序代码按 [MIT](LICENSE) 许可。文章、个人资料、头像、插图、照片、音频、标志和其他媒体素材不包含在代码许可中，权利归各自权利人。复用时请替换素材或另行取得许可。静态构建中的 `licenses.txt` 收录代码和随站点分发的第三方库、字体的许可声明。
