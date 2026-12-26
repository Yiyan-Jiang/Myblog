import { useLanguage } from './preferences'
import { useEffect, useState } from 'react'
import {
  ArrowDown, ArrowUp, Cloud, CloudDrizzle, CloudFog, CloudLightning, CloudRain,
  CloudSnow, Cloudy, Moon, Sun, CloudAlert,
} from 'lucide-react'

const forecast = 'https://api.open-meteo.com/v1/forecast?latitude=22.5431&longitude=114.0579'
  + '&current=temperature_2m,weather_code,is_day&daily=temperature_2m_max,temperature_2m_min'
  + '&timezone=Asia%2FShanghai&forecast_days=1'

function condition(code, t) {
  if (code === 0) return [t('Clear', '晴'), null]
  if (code <= 2) return [t('Partly cloudy', '多云'), Cloud]
  if (code === 3) return [t('Overcast', '阴'), Cloudy]
  if (code <= 48) return [t('Fog', '雾'), CloudFog]
  if (code <= 57) return [t('Drizzle', '毛毛雨'), CloudDrizzle]
  if (code <= 67 || (code >= 80 && code <= 82)) return [t('Rain', '雨'), CloudRain]
  if (code <= 86) return [t('Snow', '雪'), CloudSnow]
  return [t('Thunderstorm', '雷暴'), CloudLightning]
}

export default function Weather() {
  const { t } = useLanguage()
  const [data, setData] = useState(null)
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    let controller
    async function refresh() {
      controller = new AbortController()
      const timeout = setTimeout(() => controller.abort(), 10000)
      try {
        const response = await fetch(forecast, { signal: controller.signal })
        if (!response.ok) throw new Error('Open-Meteo HTTP ' + response.status)
        const { current, daily } = await response.json()
        const temperatures = [current.temperature_2m, daily.temperature_2m_max[0], daily.temperature_2m_min[0]]
        if (!temperatures.every(Number.isFinite)) throw new Error('Weather data incomplete')
        const [temp, high, low] = temperatures.map(Math.round)
        setData({ temp, high, low, day: current.is_day, code: current.weather_code })
        setFailed(false)
      } catch {
        setFailed(true)
      } finally {
        clearTimeout(timeout)
      }
    }
    refresh()
    const id = setInterval(refresh, 15 * 60 * 1000)
    return () => { clearInterval(id); controller.abort() }
  }, [])

  const [description, Icon] = data ? condition(data.code, t) : ['', CloudAlert]
  const Sky = data?.day ? Sun : Moon
  return <a className="weather" href="https://open-meteo.com/" target="_blank" rel="noreferrer"
    title={t('Weather data by Open-Meteo', '天气数据来自 Open-Meteo')} aria-label={t('Shenzhen weather by Open-Meteo', '深圳天气 · Open-Meteo')}>
    {data ? <>
      <span className="sky">
        {data.code <= 3 && <Sky className={Icon ? 'behind' : ''} />}
        {Icon && <Icon className="cloud" />}
      </span>
      <strong>{data.temp}°C</strong>
      <span className="forecast">
        <span>{t('Shenzhen', '深圳')} · {failed ? t('Last update', '上次更新') : description}</span>
        <span><ArrowUp />{data.high}° <ArrowDown />{data.low}°</span>
      </span>
    </> : <>
      {failed ? <CloudAlert /> : <Cloud />}
      {failed ? t('Shenzhen · Weather unavailable', '深圳 · 暂时无法获取天气') : t('Shenzhen · Loading weather…', '深圳 · 获取天气中…')}
    </>}
  </a>
}
