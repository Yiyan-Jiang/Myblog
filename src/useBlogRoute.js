import { useLayoutEffect, useState } from 'react'

import { home, blogHome, inGallery, inLive, isReading } from './routes'

const pathOf = url => url.pathname.replace(/\/$/, '') + url.search

function readRoute() {
  if (inLive()) return { view: 'live2d', top: 0 }
  if (inGallery()) return { view: 'gallery', top: history.state?.top || 0 }
  const [view = 'home', slug] = location.pathname.slice(blogHome.length).split('/').filter(Boolean)
  const query = new URLSearchParams(location.search).get('q') || ''
  const search = view === 'search' ? query : ''
  const projectQuery = view === 'projects' ? query : ''
  let post
  try { post = slug && decodeURIComponent(slug) }
  catch { /* Malformed links use the missing post view. */ }
  return { view, post, search, projectQuery, from: history.state?.from, top: history.state?.top || 0 }
}

// Keep the two landing screens on their existing scroll controller. Blog history
// records the inner reading position independently of the outer window.
export function useBlogRoute(blog, active, goTo) {
  const [route, setRoute] = useState(readRoute)
  useLayoutEffect(() => {
    const previous = history.scrollRestoration
    history.scrollRestoration = 'manual'
    function restore() {
      setRoute(readRoute())
      if (isReading() && active !== 2) goTo(2)
      if (!isReading() && active === 2) goTo(history.state?.page || 0)
    }
    window.addEventListener('popstate', restore)
    return () => {
      window.removeEventListener('popstate', restore)
      history.scrollRestoration = previous
    }
  }, [active, goTo])

  useLayoutEffect(() => {
    if (active === 2 && !isReading()) history.replaceState({}, '', blogHome)
  }, [active])

  useLayoutEffect(() => {
    blog.current.scrollTop = route.top
    if (route.view === 'post') blog.current.querySelector('.reader')?.focus({ preventScroll: true })
  }, [blog, route])

  function visit(path, replace = false) {
    const from = pathOf(location)
    if (path === from) {
      blog.current.scrollTop = 0
      return
    }
    if (!replace) history.replaceState({ ...history.state, page: active, top: blog.current.scrollTop }, '')
    const state = path.startsWith(blogHome + '/post/') ? { from } : {}
    history[replace ? 'replaceState' : 'pushState'](state, '', path)
    setRoute(readRoute())
    if (active !== 2) goTo(2)
  }

  function follow(event) {
    if (event.button || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
    event.preventDefault()
    const path = pathOf(event.currentTarget)
    if (path === route.from) history.back()
    else visit(path)
  }

  function navigate(page) {
    if (active === 2 && page === 2) return visit(blogHome)
    if (active === 2) {
      history.replaceState({ ...history.state, top: blog.current.scrollTop }, '')
      history.pushState({ page }, '', home)
      setRoute(readRoute())
    }
    goTo(page)
  }

  function setSearch(value) {
    const path = value ? blogHome + '/search?' + new URLSearchParams({ q: value }) : blogHome + '/recent'
    visit(path, route.view === 'search')
  }

  function openProjects(query) {
    visit(blogHome + '/projects' + (query ? '?' + new URLSearchParams({ q: query }) : ''))
  }

  return { route, navigate, follow, setSearch, openProjects }
}
