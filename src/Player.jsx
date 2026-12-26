import { useEffect, useRef, useState } from 'react'
import { useLanguage } from './preferences'
import { createPortal } from 'react-dom'
import { ArrowUpRight, AudioLines, ListMusic, Pause, Play, Plus, SkipBack, SkipForward, Volume2, VolumeX, X } from 'lucide-react'

const bundled = import.meta.glob('./music/*.{mp3,m4a,ogg,wav,aac,flac,opus,MP3,M4A,OGG,WAV,AAC,FLAC,OPUS}', {
  eager: true, query: '?url', import: 'default',
})
const library = Object.entries(bundled).map(([file, url]) => ({
  title: file.split('/').pop().replace(/\.[^.]+$/, ''), url,
}))

function clock(seconds) {
  return Math.floor(seconds / 60) + ':' + String(Math.floor(seconds % 60)).padStart(2, '0')
}

export default function Player({ setPaused, compact }) {
  const { t } = useLanguage()
  const audio = useRef(null)
  const picker = useRef(null)
  const panel = useRef(null)
  const trigger = useRef(null)
  const localUrls = useRef([])
  const [tracks, setTracks] = useState(library)
  const [index, setIndex] = useState(0)
  const [playing, setPlaying] = useState(false)
  const [open, setOpen] = useState(false)
  const [muted, setMuted] = useState(false)
  const [position, setPosition] = useState(0)
  const [duration, setDuration] = useState(0)
  const [error, setError] = useState('')
  const track = tracks[index]
  const action = !track ? t('Choose music', '选择音乐') : playing ? t('Pause', '暂停') : t('Play', '播放')

  const message = error === 'blocked' ? t('Press play to listen', '点击播放开始收听')
    : error ? t('Audio unavailable · choose another file', '音频不可用，请选择其他文件') : ''

  useEffect(() => {
    if (compact) setOpen(false)
  }, [compact])

  function play() {
    setError('')
    audio.current.play().catch(e => {
      if (e.name === 'NotAllowedError') setError('blocked')
      else if (e.name !== 'AbortError') setError('unavailable')
    })
  }
  useEffect(() => {
    if (track) {
      setDuration(0)
      setPosition(0)
      play()
    }
  }, [track])
  useEffect(() => {
    const urls = localUrls.current
    return () => urls.forEach(url => URL.revokeObjectURL(url))
  }, [])
  useEffect(() => {
    if (!open) return
    function outside(event) {
      if (!panel.current?.contains(event.target) && !trigger.current?.contains(event.target)) setOpen(false)
    }
    function escape(event) {
      if (event.key === 'Escape') {
        setOpen(false)
        trigger.current.focus()
      }
    }
    document.addEventListener('pointerdown', outside)
    document.addEventListener('keydown', escape)
    return () => {
      document.removeEventListener('pointerdown', outside)
      document.removeEventListener('keydown', escape)
    }
  }, [open])

  function select(i) {
    if (!tracks.length) return
    const next = (i + tracks.length) % tracks.length
    if (next === index) {
      audio.current.currentTime = 0
      play()
    } else setIndex(next)
  }
  function toggle() {
    if (!track) return picker.current.click()
    if (audio.current.paused) play()
    else {
      audio.current.pause()
      setPaused(true)
    }
  }
  function addFiles(event) {
    const added = Array.from(event.target.files, file => {
      const url = URL.createObjectURL(file)
      localUrls.current.push(url)
      return { title: file.name.replace(/\.[^.]+$/, ''), url }
    })
    if (!added.length) return
    setTracks([...tracks, ...added])
    setIndex(tracks.length)
    setOpen(false)
    event.target.value = ''
  }

  return (
    <section aria-label={t('Music player', '音乐播放器')}>
      {compact && createPortal(
        <button className="mini-disc" aria-label={action} onClick={toggle}
          title={message || (track ? action + ' · ' + track.title : t('Add local music', '添加本地音乐'))}>
          {playing ? <Pause fill="currentColor" /> : <Play fill="currentColor" />}
        </button>, document.body
      )}
      <input ref={picker} type="file" accept="audio/*" multiple hidden onChange={addFiles} />
      <audio ref={audio} src={track?.url} muted={muted} preload="metadata"
        onLoadedMetadata={e => setDuration(e.target.duration || 0)}
        onTimeUpdate={e => setPosition(e.target.currentTime)}
        onPlaying={() => { setPlaying(true); setPaused(false); setError('') }}
        onPause={() => setPlaying(false)}
        onEnded={() => select(index + 1)}
        onError={() => setError('unavailable')}
      />
      {open && <div className="playlist" ref={panel}>
        <div className="playlist-head">{t('Playlist', '播放列表')}
          <button className="volume" aria-label={muted ? t('Unmute', '取消静音') : t('Mute', '静音')} onClick={() => setMuted(!muted)}>
            {muted ? <VolumeX size={20} /> : <Volume2 size={20} />}
          </button>
          <button aria-label={t('Close playlist', '关闭播放列表')} onClick={() => setOpen(false)}><X size={19} /></button>
        </div>
        <div className="tracks">
          {!tracks.length && <p>{t('No audio added yet.', '还没有添加音乐。')}</p>}
          {tracks.map((item, i) =>
            <button key={item.url} aria-current={i === index} onClick={() => { select(i); setOpen(false) }}>
              {i === index ? <AudioLines size={17} /> : String(i + 1).padStart(2, '0')}
              <span>{item.title}</span>
            </button>
          )}
        </div>
        <button className="add" onClick={() => picker.current.click()}><Plus size={17} /> {t('Add local music', '添加本地音乐')}</button>
      </div>}
      <div className="player">
        <button disabled={!track} aria-label={t('Previous track', '上一首')} onClick={() => select(index - 1)}><SkipBack fill="currentColor" /></button>
        <button className="play" title={action} aria-label={action} onClick={toggle}>
          {playing ? <Pause fill="currentColor" /> : <Play fill="currentColor" />}
        </button>
        <button disabled={!track} aria-label={t('Next track', '下一首')} onClick={() => select(index + 1)}><SkipForward fill="currentColor" /></button>
        <div className="timeline" title={clock(position) + ' / ' + clock(duration)}>
          <input type="range" aria-label={t('Seek', '播放进度')} min="0" max={duration} step="0.1" value={position} disabled={!duration}
            style={{ '--progress': (duration ? position / duration * 100 : 0) + '%' }}
            onChange={e => { audio.current.currentTime = +e.target.value; setPosition(+e.target.value) }} />
        </div>
        <button ref={trigger} aria-label={t('Playlist', '播放列表')} aria-expanded={open} onClick={() => setOpen(!open)}><ListMusic /></button>
      </div>
      {track ? (
        <div className="caption" aria-live="polite">
          <strong title={track.title}>{track.title}</strong>
          <span className="title">{message || (clock(position) + ' / ' + clock(duration))}</span>
        </div>
      ) : (
        <a className="caption" href="https://www.bilibili.com/video/BV1CdsueXEmp/" target="_blank" rel="noreferrer">
          <strong>Lonely Dreaming Girl</strong>
          <span>Tamaonsen · {t('View on Bilibili', '前往哔哩哔哩')} <ArrowUpRight /></span>
        </a>
      )}
    </section>
  )
}
