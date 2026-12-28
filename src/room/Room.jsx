import { useEffect, useRef, useState } from 'react'
import { BookOpen, Camera, ChevronDown, ChevronLeft, ChevronRight, ChevronUp, Clock3, Feather,
  Leaf, Moon, Smile, Shirt, Sun, Sunset, Waves, X } from 'lucide-react'
import { useLanguage, usePreference } from '../preferences'
import { lines, localScene, scenes } from './scene'
import { savePhoto } from './photo'
import Portrait from './Portrait'
import { Closet, Company, Expressions, useFocus } from './Activities'
import './room.css'

const sceneIcons = { auto: Clock3, cottage: Sun, sunset: Sunset, night: Moon, shore: Waves }
const tools = [
  ['expressions', Smile, 'Expressions', '表情'],
  ['closet', Shirt, 'Wardrobe', '换装'],
  ['company', BookOpen, 'Company', '陪伴'],
  ['photo', Camera, 'Take photo', '拍照'],
]
const conversations = ['wink', 'hello', 'think', 'cloud', 'secret']

export default function Room({ playing }) {
  const { t } = useLanguage()
  const stage = useRef(null)
  const repaint = useRef(null)
  const [slot, setSlot] = usePreference('yiyan.room.scene', 'auto')
  const [outfit, setOutfit] = usePreference('yiyan.room.style', { dress: 'blue', flower: false, lace: false })
  const [date, setDate] = useState(() => new Date())
  const scene = slot === 'auto' ? localScene(date.getHours()) : slot
  const Icon = sceneIcons[scene]
  const [reply, setReply] = useState(() => ({ action: scene, started: performance.now() }))
  const [panel, setPanel] = useState('')
  const [collapsed, setCollapsed] = useState(false)
  const [reading, setReading] = useState(false)
  const [notice, setNotice] = useState('')
  const [quiet, setQuiet] = useState(false)
  const next = useRef(0)
  const lastPlaying = useRef(playing)
  const focus = useFocus(() => say('done'))

  function say(action) {
    setReply({ action, started: performance.now() })
  }
  function talk() {
    say(conversations[next.current++ % conversations.length])
  }
  function togglePanel(id) {
    setPanel(panel === id ? '' : id)
  }
  useEffect(() => {
    const id = setInterval(() => setDate(new Date()), 15000)
    return () => clearInterval(id)
  }, [])
  const title = t('Misty Lake · Live2D', '雾之湖 · Live2D')
  useEffect(() => {
    const old = document.title
    document.title = title
    return () => { document.title = old }
  }, [title])
  useEffect(() => { say(scene) }, [scene])
  useEffect(() => {
    if (playing && !lastPlaying.current) say('music')
    lastPlaying.current = playing
  }, [playing])
  useEffect(() => {
    if (reading || playing || focus.running || reply.action === 'nap') return
    let timer
    function reset() {
      clearTimeout(timer)
      timer = setTimeout(() => say('nap'), 75000)
    }
    reset()
    window.addEventListener('pointermove', reset)
    window.addEventListener('keydown', reset)
    return () => {
      clearTimeout(timer)
      window.removeEventListener('pointermove', reset)
      window.removeEventListener('keydown', reset)
    }
  }, [reading, playing, focus.running, reply])
  useEffect(() => {
    function close(e) {
      if (e.key === 'Escape') {
        setPanel('')
        setQuiet(false)
      }
    }
    window.addEventListener('keydown', close)
    return () => window.removeEventListener('keydown', close)
  }, [])
  useEffect(() => {
    if (!notice) return
    const timer = setTimeout(() => setNotice(''), 2700)
    return () => clearTimeout(timer)
  }, [notice])

  async function photograph() {
    setPanel('')
    try {
      await savePhoto(stage.current, repaint.current)
      setNotice('photo')
    } catch {
      setNotice('error')
    }
  }

  const tool = tools.find(([id]) => id === panel)
  const showScene = panel === 'scene'
  return <div ref={stage} className="lake-room" data-scene={scene} data-quiet={quiet}
    onPointerDown={e => {
      if (e.target.closest('.room-tools, .room-place, .room-menu')) return
      setPanel('')
    }}>
    <img className="room-view" alt="" draggable="false"
      src={scene === 'shore' ? './gallery/shore.webp' : './room/' + scene + '.webp'}
      srcSet={scene === 'shore' ? undefined : './room/' + scene + '.webp 1672w, ./room/' + scene + '-hd.webp 3344w'}
      sizes="max(100vw, calc((100dvh - 64px) * 1.777))" />
    <div className="room-dust" aria-hidden="true">
      {Array.from({ length: 26 }, (_, i) => <i key={i} style={{ left: (i * 61 % 99) + '%', top: (i * 37 % 100) + '%', animationDelay: -i * .73 + 's' }} />)}
    </div>
    <Portrait pose={{ ...reply, ...outfit, reading, playing }} reactTo={say} repaint={repaint} />
    <div className="room-place">
      <button className="room-location" aria-expanded={showScene} onClick={() => togglePanel('scene')}>
        <Icon /><span>{t('Misty Lake', '雾之湖')}<small>{scene === 'shore' ? t('Lakeside', '湖畔') : t(...scenes[scene])} · {date.toTimeString().slice(0, 5)}</small></span><ChevronDown size={16} />
      </button>
      {showScene && <div className="room-menu scene-menu">
        {Object.entries(scenes).map(([key, name]) => {
          const Item = sceneIcons[key]
          return <button key={key} className="room-option" aria-pressed={slot === key} onClick={() => {
            setSlot(key)
            setPanel('')
          }}><Item />{t(...name)}</button>
        })}
      </div>}
      {focus.active && <button className="focus-badge" onClick={() => { setCollapsed(false); togglePanel('company') }}>
        <Clock3 size={15} />{focus.clock}</button>}
    </div>
    <div className="room-tools" data-fold={collapsed}>
      <button className="room-fold" aria-label={collapsed ? t('Show tools', '展开互动') : t('Hide tools', '收起互动')}
        aria-expanded={!collapsed} onClick={() => { setPanel(''); setCollapsed(!collapsed) }}>
        {collapsed ? <ChevronLeft /> : <ChevronRight />}
      </button>
      {!collapsed && tools.map(([id, Glyph, en, cn]) => <button className="room-tool" key={id}
        aria-label={t(en, cn)} title={t(en, cn)} aria-expanded={id === 'photo' ? undefined : panel === id}
        onClick={() => id === 'photo' ? photograph() : togglePanel(id)}>
        <Glyph /><span>{t(en, cn)}</span>
      </button>)}
    </div>
    {tool && <div className="room-menu activity-menu">
      <div className="room-menu-title">{t(tool[2], tool[3])}
        <button aria-label={t('Close', '关闭')} onClick={() => togglePanel(panel)}><X size={17} /></button>
      </div>
      {panel === 'expressions' && <Expressions choose={action => { say(action); setPanel('') }} />}
      {panel === 'closet' && <Closet outfit={outfit} change={patch => { setOutfit({ ...outfit, ...patch }); say('outfit') }} />}
      {panel === 'company' && <Company reading={reading} toggleBook={() => {
        setReading(!reading)
        say(reading ? scene : 'book')
        setPanel('')
      }} playing={playing} focus={focus} reactTo={say} />}
    </div>}
    <button className="room-dialogue" onClick={talk} hidden={quiet}>
      <strong><Feather size={18} />{t('Daiyousei', '大妖精')}<span>✦</span></strong>
      <span className="room-words" aria-live="polite" key={reply.started}>{t(...lines[reply.action])}</span>
      <ChevronDown className="room-next" size={21} />
    </button>
    <button className="room-hide" aria-label={quiet ? t('Show dialogue', '显示对话') : t('Hide dialogue', '隐藏对话')}
      onClick={() => setQuiet(!quiet)}>{quiet ? <ChevronUp /> : <ChevronDown />}</button>
    {notice && <div className="room-notice" role="status"><Leaf size={16} />
      {notice === 'photo' ? t('Photo saved as PNG', '照片已保存为 PNG') : t('Photo unavailable. Try again.', '照片生成失败，请重试。')}</div>}
  </div>
}
