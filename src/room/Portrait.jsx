import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { RefreshCw } from 'lucide-react'
import { loadModel } from '../companion/model'
import { useLanguage } from '../preferences'
import { animateRoom } from './motion'

export default function Portrait({ pose, repaint, reactTo }) {
  const { t } = useLanguage()
  const current = useRef(pose)
  const canvas = useRef(null)
  const [status, setStatus] = useState('loading')
  const [attempt, retry] = useState(0)
  useLayoutEffect(() => { current.current = pose })
  useEffect(() => {
    const controller = new AbortController()
    const { signal } = controller
    const target = canvas.current
    const observer = new ResizeObserver(([entry]) => {
      const pixels = Math.min(2048, Math.ceil(entry.contentRect.width * Math.max(1.5, devicePixelRatio)))
      if (pixels && target.width !== pixels) target.width = target.height = pixels
    })
    observer.observe(target)
    signal.addEventListener('abort', () => observer.disconnect(), { once: true })
    function fallback(error) {
      if (signal.aborted) return
      controller.abort()
      console.warn('Room animation unavailable', error)
      setStatus('still')
    }
    setStatus('loading')
    target.addEventListener('webglcontextlost', fallback, { signal })
    loadModel(target, signal, 'room').then(model => {
      if (signal.aborted) return model.dispose()
      signal.addEventListener('abort', model.dispose, { once: true })
      repaint.current = animateRoom(target, model, signal, current)
      setStatus('ready')
    }).catch(fallback)
    return () => {
      controller.abort()
      repaint.current = null
    }
  }, [attempt, repaint])

  const wing = pose.action === 'wing'
  return <>
    <div className="room-portrait" data-status={status}>
      {status !== 'ready' && <img className="room-still" src="./room/rest.webp" alt="" />}
      <canvas key={attempt} ref={canvas} width="1280" height="1280" aria-hidden="true" hidden={status !== 'ready'} />
      {pose.reading && <img className="room-book" src="./room/book.webp" alt="" />}
      <button className="touch-hair" aria-label={t('Pat her head', '摸摸头')} onClick={() => reactTo('head')} />
      <button className="touch-face" aria-label={t('Poke her cheek', '戳脸颊')} onClick={() => reactTo('face')} />
      {['left', 'right'].map(side => <button key={side} className={'touch-wing ' + side}
        aria-label={side === 'left' ? t('Touch left wing', '点左翅膀') : t('Touch right wing', '点右翅膀')}
        onClick={() => reactTo('wing')} />)}
      {pose.action === 'nap' && <span className="room-zzz">z Z Z</span>}
      {wing &&
        <div key={pose.started} className="room-burst" aria-hidden="true">
          {Array.from({ length: 10 }, (_, i) => <i key={i} style={{ '--i': i }}>✦</i>)}
        </div>}
    </div>
    {status === 'still' && <button className="room-retry" onClick={() => retry(attempt + 1)}>
      <RefreshCw size={15} />{t('Still portrait · Retry Live2D', '当前为静态立绘，点此重试 Live2D')}
    </button>}
  </>
}
