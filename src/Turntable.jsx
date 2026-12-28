import { useEffect, useState } from 'react'
import { Moon, Sun } from 'lucide-react'
import { useLanguage } from './preferences'
import Player from './Player'

const localTime = new Intl.DateTimeFormat('en-US', {
  timeZone: 'Asia/Shanghai', hour: 'numeric', minute: '2-digit', hour12: true,
})

function Clock() {
  const [now, setNow] = useState(new Date())
  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 10000)
    return () => clearInterval(id)
  }, [])
  return <time dateTime={now.toISOString()} title="Shenzhen · UTC+8">
    {localTime.format(now).toLowerCase()}
  </time>
}

export default function Turntable({ ref, night, setNight, compact, playing, setPlaying }) {
  const { t } = useLanguage()
  const [paused, setPaused] = useState(false)
  return (
    <div ref={ref} className={'turntable' + (paused ? ' paused' : '')}>
      <div className="orbit" />
      <div className="vinyl">
        <div className="cover"><img src="./cover.jpg" alt="" draggable="false" /></div>
        <Clock />
      </div>
      <i className="rim-dot" /><i className="rim-dot" /><i className="rim-dot" />
      <button className="theme" aria-label={night ? t('Switch to day mode', '切换到白天模式') : t('Switch to night mode', '切换到黑夜模式')} onClick={() => setNight(!night)}>
        {night ? <Sun /> : <Moon />}
      </button>
      <i className="spark s1" /><i className="spark s2" />
      <i className="spark s3" /><i className="spark s4" />
      <Player setPaused={setPaused} compact={compact} playing={playing} setPlaying={setPlaying} />
    </div>
  )
}
