export function gazeAt(bounds, clientX, clientY) {
  const dx = clientX - (bounds.left + bounds.width * .5)
  const dy = bounds.top + bounds.height * .49 - clientY
  // Keep near targets subtle and limit diagonal travel to the same radius.
  const distance = Math.hypot(dx, dy, bounds.width * .8)
  return { x: dx / distance, y: dy / distance }
}

export function poseAt(time, x, y, blinkTime, greetingTime) {
  const blink = Math.min(1, Math.max(0, -blinkTime / .075, blinkTime / .135))
  const hello = greetingTime < 1.1 ? Math.sin(Math.PI * greetingTime / 1.1) ** 2 : 0
  const wink = Math.max(0, Math.min(1, (hello - .25) * 3))
  const breath = (1 - Math.cos(time * 1.38)) / 2
  return {
    ParamEyeBallX: x,
    ParamEyeBallY: y,
    ParamEyeLOpen: blink,
    ParamEyeROpen: blink * (1 - wink),
    ParamSmile: hello,
    ParamAngleX: 8 * x,
    ParamAngleZ: 4 * hello + .65 * y,
    ParamBreath: breath,
    ParamHairSwing: .33 * Math.sin(time * 1.38 - .6) + .6 * hello,
    ParamWing: .24 * Math.sin(time * 1.38) + .74 * hello * Math.sin(greetingTime * 16),
  }
}

export function animate(canvas, model, signal) {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)')
  let x = 0, y = 0, targetX = 0, targetY = 0
  let last = 0, time = 0, blink = 2.6, greeting = -10, frame, reset
  function center() { targetX = targetY = 0 }
  function tick(now) {
    frame = requestAnimationFrame(tick)
    if (now - last < 1000 / 32) return
    const dt = Math.min((now - last) / 1000, .08)
    last = now
    time += dt
    if (time > blink + .25) blink = time + 2.5 + Math.random() * 4
    const step = 1 - Math.exp(-dt * 12)
    x += (targetX - x) * step
    y += (targetY - y) * step
    model.draw(poseAt(time, x, y, time - blink, time - greeting))
  }
  function stop() {
    cancelAnimationFrame(frame)
    clearTimeout(reset)
  }
  function sync() {
    stop()
    center()
    x = y = 0
    greeting = -10
    if (document.hidden) return
    model.draw({})
    if (!reduced.matches) frame = requestAnimationFrame(tick)
  }
  window.addEventListener('pointermove', event => {
    if (event.pointerType === 'touch' || reduced.matches) return
    const gaze = gazeAt(canvas.getBoundingClientRect(), event.clientX, event.clientY)
    targetX = gaze.x
    targetY = gaze.y
  }, { signal, passive: true })
  document.documentElement.addEventListener('pointerleave', center, { signal })
  window.addEventListener('blur', center, { signal })
  document.addEventListener('visibilitychange', sync, { signal })
  reduced.addEventListener('change', sync, { signal })
  signal.addEventListener('abort', stop, { once: true })
  sync()
  return () => {
    if (reduced.matches) {
      clearTimeout(reset)
      model.draw({ ParamEyeROpen: 0, ParamSmile: 1 })
      reset = setTimeout(() => model.draw({}), 600)
    } else {
      if (time - greeting < 1.1) return
      greeting = time
      blink = time + 3.5
    }
  }
}
