import gazeFrames from '../gaze-frames.json';

const TAU = Math.PI * 2;
export const wrappedAngle = (angle: number) => (angle % TAU + TAU) % TAU;

// These angles were measured from the actual pupil positions in the clip's
// first complete orbit. Match direction, rather than assuming constant speed.
export function timeForAngle(angle: number) {
  const target = wrappedAngle(angle);
  let nearestTime = gazeFrames[0][1];
  let nearestDistance = Infinity;
  for (const [sampleAngle, time] of gazeFrames) {
    const difference = Math.abs(target - sampleAngle);
    const distance = Math.min(difference, TAU - difference);
    if (distance < nearestDistance) {
      nearestDistance = distance;
      nearestTime = time;
    }
  }
  return nearestTime + 1 / 240;
}

export interface VideoRect {
  left: number;
  top: number;
  width: number;
  height: number;
}

export function getEyeMidpoint(rect: VideoRect) {
  const scale = Math.max(rect.width / 1920, rect.height / 1080);
  // Match the exact object-fit: cover positioning, including mobile crops.
  const eyeX = rect.left + rect.width / 2 + (948 - 960) * scale;
  const eyeY = rect.top + rect.height / 2 + (418 - 540) * scale;
  return { eyeX, eyeY, scale };
}

export function computeGazeTime(
  rect: VideoRect,
  pointer: { x: number; y: number }
): number | null {
  const { eyeX, eyeY } = getEyeMidpoint(rect);
  const dx = pointer.x - eyeX;
  const dy = pointer.y - eyeY;
  // Avoid unstable angles directly between the eyes.
  if (Math.hypot(dx, dy) > 8) {
    return timeForAngle(Math.atan2(dy, dx));
  }
  return null;
}
