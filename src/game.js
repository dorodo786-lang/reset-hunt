import * as T from 'three'
import { scene, canvas, box, cyl, moving, ring, white, gold, dark, coral, half, PI } from './art.js'
import { H, spots, route, walk, zones, location, visible } from './space.js'
import { door } from './house.js'

const $ = (id) => document.getElementById(id)
const clamp = T.MathUtils.clamp,
  damp = T.MathUtils.damp
const pad = (n) => String(n).padStart(2, '0')
const format = (t) => pad(Math.floor(t / 60)) + ':' + pad(Math.floor(t % 60))
function text(id, v) {
  if ($(id).textContent !== v) $(id).textContent = v
}
function storage(key, value) {
  try {
    if (value == null) return localStorage.getItem('resetHunt.' + key)
    localStorage.setItem('resetHunt.' + key, value)
  } catch {}
}
let muted = storage('mute') === 'true',
  audio
function tapSound(freq = 580, length = 0.12, end = 220, vol = 0.06) {
  if (muted || !window.AudioContext) return
  try {
    audio ??= new AudioContext()
    if (audio.state === 'suspended') audio.resume()
    const osc = audio.createOscillator(),
      gain = audio.createGain(),
      t = audio.currentTime
    osc.type = 'sine'
    osc.frequency.setValueAtTime(freq, t)
    osc.frequency.exponentialRampToValueAtTime(end, t + length)
    gain.gain.setValueAtTime(vol, t)
    gain.gain.exponentialRampToValueAtTime(0.0001, t + length)
    osc.connect(gain).connect(audio.destination)
    osc.start()
    osc.stop(t + length)
  } catch {}
}
function celebrate() {
  const root = document.createElement('div')
  root.id = 'confetti'
  document.body.append(root)
  for (let i = 0; i < 74; i++) {
    const b = document.createElement('b')
    root.append(b)
    b.style.left = Math.random() * 100 + '%'
    b.style.background = ['#ffc948', '#ff5948', '#67daac', '#7acfff', '#fff2db'][i % 5]
    b.animate(
      [
        { transform: 'translateY(0)' },
        {
          transform:
            'translate(' +
            Math.round(Math.random() * 240 - 120) +
            'px,115vh) rotate(' +
            Math.round(480 + Math.random() * 620) +
            'deg)',
        },
      ],
      { duration: 1400 + Math.random() * 1300, delay: Math.random() * 780 },
    )
  }
  setTimeout(() => root.remove(), 3600)
}
function resetButton() {
  const g = moving(0, 0, 0, () => {
    cyl(0, 0, 0, 0.244, 0.24, 0.08, dark, 32, 'gloss')
    cyl(0, 0.04, 0, 0.222, 0.222, 0.041, 0xcfd6da, 32, 'gloss')
    cyl(0, 0.088, 0, 0.203, 0.203, 0.082, 0xb32725, 32, 'gloss')
    cyl(0, 0.14, 0, 0.188, 0.203, 0.058, 0xfe3c2d, 32, 'gloss')
    ring(0, 0.166, 0, 0.175, 0.009, 0xff7255, half)
    for (let j = 0; j < 25; j++) {
      const a = j * 0.198 - 0.66
      box(0.096 * Math.cos(a), 0.174, 0.096 * Math.sin(a), 0.029, 0.01, 0.024, white, 'glow', 0, -a)
    }
    cyl(0.073, 0.181, -0.079, 0.05, 0.05, 0.014, white, 3, 'glow')
  })
  const halo = new T.Sprite(
    new T.SpriteMaterial({
      map: canvas(128, 128, (c, w) => {
        const grad = c.createRadialGradient(64, 64, 0, 64, 64, 64)
        grad.addColorStop(0, '#fffe9e')
        grad.addColorStop(0.45, '#ffd54299')
        grad.addColorStop(1, '#ffd54200')
        c.fillStyle = grad
        c.fillRect(0, 0, w, w)
      }),
      depthWrite: false,
      depthTest: true,
      transparent: true,
    }),
  )
  halo.position.y = -0.11
  halo.renderOrder = 19
  g.add(halo)
  halo.scale.set(1.3, 1.3, 1)
  g.traverse((child) => {
    if (!child.isMesh) return
    child.castShadow = false
    child.material = child.material.clone()
    child.renderOrder = 20
    if (child.material.emissive) child.material.emissive.setHex(0x260802)
  })
  return g
}
export function play(renderer, camera, exterior, interior, flutter, gables) {
  const player = new T.Vector3(),
    look = new T.Vector3(),
    v = new T.Vector3()
  const item = resetButton()
  // Keep depth testing between the button's own surfaces in a separate overlay.
  const overlay = new T.Scene()
  overlay.add(item, new T.HemisphereLight(0xffffff, 0xffefbb, 2.44))
  const light = new T.DirectionalLight(white, 1.55)
  light.position.set(-2, 5, 1)
  overlay.add(light)

  const lamps = [0, 1].map(() => {
    const lamp = new T.PointLight(0xffe3ac, 0, 5.7, 1.65)
    scene.add(lamp)
    return lamp
  })
  const trail = new T.InstancedMesh(
    new T.SphereGeometry(0.081, 8, 5),
    new T.MeshBasicMaterial({ color: 0xffda3b }),
    70,
  )
  trail.frustumCulled = false
  scene.add(trail)
  const keys = new Set()
  let yaw,
    pitch,
    autoLevel,
    clock,
    started,
    elapsed,
    bob,
    hint,
    target,
    selected,
    active,
    inspect,
    goalYaw,
    goalPitch,
    previousPitch,
    eyeDrop
  let guidePath = [],
    lastRoute = 0,
    toastTime = 0,
    ready = false,
    paused = false,
    finished = false
  let stickId,
    lookId,
    dragX,
    dragY,
    dragLength,
    sx = 0,
    sy = 0,
    auto,
    pathIndex,
    approach
  function reset() {
    const portrait = innerHeight > innerWidth
    player.set(0, 0, portrait ? 21.6 : 17.55)
    autoLevel = true
    yaw = 0
    pitch = portrait ? 0.103 : 0.129
    eyeDrop = 0
    started = finished = paused = ready = false
    clock = elapsed = bob = hint = inspect = toastTime = lastRoute = 0
    active = selected = auto = approach = null
    guidePath = []
    for (const s of spots) {
      s.marker.hidden = true
      s.checked = false
      s.animate?.(0)
      s.open = 0
    }
    const prev = target
    do target = spots[Math.floor(Math.random() * spots.length)]
    while (target === prev)
    for (const id of ['modal', 'guide', 'focus', 'toast']) $(id).hidden = true
    for (const id of ['hud', 'tip']) $(id).hidden = false
    $('hint').classList.remove('on')
    $('confetti')?.remove()
    door.rotation.y = 0
    updateStats()
    release()
  }
  function updateStats() {
    text('time', format(elapsed))
    text('count', spots.filter((s) => s.checked).length + ' / ' + spots.length)
  }
  function toast(message, duration = 2) {
    text('toast', message)
    $('toast').hidden = false
    toastTime = clock + duration
  }
  function start() {
    started = true
    $('tip').hidden = true
  }
  function release() {
    stickId = lookId = null
    keys.clear()
    sx = sy = 0
    $('knob').style.transform = ''
  }
  function open(id) {
    release()
    $('modal').hidden = false
    for (const s of $('modal').children) s.hidden = s.id !== id
    $('hud').hidden = true
  }
  function pause() {
    if (finished) return
    paused = !paused
    if (!paused) {
      $('modal').hidden = true
      $('hud').hidden = false
      return
    }
    $('summary').innerHTML = zones
      .map((name, i) => {
        const list = spots.filter((s) => s.zone === i)
        return (
          '<span>' + name + '<b>' + list.filter((s) => s.checked).length + ' / ' + list.length + '</b></span>'
        )
      })
      .join('')
    open('menu')
  }
  function finish() {
    if (finished || paused) return
    finished = true
    open('win')
    tapSound(1250, 0.54, 320, 0.13)
    text('found', zones[target.zone] + ' · ' + target.name)
    const best = Math.min(Number(storage('best') ?? Infinity), Math.floor(elapsed))
    storage('best', String(best))
    $('results').innerHTML =
      '시간 ' +
      format(elapsed) +
      '　 수색 ' +
      spots.filter((s) => s.checked).length +
      '곳<br>최고 기록 ' +
      format(best) +
      '　 힌트 ' +
      hint +
      '단계'
    celebrate()
  }
  function clues() {
    if (paused || finished || active) return
    start()
    hint = Math.min(3, hint + 1)
    tapSound(610, 0.17, 1050)
    $('hint').classList.add('on')
    if (hint === 1) toast('버튼이 숨은 곳은 ' + zones[target.zone] + '!', 4)
    if (hint === 2) toast(zones[target.zone] + ' · ' + target.name + ' 주변을 살펴봐!', 4)
    if (hint === 3) {
      toast('노란 길을 따라가 봐!', 2.1)
      showWay()
    }
  }
  function showWay() {
    guidePath = route(player, target)
    lastRoute = clock
    $('guide').hidden = false
    text('destination', zones[target.zone] + ' · ' + target.name)
    const mat = new T.Matrix4()
    trail.count = 0
    for (let i = 2; i < guidePath.length && trail.count < 70; i += 4) {
      const p = guidePath[i]
      trail.setMatrixAt(trail.count++, mat.makeTranslation(p.x, p.y + 0.21, p.z))
    }
    trail.instanceMatrix.needsUpdate = true
  }
  function heading(p) {
    return Math.atan2(player.x - p.x, player.z - p.z)
  }
  const angle = (a) => Math.atan2(Math.sin(a), Math.cos(a))
  const distance = (s) => Math.hypot(s.p.x - player.x, s.p.z - player.z)
  function investigate(s) {
    if (paused || finished) return
    if (ready) return finish()
    if (active) return
    if (auto) {
      auto = approach = null
      $('toast').hidden = true
      return
    }
    if (!s) {
      const candidate = spots
        .filter((a) => !a.checked && !a.marker.hidden)
        .sort((a, b) => distance(a) - distance(b))[0]
      if (candidate) return investigate(candidate)
      toast('빛나는 곳에 다가가서 조사해 봐!', 2)
      tapSound(240)
      return
    }
    if (s.checked) {
      toast(s.name + ' · 이미 살펴본 곳이야', 1.6)
      return
    }
    if (distance(s) > 2.36) {
      const path = route(player, s)
      if (!path.length) {
        toast('조금 더 가까이 다가가 봐!')
        return
      }
      auto = path
      pathIndex = 1
      approach = s
      toast(s.name + ' 쪽으로 이동 중', 2)
      start()
      return
    }
    start()
    tapSound(270, 0.165, 68, 0.105)
    release()
    active = s
    inspect = 0
    goalYaw = yaw + angle(heading(s.p) - yaw)
    previousPitch = pitch
    const dy = s.p.y - player.y - 1.54 + (s.name === '침대 밑' ? 1.09 : 0)
    goalPitch = clamp(Math.atan2(dy, Math.max(0.26, distance(s))), -1.32, 1.14)
    $('toast').hidden = true
  }
  function updateInspection(dt) {
    inspect += dt
    const s = active,
      t = clamp(inspect / 0.42, 0, 1),
      ease = t * t * (3 - 2 * t)
    yaw = damp(yaw, goalYaw, 11, dt)
    pitch = damp(pitch, goalPitch, 10, dt)
    if (s.name === '침대 밑') eyeDrop = ease * 1.09
    s.open = ease
    s.animate?.(ease)
    if (inspect > 0.49 && !s.checked) {
      s.checked = true
      updateStats()
      if (s === target) {
        tapSound(370, 0.38, 1360, 0.09)
        $('guide').hidden = true
        toast('찾았다! 빨간 리셋 버튼을 눌러 봐.', 10000)
      } else {
        tapSound(355, 0.145, 133, 0.055)
        toast(s.name + ' · 여긴 없네!', 1.59)
      }
    }
    if (s === target) {
      ready = inspect > 0.82
      return
    }
    if (inspect > 1) {
      active = null
      pitch = clamp(previousPitch, -0.36, 0.28)
    }
  }
  for (const s of spots) {
    const m = document.createElement('button')
    s.marker = m
    m.className = 'mark'
    m.title = s.name
    m.setAttribute('aria-label', s.name)
    m.addEventListener('click', () => investigate(s))
    $('markers').append(m)
  }
  function proximity() {
    let best = Infinity
    selected = null
    for (const s of spots) {
      const m = s.marker,
        d = distance(s)
      m.hidden = true
      if (active || auto || d > 10 || !visible(camera.position, s)) continue
      const offset = Math.abs(angle(heading(s.p) - yaw))
      const score = d * 0.31 + offset + (s.checked ? 3 : 0)
      if (
        score < best &&
        d <= 2.36 &&
        (offset < Math.min(1.19, 0.37 + Math.atan(camera.aspect * Math.tan((camera.fov * PI) / 360))) ||
          d < 0.54)
      ) {
        selected = s
        best = score
      }
      v.copy(s.p).project(camera)
      if (v.z > 1 || v.z < 0 || Math.abs(v.x) > 0.98 || Math.abs(v.y) > 0.94 || (s.checked && d > 4)) continue
      m.hidden = false
      const x = (1 + v.x) * innerWidth * 0.5,
        y = (1 - v.y) * innerHeight * 0.5
      m.style.transform =
        'translate(' + Math.round(x - 23) + 'px,' + Math.round(y - 23 + 2.4 * Math.sin(clock * 2.9)) + 'px)'
      m.className = 'mark' + (s.checked ? ' done' : d > 2.36 ? ' far' : '')
    }
    if (selected) selected.marker.classList.add('active')
    $('focus').hidden = !selected || !!active || !started
    if (selected) text('focus', selected.name + (selected.checked ? '  ✓' : ''))
    $('action').classList.toggle('ready', !!selected && !selected.checked)
    $('action').classList.toggle('take', ready)
    text(
      'actionText',
      ready
        ? '누르기'
        : auto
          ? '멈추기'
          : active
            ? '조사 중'
            : selected?.checked
              ? '확인 완료'
              : selected?.verb || '조사하기',
    )
  }
  function manual() {
    auto = approach = null
    start()
  }
  function moveStick(e) {
    const rect = $('stick').getBoundingClientRect()
    const dx = e.clientX - rect.left - rect.width * 0.5,
      dy = e.clientY - rect.top - rect.height * 0.5
    const radius = rect.width * 0.27,
      len = Math.max(radius, Math.hypot(dx, dy))
    sx = dx / len
    sy = dy / len
    $('knob').style.transform = 'translate(' + sx * radius + 'px,' + sy * radius + 'px)'
  }
  $('stick').onpointerdown = (e) => {
    if (active || paused || finished || stickId != null) return
    manual()
    stickId = e.pointerId
    $('stick').setPointerCapture(stickId)
    moveStick(e)
  }
  $('game').onpointerdown = (e) => {
    if (paused || active || finished || lookId != null) return
    manual()
    lookId = e.pointerId
    $('game').setPointerCapture(lookId)
    dragX = e.clientX
    dragY = e.clientY
    dragLength = 0
  }
  window.addEventListener('pointermove', (e) => {
    if (e.pointerId === stickId) moveStick(e)
    if (e.pointerId === lookId) {
      const dx = e.clientX - dragX,
        dy = e.clientY - dragY,
        k = e.pointerType === 'mouse' ? 0.0046 : 3.13 / Math.min(710, Math.max(360, innerWidth * 0.87))
      if (Math.abs(dy) > 1) autoLevel = false
      yaw -= dx * k
      pitch = clamp(pitch - dy * k * 0.72, -1.38, 1.22)
      dragX = e.clientX
      dragY = e.clientY
      dragLength += Math.abs(dx) + Math.abs(dy)
    }
  })
  function up(e) {
    if (e.pointerId === stickId) {
      stickId = null
      sx = sy = 0
      $('knob').style.transform = ''
    }
    if (e.pointerId === lookId) {
      lookId = null
      if (dragLength < 7 && e.type === 'pointerup') {
        let best = Infinity,
          s
        for (const a of spots)
          if (!a.marker.hidden) {
            v.copy(a.p).project(camera)
            const d = Math.hypot(
              e.clientX - ((v.x + 1) * innerWidth) / 2,
              e.clientY - ((1 - v.y) * innerHeight) / 2,
            )
            if (d < best && d < 64) {
              best = d
              s = a
            }
          }
        if (s) investigate(s)
      }
    }
  }
  for (const ev of ['pointerup', 'pointercancel', 'lostpointercapture']) window.addEventListener(ev, up)
  $('game').onclick = (e) => {
    if (
      ready &&
      !paused &&
      !finished &&
      Math.hypot(e.clientX - innerWidth / 2, e.clientY - innerHeight / 2) <
        Math.min(innerHeight, innerWidth) * 0.37
    )
      finish()
  }
  $('action').onclick = () => investigate(selected)
  $('hint').onclick = clues
  $('pause').onclick = $('resume').onclick = pause
  $('restart').onclick = () => open('confirm')
  $('cancel').onclick = () => open('menu')
  $('replay').onclick = $('again').onclick = reset
  function soundText() {
    text('sound', muted ? '효과음 꺼짐' : '효과음 켜짐')
  }
  soundText()
  $('sound').onclick = () => {
    muted = !muted
    storage('mute', String(muted))
    soundText()
    tapSound()
  }
  window.addEventListener('keydown', (e) => {
    const k = e.code
    if (finished || e.repeat) return
    if (k === 'Escape') {
      pause()
      return
    }
    if (paused) return
    if (k === 'KeyH') clues()
    if (k === 'KeyE' || k === 'Space') {
      e.preventDefault()
      investigate(selected)
      return
    }
    if (!active && /^(Key[WASD]|Arrow(Left|Right|Up|Down))$/.test(k)) {
      e.preventDefault()
      manual()
      keys.add(k)
    }
  })
  window.addEventListener('keyup', (e) => keys.delete(e.code))
  window.addEventListener('contextmenu', (e) => e.preventDefault())
  window.addEventListener('blur', release)
  document.addEventListener('visibilitychange', () => {
    if (document.hidden && started && !paused && !finished) pause()
  })
  function step(dx, dz) {
    const n = Math.ceil(Math.hypot(dx, dz) / 0.082)
    for (let i = 0; i < n; i++) {
      let y = walk(player.x + dx / n, player.z, player.y)
      if (y !== null) {
        player.x += dx / n
        player.y = y
      }
      y = walk(player.x, player.z + dz / n, player.y)
      if (y !== null) {
        player.z += dz / n
        player.y = y
      }
    }
  }
  const key = (k) => Number(keys.has(k))
  function motion(dt) {
    if (auto) {
      let remaining = 3.65 * dt
      while (auto && remaining > 0) {
        const p = auto[pathIndex]
        if (!p) {
          const s = approach
          auto = approach = null
          investigate(s)
          break
        }
        const dx = p.x - player.x,
          dz = p.z - player.z,
          dist = Math.hypot(dx, dz)
        const fraction = Math.min(1, remaining / Math.max(0.00001, dist))
        step(dx * fraction, dz * fraction)
        if (fraction === 1) pathIndex++
        remaining -= dist * fraction
      }
      if (approach) yaw = damp(yaw, yaw + angle(heading(approach.p) - yaw), 7, dt)
      return
    }
    yaw += (key('ArrowLeft') - key('ArrowRight')) * dt * 2.34
    const x = sx + key('KeyD') - key('KeyA'),
      z = sy + key('KeyS') + key('ArrowDown') - key('KeyW') - key('ArrowUp')
    const len = Math.hypot(x, z)
    if (len > 0.05) {
      const indoors = location(player.x, player.y, player.z) >= 2
      const speed = (dt * (indoors ? 3.14 : 4.52)) / Math.max(1, len)
      step((x * Math.cos(yaw) + z * Math.sin(yaw)) * speed, (z * Math.cos(yaw) - x * Math.sin(yaw)) * speed)
      bob += dt * 10
      if (lookId == null) {
        const onStairs = Math.abs(player.y - H * Math.round(player.y / H)) > 0.02
        if (onStairs) pitch = damp(pitch, 0.4 * Math.cos(yaw) - 0.13, 4.3, dt)
        else if (autoLevel && player.z < 9) {
          pitch = damp(pitch, -0.117, 2.9, dt)
          if (Math.abs(pitch + 0.117) < 0.006) autoLevel = false
        } else if (Math.abs(pitch) > 0.32) pitch = damp(pitch, Math.sign(pitch) * 0.24, 2.2, dt)
      }
    }
    eyeDrop = damp(eyeDrop, 0, 12, dt)
  }
  function render(dt, seconds = dt) {
    if (paused || finished) return
    clock += dt
    flutter(clock)
    if (started && !ready) {
      elapsed += seconds
      updateStats()
    }
    if (toastTime < clock) $('toast').hidden = true
    if (active) updateInspection(dt)
    else motion(dt)
    for (const s of spots)
      if (s !== active && s.open > 0) {
        s.open = Math.max(0, s.open - 2.6 * dt)
        s.animate?.(s.open)
      }
    const { x, y, z } = player,
      zone = location(x, y, z)
    const indoors = x > -6 && x < 5 && z < 4 && z > -5
    const nearDoor = Math.hypot(x, z - 4) < 3.58 && Math.abs(y) < 1
    door.rotation.y = damp(door.rotation.y, nearDoor ? 1.64 : 0, 7, dt)
    const floor = Math.round(y / H)
    const lampPos =
      floor === 1
        ? [
            [-2.37, -0.48],
            [1.88, 0.57],
          ]
        : floor === 0
          ? [
              [-1.46, 1.18],
              [0.03, -2.54],
            ]
          : [
              [-2.78, -0.36],
              [2.79, -0.36],
            ]
    lamps.forEach((lamp, i) => {
      lamp.position.set(lampPos[i][0], 2.16 + floor * H, lampPos[i][1])
      lamp.intensity = indoors || nearDoor ? (floor === -1 ? 4.1 : 3.25) : 0
    })
    gables.visible = !indoors || y < 1.7
    exterior.visible = !indoors || nearDoor || zone === 3
    interior.visible = indoors || nearDoor || door.rotation.y > 0.01
    camera.position.set(x, y + 1.54 - eyeDrop + Math.sin(bob) * 0.025, z)
    camera.rotation.set(pitch, yaw, 0, 'YXZ')
    camera.updateMatrixWorld()
    text('zone', zones[zone])
    proximity()
    $('aim').hidden = !!active
    trail.visible = hint === 3 && !active
    if (trail.visible) {
      if (clock - lastRoute > 0.67 && (!guidePath[0] || player.distanceTo(guidePath[0]) > 0.65)) showWay()
      const dest = guidePath[6] || target.p
      $('direction').style.transform = 'rotate(' + angle(yaw - heading(dest)) + 'rad)'
    }
    renderer.render(scene, camera)
    if (active === target && inspect > 0.43) {
      const t = clamp((inspect - 0.43) * 2.4, 0, 1)
      item.position
        .copy(active.p)
        .lerp(camera.getWorldDirection(look).multiplyScalar(1.08).add(camera.position), t)
      item.quaternion.copy(camera.quaternion)
      item.rotateX(1.09 + Math.sin(clock * 2) * 0.067)
      item.rotateY(0.158 * Math.cos(clock * 1.84))
      item.scale.setScalar(t * (1 + Math.sin(clock * 4) * 0.042))
      renderer.autoClear = false
      renderer.clearDepth()
      renderer.render(overlay, camera)
      renderer.autoClear = true
    }
  }
  reset()
  let last = performance.now()
  function frame(now) {
    const seconds = Math.max(0, (now - last) / 1000)
    last = now
    render(Math.min(seconds, 0.08), seconds)
    requestAnimationFrame(frame)
  }
  render(0)
  $('loading').hidden = true
  requestAnimationFrame(frame)
}
