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
import { pot, drawers, carton, paint, books } from './props.js'
import { windowPane, wall } from './house.js'

function floor(y, start, end) {
  const edge = y === 0 ? -4.15 : 3.15
  for (let j = 0; j < 24; j++) {
    const z = -4.8125 + j * 0.375
    const lo = z > -2.4 && z < 2.1 ? start : -6,
      hi = z > -2.4 && z < 2.1 ? end : 5
    box(
      (lo + hi) / 2,
      y - 0.093,
      z,
      hi - lo,
      0.186,
      0.373,
      pick([0xe8a971, 0xe3a369, 0xe7a772, 0xedae71]),
      'wood',
    )
  }
  for (const [x, w, z, d] of [
    [-0.5, 11, -3.7, 2.6],
    [-0.5, 11, 3.05, 1.9],
    [(start + end) * 0.5, end - start, -0.15, 4.5],
  ])
    box(x, y - 0.202, z, w, 0.042, d, cream, 'wall')
}
function stair(x, y, side, label) {
  const inner = x + side * 0.81
  for (let i = 0; i < 16; i++) {
    const z = 2.1 - ((i + 0.5) * 4.5) / 16,
      h = (H * (i + 1)) / 16
    box(x, y + h - 0.125, z, 1.68, 0.24, 0.284, cream, 'wood')
    box(x, y + h, z + 0.018, 1.68, 0.049, 0.31, oak, 'wood', 0.018)
    if (i % 2 === 0) box(inner, y + h + 0.43, z, 0.068, 0.86, 0.068, cream, 'wood')
  }
  box(x, y + 1.418, -0.15, 1.658, 0.176, 5.5, oak, 'wood', 0, 0, 0, 0.625)
  block(inner, y + H * 0.5 + 0.4, -0.15, 0.115, H + 0.79, 4.5, true)
  for (let j of [0, 1]) {
    box(inner, y + 0.44 + H * j, 2.1 - 4.5 * j, 0.135, 0.94, 0.135, oak, 'wood')
    ball(inner, y + 0.98 + H * j, 2.1 - 4.5 * j, 0.21, 0.21, 0.21, honey)
  }
  bar(inner, y + 0.923, 2.1, inner, y + H + 0.923, -2.4, 0.08, oak)
  for (let j = 0; j < 12; j++)
    box(inner, y + H + 0.44, -2.3 + j * 0.397, 0.065, 0.88, 0.065, 0xad6338, 'wood')
  box(inner, y + H + 0.88, -0.15, 0.122, 0.117, 4.65, oak, 'wood')
  for (let j = 0; j < 5; j++) box(x + (j - 2) * 0.351, y + H + 0.43, 2.1, 0.067, 0.86, 0.067, oak, 'wood')
  box(x, y + H + 0.88, 2.1, 1.74, 0.12, 0.127, oak, 'wood')
  block(x, y + H + 0.445, 2.1, 1.69, 0.91, 0.14)
  local(
    x + side * 0.55,
    y + 0.87 + (side === 1 ? H : 0),
    side === 1 ? -2.41 : 2.11,
    side === 1 ? PI : 0,
    () => {
      box(0, 0.15, 0, 0.648, 0.382, 0.14, 0x3f796e, 'wood', 0.04)
      sign(0, 0.151, 0.075, 0.578, 0.335, (c, w, h) => {
        c.fillStyle = '#fffde4'
        c.textAlign = 'center'
        c.textBaseline = 'middle'
        c.font = 'bold 170px sans-serif'
        c.fillText(label, w / 2, h / 2)
      })
    },
  )
}
function light(x, y, z) {
  cyl(x, y - 0.393, z, 0.035, 0.035, 0.46, oak)
  cyl(x, y - 0.678, z, 0.169, 0.4, 0.311, 0xf9a441, 16)
  cyl(x, y - 0.84, z, 0.375, 0.375, 0.033, 0xfff2c2, 16, 'glow')
  ball(x, y - 0.849, z, 0.23, 0.167, 0.23, cream, 1, 'glow')
}
function rug(x, y, z, w, d, c) {
  box(x, y + 0.018, z, w, 0.032, d, c, 'cloth', 0.016)
  box(x, y + 0.037, z, w - 0.192, 0.012, d - 0.192, cream, 'cloth')
  box(x, y + 0.047, z, w - 0.273, 0.01, d - 0.273, c, 'cloth')
  for (let i = 0; i < 5; i++)
    box(x + (i - 2) * 0.29, y + 0.056, z, 0.17, 0.01, 0.17, cream, 'cloth', 0, PI * 0.25)
}
function living() {
  windowPane(-3.63, 1.57, 3.88, PI, 1.66, 1.46, false)
  paint(2.05, 1.91, 3.861, PI, 1.35, 1.11)
  drawers(1.91, 0, 3.42, PI, 3, '거실 서랍장', 1.56)
  pot(2.32, 1.076, 3.422, 0.65, mint, true)
  light(-1.46, H, 0.75)
  rug(-1.84, 0, 0.84, 3.21, 2.69, 0x419e9d)
  local(-2.95, 0, 0.68, half, () => {
    shadow(0, 0.062, 0, 3.9, 2.14)
    block(0, 0.55, 0, 2.44, 1, 1.042)
    box(0, 0.34, 0, 2.52, 0.41, 1.03, 0x306d75, 'cloth', 0.12)
    box(0, 0.758, -0.416, 2.54, 0.96, 0.32, 0x348991, 'cloth', 0.14)
    for (let i of [-1, 1]) {
      box(i * 1.123, 0.61, 0.015, 0.29, 0.568, 1, 0x378e97, 'cloth', 0.113)
      box(i * 0.481, 0.553, 0.132, 0.961, 0.224, 0.776, 0x67bdb6, 'cloth', 0.092)
      box(i * 0.479, 0.938, -0.216, 0.958, 0.638, 0.298, 0x57b2b3, 'cloth', 0.112, 0, 0, -0.115)
    }
    box(0.656, 0.918, 0.054, 0.464, 0.523, 0.22, 0xffecbb, 'cloth', 0.095, 0, -0.31, -0.28)
    const cushion = moving(-0.659, 0.922, 0.094, () =>
      box(0, 0, 0, 0.47, 0.537, 0.236, gold, 'cloth', 0.08, 0, 0.204, -0.33),
    )
    const p = cushion.position.clone()
    spot(
      3,
      '소파 쿠션 틈',
      -0.606,
      1,
      0.391,
      (t) => {
        cushion.position.copy(p)
        cushion.translateX(t * 0.56)
      },
      '들추기',
    )
  })
  shadow(-1.46, 0.06, 0.88, 1.9, 2.24)
  cyl(-1.46, 0.479, 0.88, 0.566, 0.566, 0.094, honey, 18, 'wood')
  cyl(-1.46, 0.245, 0.88, 0.167, 0.332, 0.412, oak, 12, 'wood')
  block(-1.46, 0.27, 0.88, 0.96, 0.52, 0.96)
  books(-1.69, 0.53, 0.84, 4)
  pot(-4.879, 0, 3.109, 1.63, 0xee7842)
  pot(2.529, 0, -0.266, 1.16, cream)
  paint(1, 1.784, -4.856, 0, 1.07, 0.9)
  local(1.729, 0, -1.942, 0, () => {
    shadow(0, 0, 0, 2.52, 2.16)
    cyl(0, 0.862, 0, 0.811, 0.811, 0.099, honey, 20, 'wood')
    cyl(0, 0.411, 0, 0.151, 0.284, 0.79, oak, 10, 'wood')
    block(0, 0.47, 0, 1.5, 0.907, 1.5)
    cyl(0, 0.94, 0, 0.326, 0.206, 0.144, mint, 16, 'gloss')
    for (let j = 0; j < 6; j++)
      ball(
        0.174 * Math.cos(j * 1.04),
        1.044,
        0.174 * Math.sin(j * 1.04),
        0.204,
        0.191,
        0.202,
        pick([coral, gold]),
      )
    spot(4, '식탁 위 과일 바구니', 0, 1.16, 0)
    for (const i of [-1, 1])
      local(0, 0, i * 0.946, i > 0 ? PI : 0, () => {
        block(0, 0.55, 0, 0.562, 1, 0.573)
        box(0, 0.474, 0, 0.569, 0.089, 0.55, oak, 'wood', 0.028)
        box(0, 0.977, -0.247, 0.554, 0.314, 0.075, 0xcf6841, 'wood', 0.033)
        for (let j of [-1, 1])
          for (let k of [-1, 1])
            box(j * 0.232, k < 0 ? 0.527 : 0.224, k * 0.234, 0.07, k < 0 ? 1.043 : 0.461, 0.07, oak, 'wood')
      })
  })
}
function kitchen() {
  windowPane(-2.56, 1.91, -4.87, 0, 1.848, 1.178, false)
  const green = 0x58a694
  local(-2.4, 0, -4.374, 0, () => {
    block(0, 0.51, 0, 4.279, 1, 0.921)
    shadow(0, 0, 0.11, 6.24, 2.02)
    box(0, 0.49, 0, 4.279, 0.953, 0.9, 0x2c6159, 'wood')
    box(0, 0.966, 0.01, 4.345, 0.121, 1.035, cream, 'stone', 0.036)
    for (let i = -2; i <= 2; i++) {
      box(i * 0.85, 0.512, 0.46, 0.827, 0.814, 0.09, green, 'wood', 0.021)
      box(i * 0.85, 0.512, 0.511, 0.67, 0.68, 0.021, 0x71b9a4, 'wood')
      box(i * 0.85, 0.79, 0.56, 0.306, 0.059, 0.076, gold, 'gloss', 0.023)
    }
    box(-0.195, 1.03, 0, 1.132, 0.049, 0.726, 0x87a2a7, 'gloss', 0.019)
    box(-0.195, 1.057, 0, 0.961, 0.013, 0.595, blueGrey, 'gloss')
    cyl(-0.194, 1.239, -0.364, 0.043, 0.043, 0.44, blueGrey)
    box(-0.194, 1.461, -0.228, 0.089, 0.09, 0.332, blueGrey, 'gloss', 0.035)
    for (let i of [-1, 1]) {
      const x = i * 1.611
      box(x, 2.095, -0.329, 1.061, 1.094, 0.332, 0x825035, 'wood')
      for (let j of [-1, 1]) {
        box(x + j * 0.505, 2.097, -0.172, 0.063, 1.104, 0.61, green, 'wood')
        box(x, 2.096 + j * 0.54, -0.171, 1.076, 0.068, 0.61, green, 'wood')
      }
      const panel = () => {
        box(-0.51, 0, 0, 1.025, 1.033, 0.096, green, 'wood', 0.027)
        box(-0.51, 0, 0.056, 0.866, 0.858, 0.031, 0x76bda1, 'wood')
        ball(-0.875, -0.284, 0.126, 0.122, 0.122, 0.116, gold, 1, 'gloss')
      }
      if (i === 1) {
        const door = moving(x + 0.505, 2.097, 0.141, panel)
        spot(4, '부엌 위 찬장', x, 1.96, 0.369, (t) => (door.rotation.y = t * 1.611), '열기')
      } else local(x + 0.505, 2.097, 0.141, 0, panel)
    }
    pot(1.639, 1.03, 0.076, 0.64, coral, true)
    for (let i of [-1, 1])
      cyl(-1.61 + i * 0.183, 1.204, 0.11, 0.146, 0.14, 0.358, i > 0 ? cream : gold, 12, 'gloss')
  })
  local(-3.969, 0, -1.751, 0, () => {
    // The pantry stands clear of the basement stair entrance.
    shadow(0.719, 0, 0, 1.92, 2.14)
    box(0.719, 1.081, 0, 0.957, 2.159, 0.984, 0xf06046, 'gloss', 0.119)
    block(0.719, 1.081, 0, 0.957, 2.159, 0.984)
    box(0.719, 1.434, 0.493, 0.908, 0.042, 0.013, dark)
    for (let i of [0.956, 1.748]) box(0.382, i, 0.518, 0.07, 0.437, 0.077, cream, 'gloss', 0.028)
    for (let i = 0; i < 3; i++)
      box(
        0.756 + i * 0.078,
        1.8 + i * 0.065,
        0.511,
        0.241,
        0.29,
        0.013,
        pick([cream, gold, mint]),
        'plain',
        0,
        0,
        i * 0.326,
      )
    spot(4, '냉장고 위', 0.719, 2.23, 0.33)
  })
  light(-1.875, H, -2.542)
}
const blueGrey = 0x536570
function bedroom() {
  windowPane(-3.51, 1.597, 3.872, PI, 1.82, 1.51, false)
  windowPane(-5.875, 1.601, -2.956, half, 1.66, 1.51, false)
  windowPane(-2.964, 1.608, -4.87, 0, 1.636, 1.526, false)
  light(-2.37, H, -0.48)
  rug(-2.964, 0, -0.48, 3.91, 2.38, 0xdd7870)
  local(-4.38, 0, 1.454, half, () => {
    shadow(0, 0.072, 0, 3.57, 4.35)
    block(0, 0.442, 0, 2.19, 0.866, 2.797)
    for (let i of [-1, 1])
      for (let j of [-1, 1]) box(i * 0.972, 0.252, j * 1.235, 0.134, 0.51, 0.148, oak, 'wood')
    box(0, 0.941, -1.373, 2.348, 1.122, 0.174, honey, 'wood', 0.075)
    box(0, 0.482, 0, 2.258, 0.157, 2.825, oak, 'wood', 0.046)
    box(0, 0.703, 0, 2.206, 0.317, 2.777, white, 'cloth', 0.128)
    box(0, 0.824, 0.481, 2.273, 0.33, 1.934, 0xf18e77, 'cloth', 0.128)
    box(0, 0.969, -0.319, 2.293, 0.161, 0.364, 0xffd2a6, 'cloth', 0.072)
    for (let j = 0; j < 5; j++) box(0, 0.994, 0.088 + j * 0.268, 2.102, 0.029, 0.078, cream, 'cloth', 0.014)
    for (const i of [-1, 1]) box(i * 0.55, 0.991, -0.911, 1.016, 0.269, 0.663, cream, 'cloth', 0.107)
    spot(5, '침대 밑', 0, 0.277, 1.494, undefined, '숙여 보기')
  })
  drawers(-1.431, 0, 3.452, PI, 5, '침실 서랍장', 1.45)
  cyl(-1.37, 1.34, 3.457, 0.047, 0.047, 0.5, oak)
  cyl(-1.37, 1.609, 3.457, 0.163, 0.303, 0.328, gold, 16, 'cloth')
  paint(-5.832, 1.936, 1.43, half, 1.453, 0.867)
  local(-0.53, 0, -3.919, -half, () => {
    shadow(0, 0, 0, 2.71, 1.59)
    box(0, 1.149, 0, 1.672, 2.298, 0.873, oak, 'wood', 0.057)
    block(0, 1.15, 0, 1.67, 2.3, 0.873)
    for (const i of [-1, 1]) {
      box(i * 0.395, 1.156, 0.448, 0.763, 2.1, 0.089, honey, 'wood', 0.039)
      ball(i * 0.111, 1.126, 0.533, 0.122, 0.122, 0.11, gold, 1, 'gloss')
    }
    spot(5, '침실 옷장', 0, 1.181, 0.633)
  })
  pot(-5.231, 0, -4.28, 1.21, mint, true)
}
function study() {
  windowPane(2.83, 1.59, 3.871, PI, 1.59, 1.46, false)
  windowPane(2.361, 1.589, -4.863, 0, 1.84, 1.4, false)
  light(1.881, H, 0.57)
  rug(1.7, 0, 0.532, 2.013, 2.295, 0x6698c9)
  drawers(1.71, 0, 3.397, PI, 6, '서재 책상 서랍', 2.295, 0x578899)
  books(1.893, 1.071, 3.415, 6)
  local(0.653, 0, 1.21, half, () => {
    box(0, 1.131, 0, 1.86, 2.262, 0.412, 0x854935, 'wood')
    block(0, 1.131, 0, 1.86, 2.262, 0.581)
    for (let j = 0; j < 5; j++) {
      box(0, j * 0.526 + 0.13, 0.188, 1.876, 0.082, 0.427, honey, 'wood')
      if (j < 4) {
        books(-0.811, j * 0.526 + 0.178, 0.3, j === 2 ? 7 : 11 + j)
        books(0.523, j * 0.526 + 0.178, 0.3, 4)
      }
    }
    spot(6, '책장 속 빈칸', 0.13, 1.382, 0.56)
  })
  carton(1.13, 0, -3.954, 6, '서재 이삿짐 상자')
}
function basement() {
  for (const x of [-6, 5]) wall(x, -0.5, 0.23, 9, H, -H, 0x93aebb)
  for (const z of [-5, 4]) wall(-0.5, z, 11, 0.23, H, -H, 0x93aebb)
  local(0, -H, 0, 0, () => {
    box(-0.5, -0.097, -0.5, 11, 0.194, 9, 0xa2a4a9, 'stone')
    for (const z of [-4.859, 3.859]) {
      for (let j = 0; j < 10; j++) box(-0.5, j * 0.315, z, 10.812, 0.016, 0.018, 0xbfd1d4, 'stone')
      for (let j = 0; j < 3; j++)
        bar(-5.7, 2.792 - j * 0.17, z, 4.66, 2.792 - j * 0.17, z, 0.071, j === 0 ? coral : blueGrey)
    }
    for (let x of [-3.39, 0.51, 3.361]) light(x, H, -0.364)
    for (const x of [-2.446, 2.793])
      local(x, 0, -4.24, 0, () => {
        shadow(0, 0.004, 0, 5.2, 2.13)
        block(0, 1.211, 0, 3.036, 2.41, 1.057)
        for (const j of [-1, 1])
          for (const k of [-1, 1]) box(j * 1.48, 1.216, k * 0.492, 0.094, 2.432, 0.094, blueGrey)
        for (let j = 0; j < 3; j++) {
          box(0, 0.161 + j * 0.951, 0, 3.075, 0.089, 1.049, honey, 'wood')
          for (let i = -1; i <= 1; i++)
            if (j < 2 || i !== 1)
              carton(
                i,
                0.211 + j * 0.951,
                0,
                x < 0 ? 7 : undefined,
                x < 0 && j === 1 && i === 0 ? '선반 위 상자' : null,
                0.89,
              )
        }
      })
    carton(1.74, 0, 0.474, 7, '바닥의 큰 상자', 1.28)
    carton(2.872, 0, 0.458)
    carton(2.879, 0.733, 0.464)
    carton(3.536, 0, 3.262)
    drawers(-0.49, 0, 3.394, PI, 7, '낡은 공구함', 2.12, 0xca5643)
    for (let j = 0; j < 4; j++)
      cyl(-0.781 + j * 0.309, 1.262, 3.379, 0.126, 0.118, 0.384, pick([gold, coral, mint]), 10, 'gloss')
    for (let j = 0; j < 3; j++) {
      const x = -2.236 + j * 0.87
      shadow(x, 0, -0.524, 1.32, 1.47)
      cyl(x, 0.558, -0.524, 0.368, 0.368, 1.096, 0x34747f, 16, 'gloss')
      for (const y of [0.191, 0.91]) cyl(x, y, -0.524, 0.39, 0.39, 0.066, blueGrey, 16)
      block(x, 0.58, -0.524, 0.746, 1.16, 0.746)
    }
    spot(7, '창고 드럼통', -2.24, 1.186, -0.524)
  })
}
export function interior() {
  floor(0, -4.15, 5)
  floor(H, -6, 3.15)
  box(-0.5, H * 2 - 0.209, -0.5, 11, 0.418, 9, cream, 'wall')
  for (const [z, len] of [
    [-3.86, 2.28],
    [1.51, 4.98],
  ])
    wall(0.2, z, 0.154, len, H, H, 0xbddace)
  stair(3.968, 0, -1, '2F ↑')
  stair(-4.963, -H, 1, 'B1 ↓')
  for (const y of [-H, 0, H]) {
    const c = y < 0 ? blueGrey : cream
    for (let z of [-4.85, 3.85]) {
      for (let i of [-1, 1]) box(i * 3 - 0.5, y + 0.102, z, 4.7, 0.204, 0.076, c, 'wood')
      if (y !== 0 || z < 0) box(-0.5, y + 0.102, z, 1.5, 0.204, 0.076, c, 'wood')
    }
    for (let x of [-5.85, 4.85]) box(x, y + 0.102, -0.51, 0.087, 0.204, 8.83, c, 'wood')
  }
  living()
  kitchen()
  local(0, H, 0, 0, () => {
    bedroom()
    study()
  })
  basement()
}
