// Match the visible cover crop, then composite the current model frame and book.
export async function savePhoto(stage, repaint) {
  const backdrop = stage.querySelector('.room-view')
  const book = stage.querySelector('.room-book')
  const figure = stage.querySelector('.room-portrait[data-status="ready"] canvas, .room-still')
  const box = stage.getBoundingClientRect()
  const scale = Math.min(2, 2880 / Math.max(box.width, box.height))
  const picture = document.createElement('canvas')
  picture.width = Math.round(box.width * scale)
  picture.height = Math.round(box.height * scale)
  const ctx = picture.getContext('2d')
  ctx.scale(scale, scale)
  const ratio = Math.max(box.width / backdrop.naturalWidth, box.height / backdrop.naturalHeight)
  const width = backdrop.naturalWidth * ratio
  const height = backdrop.naturalHeight * ratio
  if (!Number.isFinite(width)) throw new Error('Scene is loading')
  ctx.drawImage(backdrop, (box.width - width) / 2, (box.height - height) / 2, width, height)
  repaint?.()
  for (const layer of [figure, book]) {
    if (!layer) continue
    const rect = layer.getBoundingClientRect()
    ctx.filter = getComputedStyle(layer).filter
    ctx.drawImage(layer, rect.left - box.left, rect.top - box.top, rect.width, rect.height)
  }
  const blob = await new Promise(resolve => picture.toBlob(resolve, 'image/png'))
  if (!blob) throw new Error('Could not encode photo')
  const link = document.createElement('a')
  link.download = 'Daiyousei-' + Date.now() + '.png'
  link.href = URL.createObjectURL(blob)
  link.click()
  setTimeout(() => URL.revokeObjectURL(link.href), 15000)
}
