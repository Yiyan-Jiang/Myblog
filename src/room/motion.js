import { poseAt } from '../companion/motion.js'
import { dresses } from './scene.js'

export function roomPose(time, x, y, blink, elapsed, state, reduced = false) {
  const { reading, playing, action, flower, lace } = state
  const sleeping = action === 'nap'
  const active = Math.max(0, Math.min(1, elapsed * 6, (1.8 - elapsed) * 2))
  const pat = action === 'head' ? active : 0
  const smile = action === 'smile' ? active : 0
  const think = action === 'think' ? active : 0
  const surprise = action === 'surprise' ? active : 0
  const blush = action === 'face' ? active : 0
  const wink = action === 'wink' ? active : 0
  const flap = action === 'wing' ? active : 0
  const sway = playing && !sleeping && !reading ? Math.sin(time * 3.4) : 0
  const gaze = sleeping ? 0 : 1 - think - blush - surprise
  const down = reading ? 1 - active : 0
  const lookX = gaze * x * (1 - .84 * down) + .7 * (think - blush)
  const lookY = gaze * y * (1 - down) - .86 * down + .77 * think - .8 * blush + .5 * surprise
  const base = poseAt(time, lookX, lookY, blink, 2)
  const open = sleeping ? 0 : (reduced ? 1 : base.ParamEyeLOpen) * (1 - pat - smile) * (1 - .18 * blush)
  const tilt = 4 * pat - 3 * blush + 3 * wink - 4.7 * think + 2 * smile
  const talking = Math.abs(Math.sin(elapsed * 14)) * .52
  return {
    ...base,
    ParamEyeLOpen: open,
    ParamEyeROpen: open * (1 - wink),
    ParamSmile: sleeping ? 0 : active - think - surprise,
    ParamMouthOpenY: sleeping ? 0 : surprise + (reduced ? 0 : (active - surprise - think) * talking),
    ParamAngleZ: sleeping ? -4 : tilt + (1 - active) * (reduced ? 0 : 2.6 * sway + .85 * Math.sin(time)),
    ParamBlush: Math.max(blush, pat * .5, wink * .6, smile * .7),
    ParamHairSwing: reduced ? 0 : base.ParamHairSwing + sway * .4 + tilt * .06,
    ParamWing: reduced ? flap * .75 : base.ParamWing + .75 * flap * Math.sin(elapsed * 18) + .65 * surprise,
    ParamFlower: Number(flower),
    ParamLace: Number(lace),
  }
}

export function animateRoom(canvas, model, signal, current) {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)')
  let last = 0, time = 0, blink = 2.8, frame, x = 0, y = 0, tx = 0, ty = 0
  let pose = {}, dress
  function center() { tx = ty = 0 }
  function track(event) {
    const rect = canvas.getBoundingClientRect()
    const dx = event.clientX - rect.left - rect.width * .51
    const dy = rect.top + rect.height * .38 - event.clientY
    const distance = Math.hypot(dx, dy, rect.width * .32)
    tx = dx / distance
    ty = dy / distance
  }
  function draw() { model.draw(pose, dress) }
  function tick(now) {
    frame = requestAnimationFrame(tick)
    if (now - last < (reduced.matches ? 125 : 1000 / 32)) return
    const dt = Math.min((now - last) / 1000, .1)
    last = now
    if (!reduced.matches) time += dt
    if (time > blink + .25) blink = time + 2.6 + Math.random() * 3
    const weight = 1 - Math.exp(-dt * 10)
    x += (tx - x) * weight
    y += (ty - y) * weight
    const state = current.current
    const elapsed = (now - state.started) / 1000
    pose = roomPose(time, reduced.matches ? 0 : x, reduced.matches ? 0 : y, time - blink, elapsed, state, reduced.matches)
    dress = dresses[state.dress]?.tint
    draw()
  }
  function sync() {
    cancelAnimationFrame(frame)
    if (!document.hidden) frame = requestAnimationFrame(tick)
  }
  window.addEventListener('pointermove', track, { signal, passive: true })
  document.documentElement.addEventListener('pointerleave', center, { signal })
  window.addEventListener('blur', center, { signal })
  document.addEventListener('visibilitychange', sync, { signal })
  signal.addEventListener('abort', () => cancelAnimationFrame(frame), { once: true })
  sync()
  // Repaint synchronously before copying a non-preserved WebGL buffer.
  return draw
}
