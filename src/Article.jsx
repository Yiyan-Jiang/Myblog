import { useEffect, useRef, useState } from 'react'
import { ArrowLeft, CalendarDays } from 'lucide-react'
import DOMPurify from 'dompurify'
import { useLanguage } from './preferences'
import { blogHome } from './routes'

export function Tags({ post, setSearch }) {
  return <div className="post-tags">
    {post.tags.map(tag => <button key={tag} onClick={() => setSearch(tag)}>#{tag}</button>)}
  </div>
}

function Contents({ headings }) {
  const { t } = useLanguage()
  const container = useRef(null)
  const [current, setCurrent] = useState(headings[0]?.id)
  useEffect(() => {
    const blog = container.current.closest('.blog')
    const sections = headings.map(item => document.getElementById(item.id))
    function track() {
      const atEnd = blog.scrollTop > 0 && blog.scrollTop + blog.clientHeight >= blog.scrollHeight - 2
      const section = atEnd ? sections.at(-1) : sections.findLast(node => node?.getBoundingClientRect().top <= 110)
      setCurrent(section?.id || headings[0].id)
    }
    track()
    blog.addEventListener('scroll', track, { passive: true })
    return () => blog.removeEventListener('scroll', track)
  }, [headings])

  function jump(id) {
    const target = document.getElementById(id)
    if (!target) return
    target.focus({ preventScroll: true })
    target.scrollIntoView({ block: 'start', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' })
    setCurrent(id)
  }

  return <section className="contents" ref={container}>
    <h3>{t('Contents', '目录')}</h3>
    {headings.map(({ id, title, level }) => <button key={id} onClick={() => jump(id)}
      aria-current={current === id ? 'location' : undefined} style={{ '--depth': Math.max(0, level - 2) }}>
      {title}
    </button>)}
  </section>
}

function ReadingNotes({ post }) {
  const { t } = useLanguage()
  const [failed, setFailed] = useState(false)
  const cover = post.cover && !failed ? post.cover : './cover.jpg'
  return <div className="reading-notes" role="complementary" aria-label={t('Post details', '文章信息')}>
    <a className="reader-cover" href={cover} target="_blank" rel="noreferrer" aria-label={t('View full image', '查看原图')}>
      <img src={cover} alt={failed ? '' : post.coverAlt} onError={() => setFailed(true)} />
    </a>
    {post.excerpt && <section className="reader-summary">
      <h3>{t('Summary', '摘要')}</h3>
      <p>{post.excerpt}</p>
    </section>}
    {post.headings.length > 0 && <Contents headings={post.headings} />}
  </div>
}

export function Reader({ post, from, follow, setSearch }) {
  const { t, dateLabel } = useLanguage()
  const backLabel = from?.includes('/search') ? t('Search results', '搜索结果')
    : from?.endsWith('/recent') ? t('Recent Posts', '近期文章') : t('Blog', '博客首页')
  return <div className="reader" tabIndex={-1}>
    <a className="reader-back" href={from || blogHome} onClick={follow}><ArrowLeft size={17} />{backLabel}</a>
    {post ? <div className="reading-layout" key={post.slug}>
      <article className="post">
        <h1>{post.title}</h1>
        <time dateTime={post.date}>{dateLabel(post.date)}</time>
        <div className="markdown" dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(post.html, { USE_PROFILES: { html: true } }) }} />
        <footer>
          <Tags post={post} setSearch={setSearch} />
          <a href={from || blogHome} onClick={follow}><ArrowLeft size={15} />{backLabel}</a>
        </footer>
      </article>
      <ReadingNotes post={post} />
    </div> : <p>{t('Post not found.', '这篇文章不存在。')}</p>}
  </div>
}
