import * as T from 'three'
import {
  scene,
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
  ring,
} from './art.js'
import { block, spot } from './space.js'
import { blooms, carton, pot } from './props.js'

const greens = [0x6db634, 0x93cc3c, 0x579f3d, 0xaacc3e],
  bark = 0x965535
function tree(x, z, s, sun = false, near = true) {
  const colors = sun ? [0xf9ad27, 0xffcd36, 0xf9951f] : [0x82bb30, 0x659e2a, 0x97ca37, 0x479044]
  local(x, 0, z, rand(), () => {
    cyl(0, 1.55 * s, 0, 0.2 * s, 0.35 * s, s * 3.3, bark, 9, 'wood')
    if (near) {
      shadow(0, 0.005, 0, s * 4, s * 3.4)
      for (let i = 0; i < 5; i++)
        local(0, 0, 0, i * 1.257, () =>
          bar(0.18 * s, 0.88 * s, 0, 0.57 * s, 0.01, 0, 0.113 * s, bark, 6, 'wood', 0.192 * s),
        )
    }
    for (let i = 0; i < 6; i++)
      local(0, 0, 0, i * 2.4, () => {
        const y = (2.93 + rand() * 1.65) * s
        bar(0, y * 0.48, 0, s * 1.2, y, 0, 0.162 * s, bark, 7, 'wood', 0.09 * s)
        ball(s * 1.2, y, 0, s * (2.38 + rand()), s * 2.44, s * 2.39, pick(colors), near ? 1 : 0)
      })
    ball(0, 4.95 * s, 0, 3.51 * s, 2.81 * s, 3.44 * s, pick(colors), 1)
  })
  if (near) block(x, 1, z, 0.75 * s, 2, 0.75 * s)
}
function bush(x, z, s = 1, flowers = false) {
  shadow(x, 0.01, z, 2 * s, 1.6 * s)
  for (let j = -1; j <= 1; j++) {
    const h = s * (0.75 + rand() * 0.34 - Math.abs(j) * 0.24)
    ball(x + j * 0.48 * s, h * 0.39, z + 0.14 * rand(), 0.94 * s, h, 0.97 * s, pick(greens))
    if (flowers) {
      blooms(x + j * 0.42 * s, h * 0.74, z + 0.356 * s, 0.82)
      blooms(x + j * 0.42 * s + 0.16, h * 0.58, z + 0.48 * s, 0.68)
    }
  }
}
function turf(x, z, s, zone, name) {
  shadow(x, 0.009, z, 1.6 * s, s)
  const leaves = moving(x, 0, z, () => {
    for (let i = 0; i < 23; i++) {
      const a = rand() * PI * 2,
        r = rand() * 0.46 * s
      local(r * Math.sin(a), 0, r * Math.cos(a), a, () => {
        bar(0, 0.01, 0, 0.24 * s, (0.22 + rand() * 0.31) * s, 0, 0.083 * s, pick(greens), 4, 'plain', 0.002)
      })
    }
    for (let i = -1; i <= 1; i++) blooms(i * 0.27 * s, 0.32 * s, 0.21 * s * rand(), s * 0.77, white)
  })
  spot(zone, name, x, 0.42 * s, z, (t) => (leaves.scale.y = 1 - t * 0.77), '풀 헤치기')
}
function fence(x, z, yaw, len) {
  local(x, 0, z, yaw, () => {
    for (let y of [0.33, 0.82]) box(0, y, 0, len, 0.15, 0.097, cream, 'wood')
    for (let i = 0; i < len * 2.5; i++) {
      const X = -len / 2 + i * 0.4
      if (i % 7 === 0) {
        box(X, 0.65, 0.037, 0.244, 1.3, 0.246, cream, 'wood')
        box(X, 1.31, 0.037, 0.322, 0.1, 0.32, white, 'wood')
        cyl(X, 1.43, 0.037, 0.026, 0.23, 0.165, white, 4)
      } else {
        box(X, 0.55, 0.104, 0.29, 1.1, 0.089, white, 'wood')
        box(X, 1.092, 0.104, 0.204, 0.204, 0.087, white, 'wood', 0, 0, PI / 4)
      }
    }
  })
}
function mailbox() {
  local(-2.38, 0, 11.99, 0.57, () => {
    shadow(0, 0, 0, 1.49, 1)
    block(0, 0.76, 0, 0.53, 1.53, 0.91)
    box(0, 0.629, 0, 0.18, 1.29, 0.18, cream, 'wood', 0.013)
    box(0, 1.064, 0.12, 0.214, 0.163, 1.036, cream, 'wood', 0.013)
    box(0, 0.9, 0.261, 0.124, 0.12, 0.5, cream, 'wood', 0, 0, 0, -0.777)
    box(0, 1.376, 0.12, 0.597, 0.46, 0.947, 0xc92925, 'gloss', 0.055)
    cyl(0, 1.554, 0.12, 0.3, 0.3, 0.948, coral, 18, 'gloss', 0, half)
    box(0, 1.372, 0.593, 0.539, 0.399, 0.044, 0x642926)
    cyl(0, 1.548, 0.598, 0.273, 0.273, 0.04, 0x642926, 18, 'plain', 0, half)
    const lid = moving(0, 1.16, 0.626, () => {
      box(0, 0.22, 0, 0.539, 0.428, 0.052, coral, 'gloss', 0.026)
      cyl(0, 0.39, 0, 0.268, 0.268, 0.054, coral, 18, 'gloss', 0, half)
      box(0, 0.62, 0.04, 0.128, 0.062, 0.093, cream, 'gloss', 0.02)
      box(0, 0.286, 0.034, 0.311, 0.175, 0.011, cream)
      for (const i of [-1, 1])
        box(0.075 * i, 0.315, 0.045, 0.178, 0.014, 0.011, 0xb34432, 'plain', 0, 0, i * 0.54)
    })
    box(0.33, 1.773, 0.167, 0.061, 0.65, 0.07, cream, 'gloss')
    box(0.33, 2.018, 0.03, 0.067, 0.19, 0.322, gold, 'gloss', 0.028)
    cyl(0.344, 1.46, 0.172, 0.065, 0.065, 0.1, cream, 12, 'gloss', half)
    spot(0, '빨간 우편함', 0, 1.58, 0.722, (t) => (lid.rotation.x = t * 1.59), '열기')
  })
}
function backyard() {
  local(-6.5, 0, -8.86, 0.41, () => {
    block(0, 0.65, 0, 1.83, 1.3, 1.84)
    box(0, 0.61, 0, 1.75, 1.22, 1.74, 0xf4ac51, 'wood')
    for (let i of [-1, 1]) box(i * 0.526, 1.571, 0, 1.4, 0.15, 2.19, coral, 'wood', 0.04, 0, -i * 0.621)
    for (let j = 0; j < 6; j++) box(0, 1.273 + j * 0.1, 0, 1.75 - j * 0.26, 0.105, 1.74, 0xf4ac51, 'wood')
    box(0, 0.32, 0.878, 0.79, 0.64, 0.059, dark)
    cyl(0, 0.635, 0.883, 0.394, 0.394, 0.05, dark, 16, 'plain', 0, half)
    box(0, 1.272, 0.905, 0.86, 0.209, 0.08, cream, 'wood', 0.042)
    spot(1, '강아지 집', 0, 0.55, 1.05)
  })
  for (let j = 0; j < 2; j++) {
    const z = -9.95 + j * 1.45
    box(4, 0.23, z, 4.79, 0.42, 1.18, oak, 'wood', 0.04)
    box(4, 0.464, z, 4.6, 0.07, 1.04, 0x6b4228, 'stone')
    block(4, 0.25, z, 4.79, 0.5, 1.18)
    for (let i = 0; i < 9; i++) {
      const x = 1.99 + i * 0.51
      ball(x, 0.596, z, 0.496, 0.422, 0.476, 0x60ab43)
      ball(x + 0.1, 0.773, z + 0.05, 0.214, 0.224, 0.233, j ? coral : gold)
    }
  }
  spot(1, '텃밭의 토마토', 4, 0.86, -8.42)
  carton(9.52, 0, -6.46, 1, '뒷마당 나무 옆 박스', 1.2)
  turf(-0.36, -7.17, 1.47, 1, '뒷마당 잔디')
  for (const x of [-3.18, 1.23]) cyl(x, 1.22, -10, 0.068, 0.068, 2.44, cream, 8, 'wood')
  bar(-3.18, 2.23, -10, 1.23, 2.23, -10, 0.018, oak)
  for (let i = 0; i < 4; i++) {
    const x = -2.64 + i * 1.04
    box(x, 1.708, -10, 0.811, 1.04, 0.065, pick([white, 0x60bfc6, 0xff9d69, 0xffd76d]), 'cloth', 0.031)
    for (let j of [-1, 1]) box(x + j * 0.3, 2.218, -10, 0.059, 0.192, 0.093, honey, 'wood')
  }
}
export function yard() {
  for (const [x, z, w, d] of [
    [-29, 8, 46, 104],
    [29, 8, 48, 104],
    [-0.5, -24.5, 11, 39],
    [-0.5, 32, 11, 56],
  ])
    box(x, -0.128, z, w, 0.24, d, 0x9bce48, 'grass')
  // The basement opening goes through the terrain, not through a hidden teleport.
  fence(1, -12, 0, 28)
  fence(-13, 6, half, 36)
  fence(15, 6, -half, 36)
  fence(1, 24, PI, 28)
  for (let i = 0; i < 17; i++) {
    const z = 6.98 + i * 1.039,
      x = 0.5 * Math.sin(i * 0.409)
    for (const j of [-1, 1]) {
      const w = 1.23 + rand() * 0.21
      box(
        x + j * 0.68,
        0.009,
        z,
        w,
        0.068,
        0.939 + rand() * 0.066,
        pick([0xffdfa9, 0xf0c99a, 0xf8d9ae, 0xf6d2a3]),
        'stone',
        0.033,
        (rand() - 0.5) * 0.079,
      )
    }
  }
  for (let j = 0; j < 7; j++)
    for (const i of [-1, 1])
      box(8 + i * 1.335, 0.005, 4.48 + j * 3, 2.633, 0.068, 2.956, 0xe7d7c2, 'stone', 0.03)
  for (let j = 0; j < 6; j++) box(2.912 + j * 0.49, 0.008, 9.28, 0.51, 0.067, 1.42, 0xf4d1a1, 'stone', 0.03)
  for (const [x, z, s, sun] of [
    [-8.7, 6.5, 1.46],
    [-7.82, 14, 1.21, true],
    [12.6, 5.36, 1.33],
    [11.97, 14.81, 1.09],
    [11.5, -7, 1.26],
    [-10, -7.6, 1.23, true],
    [-6, 21, 1.16],
    [6, 22, 1.25, true],
  ])
    tree(x, z, s, sun)
  for (let i = 0; i < 56; i++) {
    const a = i * 2.4,
      r = 23 + rand() * 12,
      x = r * Math.sin(a),
      z = 5 + r * Math.cos(a)
    if (i % 4 === 0) tree(x, z, 1.18 + rand() * 0.65, false, false)
    else {
      const h = 5 + rand() * 9
      for (let j = 0; j < 3; j++)
        cyl(
          x,
          h * (0.29 + 0.211 * j),
          z,
          0.025,
          h * (0.321 - j * 0.05),
          h * 0.611,
          pick([0x4d9d74, 0x3b8677, 0x70ad69]),
          8,
        )
    }
    if (i % 4 === 1) ball(x * 1.65, 0, z * 1.65, 31, 12 + rand() * 18, 29, 0x7fc19c, 1)
  }
  for (const side of [-12.2, 14.2])
    for (let j = 0; j < 19; j++) bush(side, -10 + j * 1.818, 1.25 + rand() * 0.53)
  for (let j = 0; j < 14; j++) bush(-11.23 + j * 1.86, -11.3, 1.29)
  for (const [x, z, s] of [
    [-5.6, 6.57, 1.24],
    [-4, 6.7, 1.21],
    [-2.53, 6.81, 0.9],
    [2.33, 6.64, 1],
    [3.66, 6.63, 1.29],
    [4.75, 6.33, 0.82],
    [-3.4, 12.02, 1.03],
    [3.7, 13.76, 1.11],
    [11.75, 3.5, 1.1],
    [-7.2, 5.9, 1.62],
    [-7.7, 12.5, 1.56],
    [11.87, 11.41, 1.55],
    [-7.07, -3.53, 1.24],
    [4.98, 18.85, 1.27],
  ])
    bush(x, z, s, true)
  for (let i = 0; i < 720; i++) {
    const x = rand() * 26 - 12,
      z = rand() * 33 - 11
    if (Math.abs(x) < 1.92 || (x > 5.18 && x < 10.8) || (x > -6.2 && x < 5.2 && z < 6.6 && z > -5.3)) continue
    const h = 0.09 + rand() * 0.14
    for (let j = -1; j <= 1; j++)
      bar(
        x,
        0,
        z,
        x + 0.092 * j,
        h * (1 - 0.238 * Math.abs(j)),
        z + 0.034 * j,
        0.038,
        pick(greens),
        3,
        'plain',
        0.001,
      )
    if (rand() < 0.12) blooms(x, h, z, 0.57)
  }
  for (let i = 0; i < 52; i++) {
    const z = 7 + rand() * 13,
      x = (i % 2 ? 1 : -1) * (1.97 + rand() * 1.23) + 0.45 * Math.sin((z - 7) * 0.39)
    if (z > 8.5 && z < 10 && x > 0) continue
    blooms(x, 0.155, z, 0.54 + rand() * 0.44, pick([gold, white, white, 0xff8852]))
    ball(x, 0.086, z, 0.28, 0.183, 0.284, 0x6aae2c)
  }
  mailbox()
  turf(3.32, 11.11, 1.55, 0, '돌길 옆 잔디')
  turf(-6.49, 8.57, 1.65, 0, '큰 나무 아래 잔디')
  turf(-3.74, 18.3, 1.55, 0, '울타리 앞 잔디')
  backyard()
  for (let i = 0; i < 19; i++) {
    const a = i * 2.4,
      x = 39 * Math.sin(a),
      z = 39 * Math.cos(a),
      y = 9 + rand() * 12
    for (let j = -2; j <= 2; j++)
      ball(x + j * 1.98, y - 0.47 * Math.abs(j), z, 5, 4.44 - 1.38 * Math.abs(j), 4.27, white, 1, 'glow')
  }
  const sky = new T.Mesh(
    new T.SphereGeometry(102, 32, 24),
    new T.ShaderMaterial({
      side: T.BackSide,
      depthWrite: false,
      vertexShader:
        'varying float h; void main(){ h=normalize(position).y;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader: `varying float h; void main(){
      gl_FragColor=vec4(mix(vec3(.87,.953,.946),vec3(.20,.667,.978),smoothstep(-.12,.62,h)),1.);
    }`,
    }),
  )
  sky.renderOrder = -5
  scene.add(sky)
}

// Cloud banks on the skyline, and swallows beyond the rooftop.
export function skyline() {
  for (const [x, y, z, s] of [
    [-17, 19.8, -18, 1.27],
    [10, 16, -16, 1.16],
    [13, 29, -23, 0.78],
    [-12, 34, -29, 0.88],
  ]) {
    for (const [u, v, w, h] of [
      [-4, 0, 5, 1.7],
      [-2, 1, 5, 3.4],
      [0.6, 1.3, 4.66, 4.53],
      [2.7, 0.44, 4.4, 2.87],
      [4.95, 0, 3, 1.39],
    ]) {
      ball(x + u * s, y + v * s, z, w * s, h * s, 3.8 * s, 0xfffefa, 1, 'glow')
    }
  }
  for (const [x, y, z, s] of [
    [-3, 18, -10, 0.38],
    [-1.5, 19, -10, 0.63],
    [0.31, 18.58, -11, 0.41],
    [3.75, 26, -14, 0.55],
    [5.2, 25.5, -14, 0.35],
  ]) {
    for (const i of [-1, 1]) {
      bar(x, y, z, x + i * 0.64 * s, y + 0.54 * s, z, 0.093 * s, 0x365077, 6, 'glow', 0.124 * s)
      bar(
        x + i * 0.64 * s,
        y + 0.54 * s,
        z,
        x + i * 1.33 * s,
        y + 0.46 * s,
        z,
        0.124 * s,
        0x365077,
        6,
        'glow',
        0.008 * s,
      )
    }
  }
}
export function butterflies() {
  const butterflies = []
  for (const [x, y, z, c] of [
    [-2, 1.16, 9.4, 0xffad20],
    [2.36, 1.3, 12.77, 0xfff9c4],
    [4.26, 1.31, 8.48, 0xff9228],
    [-5, 1.45, 17.31, 0xffa329],
    [-1.71, 1.36, -7.61, 0xffe565],
  ]) {
    const wings = [-1, 1].map((i) =>
      moving(x, y, z, () => {
        ball(i * 0.057, 0, 0, 0.127, 0.044, 0.137, c)
        ball(i * 0.051, 0, 0.064, 0.087, 0.036, 0.091, 0xff8942)
      }),
    )
    butterflies.push((t) => {
      for (let i = 0; i < 2; i++) {
        const w = wings[i]
        w.position.set(
          x + 0.62 * Math.sin(t * 1.09 + z),
          y + 0.23 * Math.cos(t * 2 + x) + 0.049 * Math.cos(t * 3.84),
          z + 0.65 * Math.cos(t + x),
        )
        w.rotation.set(0.42, t + x, (i ? 1 : -1) * (0.28 + Math.sin(t * 19 + x) * 0.94), 'YXZ')
      }
    })
  }
  return (t) => butterflies.forEach((fn) => fn(t))
}
