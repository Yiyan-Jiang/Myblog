import test from 'node:test'
import assert from 'node:assert/strict'
import { gazeAt, poseAt } from '../src/companion/motion.js'

test('视线以眼睛为中心，指向光标并限制在眼眶内', () => {
  const box = { left: 6, top: 620, width: 200, height: 200 }
  assert.deepEqual(gazeAt(box, 106, 718), { x: 0, y: 0 })
  const upRight = gazeAt(box, 4000, 0)
  const downLeft = gazeAt(box, 0, 850)
  assert.ok(upRight.x > 0 && upRight.y > 0)
  assert.ok(downLeft.x < 0 && downLeft.y < 0)
  assert.ok(Math.hypot(upRight.x, upRight.y) <= 1)
})

test('自然眨眼同时闭合双眼，打招呼单眼眨动后回到正常姿态', () => {
  const blink = poseAt(2, 0, 0, 0, 5)
  assert.equal(blink.ParamEyeLOpen, 0)
  assert.equal(blink.ParamEyeROpen, 0)
  const wink = poseAt(2, 0, 0, 2, .55)
  assert.equal(wink.ParamEyeLOpen, 1)
  assert.equal(wink.ParamEyeROpen, 0)
  assert.ok(wink.ParamAngleZ > 0)
  const neutral = poseAt(2, 0, 0, 2, 1.2)
  assert.equal(neutral.ParamEyeROpen, 1)
  assert.equal(neutral.ParamAngleZ, 0)
  assert.equal(neutral.ParamSmile, 0)
})
