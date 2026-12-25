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
  ring,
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
  sign,
} from './art.js'
import { H, block, spot } from './space.js'
import { blooms, carton, pot } from './props.js'
const siding = 0xffd580,
  trim = 0xfff8e9,
  roof = 0x365171,
  blue = 0x305977,
  brick = 0xbf5944
export let door
function wall(x, z, w, d, h, y = 0, c = 0xffedc9) {
  box(x, h / 2 + y, z, w, h, d, c, 'wall')
  block(x, h / 2 + y, z, w, h, d, true)
}
function gable(x, y, z, w, rise, len, attached = false) {
  local(x, y, z, 0, () => {
    for (let row = 0; row < 11; row++)
      box(
        0,
        ((row + 0.5) * rise) / 11,
        -len / 2,
        (w * (11 - row)) / 11,
        rise / 11 + 0.008,
        len,
        siding,
        'wood',
      )
    const a = Math.atan2(rise, w / 2),
      span = Math.hypot(w / 2, rise) + 0.8
    for (const i of [-1, 1]) {
      const cut = attached && i < 0 ? 0.93 : 0
      const run = span - cut
      const X = i * (run / 2 - 0.016) * Math.cos(a),
        Y = rise - (run / 2 - 0.016) * Math.sin(a)
      box(X, Y + 0.14, -len / 2, run, 0.18, len + 1, roof, 'roof', 0, 0, -i * a)
      box(X, Y - 0.012, 0.46, run, 0.23, 0.17, trim, 'wood', 0, 0, -i * a)
      box(X, Y + 0.12, 0.58, run + 0.026, 0.105, 0.099, blue, 'wood', 0, 0, -i * a)
    }
    box(0, 0.01, 0.072, w + (attached ? 0 : 0.45), 0.16, 0.19, cream, 'wood')
    cyl(0, rise * 0.44, 0.12, 0.38, 0.38, 0.13, trim, 24, 'plain', 0, half)
    cyl(0, rise * 0.44, 0.194, 0.284, 0.284, 0.03, blue, 24, 'plain', 0, half)
    for (let i = -2; i <= 2; i++)
      box(0, rise * 0.44 + i * 0.087, 0.22, i % 2 === 0 && i !== 0 ? 0.43 : 0.54, 0.034, 0.03, cream)
  })
}
function windowPane(x, y, z, yaw, w = 1.4, h = 1.55, ext = true, flowers = false) {
  local(x, y, z, yaw, () => {
    box(0, 0, 0.035, w + 0.22, h + 0.18, 0.09, trim, 'wood')
    box(0, 0, 0.09, w + 0.05, h + 0.024, 0.08, blue)
    box(0, 0, 0.134, w - 0.04, h - 0.06, 0.02, ext ? 0x568da4 : 0xade5fc, ext ? 'gloss' : 'glow')
    box(0, h * 0.218, 0.15, w - 0.06, h * 0.49, 0.018, ext ? 0x417490 : 0x78cded, ext ? 'gloss' : 'glow')
    for (const i of [-1, 1]) {
      box(i * (w / 2 + 0.045), 0, 0.11, 0.1, h + 0.15, 0.15, trim, 'wood')
      if (ext) {
        const X = i * (w / 2 + 0.31)
        box(X, 0, 0.047, 0.35, h + 0.12, 0.09, 0x285469, 'wood')
        for (let j = 0; j < 10; j++) box(X, h * (j - 4.5) * 0.094, 0.101, 0.28, 0.065, 0.04, 0x357687, 'wood')
        for (let j = 0; j < 2; j++)
          box(
            i * w * 0.27 + (j - 0.6) * 0.106,
            h * 0.245,
            0.17,
            j ? 0.038 : 0.096,
            h * 0.32,
            0.01,
            0x91cfe0,
            'plain',
            0,
            0,
            -0.48,
          )
      } else {
        box(i * (w * 0.5 + 0.065), 0, 0.175, 0.31, h + 0.26, 0.15, 0xffad75, 'cloth', 0.07, 0, -i * 0.04)
        box(i * (w * 0.5 + 0.04), -0.22, 0.18, 0.33, 0.1, 0.19, cream)
      }
    }
    box(0, 0, 0.19, 0.066, h, 0.083, trim, 'wood')
    box(0, 0.005, 0.19, w, 0.076, 0.083, trim, 'wood')
    box(0, -h / 2 - 0.07, 0.145, w + 0.39, 0.135, 0.3, trim, 'wood', 0.02)
    box(0, h / 2 + 0.085, 0.124, w + 0.32, 0.13, 0.26, trim, 'wood', 0.025)
    if (flowers) {
      box(0, -h / 2 - 0.22, 0.27, w + 0.18, 0.28, 0.38, brick, 'wood', 0.035)
      box(0, -h / 2 - 0.12, 0.27, w + 0.25, 0.075, 0.42, 0xe78055, 'wood')
      for (let i = -3; i <= 3; i++) {
        ball((i * w) / 7, -h / 2, 0.3, 0.42, 0.33 + rand() * 0.23, 0.42, pick([0x529632, 0x77b634]))
        blooms((i * w) / 7, -h / 2 + 0.09 * rand(), 0.51, 1, pick([white, coral, gold]))
      }
    }
  })
}
function porch() {
  for (let i = 0; i < 10; i++) box(-0.5, 0.045, 4.1 + i * 0.215, 11, 0.092, 0.211, 0xd69a62, 'wood')
  box(-0.5, 0.042, 6.19, 11.05, 0.1, 0.13, 0x996044, 'wood')
  box(0, 0.018, 6.45, 2.96, 0.055, 0.47, 0xcc9665, 'wood', 0.015)
  box(-0.5, 2.99, 5.04, 11.96, 0.18, 2.89, roof, 'roof', 0, 0, 0, 0.215)
  box(-0.5, 2.61, 6.4, 11.9, 0.205, 0.185, trim, 'wood')
  box(-0.5, 2.78, 6.48, 12, 0.094, 0.12, blue, 'wood')
  box(-0.5, 2.62, 5.05, 11.3, 0.12, 2.6, trim, 'wood')
  for (const x of [-5.72, -1.46, 1.46, 4.74]) {
    block(x, 1.3, 6, 0.35, 2.6, 0.35)
    box(x, 1.38, 6, 0.22, 2.53, 0.22, white, 'wood', 0.018)
    for (const [y, w, h] of [
      [0.39, 0.4, 0.64],
      [0.74, 0.45, 0.13],
      [0.84, 0.33, 0.1],
      [2.44, 0.36, 0.15],
      [2.55, 0.45, 0.09],
    ])
      box(x, y, 6, w, h, w, trim, 'wood', 0.016)
    for (const i of [-1, 1])
      if (Math.abs(x + i) < 5.9)
        box(x + i * 0.415, 2.275, 6, 0.82, 0.115, 0.135, cream, 'wood', 0, 0, i * 0.66)
  }
  for (const [x, w] of [
    [-3.6, 4.2],
    [3.1, 3.2],
  ]) {
    block(x, 0.55, 6, w, 1, 0.12)
    for (let i = -w / 2 + 0.23; i < w / 2 - 0.1; i += 0.265)
      box(x + i, 0.56, 6, 0.089, 0.84, 0.089, trim, 'wood')
    for (const y of [0.23, 0.98]) box(x, y, 6, w, 0.114, 0.158, trim, 'wood')
  }
  for (const i of [-1, 1]) {
    box(i * 1.05, 1.37, 4.06, 0.177, 2.74, 0.23, trim, 'wood')
    box(i * 1.39, 1.94, 4.17, 0.245, 0.4, 0.21, dark, 'gloss')
    box(i * 1.39, 1.94, 4.25, 0.178, 0.28, 0.18, 0xffdd8b, 'glow')
    cyl(i * 1.39, 2.18, 4.22, 0.065, 0.247, 0.158, dark, 4)
    pot(i * 1.48, 0.098, 5.45, 1.05, brick, true)
  }
  box(0, 2.6, 4.12, 2.28, 0.22, 0.24, trim, 'wood')
  block(-1.047, 1.19, 3.024, 0.147, 2.38, 1.832, true)
  door = moving(-0.965, 0.087, 4, () => {
    box(0.965, 1.19, 0, 1.93, 2.38, 0.14, 0xc7382b, 'wood', 0.031)
    for (const side of [-1, 1]) {
      const z = side * 0.08
      for (const x of [0.52, 1.41]) {
        box(x, 0.6, z, 0.73, 0.94, 0.05, 0x9a3126, 'wood', 0.035)
        box(x, 0.6, z * 1.45, 0.597, 0.799, 0.075, 0xef5135, 'wood', 0.044)
      }
      box(0.965, 1.79, z, 1.55, 0.91, 0.06, cream, 'wood', 0.027)
      box(0.965, 1.79, z * 1.4, 1.41, 0.77, 0.04, 0x35617a, 'gloss')
      for (let i = -1; i <= 1; i++) box(0.965 + i * 0.35, 1.79, z * 1.8, 0.047, 0.8, 0.033, cream)
      box(0.965, 1.79, z * 1.8, 1.4, 0.049, 0.033, cream)
      ball(1.709, 1.139, z * 2, 0.185, 0.185, 0.185, gold, 1, 'gloss')
    }
    for (let i = 0; i < 15; i++)
      ball(
        0.965 + 0.29 * Math.sin((i * PI * 2) / 15),
        1.49 + 0.29 * Math.cos((i * PI * 2) / 15),
        0.197,
        0.24,
        0.23,
        0.17,
        pick([0x2a7840, 0x4e9946]),
      )
    for (const i of [-1, 1])
      ball(0.965 + i * 0.106, 1.22, 0.276, 0.25, 0.16, 0.135, coral, 0, 'plain', i * 0.33)
  })
  box(0, 0.108, 4.63, 1.54, 0.028, 0.77, 0x854933, 'cloth', 0.014)
  box(0, 0.125, 4.63, 1.4, 0.014, 0.64, 0xd3904e, 'cloth')
  local(-3.55, 0.095, 4.87, 0, () => {
    box(0, 0.43, 0, 2.07, 0.14, 0.74, 0x5aada9, 'wood', 0.04)
    block(0, 0.47, 0, 2.08, 0.92, 0.74)
    for (let i = -4; i <= 4; i++) box(i * 0.222, 0.78, -0.3, 0.18, 0.56, 0.096, 0x5aada9, 'wood')
    for (let i of [-1, 1])
      for (let j of [-1, 1]) box(i * 0.87, 0.19, j * 0.27, 0.12, 0.38, 0.12, blue, 'wood')
    box(0, 1.08, -0.3, 2.08, 0.14, 0.14, blue, 'wood')
  })
  carton(3.43, 0.096, 4.95, 0, '현관의 택배 상자')
}
export function house() {
  // Shell and continuous stairwells. Interior doorways are gaps in the walls.
  wall(-3.49, 4, 5.02, 0.22, H)
  wall(2.99, 4, 4.02, 0.22, H)
  wall(0, 4, 2, 0.22, 0.71, 2.54)
  wall(-0.5, 4, 11, 0.22, H, H)
  wall(-0.5, -5, 11, 0.22, H * 2)
  for (let i of [-6, 5]) wall(i, -0.5, 0.22, 9, H * 2)
  for (let j = 0; j < 27; j++) {
    const y = 0.12 + j * 0.24
    for (const [x, w] of j < 11
      ? [
          [-3.5, 5],
          [3, 4],
        ]
      : [[-0.5, 11]])
      box(x, y, 4.136, w, 0.227, 0.058, siding, 'wood')
    box(-0.5, y, -5.136, 11, 0.227, 0.058, siding, 'wood')
    for (const x of [-6.135, 5.135]) box(x, y, -0.5, 0.056, 0.227, 9, siding, 'wood')
  }
  for (const x of [-6, 5]) for (const z of [-5, 4]) box(x, 3.26, z, 0.39, 6.52, 0.41, trim, 'wood')
  for (const x of [-3.65, 2.95]) {
    windowPane(x, 1.55, 4.17, 0, 1.53, 1.32)
    windowPane(x, 4.86, 4.17, 0, 1.69, 1.63, true, true)
  }
  windowPane(-0.35, 4.94, 4.17, 0, 1, 1.34)
  for (const y of [1.53, 4.84]) {
    for (const x of [-3.72, -0.35, 2.86]) windowPane(x, y, -5.17, PI, 1.4, 1.5)
    for (const z of [-2.74, 1.62]) {
      windowPane(-6.17, y, z, -half, 1.42, 1.53, true, true)
      if (y > 3) windowPane(5.17, y, z, half)
    }
  }
  for (let i of [-1, 1]) {
    box(-0.5, 7.54, -0.5 + i * 2.46, 12.29, 0.22, 5.83, roof, 'roof', 0, 0, 0, i * 0.424)
    box(-0.5, 6.21, -0.5 + i * 5.087, 12.21, 0.198, 0.16, trim, 'wood')
    box(-0.5, 6.379, -0.5 + i * 5.16, 12.37, 0.101, 0.127, blue, 'wood')
    local(-0.5 + i * 5.5, 6.46, -0.5, i * half, () => {
      for (let j = 0; j < 12; j++) box(0, j * 0.168, -0.09, (9 * (12 - j)) / 12, 0.17, 0.24, siding, 'wood')
      for (const k of [-1, 1]) box(k * 2.48, 0.854, 0.55, 5.55, 0.22, 0.19, trim, 'wood', 0, 0, -k * 0.424)
    })
  }
  box(-0.5, 8.62, -0.5, 12.43, 0.19, 0.38, blue, 'wood', 0.06)
  porch()
}
export function roofDetails() {
  gable(-3.56, 6.34, 4.45, 4.63, 1.98, 4.8)
  gable(2.91, 6.34, 4.4, 3.51, 1.52, 3.85)
  box(1, 8.13, -1.45, 1.01, 2.6, 0.97, brick, 'stone')
  for (let j = 0; j < 9; j++) box(1, 7.73 + j * 0.21, -1.45, 1.024, 0.037, 0.99, 0xffb68c, 'stone')
  box(1, 9.51, -1.45, 1.26, 0.21, 1.26, 0x783b32, 'stone')
}
export { windowPane, wall }
export function garage() {
  wall(11, -0.5, 0.22, 7, 3.3)
  wall(8, -4, 6, 0.22, 3.3)
  box(8, 0.009, -0.49, 6, 0.036, 7, 0xb8b4af, 'stone')
  box(8, 3.26, -0.5, 6, 0.16, 7, cream, 'wood')
  for (let i of [-1, 1]) {
    wall(8 + 2.73 * i, 3, 0.54, 0.26, 3.24, 0, siding)
    box(8 + 2.51 * i, 1.55, 3.14, 0.2, 3.1, 0.23, trim, 'wood')
    box(8 + 2.934 * i, 1.595, 3.153, 0.25, 3.19, 0.27, trim, 'wood')
  }
  wall(8, 3, 5, 0.28, 0.59, 2.69, siding)
  box(8, 2.699, 3.135, 5.19, 0.22, 0.23, trim, 'wood')
  gable(8, 3.21, 3.33, 5.95, 2, 7.56, true)
  windowPane(10.875, 1.66, -1.94, -half, 1.6, 1.18, false)
  for (let i = 0; i < 4; i++) carton(5.8, 0.03 + (i % 2) * 0.73, -3.24 + Math.floor(i / 2) * 0.94)
  carton(9.97, 0.03, -3.14, 2, '차고 구석 상자', 1.23)
  // A little vintage hatchback.
  local(7.8, 0.04, 0.61, 0, () => {
    shadow(0, 0, 0, 3.5, 6.3)
    block(0, 0.75, 0, 2.26, 1.56, 4.1, true)
    box(0, 0.673, 0, 2.06, 0.85, 3.97, mint, 'gloss', 0.242)
    box(0, 1.36, -0.27, 1.865, 0.96, 2.26, cream, 'gloss', 0.234)
    box(0, 1.364, -0.27, 1.895, 0.66, 2.33, 0x2f5161, 'gloss', 0.159)
    box(0, 1.792, -0.27, 1.93, 0.225, 2.27, cream, 'gloss', 0.111)
    for (const i of [-1, 1]) {
      box(i * 0.904, 1.36, -0.139, 0.127, 0.774, 0.104, cream, 'gloss')
      box(i * 1.065, 1.189, 0.703, 0.283, 0.212, 0.23, mint, 'gloss', 0.092)
      cyl(i * 0.692, 0.807, 1.97, 0.205, 0.205, 0.118, cream, 16, 'gloss', 0, half)
      cyl(i * 0.692, 0.807, 2.04, 0.144, 0.144, 0.035, 0xffd68a, 16, 'glow', 0, half)
      for (const j of [-1, 1]) {
        cyl(i * 0.998, 0.419, j * 1.23, 0.411, 0.411, 0.294, dark, 16, 'plain', half)
        cyl(i * 1.15, 0.419, j * 1.23, 0.265, 0.265, 0.046, cream, 16, 'gloss', half)
        cyl(i * 1.18, 0.419, j * 1.23, 0.164, 0.164, 0.04, 0x8aa3a4, 16, 'gloss', half)
      }
    }
    box(0, 0.73, 1.999, 0.777, 0.26, 0.038, dark, 'plain', 0.019)
    for (let i = -3; i <= 3; i++) box(i * 0.104, 0.729, 2.024, 0.038, 0.256, 0.03, cream)
    box(0, 0.45, 2, 2.14, 0.169, 0.174, cream, 'gloss', 0.071)
  })
  shadow(10.27, 0.03, 1.44, 1.58, 1.54)
  for (const y of [0.19, 0.46, 0.73]) cyl(10.27, y, 1.44, 0.436, 0.436, 0.255, dark, 18)
  cyl(10.27, 0.87, 1.44, 0.23, 0.23, 0.04, 0x141621, 16)
  block(10.27, 0.5, 1.44, 0.86, 1, 0.86)
  spot(2, '쌓아 둔 타이어', 10.27, 1.02, 1.44)
}
