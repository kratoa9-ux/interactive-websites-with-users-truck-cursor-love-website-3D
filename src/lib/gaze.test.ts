import test from 'node:test';
import assert from 'node:assert/strict';
import { computeGazeTime, getEyeMidpoint, timeForAngle } from './gaze';

const OFFSET = 1 / 240;

test('cardinal gaze angles map to exact calibrated timestamps', () => {
  assert.ok(Math.abs(timeForAngle(0) - (2.54167 + OFFSET)) < 1e-6);
  assert.ok(Math.abs(timeForAngle(Math.PI / 2) - (0.33333 + OFFSET)) < 1e-6);
  assert.ok(Math.abs(timeForAngle(Math.PI) - (1.0 + OFFSET)) < 1e-6);
  assert.ok(Math.abs(timeForAngle((3 * Math.PI) / 2) - (1.70833 + OFFSET)) < 1e-6);
});

test('wrapping negative angles produces matching gaze time', () => {
  assert.equal(timeForAngle(-Math.PI / 2), timeForAngle((3 * Math.PI) / 2));
});

test('eye midpoint accounts for object-fit cover scale', () => {
  const rect = { left: 0, top: 0, width: 1440, height: 900 };
  const { eyeX, eyeY, scale } = getEyeMidpoint(rect);
  assert.ok(Math.abs(scale - 900 / 1080) < 1e-9);
  assert.ok(Math.abs(eyeX - (720 + (948 - 960) * scale)) < 1e-9);
  assert.ok(Math.abs(eyeY - (450 + (418 - 540) * scale)) < 1e-9);
});

test('pointer within 8px deadzone around midpoint is ignored', () => {
  const rect = { left: 0, top: 0, width: 1440, height: 900 };
  const { eyeX, eyeY } = getEyeMidpoint(rect);
  assert.equal(computeGazeTime(rect, { x: eyeX + 3, y: eyeY - 4 }), null);
  assert.notEqual(computeGazeTime(rect, { x: eyeX + 20, y: eyeY }), null);
});
