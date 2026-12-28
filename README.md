<div align="center">

<img src=".github/assets/myblog.png" alt="Myblog 绿色玩偶头像" width="156" />

# Myblog

**一张唱片，一本手记，和一间放映室。**

我是 Yiyan。这里写代码和生活，也收藏偶尔冒出来的白日梦。

<p>
  <img src=".github/assets/react.svg" alt="React 19" />
  <img src=".github/assets/vite.svg" alt="Vite 8" />
  <img src=".github/assets/node.svg" alt="Node.js 24" />
  <img src=".github/assets/markdown.svg" alt="Markdown" />
  <img src=".github/assets/pages.svg" alt="GitHub Pages" />
</p>

[在线访问](https://yiyan-jiang.github.io/Myblog/) · [功能亮点](#功能亮点) · [快速开始](#快速开始) · [配置说明](#配置说明) · [写作与发布](#写作与发布) · [开发与验证](#开发与验证)

</div>

---

打开首页，挑一首自己喜欢的歌。往下翻两屏，唱片会从画面中央收进右上角。点开一篇手记，或是拐进画廊看看，音乐都会从刚才的地方接着播。

我用 React 做了这个小站，在本地用 Markdown 写文章，再交给 Vite 生成静态页面。网站托管在 GitHub Pages，文章和代码可以各自更新。想看看最近写了什么，可以直接去 [博客](https://yiyan-jiang.github.io/Myblog/blog/)；想看湖边的风和海上的电车，欢迎去 [画廊](https://yiyan-jiang.github.io/Myblog/gallery/)。

> 仓库里没有预置音乐。点唱片上的播放键，从设备选择音频。文件只在当前页面播放，不会上传。

[![Myblog 首页，左边是个人名片，右边是一张薄荷绿色的唱片](.github/assets/welcome.webp)](https://yiyan-jiang.github.io/Myblog/)

## 功能亮点

| 功能 | 你可以做什么 |
| --- | --- |
| 唱片与音乐 | 选择一首歌或一组本地音频，调音量、切歌、拖进度。阅读时用右上角的小唱片暂停和继续。 |
| 博客与手记 | 按时间浏览文章，用标题、正文或标签搜索。长文有章节目录，每篇文章都有独立链接。 |
| Live2D 看板娘 | 博客左下角的大妖精会跟着光标看。点她打个招呼，或移到她身上，点减号收起。窄屏默认收起。 |
| 雾之湖小屋 | 摸摸大妖精的头，看看她的表情，或一起读书、听歌、专注 25 分钟。换好衣服后，可以把当前画面存成一张 PNG。 |
| 项目与友链 | 从 GitHub 读取公开原创项目，优先展示精选仓库。也可以从侧栏进入画廊，或去友链拜访其他博客。 |
| 画廊与放映 | 从湖畔往下翻，看看牌桌上的卡片翻面。拖动放映带选图，打开大图，或者让它自动播放。 |
| 阅读偏好 | 切换中英文界面和明暗主题。浏览器会记住选择，文章保留原文。系统开启减少动态效果后，主要动画会停用。 |

[![画廊中的两幕，左侧是少女与牌桌，右侧是海上电车和可拖动的放映带](.github/assets/gallery.webp)](https://yiyan-jiang.github.io/Myblog/gallery/)

## 快速开始

准备好 **Node.js 24** 和 npm，在终端运行以下命令。

```bash
git clone https://github.com/Yiyan-Jiang/Myblog.git
cd Myblog
npm ci
npm run dev
```

打开 [http://localhost:5173](http://localhost:5173)。如果端口已占用，以终端打印的地址为准。无需数据库，也无需配置 GitHub 令牌。

| 本地入口 | 用途 |
| --- | --- |
| [首页](http://localhost:5173/) | 个人名片、音乐和项目搜索 |
| [博客](http://localhost:5173/blog/) | 个人介绍、文章列表和栏目导航 |
| [画廊](http://localhost:5173/gallery/) | 分层插画、翻牌和图片放映 |
| [Live2D](http://localhost:5173/live2d/) | 湖畔小屋随本地时间变换光线。点左上角手动切景，点对白继续聊天 |

> 刚克隆下来时文章列表为空，这是正常的。仓库只保存站点代码和公共素材，写好第一篇文章就能在本地预览。

## 配置说明

如果你也想用它做自己的博客，可以先换掉名字、头像和唱片封面。

| 文件 | 修改内容 |
| --- | --- |
| [src/profile.js](src/profile.js) | GitHub 用户名、显示名、城市、英文简介、精选项目和离线数据 |
| [index.html](index.html) · [public/site.webmanifest](public/site.webmanifest) | 浏览器标题、站点描述和手机桌面名称 |
| [public/](public/) | `avatar.png` 为备用头像，`cover.jpg` 为唱片封面。网站图标另有 ICO、PNG 和触屏版本 |
| [src/Weather.jsx](src/Weather.jsx) · [src/Turntable.jsx](src/Turntable.jsx) | Open-Meteo 的城市坐标、天气文案和唱片时钟的时区 |
| [src/blogTabs.js](src/blogTabs.js) · [src/Blog.jsx](src/Blog.jsx) | 博客栏目、中英文文案、关于页和页脚 |
| [src/companion/](src/companion/) · [public/daiyousei/](public/daiyousei/) | 看板娘交互、专用 WebGL 2 渲染器、模型和静态备用图 |
| [src/room/](src/room/) · [public/room/](public/room/) | 小屋的独立模型、场景、动作和双语台词 |
| [blogs.json](blogs.json) | 友链的名称、网址及可选图标 |
| [picks.json](picks.json) | 推荐分享，按列表顺序展示论文（`paper`）和 GitHub 项目（`repo`），含封面、原文链接和双语推荐语 |
| [gallery.json](gallery.json) · [public/gallery/](public/gallery/) | 放映顺序、大图、缩略图和双语说明 |

GitHub 头像和仓库数据由浏览器请求，接口暂时不可用时会使用本地备用内容。若要随本地构建打包音频，请参阅[音乐说明](src/music/README.md)。

进入小屋或展开博客看板娘时，浏览器才会加载对应模型，并从 Live2D 官网获取 Cubism Core 5.1。脚本完整性校验失败、网络不可用或设备不支持 WebGL 2 时，会显示静态立绘。制作工具和分层源图放在本地 `.local/`，构建和浏览网站都不依赖这个目录。

## 写作与发布

### 写第一篇文章

在根目录创建 `posts/`，新建 `2026-12-27-散步.md`。文件名会成为文章链接的一部分，发布后尽量保持不变。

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

将 `draft` 改成 `false` 并保存，就能在本地博客看到这篇文章。草稿请明确写 `draft: true`，布尔值不加引号。**省略这个字段的文章也会进入发布包。**

- 标题默认取正文第一个一级标题或文件名，日期默认取文件名开头的日期或文件修改时间。
- 正文用 `##` 和 `###` 组织章节，阅读页会据此生成目录。
- 将配图放在 `public/post-images/`，正文写 `![海边](./post-images/coast.jpg)`。可在文章顶部添加 `cover: ./post-images/coast.jpg` 和 `coverAlt: 海边的晚霞`。省略封面时优先使用正文第一张图片。

### 发布到 GitHub Pages

首次部署时，在自己的仓库进入 **Settings → Pages → Build and deployment**，把 **Source** 设为 **GitHub Actions**。默认分支可使用 `main` 或 `master`。

**1. 在本地导出文章**

```bash
npm run posts:export
```

核对终端列出的文章和图片。导出命令只会生成本地文件 `output/site-posts.json`。每个包都是完整快照，包含所有已发布文章的渲染结果、搜索文本和引用的本地配图。

**2. 创建一份新的 Release**

在 **Releases → Draft a new release** 中，从默认分支创建一个以 `posts-` 开头的新标签，例如 `posts-20261227-01`。上传刚生成的 **site-posts.json**，保持文件名不变，点击 **Publish release**。下次更新文章时使用新标签。

**3. 查看部署结果**

[Pages 工作流](.github/workflows/pages.yml) 会从默认分支构建网站，读取最新发布的文章包，自动识别站点路径。进度可在 [Actions](https://github.com/Yiyan-Jiang/Myblog/actions/workflows/pages.yml) 查看。更新网站代码时，直接推送默认分支即可沿用已发布的文章。

> **公开范围**　Git 忽略文章源码、文章配图目录、构建产物和本地音乐。公开 Release 中的正文、搜索文本和配图可以被下载。请单独备份 Markdown，发布前检查图片元数据，下架文章时也要检查旧 Release 的附件。

## 项目结构

```text
.
├── .github/
│   ├── assets/             项目标识、技术徽章和页面预览
│   └── workflows/          GitHub Pages 构建与发布工作流
├── posts/                  本地 Markdown 文章，按需创建，Git 忽略
├── public/
│   ├── gallery/            插画图层、卡牌和放映素材
│   └── post-images/        本地文章配图，Git 忽略
├── scripts/                Markdown 解析、内容包校验和静态路由生成
├── src/                    React 组件、样式、路由和滚动交互
├── tests/                  Markdown 与发布包测试
├── blogs.json              友链
├── gallery.json            画廊作品清单
└── vite.config.js          Vite 配置
```

## 开发与验证

| 命令 | 用途 |
| --- | --- |
| `npm test` | 检查 Markdown 渲染、草稿排除、图片收集和发布包校验 |
| `npm run build` | 从本地文章生成静态网站，输出到 `dist/` |
| `npm run preview` | 在本机预览构建结果 |

<details>
<summary>在 PowerShell 中模拟 GitHub Pages 项目站部署</summary>

准备好至少一篇已发布文章，运行以下命令。使用自己的仓库时，请把两处 `/Myblog/` 换成对应路径。

```powershell
npm run posts:export
$env:POST_BUNDLE = (Resolve-Path output/site-posts.json).Path
npm run build -- --base=/Myblog/
Remove-Item Env:POST_BUNDLE
npm run preview -- --base=/Myblog/
```

从预览地址进入文章详情，刷新页面后应能继续阅读。用 `git ls-files -- posts public/post-images output dist` 检查 Git 追踪范围，正常情况下没有输出。

</details>

## 许可

大妖精是《东方 Project》中的角色，相关二次创作请参阅[东方 Project 二次创作指南](https://touhou-project.news/guideline/)。模型和贴图不在 MIT 许可范围内。Cubism Core 由 Live2D Inc. 提供，适用 [Live2D 专有软件许可协议](https://www.live2d.com/eula/live2d-proprietary-software-license-agreement_en.html)。

原创程序代码采用 [MIT 许可证](LICENSE)。文章、头像、插图、照片、音频和标志等素材的权利归各自权利人，复用时请替换或另行取得授权。构建产物中的 `licenses.txt` 包含随站点分发的第三方库和字体的许可声明。
