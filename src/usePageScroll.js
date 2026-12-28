import { createRef, useCallback, useLayoutEffect, useRef, useState } from 'react'
import { isReading } from './routes'

const clamp = value => Math.min(1, Math.max(0, value))

// The two landing screens move independently of the document below them.
// Only update the moving layers. Inherited progress variables would also
// invalidate every nested gradient, mask, icon and text node on every frame.
function landingMotion(scene, home, projects) {
  const deck = scene.querySelector('.deck')
  const backdrop = scene.querySelector('.backdrop')
  const haze = scene.querySelector('.haze')
  const cover = scene.querySelector('.cover')
  const orbit = scene.querySelector('.orbit')
  const intro = home.querySelector('.content')
  const welcome = projects.querySelector('.content')
  let lastProgress, lastEnter, wasStacked
  return (p, enter, stacked) => {
    if (lastEnter !== enter || wasStacked !== stacked) {
      const dock = stacked ? 0 : enter
      deck.style.setProperty('--enter', dock)
      backdrop.style.transform = `translate3d(0,${-100 * dock}%,0)`
      projects.style.translate = `0 ${-100 * dock}%`
      lastEnter = enter
    }
    if (lastProgress === p && wasStacked === stacked) return
    if (stacked && !wasStacked) {
      for (const el of [deck, home, projects, intro, welcome]) el.style.removeProperty('transform')
      intro.style.opacity = welcome.style.opacity = ''
    }
    wasStacked = stacked
    lastProgress = p
    const push = clamp((p - .1) / .8)
    haze.style.transform = `translate(${8 - 14 * push}%, ${-6 * p}%)`
    cover.style.transform = orbit.style.transform = `rotate(${-36 * push}deg)`
    if (stacked) return
    deck.style.transform = `translate3d(calc((var(--deck-end) - 70vw) * ${push}),0,0)`
    home.style.transform = `translate3d(${-100 * push}%,0,0)`
    projects.style.transform = `translate3d(${100 * (1 - push)}%,0,0)`
    intro.style.transform = `translate3d(0,${-100 * p}%,0)`
    welcome.style.transform = `translate3d(0,${100 * (1 - p)}%,0)`
    intro.style.opacity = 1 - .95 * p
    welcome.style.opacity = .05 + .95 * p
  }
}

// The first two pages snap. The blog has its own scroll area until a nav click.
export function usePageScroll(lang) {
  const [refs] = useState(() => ({
    root: createRef(), stage: createRef(), home: createRef(), projects: createRef(),
    disc: createRef(), rail: createRef(), header: createRef(), slot: createRef(), blog: createRef(),
  }))
  const [active, setActive] = useState(() => isReading() ? 2 : 0)
  const navigate = useRef(null)
  const goTo = useCallback(page => navigate.current(page), [])

  useLayoutEffect(() => {
    const scene = refs.stage.current
    const root = refs.root.current
    const home = refs.home.current
    const projects = refs.projects.current
    const disc = refs.disc.current
    const rail = refs.rail.current
    const journal = refs.blog.current
    const slot = refs.slot.current
    const reduced = matchMedia('(prefers-reduced-motion: reduce)')
    const moveLanding = landingMotion(scene, home, projects)
    let previousPage, previousStacked
    let stacked, height, current, frame, timer, displayed = 0, moving = false

    function render(progress) {
      displayed = progress
      const p = clamp(progress)
      const enter = stacked ? Number(slot.getBoundingClientRect().top <= 1) : clamp(progress - 1)
      const page = stacked
        ? enter ? 2 : Number(projects.getBoundingClientRect().top < innerHeight * .55)
        : enter === 1 ? 2 : Number(p >= .5)
      if (page !== previousPage || stacked !== previousStacked) {
        previousPage = page
        previousStacked = stacked
        setActive(page)
        home.inert = page === 2 || (!stacked && page !== 0)
        projects.inert = page === 2 || (!stacked && page !== 1)
        disc.inert = page === 2
        rail.inert = page === 2
        journal.inert = !stacked && page !== 2
      }
      moveLanding(p, enter, stacked)
    }

    function settle(page) {
      clearTimeout(timer)
      cancelAnimationFrame(frame)
      if (root.classList.contains('reading')) {
        journal.scrollTo({ top: 0, behavior: page === 2 && !reduced.matches ? 'smooth' : 'instant' })
        if (page === 2) return
      }
      if (stacked) {
        const top = [0, projects.offsetTop, slot.offsetTop][page]
        window.scrollTo({ top, behavior: reduced.matches ? 'instant' : 'smooth' })
        return
      }
      const start = displayed
      const distance = page - start
      const duration = reduced.matches ? 0 : 200 + 680 * Math.min(2, Math.abs(distance))
      const started = performance.now()
      moving = true
      function tick(now) {
        const t = duration ? clamp((now - started) / duration) : 1
        const progress = t === 1 ? page : start + distance * t * t * (3 - 2 * t)
        // The fixed stage already supplies all motion before the blog enters.
        if (progress > 1 || displayed > 1 || t === 1) {
          window.scrollTo(0, Math.round(progress * height))
        }
        render(progress)
        if (t < 1) frame = requestAnimationFrame(tick)
        else {
          current = page
          moving = false
        }
      }
      tick(started)
    }

    function onScroll() {
      if (moving) return
      const progress = Math.max(0, scrollY / height)
      if (stacked) return render(progress)
      clearTimeout(timer)
      if (current === 2) return
      const travel = (progress - current) * height
      if (Math.abs(travel) < 1) return render(current)
      if (Math.abs(travel) >= Math.min(height * .1, 80)) {
        return settle(current + Math.sign(travel))
      }
      if (!reduced.matches) render(progress)
      timer = setTimeout(() => settle(current), 145)
    }

    function measure() {
      cancelAnimationFrame(frame)
      clearTimeout(timer)
      moving = false
      stacked = getComputedStyle(scene).position !== 'fixed'
      height = scene.offsetHeight
      current = root.classList.contains('reading') ? 2 : Math.min(2, Math.round(Math.max(0, scrollY / height)))
      if (!stacked) {
        // Measure the stationary containers, so resizing halfway through a morph is safe.
        const box = disc.getBoundingClientRect()
        const bar = refs.header.current.getBoundingClientRect()
        const styles = getComputedStyle(scene)
        const navCenter = parseFloat(styles.getPropertyValue('--nav-height')) / 2
        const diameter = parseFloat(styles.getPropertyValue('--mini-size'))
        scene.style.setProperty('--dock-y', (navCenter - box.top - box.width / 2) + 'px')
        scene.style.setProperty('--dock-scale', diameter / box.width)
        scene.style.setProperty('--bar-y', bar.top + 'px')
        scene.style.setProperty('--nav-y', (navCenter - bar.top - bar.height / 2) + 'px')
        window.scrollTo(0, current * height)
      } else if (current === 2) {
        window.scrollTo(0, slot.offsetTop)
      }
      render(scrollY / height)
    }

    navigate.current = settle
    measure()
    window.addEventListener('scroll', onScroll)
    window.addEventListener('resize', measure)
    return () => {
      cancelAnimationFrame(frame)
      clearTimeout(timer)
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', measure)
    }
  }, [refs, lang])

  return { active, goTo, refs }
}
