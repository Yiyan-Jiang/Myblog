import { useState } from 'react'
import { ArrowUpRight, Library } from 'lucide-react'
import { useLanguage } from './preferences'
import picks from '../picks.json'
import './picks.css'

export default function Picks() {
  const { t } = useLanguage()
  const [filter, setFilter] = useState('all')
  const categories = [
    ['all', t('All', '全部')],
    ['paper', t('Papers', '论文')],
    ['repo', 'GitHub'],
  ]
  const visible = picks.filter(item => filter === 'all' || filter === item.type)

  return <section className="picks" aria-labelledby="picks-title">
    <div className="picks-header">
      <h3 id="picks-title"><Library size={21} />{t('Picks', '推荐分享')}</h3>
      <div role="group" aria-label={t('Filter picks', '筛选推荐')}>
        {categories.map(([id, label]) => <button key={id} aria-pressed={id === filter}
          onClick={() => setFilter(id)}>{label}</button>)}
      </div>
    </div>
    <div className="friends">
      {visible.map(item => <a className="friend pick" key={item.url} href={item.url}
        target="_blank" rel="noreferrer" title={t(item.note, item.noteCn)}>
        <img src={item.cover} alt="" loading="lazy" />
        <span>
          <strong>{item.title}</strong>
          <small>{item.type === 'paper' ? t(item.label, item.labelCn) : 'GitHub'} · {item.author}</small>
        </span>
        <ArrowUpRight size={20} />
      </a>)}
    </div>
  </section>
}
