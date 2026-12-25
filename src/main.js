import { interior } from './inside.js'
import * as T from 'three'
import { scene, flush } from './art.js'
import { yard, skyline, butterflies } from './yard.js'
import { house, garage, roofDetails } from './house.js'

const $ = (id) => document.getElementById(id)
$('game').addEventListener('webglcontextcreationerror', () => {
  $('loading').querySelector('span').textContent = 'WebGL 2를 지원하는 브라우저로 열어 주세요.'
})
const renderer = new T.WebGLRenderer({
  antialias: true,
  canvas: $('game'),
  alpha: false,
  powerPreference: 'high-performance',
})
const camera = new T.PerspectiveCamera(62, 1, 0.045, 135)
camera.rotation.order = 'YXZ'
scene.fog = new T.FogExp2(0xc2e4f7, 0.021)
const sun = new T.DirectionalLight(0xffebcb, 2.31)
sun.position.set(-10, 16, 9)
sun.castShadow = true
Object.assign(sun.shadow.camera, { left: -21, right: 21, top: 22, bottom: -22, near: 0.2, far: 56 })
sun.shadow.mapSize.set(2048, 2048)
sun.shadow.bias = -0.00025
sun.shadow.normalBias = 0.032
sun.shadow.radius = 2
renderer.shadowMap.enabled = true
renderer.shadowMap.type = T.PCFSoftShadowMap
renderer.shadowMap.autoUpdate = false
scene.add(sun, new T.HemisphereLight(0xf0f7ff, 0xffe3ce, 1.97))
function zone(make) {
  const start = scene.children.length
  const g = new T.Group()
  make()
  flush()
  for (const object of scene.children.slice(start)) g.add(object)
  scene.add(g)
  return g
}
const outdoors = zone(() => {
  yard()
  skyline()
})
const flutter = butterflies()
house()
garage()
flush()
const gables = zone(roofDetails)
const indoors = zone(interior)
renderer.shadowMap.needsUpdate = true
function resize() {
  camera.aspect = innerWidth / innerHeight
  camera.fov = Math.max(58, Math.min(87, 60 + Math.max(0, 1.4 - camera.aspect) * 26))
  camera.updateProjectionMatrix()
  renderer.setPixelRatio(
    Math.min(
      1.75,
      devicePixelRatio,
      Math.sqrt((matchMedia('(pointer:coarse)').matches ? 1330000 : 2210000) / (innerWidth * innerHeight)),
    ),
  )
  renderer.setSize(innerWidth, innerHeight, false)
}
resize()
window.addEventListener('resize', resize)
import { play } from './game.js'
play(renderer, camera, outdoors, indoors, flutter, gables)
