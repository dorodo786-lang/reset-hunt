import { point } from './art.js'

export const H = 3.25,
  spots = [],
  solids = [],
  walls = [],
  bounds = [-12.6, 14.6, -11.6, 23.6]
export const zones = ['앞마당', '뒷마당', '차고', '1층 거실', '1층 부엌', '2층 침실', '2층 서재', '지하 창고']
export function block(x, y, z, w, h, d, wall = false) {
  const a = point(x - w / 2, y - h / 2, z - d / 2),
    b = point(x + w / 2, y + h / 2, z + d / 2)
  const rect = [
    Math.min(a.x, b.x),
    Math.max(a.x, b.x),
    Math.min(a.z, b.z),
    Math.max(a.z, b.z),
    Math.min(a.y, b.y),
    Math.max(a.y, b.y),
  ]
  solids.push(rect)
  if (wall) walls.push(rect)
}
export function spot(zone, name, x, y, z, animate, verb = '살펴보기') {
  spots.push({ zone, name, p: point(x, y, z), animate, verb, open: 0, checked: false })
}
export function location(x, y, z) {
  if (y < -1.4) return 7
  if (y > 1.65) return x < 0.2 ? 5 : 6
  if (x >= 5 && x <= 11 && z < 3 && z >= -4) return 2
  if (x >= -6 && x < 5 && z >= -5 && z < 4) return z < -1.25 ? 4 : 3
  return z < 0 ? 1 : 0
}
function height(x, z, y) {
  if (x >= 3.15 && x < 5 && z >= -2.4 && z <= 2.1 && y > -0.4) return ((2.1 - z) * H) / 4.5
  if (x <= -4.15 && x > -6 && z >= -2.4 && z <= 2.1 && y < H - 0.4) return ((-2.4 - z) * H) / 4.5
  return Math.round(y / H) * H
}
export function walk(x, z, prevY) {
  if (x < bounds[0] || x > bounds[1] || z < bounds[2] || z > bounds[3]) return null
  const y = height(x, z, prevY)
  if (Math.abs(y - prevY) > 0.17) return null
  const r = 0.225
  for (const s of solids) {
    if (x > s[0] - r && x < s[1] + r && z > s[2] - r && z < s[3] + r && y < s[5] - 0.035 && y + 1.68 > s[4])
      return null
  }
  return y
}
export function clear(a, b) {
  for (const s of walls) {
    let from = 0,
      to = 1
    for (const [i, k] of [
      [0, 'x'],
      [2, 'z'],
      [4, 'y'],
    ]) {
      const delta = b[k] - a[k] || 0.000001
      const lo = (s[i] - a[k]) / delta,
        hi = (s[i + 1] - a[k]) / delta
      from = Math.max(from, Math.min(lo, hi))
      to = Math.min(to, Math.max(lo, hi))
      if (from >= to) break
    }
    if (from < to) return false
  }
  return true
}

export function visible(a, s) {
  const feet = a.y - 1.54
  // Account for the overlapping floor plans and the opening front door.
  const level = s.zone === 7 ? -1 : s.zone === 5 || s.zone === 6 ? 1 : 0
  if (Math.abs(feet - level * H) > 1.06) return false
  if ((s.zone === 3 || s.zone === 4) !== (a.x > -6 && a.x < 5 && a.z < 4 && a.z > -5) && level === 0)
    return false
  return clear(a, s.p)
}
// Breadth-first search uses the same collision rules as the player.
export function route(start, target) {
  const step = 0.197,
    stride = 160,
    area = stride * 200
  const queue = [{ x: start.x, y: start.y, z: start.z, ix: 74, iz: 100, parent: null }]
  const seen = new Set()
  for (let i = 0; i < queue.length; i++) {
    const p = queue[i]
    if (
      Math.hypot(p.x - target.p.x, p.z - target.p.z) < 1.21 &&
      visible({ x: p.x, y: p.y + 1.54, z: p.z }, target)
    ) {
      const path = []
      for (let node = p; node; node = node.parent) path.push({ x: node.x, y: node.y, z: node.z })
      return path.reverse()
    }
    for (let d = 0; d < 4; d++) {
      const a = d === 0 ? 1 : d === 1 ? -1 : 0,
        b = d === 2 ? 1 : d === 3 ? -1 : 0
      const x = p.x + a * step,
        z = p.z + b * step,
        ix = p.ix + a,
        iz = p.iz + b
      const y = walk(x, z, p.y)
      if (y === null) continue
      const key = ix + iz * stride + area * Math.round(y / H)
      if (seen.has(key)) continue
      seen.add(key)
      queue.push({ x, y, z, ix, iz, parent: p })
    }
  }
  return []
}
