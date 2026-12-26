import { useEffect, useState } from 'react'
import { ArrowRight, ArrowUpRight, Bookmark, CalendarDays, Disc3, FileText, FolderGit2, Globe, House, Images, MapPin, Pin, SearchX, Star, X } from 'lucide-react'
import { github, username, displayName, firstName, city, introduction, notes } from './profile'
import { Reader, Tags } from './Article'
import articles from 'virtual:posts'
import { useLanguage } from './preferences'
import { blogHome, galleryHome, postLink } from './routes'
import { tabs } from './blogTabs'
import { postColors } from './postColors'
import friends from '../blogs.json'

const titleColors = postColors(articles.length)

function Sidebar({ profile, projects, follow }) {
  const { t, dateLabel } = useLanguage()
  return <aside>
    <a className="blog-avatar" href={github} target="_blank" rel="noreferrer">
      <img src={profile.avatar_url} alt={username} onError={e => {
        if (!e.target.src.endsWith('/avatar.png')) e.target.src = './avatar.png'
      }} />
    </a>
    <h2>{displayName}</h2>
    <a href={github} target="_blank" rel="noreferrer">@{username} <ArrowUpRight size={15} /></a>
    <p>wanna be AI Undergraduate<br />Agents &amp; Full-Stack</p>
    <div className="blog-meta"><MapPin />{profile.location || city}</div>
    <div className="blog-meta"><CalendarDays />{t('Joined ', '加入于 ')}{dateLabel(profile.created_at || '2025-12-19')}</div>
    <div className="topics">
      <h3><FolderGit2 size={18} /> {t('Projects', '项目')}</h3>
      {projects.map(repo => <a key={repo.name} href={repo.html_url} target="_blank" rel="noreferrer">
        {repo.name}<ArrowUpRight size={14} />
      </a>)}
    </div>
    <a className="gallery-link" href={galleryHome} onClick={follow}>
      <Images size={16} />{t('Gallery', '画廊')}<ArrowRight size={15} />
    </a>
  </aside>
}

function AboutMe() {
  const { t, dateLabel } = useLanguage()
  return <article className="about-me">
    <Bookmark className="ribbon" fill="currentColor" strokeWidth={0} />
    <div className="post-type"><Pin size={14} /> {t('Pinned post', '置顶文章')}</div>
    <h3><span className="four-dots" aria-hidden="true" />{t('About me', '关于我')}</h3>
    <img className="post-art" src="./blog-art.webp" alt="" />
    {introduction.map(line => <p key={line} lang="en">{line}</p>)}
    <footer>
      <span><CalendarDays size={15} />{t('Updated ', '更新于 ')}{dateLabel('2026-11-07')}</span>
      <a href={github + '/' + username} target="_blank" rel="noreferrer">GitHub <ArrowUpRight size={15} /></a>
    </footer>
  </article>
}

function Feed({ follow, setSearch }) {
  const { t, dateLabel } = useLanguage()
  return <>
    <AboutMe />
    {articles.length > 0 && <div className="post-list">
      {articles.map((post, index) => <article className="post-preview" key={post.slug}>
        <a className="preview-image" href={postLink(post.slug)} onClick={follow} tabIndex={-1} aria-hidden="true">
          <img src={post.cover || './cover.jpg'} alt="" loading="lazy" onError={event => {
            if (!event.currentTarget.src.endsWith('/cover.jpg')) event.currentTarget.src = './cover.jpg'
          }} />
        </a>
        <div className="preview-copy">
          <h3 style={{ backgroundColor: titleColors[index] }}>
            <a href={postLink(post.slug)} onClick={follow}>{post.title}</a>
          </h3>
          <time dateTime={post.date}><CalendarDays size={14} />{dateLabel(post.date)}</time>
          {post.excerpt && <p>{post.excerpt}</p>}
          <footer>
            <Tags post={post} setSearch={setSearch} />
            <a href={postLink(post.slug)} onClick={follow}>{t('Read post', '阅读全文')} <ArrowRight size={15} /></a>
          </footer>
        </div>
      </article>)}
    </div>}
  </>
}

function Recent({ search, setSearch, follow }) {
  const { t, dateLabel } = useLanguage()
  const term = search.trim().toLowerCase()
  const matches = term ? articles.filter(post =>
    [post.title, post.text, post.excerpt, ...post.tags].some(field => field.toLowerCase().includes(term))
  ) : articles
  return <section className="recent">
    <h3><FileText size={19} />{term ? t('Search results', '搜索结果') : t('Recent Posts', '近期文章')}</h3>
    {term && <button className="clear-posts" onClick={() => setSearch('')}>
      {matches.length}{t(matches.length === 1 ? ' result for ' : ' results for ', ' 篇匹配 ')}“{search}”<X size={16} />
    </button>}
    {matches.length ? <ol>
      {matches.map(post => <li key={post.slug}>
        <a href={postLink(post.slug)} onClick={follow}>
          <time dateTime={post.date}>{dateLabel(post.date)}</time>
          <span>{post.title}</span>
          <ArrowUpRight size={17} />
        </a>
      </li>)}
    </ol> : <p className="empty-posts"><SearchX />{term ? t('No matching posts', '没有找到相关文章') : t('No posts yet', '还没有发布文章')}</p>}
  </section>
}

function ProjectNotes({ projects, offline, query, follow }) {
  const { t } = useLanguage()
  const term = query.trim().toLowerCase()
  const matches = term ? projects.filter(repo =>
    [repo.name, repo.language, repo.description].some(value => value?.toLowerCase().includes(term))
  ) : projects
  return <>
    {offline && <p className="empty-posts">{t('Showing saved GitHub data', '正在显示已缓存的 GitHub 数据')}</p>}
    {term && <a className="clear-posts" href={blogHome + '/projects'} onClick={follow}>
      {matches.length}{t(matches.length === 1 ? ' result for ' : ' results for ', ' 个匹配结果 ')}“{query}”<X size={16} />
    </a>}
    {!matches.length && <p className="empty-posts"><SearchX />{t('No matching projects', '没有匹配的项目')}</p>}
    {matches.map(repo => <ProjectNote key={repo.name} repo={repo} />)}
  </>
}

function ProjectNote({ repo }) {
  const { t, dateLabel } = useLanguage()
  const note = notes.find(item => item.repo === repo.name)
  return <article>
    <div className="post-type"><FolderGit2 size={16} />{repo.name}</div>
    <h3>{note?.title || repo.name}</h3>
    {(note ? t(note.english, note.paragraphs) : [repo.description]).filter(Boolean).map(line => <p key={line}>{line}</p>)}
    <footer>
      <span><Star size={15} />{repo.stargazers_count} · {repo.language || 'GitHub'}
        {(repo.pushed_at || note?.date) && ' · ' + dateLabel(repo.pushed_at || note.date)}
      </span>
      <a href={repo.html_url} target="_blank" rel="noreferrer">GitHub <ArrowUpRight size={15} /></a>
    </footer>
  </article>
}

function AboutSite() {
  const { t } = useLanguage()
  return <article className="site-story">
    <div className="post-type"><Globe size={15} />{t('About this site', '关于网站')}</div>
    <h3><span className="four-dots" aria-hidden="true" />{t(`Hi! I’m ${firstName}.`, `嗨，我是 ${firstName}。`)}</h3>
    <div className="markdown">
      <p>{t('Welcome to my little corner of the web :)', '欢迎来小站坐坐 :)')}</p>
      <ul>
        <li>{t('I live in Shenzhen. I like building AI agents and real-time apps, and I always have a book on the go.', '我在深圳，喜欢折腾 AI 智能体和实时应用，也喜欢读书。')}</li>
        <li>{t('I keep my code on GitHub. Here I write about the questions that came up along the way, what I tried, and what worked.', '我想给写过的代码留点注脚。项目放在 GitHub，这里记录做项目时的想法、遇到的问题和试过的办法。')}</li>
        <li>{t('I built this site with React and Vite, write my posts in Markdown, and get the weather from Open-Meteo.', '这个网站用 React 和 Vite 搭建，文章用 Markdown 写成。首页的天气来自 Open-Meteo。')}</li>
        <li>{t('The little record at the top right lets you play your own music while you read.', '翻到博客时，唱片就缩到了右上角。点它可以选择本地音乐，边听边读。')}</li>
      </ul>
      <blockquote lang="en">Learning by shipping, contributing to open source, and figuring things out along the way.</blockquote>
      <p>{t('Curious about a project or have an idea we could try together? Find me on ', '想了解某个项目，或是有想一起试试的点子，欢迎来 ')}
        <a href={github} target="_blank" rel="noreferrer">GitHub</a>{t('.', ' 找我。')}</p>
    </div>
  </article>
}

function BlogEnding() {
  const { t } = useLanguage()
  return <footer className="blog-ending">
    <div className="blog-width sign-off">
      <span className="end-record" aria-hidden="true"><Disc3 size={24} /></span>
      <h3>{t('Thanks for stopping by.', '谢谢你来小站坐坐。')}</h3>
      <img src="./daiyousei-wave.webp" loading="lazy" alt="" />
    </div>
    <div className="end-quote">
      <blockquote className="blog-width" lang={t('de', 'zh-CN')}>
        <p>{t('Was soll mir die Unsterblichkeit? Vor dem Sterben will ich leben.', '不朽于我毫无价值，所求无非向死而生')}</p>
        <p>{t('Der Grabgeruch der Lorbeergruft, betaubt mich nicht mehr.', '陵墓的腐蠹之气，将不再诱我沉迷')}</p>
      </blockquote>
    </div>
    <div className="end-band">
      <div className="blog-width">
        <span>© {new Date().getFullYear()} {displayName}</span>
        <a href={github} target="_blank" rel="noreferrer">GitHub <ArrowUpRight size={17} /></a>
      </div>
    </div>
  </footer>
}

function FriendLink({ site }) {
  const [failed, setFailed] = useState(false)
  const url = new URL(site.url)
  return <a href={url.href} target="_blank" rel="noreferrer" className="friend">
    {failed ? <Globe /> : <img src={new URL(site.icon || '/favicon.ico', url).href}
      alt="" referrerPolicy="no-referrer" onError={() => setFailed(true)} />}
    <span><strong>{site.name || url.hostname}</strong><small>{url.hostname}</small></span>
    <ArrowUpRight size={20} />
  </a>
}

export default function Blog({ profile, projects, offline, route, follow, setSearch, active }) {
  const { t } = useLanguage()
  const { view, search } = route
  const post = view === 'post' && articles.find(item => item.slug === route.post)
  const selected = view === 'search' ? 'recent' : view
  const tab = tabs.find(([id]) => id === selected)
  const title = active === 2 ? post?.title || (tab ? t(tab[1], tab[2]) : t('Blog', '博客')) : t('Welcome', '欢迎')
  useEffect(() => { document.title = title + ' · ' + displayName }, [title])

  if (view === 'post') return <Reader post={post} from={route.from} follow={follow} setSearch={setSearch} />
  return <>
    <div className="blog-banner" />
    <div className="blog-tabs" role="navigation" aria-label={t('Blog sections', '博客栏目')}>
      <div className="blog-width">
        <a href={blogHome} onClick={follow} aria-label={t('Blog home', '博客首页')} aria-current={!tab ? 'page' : undefined}>
          <House size={17} />
        </a>
        {tabs.map(([id, en, cn]) =>
          <a key={id} aria-current={selected === id ? 'page' : undefined} href={blogHome + '/' + id} onClick={follow}>
            {t(en, cn)}
          </a>
        )}
      </div>
    </div>
    <div className="blog-width blog-layout">
      <Sidebar profile={profile} projects={projects} follow={follow} />
      <div className="blog-feed">
        {!tab && <Feed follow={follow} setSearch={setSearch} />}
        {selected === 'recent' && <Recent search={search} setSearch={setSearch} follow={follow} />}
        {view === 'projects' && <ProjectNotes projects={projects} offline={offline} query={route.projectQuery} follow={follow} />}
        {view === 'about' && <AboutSite />}
        {view === 'picks' && <div className="share-placeholder">:)</div>}
        {view === 'blogs' && <section className="friends">
          {friends.map(site => <FriendLink key={site.url} site={site} />)}
        </section>}
      </div>
    </div>
    <BlogEnding />
  </>
}
