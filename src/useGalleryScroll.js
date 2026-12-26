import { useEffect, useRef, useState } from 'react'

// The cover, card table, and projector share a viewport. Below the projector
// the filmstrip and closing arc can scroll without another snap point.
export default function useGalleryScroll(scrollArea, hero, table) {
  const [onTable, setOnTable] = useState(false)
  const go = useRef(null)
  // The parent attaches its scroll ref after the child layout effects run.
  useEffect(() => {
    const panel = hero.current
    const scene = table.current
    const area = scrollArea.current
    const media = matchMedia('(prefers-reduced-motion: reduce)')
    let height = panel.offsetHeight
    let page = Math.min(2, Math.round(area.scrollTop / height))
    let frame, timer, touching = false
    const threshold = () => Math.min(height * .1, 80)

    function update() {
      const y = media.matches ? 0 : Math.min(area.scrollTop, height)
      panel.style.setProperty('--drift', y + 'px')
      const depth = media.matches ? 0 : Math.max(-1, Math.min(1, area.scrollTop / height - 1))
      scene.style.setProperty('--depth', depth)
    }

    function settle(destination) {
      clearTimeout(timer)
      cancelAnimationFrame(frame)
      page = destination
      const start = area.scrollTop
      const distance = page * height - start
      const duration = media.matches || Math.abs(distance) < 1 ? 0 : Math.abs(distance) < 85 ? 180 : 510
      const started = performance.now()
      let triggered = false
      function tick(now) {
        const t = duration ? Math.min(1, (now - started) / duration) : 1
        const top = start + distance * t * t * (3 - 2 * t)
        area.scrollTop = top
        // Start the kick while the last stretch of the scroll is braking.
        if (page === 1 && !triggered && Math.abs(height - top) < height * .12) {
          triggered = true
          setOnTable(true)
        }
        frame = t < 1 ? requestAnimationFrame(tick) : null
        if (!frame && page !== 1) setOnTable(false)
      }
      frame = requestAnimationFrame(tick)
    }

    function onScroll() {
      update()
      if (frame) return
      clearTimeout(timer)
      const top = area.scrollTop
      const nearest = Math.min(2, Math.max(0, Math.round(top / height)))
      if (top >= 2 * height || Math.abs(top - nearest * height) < 1) {
        page = nearest
        setOnTable(page === 1)
        return
      }
      if (touching) return
      const travel = top - page * height
      if (Math.abs(travel) >= threshold()) settle(page + Math.sign(travel))
      else timer = setTimeout(() => settle(page), 145)
    }

    function wheel(event) {
      if (event.ctrlKey || !event.deltaY) return
      if (frame) return event.preventDefault()
      if (area.scrollTop > 2 * height || (page === 2 && event.deltaY > 0)) return
      const delta = event.deltaY * (event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? height : 1)
      if (Math.abs(delta) >= threshold()) {
        event.preventDefault()
        settle(Math.max(0, page + Math.sign(delta)))
      }
    }
    function touchStart() {
      clearTimeout(timer)
      touching = true
    }
    function touchEnd() {
      touching = false
      onScroll()
    }
    function resize() {
      const previous = height
      height = panel.offsetHeight
      update()
      if (previous !== height && area.scrollTop <= previous * 2 + 1) {
        cancelAnimationFrame(frame)
        frame = null
        area.scrollTop = page * height
        setOnTable(page === 1)
      }
    }
    go.current = settle
    const observer = new ResizeObserver(resize)
    observer.observe(panel)
    onScroll()
    area.addEventListener('scroll', onScroll, { passive: true })
    area.addEventListener('wheel', wheel, { passive: false })
    area.addEventListener('touchstart', touchStart, { passive: true })
    area.addEventListener('touchend', touchEnd, { passive: true })
    area.addEventListener('touchcancel', touchEnd, { passive: true })
    media.addEventListener('change', update)
    return () => {
      observer.disconnect()
      cancelAnimationFrame(frame)
      clearTimeout(timer)
      area.removeEventListener('scroll', onScroll)
      area.removeEventListener('wheel', wheel)
      area.removeEventListener('touchstart', touchStart)
      area.removeEventListener('touchend', touchEnd)
      area.removeEventListener('touchcancel', touchEnd)
      media.removeEventListener('change', update)
    }
  }, [scrollArea, hero, table])
  return { onTable, goTo: page => go.current(page) }
}
