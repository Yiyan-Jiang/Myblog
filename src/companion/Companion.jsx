import { useEffect, useRef, useState } from 'react'
import { Minus } from 'lucide-react'
import { useLanguage, usePreference } from '../preferences'
import './companion.css'

const portrait = './daiyousei/rest.webp'

function Fairy() {
  const canvas = useRef(null)
  const greet = useRef(null)
  const [status, setStatus] = useState('loading')
  const { t } = useLanguage()

  useEffect(() => {
    const controller = new AbortController()
    const { signal } = controller
    const target = canvas.current
    function fallback(error) {
      if (signal.aborted) return
      console.warn('Daiyousei is using the still portrait.', error)
      controller.abort()
      setStatus('still')
    }
    async function start() {
      const [{ loadModel }, { animate }] = await Promise.all([import('./model'), import('./motion')])
      if (signal.aborted) return
      const model = await loadModel(target, signal)
      signal.addEventListener('abort', model.dispose, { once: true })
      greet.current = animate(target, model, signal)
      setStatus('ready')
    }
    target.addEventListener('webglcontextlost', fallback, { signal })
    start().catch(fallback)
    return () => controller.abort()
  }, [])

  const ready = status === 'ready'
  const label = ready ? t('Say hi to Daiyousei', '和大妖精打招呼') : t('Daiyousei', '大妖精')
  return <button className="fairy-portrait" disabled={!ready} onClick={() => greet.current?.()}
    aria-label={label} title={label} data-status={status}>
    {!ready && <img src={portrait} alt="" />}
    <canvas ref={canvas} width="400" height="400" hidden={!ready} aria-hidden="true" />
  </button>
}

export default function Companion() {
  const { t } = useLanguage()
  const [compact, setCompact] = useState(() => matchMedia('(max-width: 1000px)').matches)
  const [desktopOpen, setDesktopOpen] = usePreference('yiyan.fairy', true)
  const [mobileOpen, setMobileOpen] = useState(false)
  const open = compact ? mobileOpen : desktopOpen
  const toggle = compact ? setMobileOpen : setDesktopOpen
  const label = open ? t('Minimize Daiyousei', '收起大妖精') : t('Show Daiyousei', '展开大妖精')

  useEffect(() => {
    const media = matchMedia('(max-width: 1000px)')
    const change = () => setCompact(media.matches)
    media.addEventListener('change', change)
    return () => media.removeEventListener('change', change)
  }, [])

  return <div className="companion" data-open={open}>
    {open && <Fairy />}
    <button className="fairy-toggle" aria-label={label} title={label}
      aria-expanded={open} onClick={() => toggle(!open)}>
      {open ? <Minus size={16} /> : <img src={portrait} alt="" />}
    </button>
  </div>
}
