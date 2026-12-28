import { useEffect, useRef } from 'react'

// The background is deliberately soft. Blur a small copy once per size and
// move that bitmap with the record, without filtering a full screen per frame.
export default function CoverHaze() {
  const canvas = useRef(null)
  useEffect(() => {
    const layer = canvas.current
    const ctx = layer.getContext('2d')
    if (!ctx || !('filter' in ctx)) return
    const cover = new Image()
    const observer = new ResizeObserver(([entry]) => {
      const { width, height } = entry.contentRect
      if (!width || !height) return
      const w = Math.ceil(width / 6)
      const h = Math.ceil(height / 6)
      if (layer.width === w && layer.height === h && layer.dataset.ready) return
      layer.width = w
      layer.height = h
      const scale = Math.max(w / cover.naturalWidth, h / cover.naturalHeight)
      const imageW = cover.naturalWidth * scale
      const imageH = cover.naturalHeight * scale
      ctx.filter = 'blur(' + 28 / 6 + 'px) saturate(1.15)'
      ctx.drawImage(cover, (w - imageW) * .5, (h - imageH) * .43, imageW, imageH)
      layer.dataset.ready = 'true'
    })
    cover.onload = () => observer.observe(layer)
    cover.src = './cover.jpg'
    return () => {
      cover.onload = null
      observer.disconnect()
    }
  }, [])
  return <canvas className="haze" ref={canvas} aria-hidden="true" />
}
