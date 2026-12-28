import { useEffect, useState } from 'react'
import { BookOpen, Check, Flower2, Headphones, Pause, Play, RotateCcw, Timer } from 'lucide-react'
import { useLanguage } from '../preferences'
import { dresses, secondsLeft, sessionLength } from './scene'

const expressions = [
  ['wink', '◠ ‿ ◕', 'Wink', '眨眼'],
  ['smile', '◠ ᴗ ◠', 'Smile', '微笑'],
  ['surprise', '◉ ᴏ ◉', 'Surprise', '惊讶'],
  ['face', '˶ᵔ ᵕ ᵔ˶', 'Shy', '害羞'],
  ['think', '◔ ‿ ◔', 'Thinking', '思考'],
  ['nap', '– ᴗ –', 'Nap', '打盹'],
]

export function Expressions({ choose }) {
  const { t } = useLanguage()
  return <div className="room-expressions">
    {expressions.map(([id, face, en, cn]) => <button key={id} onClick={() => choose(id)}>
      <span aria-hidden="true">{face}</span>{t(en, cn)}
    </button>)}
  </div>
}

export function Closet({ outfit, change }) {
  const { t } = useLanguage()
  return <>
    <div className="room-swatches">
      {Object.entries(dresses).map(([key, { label, color }]) =>
        <button key={key} style={{ backgroundColor: color }} aria-label={t(...label)} title={t(...label)}
          aria-pressed={outfit.dress === key} onClick={() => change({ dress: key })}>
          {outfit.dress === key && <Check size={18} />}</button>)}
    </div>
    <button className="room-option" aria-pressed={outfit.flower} onClick={() => change({ flower: !outfit.flower })}>
      <Flower2 />{t('Flower pin', '白花发饰')}</button>
    <button className="room-option" aria-pressed={outfit.lace} onClick={() => change({ lace: !outfit.lace })}>
      <span aria-hidden="true">✧</span>{t('Gold lace', '金色蕾丝')}</button>
  </>
}

const initial = { remaining: sessionLength }
export function useFocus(onDone) {
  const [timer, setTimer] = useState(initial)
  const [now, setNow] = useState(Date.now)
  const left = secondsLeft(timer, now)
  useEffect(() => {
    if (!timer.end) return
    const update = () => setNow(Date.now())
    const interval = setInterval(update, 500)
    document.addEventListener('visibilitychange', update)
    return () => {
      clearInterval(interval)
      document.removeEventListener('visibilitychange', update)
    }
  }, [timer.end])
  useEffect(() => {
    if (left === 0 && timer.end) {
      setTimer(initial)
      onDone()
    }
  }, [timer.end, left, onDone])
  function toggle() {
    const time = Date.now()
    setNow(time)
    const remaining = secondsLeft(timer, time)
    if (timer.end && !remaining) return
    setTimer(timer.end ? { remaining } : { end: time + remaining * 1000 })
  }
  return { toggle, reset: () => setTimer(initial), running: Boolean(timer.end),
    active: timer !== initial, clock: [Math.floor(left / 60), left % 60].map(n => String(n).padStart(2, '0')).join(':') }
}

export function Company({ reading, toggleBook, playing, focus, reactTo }) {
  const { t } = useLanguage()
  return <>
    <button className="room-option" aria-pressed={reading} onClick={toggleBook}>
      <BookOpen />{t('Read together', '一起读书')}</button>
    <div className="room-clock">
      <Timer size={16} />{focus.clock}
      <button aria-label={focus.running ? t('Pause timer', '暂停计时') : t('Start timer', '开始计时')} onClick={() => {
        if (!focus.running) reactTo('focus')
        focus.toggle()
      }}>{focus.running ? <Pause /> : <Play />}</button>
      <button aria-label={t('Reset timer', '重置计时')} onClick={focus.reset}><RotateCcw /></button>
    </div>
    <p><Headphones size={14} /> {playing ? t('Listening with you', '正在和你一起听歌') :
      t('Use the record above to play your own music.', '点右上角的唱片，选一首本地音乐一起听。')}</p>
  </>
}
