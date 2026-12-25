import {
  box,
  cyl,
  bar,
  ball,
  local,
  moving,
  shadow,
  pick,
  rand,
  cream,
  dark,
  white,
  oak,
  honey,
  coral,
  gold,
  mint,
  half,
  PI,
} from './art.js'
import { block, spot } from './space.js'

export function carton(x, y, z, zone, name, s = 1) {
  local(x, y, z, 0, () => {
    const w = 0.94 * s,
      h = 0.73 * s,
      d = 0.76 * s
    block(0, h / 2, 0, w, h, d)
    shadow(0, 0, 0, w * 1.8, d * 1.9)
    box(0, 0.04, 0, w, 0.08, d, 0x885339, 'wood')
    for (const i of [-1, 1]) {
      box(0, h / 2, (i * d) / 2, w, h, 0.032, 0xd88b48, 'wood')
      box((i * w) / 2, h / 2, 0, 0.032, h, d, 0xbb713c, 'wood')
      box(0, h * 0.82, i * (d / 2 + 0.018), 0.14, h * 0.36, 0.005, 0xffcf79)
      box(w * 0.25, h * 0.37, i * (d / 2 + 0.02), 0.23, 0.15, 0.01, cream)
      for (let j = 0; j < 3; j++)
        box(
          w * 0.24,
          h * 0.37 + (j - 1) * 0.032,
          i * (d / 2 + 0.03),
          0.16 - j * 0.025,
          0.013,
          0.005,
          0x996e55,
        )
    }
    const lid = () => {
      box(0, 0.02, d * 0.5, w + 0.05, 0.04, d + 0.04, 0xe7a45e, 'wood')
      box(0, 0.043, d * 0.5, 0.14, 0.007, d + 0.04, 0xffd082)
    }
    if (name) {
      const hinge = moving(0, h, -d / 2, lid)
      spot(zone, name, 0, h + 0.1, 0.07, (t) => (hinge.rotation.x = -t * 1.75), '열기')
    } else local(0, h, -d / 2, 0, lid)
  })
}
export function blooms(x, y, z, s, petal) {
  const c = petal || pick([white, gold, coral, 0xff89a5])
  for (let n = 0; n < 5; n++) {
    const a = (2 * PI * n) / 5
    ball(
      x + 0.075 * s * Math.cos(a),
      y + 0.059 * s * Math.sin(a),
      z - 0.05 * s * Math.sin(a),
      0.115 * s,
      0.11 * s,
      0.115 * s,
      c,
    )
  }
  ball(x, y + 0.019 * s, z + 0.032 * s, 0.1 * s, 0.1 * s, 0.1 * s, c === gold ? oak : gold)
}
export function pot(x, y, z, s, c = 0xd86140, flower = false) {
  local(x, y, z, 0, () => {
    shadow(0, 0, 0, s * 1.3, s * 1.2)
    cyl(0, 0.22 * s, 0, s * 0.32, s * 0.22, s * 0.44, c, 12, 'stone')
    cyl(0, 0.44 * s, 0, s * 0.35, s * 0.35, s * 0.1, c, 12, 'stone')
    cyl(0, 0.5 * s, 0, s * 0.3, s * 0.3, 0.02, 0x5e3628)
    for (let i = 0; i < 9; i++)
      local(0, 0, 0, 2.4 * i, () => {
        const h = (0.32 + rand() * 0.41) * s
        ball(
          s * 0.21,
          0.48 * s + h * 0.34,
          0,
          s * 0.2,
          h,
          s * 0.18,
          pick([0x339052, 0x65b040, 0x88cd5b]),
          0,
          'plain',
          -0.5 - rand() * 0.65,
        )
        if (flower && i % 2 === 0) blooms(0.25 * s, 0.48 * s + h * 0.65, 0, s * 0.9)
      })
  })
}
export function drawers(x, y, z, yaw, zone, name, w = 1.42, c = 0xc47b49) {
  local(x, y, z, yaw, () => {
    block(0, 0.51, 0.0, w, 1.02, 0.69)
    shadow(0, 0, 0, w * 1.6, 1.4)
    box(0, 0.52, 0, w, 0.92, 0.65, 0x683b2d, 'wood')
    box(0, 1.02, 0, w + 0.09, 0.1, 0.74, honey, 'wood', 0.032)
    for (const i of [-1, 1]) {
      box(i * (w / 2 - 0.05), 0.49, 0, 0.1, 0.97, 0.71, c, 'wood')
      for (const j of [-1, 1]) box(i * (w / 2 - 0.095), 0.07, j * 0.26, 0.105, 0.14, 0.11, oak, 'wood')
    }
    let drawer
    for (let i = 0; i < 3; i++) {
      const face = () => {
        box(0, 0, 0.35, w - 0.2, 0.267, 0.07, c, 'wood', 0.023)
        box(0, 0, 0.39, w - 0.32, 0.18, 0.028, 0xe6a361, 'wood', 0.02)
        for (const j of [-1, 1])
          cyl(j * w * 0.21, 0.01, 0.435, 0.049, 0.049, 0.08, 0xffd06a, 10, 'gloss', 0, half)
      }
      if (i !== 2) local(0, 0.245 + i * 0.29, 0, 0, face)
      else
        drawer = moving(0, 0.825, 0, () => {
          face()
          box(0, -0.103, 0.06, w - 0.24, 0.037, 0.58, 0x995133, 'wood')
          for (const i of [-1, 1]) box(i * (w / 2 - 0.13), 0, 0.06, 0.04, 0.24, 0.58, honey, 'wood')
        })
    }
    const p = drawer.position.clone()
    spot(
      zone,
      name,
      0,
      0.88,
      0.53,
      (t) => {
        drawer.position.copy(p)
        drawer.translateZ(t * 0.42)
      },
      '열기',
    )
  })
}
export function books(x, y, z, count) {
  for (let n = 0; n < count; n++) {
    const h = 0.26 + rand() * 0.19
    box(
      x + n * 0.091,
      y + h / 2,
      z,
      0.086,
      h,
      0.22,
      pick([0x347789, 0x96473d, 0xedb444, 0x517760, 0xe57253, 0x756fa8]),
      'cloth',
    )
    box(x + n * 0.091, y + h * 0.7, z + 0.111, 0.072, 0.021, 0.006, cream)
  }
}
export function paint(x, y, z, yaw, w, h) {
  local(x, y, z, yaw, () => {
    box(0, 0, 0, w, h, 0.08, oak, 'wood', 0.027)
    box(0, 0, 0.044, w * 0.91, h * 0.9, 0.02, cream)
    box(0, 0, 0.056, w * 0.8, h * 0.77, 0.01, 0x8bdaee)
    cyl(0.18 * w, 0.13 * h, 0.064, 0.119 * h, 0.119 * h, 0.01, gold, 18, 'plain', 0, half)
    for (let j = 0; j < 2; j++)
      cyl(
        (j - 0.5) * 0.32 * w,
        -0.145 * h,
        0.07 + j * 0.005,
        0.01,
        0.27 * w,
        0.4 * h,
        j ? 0x398b81 : 0x68ada2,
        3,
      )
    box(0, -0.275 * h, 0.09, w * 0.8, h * 0.22, 0.01, 0x368db0)
  })
}
