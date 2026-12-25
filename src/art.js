import * as T from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'

export const scene = new T.Scene()
export const PI = Math.PI,
  half = PI / 2
export const cream = 0xfff4dc,
  white = 0xfffdf3,
  dark = 0x293348,
  oak = 0xb5683f,
  honey = 0xe59953,
  coral = 0xe74535,
  gold = 0xffbe37,
  mint = 0x42b597
let seed = 8731
export function rand() {
  seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
  return seed / 4294967296
}
export const pick = (a) => a[Math.floor(rand() * a.length)]
export function canvas(w, h, paint) {
  const c = document.createElement('canvas')
  c.width = w
  c.height = h
  paint(c.getContext('2d'), w, h)
  const t = new T.CanvasTexture(c)
  t.colorSpace = T.SRGBColorSpace
  return t
}
// The same tile drives grain color and tangent-space relief.
function surface(type) {
  const n = 256,
    a = new Float32Array(n * n),
    color = new Uint8Array(n * n * 4),
    normal = new Uint8Array(n * n * 4)
  const sin = Math.sin,
    k = (2 * PI) / n
  for (let j = 0; j < n; j++)
    for (let i = 0; i < n; i++) {
      const x = k * i,
        y = k * j,
        p = j * n + i,
        noise = rand() - 0.5
      let v = noise * 0.15
      if (type === 'wood') {
        const u = y + 0.1 * sin(x + y * 2) + 0.035 * sin(3 * x - y * 5)
        v += 0.29 * sin(10 * u) + 0.17 * sin(28 * u) + 0.1 * sin(60 * u)
      }
      if (type === 'cloth') v += 0.32 * (sin(x * 60) + sin(y * 60))
      if (type === 'grass')
        v += 0.3 * sin(x * 3 + sin(2 * y)) * sin(y * 2 + x) + noise * 0.52 + 0.12 * sin(y * 5 + sin(x * 9))
      if (type === 'stone') v += 0.24 * sin(x * 4 + sin(3 * y)) * sin(y * 4 + x) + noise * 0.4
      if (type === 'roof') {
        const row = Math.floor(j / 64),
          t = j % 64,
          u = (i + 32 * (row % 2)) % 64
        v += t / 100 - (t < 4 || u < 3 ? 0.9 : 0) + 0.08 * sin(row * 8 + Math.floor(u + i - u) / 64)
      }
      a[p] = v
    }
  for (let j = 0; j < n; j++)
    for (let i = 0; i < n; i++) {
      const p = j * n + i,
        q = p * 4,
        val = a[p],
        s = type === 'roof' ? 65 : 44
      color[q] = color[q + 1] = color[q + 2] = Math.min(255, 239 + val * (type === 'roof' ? 40 : 17))
      normal[q] = 128 + (val - a[j * n + ((i + 1) % n)]) * s
      normal[q + 1] = 128 + (val - a[((j + 1) % n) * n + i]) * s
      normal[q + 2] = 255
      normal[q + 3] = color[q + 3] = 255
    }
  const maps = [color, normal].map((data) => {
    const tex = new T.DataTexture(data, n, n)
    tex.wrapS = tex.wrapT = T.RepeatWrapping
    tex.generateMipmaps = true
    tex.minFilter = T.LinearMipMapLinearFilter
    tex.magFilter = T.LinearFilter
    tex.needsUpdate = true
    return tex
  })
  return { map: maps[0], normalMap: maps[1], normalScale: new T.Vector2(0.46, 0.46) }
}
const mats = {}
for (const kind of ['plain', 'wood', 'cloth', 'stone', 'grass', 'roof', 'wall', 'gloss']) {
  const mat = new T.MeshPhongMaterial({
    vertexColors: true,
    shininess: kind === 'gloss' ? 32 : 9,
    specular: kind === 'gloss' ? 0x555555 : 0x0c0c0c,
    ...(['plain', 'gloss'].includes(kind) ? {} : surface(kind)),
  })
  // Slightly lifted blue shadows, warm highlights and a gentle contrast curve.
  mat.onBeforeCompile = (shader) => {
    shader.fragmentShader = shader.fragmentShader.replace(
      '#include <colorspace_fragment>',
      `
      vec3 rgb=gl_FragColor.rgb;
      rgb=mix(vec3(dot(rgb,vec3(.23,.68,.09))),rgb,1.07);
      gl_FragColor.rgb=rgb*vec3(1.018,1.,.98)+vec3(.005,.007,.016)*exp(-rgb*4.);
      #include <colorspace_fragment>
    `,
    )
  }
  mats[kind] = mat
}
mats.shade = new T.MeshBasicMaterial({
  map: canvas(64, 64, (c, w) => {
    let g = c.createRadialGradient(32, 32, 0, 32, 32, 32)
    g.addColorStop(0, '#27133580')
    g.addColorStop(0.55, '#28163246')
    g.addColorStop(1, '#38214200')
    c.fillStyle = g
    c.fillRect(0, 0, w, w)
  }),
  transparent: true,
  depthWrite: false,
})
mats.glow = new T.MeshBasicMaterial({ vertexColors: true })
const cube = new T.BoxGeometry(),
  plane = new T.PlaneGeometry(),
  geos = new Map()
function geo(id, create) {
  if (!geos.has(id)) geos.set(id, create())
  return geos.get(id)
}
let frame = new T.Matrix4(),
  batch = new Map(),
  fixed = true
function transform(x, y, z, rx, ry, rz) {
  return new T.Matrix4()
    .makeRotationFromEuler(new T.Euler(rx, ry, rz, 'YXZ'))
    .setPosition(x, y, z)
    .premultiply(frame)
}
export function local(x, y, z, yaw, fn) {
  const prev = frame
  frame = transform(x, y, z, 0, yaw, 0)
  fn()
  frame = prev
}
export function point(x, y, z) {
  return new T.Vector3(x, y, z).applyMatrix4(frame)
}
export function moving(x, y, z, make) {
  const prev = frame,
    old = batch,
    g = new T.Group()
  batch = new Map()
  fixed = false
  g.position.copy(point(x, y, z))
  g.quaternion.setFromRotationMatrix(frame)
  frame = new T.Matrix4()
  make()
  flush(g)
  frame = prev
  batch = old
  fixed = true
  scene.add(g)
  return g
}
const v = new T.Vector3(),
  norm = new T.Vector3(),
  color = new T.Color(),
  nmat = new T.Matrix3()
function put(shape, m, w, h, d, tint, kind, uv = [w, h, d], gradient = 0.06) {
  const { position, normal, uv: tex } = shape.attributes,
    indices = shape.index?.array
  const tile = fixed
    ? Math.floor((m.elements[12] + 5) / 10) +
      ':' +
      Math.floor((m.elements[14] + 5) / 10) +
      ':' +
      Math.floor((m.elements[13] + 0.15) / 3.25)
    : ''
  const key = kind + tile
  if (!batch.has(key)) batch.set(key, { kind, pos: [], n: [], uv: [], rgb: [], idx: [] })
  const b = batch.get(key),
    start = b.pos.length / 3
  m.scale(v.set(w, h, d))
  nmat.getNormalMatrix(m)
  color.set(tint)
  const scale = kind === 'grass' ? 3 : kind === 'roof' ? 1.7 : kind === 'cloth' ? 0.7 : 1.6
  for (let i = 0; i < position.count; i++) {
    norm.fromBufferAttribute(normal, i)
    const side = Math.abs(norm.x) > 0.65,
      top = Math.abs(norm.y) > 0.65
    const s = (side ? uv[2] : uv[0]) / scale,
      t = (top ? uv[2] : uv[1]) / scale
    b.uv.push(tex.getX(i) * s, tex.getY(i) * t)
    norm.applyNormalMatrix(nmat)
    v.fromBufferAttribute(position, i)
    const gain = 1 - gradient * (0.5 - v.y / (uv[1] / h))
    b.rgb.push(color.r * gain, color.g * gain, color.b * gain)
    v.applyMatrix4(m)
    b.pos.push(v.x, v.y, v.z)
    b.n.push(norm.x, norm.y, norm.z)
    if (!indices) b.idx.push(start + i)
  }
  if (indices) for (const i of indices) b.idx.push(i + start)
}
export function flush(root = scene) {
  for (const b of batch.values()) {
    const g = new T.BufferGeometry()
    for (const [name, array, stride] of [
      ['position', b.pos, 3],
      ['normal', b.n, 3],
      ['color', b.rgb, 3],
      ['uv', b.uv, 2],
    ])
      g.setAttribute(name, new T.Float32BufferAttribute(array, stride))
    g.setIndex(b.idx)
    const mesh = new T.Mesh(g, mats[b.kind])
    mesh.castShadow = mesh.receiveShadow = !['shade', 'glow'].includes(b.kind)
    mesh.matrixAutoUpdate = false
    root.add(mesh)
  }
  batch.clear()
}
export function box(x, y, z, w, h, d, c, kind = 'plain', r = 0, ry = 0, rz = 0, rx = 0) {
  const m = transform(x, y, z, rx, ry, rz)
  if (r)
    put(
      geo([w, h, d, r].join(), () => new RoundedBoxGeometry(w, h, d, 1, r)),
      m,
      1,
      1,
      1,
      c,
      kind,
      [w, h, d],
    )
  else put(cube, m, w, h, d, c, kind)
}
export function ball(x, y, z, w, h, d, c, detail = 0, kind = 'plain', rz = 0, rx = 0) {
  put(
    geo('b' + detail, () => new T.DodecahedronGeometry(0.5, detail)),
    transform(x, y, z, rx, 0, rz),
    w,
    h,
    d,
    c,
    kind,
    undefined,
    0.3,
  )
}
export function cyl(x, y, z, rt, rb, h, c, n = 12, kind = 'plain', rz = 0, rx = 0) {
  put(
    geo('c' + n + ':' + rt / rb, () => new T.CylinderGeometry(rt / rb, 1, 1, n)),
    transform(x, y, z, rx, 0, rz),
    rb,
    h,
    rb,
    c,
    kind,
  )
}
export function bar(x, y, z, X, Y, Z, r, c, n = 8, kind = 'wood', end = r) {
  const dir = new T.Vector3(X - x, Y - y, Z - z),
    len = dir.length()
  const m = new T.Matrix4().makeRotationFromQuaternion(
    new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), dir.normalize()),
  )
  m.setPosition((x + X) / 2, (y + Y) / 2, (z + Z) / 2).premultiply(frame)
  put(
    geo('c' + n + ':' + end / r, () => new T.CylinderGeometry(end / r, 1, 1, n)),
    m,
    r,
    len,
    r,
    c,
    kind,
  )
}
export function shadow(x, y, z, w, d) {
  put(plane, transform(x, y + 0.012, z, -half, 0, 0), w, d, 1, white, 'shade')
}
export function ring(x, y, z, r, s, c, rx = 0) {
  put(
    geo('r' + s / r, () => new T.TorusGeometry(1, s / r, 6, 24)),
    transform(x, y, z, rx, 0, 0),
    r,
    r,
    r,
    c,
    'plain',
  )
}
export function sign(x, y, z, w, h, paint) {
  const tex = canvas(512, Math.round((512 * h) / w), paint)
  const mesh = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ map: tex, transparent: true }))
  mesh.applyMatrix4(transform(x, y, z, 0, 0, 0))
  scene.add(mesh)
}
