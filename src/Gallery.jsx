import { useEffect, useRef, useState } from 'react'
import { ArrowLeft, ArrowRight, ArrowUp, Maximize2, Pause, Play, Sparkle, X } from 'lucide-react'
import { useLanguage } from './preferences'
import useGalleryScroll from './useGalleryScroll'
import { displayName } from './profile'
import artworks from '../gallery.json'
import './cardTable.css'

const count = artworks.length
const number = n => String(n).padStart(2, '0')
const wrap = i => ((i % count) + count) % count
const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches
function Hero({ hero }) {
  const { t } = useLanguage()
  return <div className="gallery-hero" ref={hero}>
    <img className="lake-layer" fetchPriority="high" src="./gallery/shore.webp" alt="" />
    <img className="fairy-layer" fetchPriority="high" src="./gallery/fairy.webp"
      alt={t('Daiyousei above a sunlit lake', '阳光下，飞在湖面上的大妖精')} />
    <div className="gallery-heading">
      <div className="film-label"><i />{displayName}</div>
      <h1>{t('Gallery', '画廊')}<Sparkle fill="currentColor" /></h1>
    </div>
    <div className="bank-layer">
      <img src="./gallery/bank.webp" alt="" fetchPriority="high" />
    </div>
  </div>
}

function CardTable({ active, table }) {
  const { t } = useLanguage()
  function look(event) {
    if (event.pointerType === 'touch') return
    const bounds = event.currentTarget.getBoundingClientRect()
    const x = (event.clientX - bounds.left) / bounds.width * 2 - 1
    const y = (event.clientY - bounds.top) / bounds.height * 2 - 1
    event.currentTarget.style.setProperty('--look-x', x)
    event.currentTarget.style.setProperty('--look-y', y)
  }
  function reset(event) {
    event.currentTarget.style.removeProperty('--look-x')
    event.currentTarget.style.removeProperty('--look-y')
  }
  return <section ref={table} className="card-table" aria-labelledby="table-title" data-active={active}
    onPointerMove={look} onPointerLeave={reset}>
    <div className="table-scene" aria-hidden="true">
      <div className="table-art">
        <img className="table-sky" src="./gallery/table-sky.webp" alt="" />
        <svg className="table-sun" viewBox="0 0 604 604" preserveAspectRatio="none">
          <image href="./gallery/table-sun.webp" width="604" height="604" />
        </svg>
        <img className="table-girl" src="./gallery/table-girl.webp" alt="" />
        <div className="table-candles">
          <img src="./gallery/table-candles.webp" alt="" />
        </div>
      </div>
      <div className="table-spread">
        <div className="table-card left-card" />
        <div className="table-card right-card" />
        <div className="card-light" />
        <div className="card-lift">
          <div className="card-flip">
            <div className="table-card card-front" />
            <div className="table-card card-reverse" />
          </div>
        </div>
        <div className="card-stars">
          {Array.from({ length: 12 }, (_, i) =>
            <Sparkle key={i} fill="currentColor" strokeWidth={0}
              style={{ '--ray': i * 30 + 'deg', '--delay': (i % 4) * 36 + 'ms' }} />)}
        </div>
      </div>
    </div>
    <div className="table-copy">
      <div className="film-label"><i />{t('About the gallery', '关于画廊')}</div>
      <h2 id="table-title">{t(<>A deck of <br />daydreams.</>, '一叠白日梦')}</h2>
      <p>{t('Sometimes I imagine a whale swimming over the rooftops, or a train sailing across the sea. I keep those little daydreams here, one picture at a time.',
        '有时候，我会想象鲸鱼从屋顶游过，电车在海面上航行。于是把这些一闪而过的白日梦，画成一张张图，收在这里。')}</p>
    </div>
  </section>
}

// Interpolate between the original frame positions while the pointer is moving.
const positions = [0, 9.65, 19.8, 31, 44, 61]
const sizes = [8.4, 8.8, 9.9, 11.9, 14.6, 15.8]
const angles = [0, 10, 16, 22, 27, 30]
const outerSlot = positions.length - 1
function interpolate(values, depth) {
  const i = Math.min(Math.floor(depth), values.length - 2)
  return values[i] + (values[i + 1] - values[i]) * (depth - i)
}

function Filmstrip({ index, select }) {
  const { t } = useLanguage()
  const gesture = useRef(null)
  const [offset, setOffset] = useState(null)
  const center = index + (offset ?? 0)

  function start(event) {
    if (!event.isPrimary || event.button !== 0) return
    const step = event.currentTarget.clientWidth * positions[1] / 100
    gesture.current = { id: event.pointerId, x: event.clientX, y: event.clientY, step, dragging: false }
    if (event.pointerType === 'mouse') event.target.setPointerCapture(event.pointerId)
  }

  function move(event) {
    const drag = gesture.current
    if (drag?.id !== event.pointerId) return
    const dx = drag.x - event.clientX
    if (!drag.dragging) {
      if (Math.abs(dx) < 6 || Math.abs(dx) < Math.abs(drag.y - event.clientY)) return
      drag.dragging = true
      // Capture on the strip so releasing over a thumbnail cannot also activate it.
      event.currentTarget.setPointerCapture(event.pointerId)
      select(index)
    }
    setOffset(dx / drag.step)
  }

  function finish(event) {
    const drag = gesture.current
    if (drag?.id !== event.pointerId) return
    gesture.current = null
    if (drag.dragging && event.type === 'pointerup') {
      select(index + Math.round((drag.x - event.clientX) / drag.step))
    }
    setOffset(null)
  }

  return <div className="filmstrip" role="group" aria-label={t('Filmstrip', '放映带')}
    data-dragging={offset !== null} onPointerDown={start} onPointerMove={move}
    onPointerUp={finish} onPointerCancel={finish}
    onLostPointerCapture={event => { if (event.target === event.currentTarget) finish(event) }}>
    {artworks.map((item, i) => {
      const distance = wrap(i - center + count / 2) - count / 2
      const depth = Math.min(outerSlot, Math.abs(distance))
      const side = Math.sign(distance)
      return <button key={item.src} aria-label={t(item.title, item.cn)} aria-current={i === wrap(Math.round(center))}
        disabled={depth >= outerSlot} style={{
          '--x': side * interpolate(positions, depth) + '%',
          '--size': interpolate(sizes, depth),
          '--angle': -side * interpolate(angles, depth) + 'deg',
        }} onPointerUp={event => {
          if (event.pointerType === 'touch' && event.isPrimary && !gesture.current?.dragging) select(i)
        }} onClick={event => { if (event.nativeEvent.pointerType !== 'touch') select(i) }}>
        <img src={item.thumb} alt="" loading="lazy" draggable={false} />
      </button>
    })}
  </div>
}

function Arc({ backToTop, select }) {
  const { t } = useLanguage()
  return <div className="gallery-arc">
    <div className="orbit-prints">
      {artworks.map((item, i) =>
        <button key={item.src} aria-label={t(item.title, item.cn)}
          style={{ '--phase': (i + .5) / count }}
          onClick={() => select(i)}>
          <img src={item.thumb} alt="" loading="lazy" />
        </button>
      )}
    </div>
    <div className="arc-copy">
      <Sparkle size={22} fill="currentColor" />
      <h2>{t('Until next time.', '下次见。')}</h2>
      <button onClick={backToTop}>{t('Back to top', '回到顶部')}<ArrowUp size={16} /></button>
    </div>
  </div>
}

export default function Gallery({ scrollArea }) {
  const { t } = useLanguage()
  const hero = useRef(null)
  const table = useRef(null)
  const { onTable, goTo } = useGalleryScroll(scrollArea, hero, table)
  const screen = useRef(null)
  const dialog = useRef(null)
  const [index, setIndex] = useState(0)
  const [playing, setPlaying] = useState(() => !reduced())
  const [visible, setVisible] = useState(false)
  const item = artworks[index]
  const title = t(item.title, item.cn)
  const pause = t('Pause slideshow', '暂停放映')
  const play = t('Start slideshow', '开始放映')
  const previous = t('Previous image', '上一张')
  const next = t('Next image', '下一张')
  const pageTitle = t('Gallery', '画廊')
  useEffect(() => { document.title = pageTitle + ' · ' + displayName }, [pageTitle])

  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting), { threshold: .25 })
    observer.observe(screen.current)
    return () => observer.disconnect()
  }, [])
  useEffect(() => {
    if (!playing || !visible) return
    const timer = setInterval(() => setIndex(current => wrap(current + 1)), 6500)
    return () => clearInterval(timer)
  }, [playing, visible])

  function select(i) {
    setPlaying(false)
    setIndex(wrap(i))
  }
  function handleKeys(event) {
    if (event.key === 'ArrowLeft') select(index - 1)
    if (event.key === 'ArrowRight') select(index + 1)
  }

  return <>
    <Hero hero={hero} />
    <CardTable active={onTable} table={table} />
    <section className="projection" aria-label={t('Slideshow', '幻灯放映')} onKeyDown={handleKeys}>
      <div className="projection-stage" ref={screen}>
        <button className="projected-frame" aria-label={t('View full image', '查看大图')}
          onClick={() => { setPlaying(false); dialog.current.showModal() }}>
          <img key={item.src} src={item.src} alt={title} />
          <span><Maximize2 size={17} /></span>
        </button>
        <div className="frame-notes">
          <div className="film-label">{t('Frame', '画面')} {number(index + 1)} <i /> {number(count)}</div>
          <div aria-live={playing ? 'off' : 'polite'} key={item.src}>
            <h2>{title}</h2>
            <p>{t(item.note, item.noteCn)}</p>
          </div>
          <div className="reel-controls">
            <button aria-label={previous} onClick={() => select(index - 1)}><ArrowLeft /></button>
            <button className="reel-play" aria-label={playing ? pause : play} onClick={() => setPlaying(!playing)}>
              {playing ? <Pause fill="currentColor" /> : <Play fill="currentColor" />}
            </button>
            <button aria-label={next} onClick={() => select(index + 1)}><ArrowRight /></button>
          </div>
        </div>
      </div>
      <Filmstrip index={index} select={select} />
      <dialog ref={dialog} className="full-frame" aria-label={title}
        onClick={event => { if (event.target === event.currentTarget) dialog.current.close() }}>
        <img src={item.src} alt={title} />
        <button aria-label={t('Close', '关闭')} onClick={() => dialog.current.close()}><X /></button>
        <button aria-label={previous} onClick={() => select(index - 1)}><ArrowLeft /></button>
        <button aria-label={next} onClick={() => select(index + 1)}><ArrowRight /></button>
      </dialog>
    </section>
    <Arc backToTop={() => goTo(0)} select={i => { select(i); goTo(2) }} />
  </>
}
