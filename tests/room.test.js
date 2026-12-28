import { test } from 'node:test'
import assert from 'node:assert/strict'
import { localScene, secondsLeft } from '../src/room/scene.js'
import { roomPose } from '../src/room/motion.js'

test('light follows the local hour, including dusk and midnight', () => {
  assert.deepEqual([0, 5, 6, 16, 17, 18, 19, 23].map(localScene),
    ['night','night','cottage','cottage','sunset','sunset','night','night'])
})

test('focus time uses a deadline even when the browser delays the next tick', () => {
  const timer = { end: 1500000 }
  assert.equal(secondsLeft(timer, 0), 1500)
  assert.equal(secondsLeft(timer, 1499999), 1)
  assert.equal(secondsLeft(timer, 1550000), 0)
  assert.equal(secondsLeft({ remaining: 33 }, 1660000), 33)
})

test('gestures, reading and sleep have distinct model poses', () => {
  const pose = (action, extra = {}, elapsed = .5) =>
    roomPose(1, .7, .5, 1, elapsed, { action, flower: true, lace: false, ...extra })
  assert.equal(pose('head').ParamEyeLOpen, 0)
  assert.equal(pose('head', {}, 3).ParamEyeLOpen, 1)
  assert.equal(pose('face').ParamBlush, 1)
  assert.equal(pose('wink').ParamEyeROpen, 0)
  assert.equal(pose('wink').ParamEyeLOpen, 1)
  assert.equal(pose('nap').ParamMouthOpenY, 0)
  assert.ok(pose('book', { reading: true }, 3).ParamEyeBallY < 0)
  assert.equal(pose('surprise').ParamMouthOpenY, 1)
  assert.ok(pose('think').ParamEyeBallY > 0)
  assert.equal(pose('smile').ParamEyeLOpen, 0)
  assert.equal(pose('wing').ParamFlower, 1)
  assert.notEqual(pose('wing').ParamWing, pose('face').ParamWing)
  for (const action of ['wing', 'head', 'face', 'wink', 'surprise', 'think', 'smile', 'nap']) {
    assert.ok(Object.values(pose(action)).every(Number.isFinite))
  }
})
