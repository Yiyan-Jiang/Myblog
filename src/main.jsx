import { lazy, Suspense, useLayoutEffect, useState } from 'react'
import { usePageScroll } from './usePageScroll'
import { createRoot } from 'react-dom/client'
import { ArrowRight, ArrowUpRight, BookOpen, ChevronRight, House, Images, MapPin, Moon, Music2, Music4, Search, Sparkle, Sun } from 'lucide-react'
import '@fontsource-variable/outfit'
import { useGitHub } from './github'
import { github, username, firstName } from './profile'
import Turntable from './Turntable'
import Weather from './Weather'
import Blog from './Blog'
import Companion from './companion/Companion'
import Gallery from './Gallery'
import { useBlogRoute } from './useBlogRoute'
import { blogHome, galleryHome, liveHome } from './routes'
import { Language, useLanguage, usePreference } from './preferences'
import './style.css'
import './blog.css'
import './theme.css'
import './gallery.css'

const Room = lazy(() => import('./room/Room'))

function GitHubIcon() {
  return <svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor" aria-hidden="true">
    <path d="M12 .5a12 12 0 0 0-3.8 23.4c.6.1.82-.26.82-.58v-2.23c-3.34.73-4.04-1.42-4.04-1.42-.55-1.39-1.34-1.76-1.34-1.76-1.09-.75.09-.73.09-.73 1.2.08 1.84 1.24 1.84 1.24 1.08 1.84 2.81 1.31 3.5 1 .1-.78.42-1.31.76-1.61-2.66-.31-5.46-1.34-5.46-5.94 0-1.31.47-2.39 1.24-3.23-.12-.31-.54-1.53.12-3.18 0 0 1.01-.32 3.3 1.23a11.42 11.42 0 0 1 6 0c2.29-1.55 3.3-1.23 3.3-1.23.66 1.65.24 2.87.12 3.18.77.84 1.24 1.92 1.24 3.23 0 4.61-2.8 5.62-5.47 5.92.43.37.81 1.1.81 2.22v3.31c0 .32.22.7.83.58A12 12 0 0 0 12 .5Z" />
  </svg>
}

function Navigation({ ref, active, goTo, gallery, live, follow }) {
  const { t } = useLanguage()
  return <header ref={ref}>
    <nav aria-label={t('Main', '主导航')}>
      <button aria-current={active !== 2 ? 'page' : undefined} onClick={() => goTo(0)}><House />{t('Welcome', '欢迎')}</button>
      <button aria-current={active === 2 && !gallery && !live ? 'page' : undefined} onClick={() => goTo(2)}><BookOpen />{t('Blog', '博客')}</button>
      <a href={galleryHome} onClick={follow} aria-current={gallery ? 'page' : undefined}><Images />{t('Gallery', '画廊')}</a>
      <a href={liveHome} onClick={follow} aria-current={live ? 'page' : undefined}><Sparkle />Live2D</a>
      <a href={github} target="_blank" rel="noreferrer"><GitHubIcon />GitHub<ArrowUpRight className="external" /></a>
    </nav>
  </header>
}

function BlogTools({ showSearch, search, setSearch, setLang, night, setNight }) {
  const { t } = useLanguage()
  const themeLabel = night ? t('Switch to day mode', '切换到白天模式') : t('Switch to night mode', '切换到黑夜模式')
  const languageLabel = t('切换到中文', 'Switch to English')
  return <div className="blog-tools">
    {showSearch && <form className="blog-search" role="search" onSubmit={event => {
      event.preventDefault()
      if (!search.trim()) setSearch('')
      event.currentTarget.querySelector('input').blur()
      document.querySelector('.recent')?.scrollIntoView({ block: 'start' })
    }}>
      <Search size={16} />
      <input aria-label={t('Search posts', '搜索文章')} type="search" placeholder={t('Search posts', '搜索文章')}
        value={search} onChange={e => setSearch(e.target.value)} />
    </form>}
    <button className="language" role="switch" aria-checked={t(false, true)}
      onClick={() => setLang(t('zh-CN', 'en'))} title={languageLabel} aria-label={t('Chinese interface', '中文界面')}>
      <span>EN</span><span>CN</span>
    </button>
    <button className="blog-theme" title={themeLabel} aria-label={themeLabel} onClick={() => setNight(!night)}>
      {night ? <Sun size={19} /> : <Moon size={18} />}
    </button>
  </div>
}

function BackToTop({ blog }) {
  const { t } = useLanguage()
  const [visible, setVisible] = useState(false)
  const label = t('Back to top', '回到顶部')
  useLayoutEffect(() => {
    const area = blog.current
    const update = () => setVisible(area.scrollTop > 64)
    update()
    area.addEventListener('scroll', update, { passive: true })
    return () => area.removeEventListener('scroll', update)
  }, [blog])

  function launch() {
    const area = blog.current
    area.focus({ preventScroll: true })
    area.scrollTo({ top: 0, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' })
  }

  return <button className="back-to-top" aria-label={label} title={label} hidden={!visible} onClick={launch}>
    <svg viewBox="0 0 48 56" aria-hidden="true" stroke="currentColor" strokeWidth="2.1" strokeLinejoin="round" strokeLinecap="round">
      <path className="flame" d="M19 41Q18 47 24 54Q30 47 29 41" fill="#ffc364" />
      <path d="M16 26Q6 30 7 44L18 38H30L41 44Q42 30 32 26" fill="var(--mint)" />
      <path d="M17 40C12 28 14 10 24 2C34 10 36 28 31 40Z" fill="var(--surface)" />
      <path d="M17 12Q20 5 24 2Q28 5 31 12Z" fill="var(--mint)" />
      <circle cx="24" cy="23" r="5" fill="var(--mint)" />
      <path d="M17 35H31M22 22L23 21" />
      <path d="M4 16H10M7 13V19M38 8H42M40 6V10" strokeWidth="1.7" />
    </svg>
  </button>
}

function SocialIcons() {
  const { t } = useLanguage()
  return <div className="social-icons" role="group" aria-label={t('Social links', '社交平台')}>
    <a href={github} target="_blank" rel="noreferrer" aria-label="GitHub" title="GitHub">
      <span><GitHubIcon /></span>
    </a>
    <span><span><img src="./bilibili.png" alt={t('Bilibili', '哔哩哔哩')} /></span></span>
    <span><span><img src="./xiaohongshu.png" alt={t('Xiaohongshu', '小红书')} /></span></span>
    <span>
      <span>
        <svg viewBox="0 0 48 48" role="img" aria-label={t('Email', '邮箱')}>
          <rect x="2" y="7" width="44" height="34" rx="10" fill="#58cbb6" />
          <path d="M5 10Q8 7 12 7H36Q40 7 43 10L30 23Q24 29 18 23Z" fill="#e0f5f0" />
        </svg>
      </span>
    </span>
  </div>
}

function Intro({ profile }) {
  return <>
    <div className="intro">
      <a className="identity" href={github} target="_blank" rel="noreferrer">
        <div className="avatar">
          <img src={profile.avatar_url} alt={username} onError={e => {
            if (!e.target.src.endsWith('/avatar.png')) e.target.src = './avatar.png'
          }} />
        </div>
        <div className="profile-label">
          <div className="location">
            <GitHubIcon />
            {profile.location && <><MapPin size={15} />{profile.location}</>}
          </div>
          <strong>{username}<ChevronRight strokeWidth={3.5} /></strong>
        </div>
      </a>
      <div className="greeting">
        <h1 lang="en">Hey, I'm <span className="wave" aria-hidden="true">👋</span>
          <em>{firstName}<span className="name-dot">.
            <svg className="ripples" viewBox="0 0 200 200" aria-hidden="true">
              {[0, 1, 2, 3, 4].map(i =>
                <circle key={i} cx="100" cy="100" r="99" vectorEffect="non-scaling-stroke" style={{ animationDelay: `-${i * 2}s` }} />
              )}
            </svg>
          </span></em>
        </h1>
        <SocialIcons />
      </div>
    </div>
    <Weather />
  </>
}

function ProjectSearch({ ref, openProjects }) {
  const { t } = useLanguage()
  return <form ref={ref} className="rail" role="search" onSubmit={event => {
    event.preventDefault()
    const field = event.currentTarget.elements.query
    field.blur()
    openProjects(field.value.trim())
  }}>
    <span className="thumbnail" aria-hidden="true" />
    <div className="search">
      <input type="search" name="query" aria-label={t('Search projects', '搜索项目')} placeholder={t('Search projects', '搜索项目')} />
      <button aria-label={t('Show matching projects', '查看匹配的项目')}><Search /></button>
    </div>
  </form>
}

function Welcome({ active, follow }) {
  const { t } = useLanguage()
  return <div className={active ? 'welcome in-view' : 'welcome'}>
    <div className="welcome-notes" aria-hidden="true">
      <Music2 /><Music4 /><Sparkle fill="currentColor" />
    </div>
    <h2>
      <span>{t('Welcome to', '欢迎来到')}</span>
      <em>{t('my world.', '我的世界。')}
        <svg viewBox="0 0 340 30" aria-hidden="true">
          <path pathLength="1" d="M5 23Q172 -5 333 11Q283 13 218 25" />
        </svg>
      </em>
    </h2>
    <a href={blogHome + '/projects'} onClick={follow}>{t('Explore projects', '看看我的项目')}<ArrowRight size={18} /></a>
  </div>
}

function App() {
  const { profile, projects, offline } = useGitHub()
  const [night, setNight] = usePreference('yiyan.night', false)
  const [lang, setLang] = usePreference('yiyan.language', 'en')
  const { active, goTo, refs } = usePageScroll(lang)
  const { blog } = refs
  const { route, navigate, follow, setSearch, openProjects } = useBlogRoute(blog, active, goTo)
  const gallery = route.view === 'gallery'
  const live = route.view === 'live2d'
  const journal = !gallery && !live
  const [playing, setPlaying] = useState(false)
  useLayoutEffect(() => {
    document.documentElement.lang = lang
    document.querySelector('meta[name="theme-color"]').content = night ? '#151824' : '#fffafd'
  }, [lang, night])

  return <Language.Provider value={lang}>
    <main ref={refs.root} className={(night ? 'night' : 'day') + (active === 2 ? ' reading' : '')}>
      <div className="stage" ref={refs.stage}>
        <div className="backdrop" />
        <div className="deck">
          <Navigation ref={refs.header} active={active} goTo={navigate} gallery={gallery} live={live} follow={follow} />
          <Turntable ref={refs.disc} night={night} setNight={setNight} compact={active === 2} playing={playing} setPlaying={setPlaying} />
          <ProjectSearch ref={refs.rail} openProjects={openProjects} />
        </div>
        <section ref={refs.home} className="side home" aria-label="About me">
          <div className="panel" />
          <div className="content"><Intro profile={profile} /></div>
        </section>
        <section className="side projects" ref={refs.projects} aria-label="Projects">
          <div className="panel" />
          <div className="content"><Welcome active={active === 1} follow={follow} /></div>
        </section>
      </div>
      {active === 2 && <BlogTools showSearch={journal} search={route.search} setSearch={setSearch} setLang={setLang} night={night} setNight={setNight} />}
      <div ref={refs.slot} className="blog-slot">
        <section className={live ? 'blog live-page' : gallery ? 'blog gallery-page' : 'blog'} ref={blog} tabIndex={-1} aria-label={live ? 'Live2D' : gallery ? 'Gallery' : 'Blog'}>
          {live ? <Suspense fallback={null}><Room playing={playing} /></Suspense>
            : gallery ? <Gallery scrollArea={blog} /> : <Blog profile={profile} projects={projects} offline={offline}
            route={route} follow={follow} setSearch={setSearch} active={active} />}
        </section>
      </div>
      {active === 2 && journal && <>
        <Companion />
        <BackToTop blog={blog} />
      </>}
    </main>
  </Language.Provider>
}

createRoot(document.getElementById('root')).render(<App />)
