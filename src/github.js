import { useEffect, useState } from 'react'

import { github, username, notes, snapshot, city } from './profile'

const api = 'https://api.github.com/users/' + username
const featured = notes.map(note => note.repo)

function chooseProjects(repos) {
  const originals = repos.filter(repo => !repo.fork && repo.name !== username)
  return [
    ...featured.map(name => originals.find(repo => repo.name === name)).filter(Boolean),
    ...originals.filter(repo => !featured.includes(repo.name)),
  ]
}

export function useGitHub() {
  const [profile, setProfile] = useState({ avatar_url: github + '.png?size=256', location: city })
  const [projects, setProjects] = useState(snapshot)
  const [offline, setOffline] = useState(false)

  useEffect(() => {
    const controller = new AbortController()
    async function load(path, apply) {
      try {
        const response = await fetch(api + path, { signal: controller.signal })
        if (!response.ok) throw new Error('GitHub HTTP ' + response.status)
        apply(await response.json())
      } catch (error) {
        if (controller.signal.aborted) return
        console.warn('Using local GitHub snapshot', error)
        setOffline(true)
      }
    }
    load('', setProfile)
    load('/repos?sort=updated&per_page=100', repos => setProjects(chooseProjects(repos)))
    return () => controller.abort()
  }, [])
  return { profile, projects, offline }
}
