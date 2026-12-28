import { cp, readFile } from 'node:fs/promises'
import { join, resolve } from 'node:path'
import { normalizePath } from 'vite'
import { tabs } from '../src/blogTabs.js'
import { readLocalContent, readRelease } from './content.js'

const moduleId = '\0virtual:posts'

async function notices(root) {
  const packages = ['react', 'react-dom', 'scheduler', 'lucide-react', '@fontsource-variable/outfit', 'dompurify']
  const texts = await Promise.all(packages.map(async name =>
    name + '\n' + await readFile(join(root, 'node_modules', name, 'LICENSE'), 'utf8')))
  return [await readFile(join(root, 'LICENSE'), 'utf8'), ...texts].join('\n\n')
}

export function staticSite() {
  let config, content
  return {
    name: 'static-site',
    configResolved(resolved) { config = resolved },
    resolveId(id) {
      if (id === 'virtual:posts') return moduleId
    },
    async load(id) {
      if (id !== moduleId) return
      content = process.env.POST_BUNDLE
        ? await readRelease(process.env.POST_BUNDLE)
        : await readLocalContent(config.root)
      return 'export default ' + JSON.stringify(content.posts)
    },
    configureServer(server) {
      const dir = normalizePath(join(config.root, 'posts')) + '/'
      server.watcher.on('all', (event, file) => {
        if (!normalizePath(file).startsWith(dir) || !file.endsWith('.md')) return
        const mod = server.moduleGraph.getModuleById(moduleId)
        if (mod) server.moduleGraph.invalidateModule(mod)
        server.ws.send({ type: 'full-reload' })
      })
    },
    generateBundle: {
      order: 'post',
      async handler(_, bundle) {
        const paths = ['gallery', 'live2d', 'blog', 'blog/search', ...tabs.map(([id]) => 'blog/' + id),
          ...content.posts.map(post => 'blog/post/' + post.slug)]
        for (const path of paths) {
          this.emitFile({ type: 'asset', fileName: path + '/index.html', source: bundle['index.html'].source })
        }
        for (const { name, data } of content.images) {
          this.emitFile({ type: 'asset', fileName: 'post-images/' + name, source: Buffer.from(data, 'base64') })
        }
        this.emitFile({ type: 'asset', fileName: 'licenses.txt', source: await notices(config.root) })
      },
    },
    async writeBundle(options) {
      // Vite normally copies every public file, including images used only in drafts.
      const images = resolve(config.publicDir, 'post-images')
      await cp(config.publicDir, options.dir, {
        recursive: true, filter: src => resolve(src) !== images,
      })
    },
  }
}
