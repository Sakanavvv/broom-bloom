import * as T from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
export { T }
export const tau = Math.PI * 2,
  sin = Math.sin,
  cos = Math.cos,
  clamp = T.MathUtils.clamp,
  mix = T.MathUtils.lerp,
  damp = T.MathUtils.damp
export const V = (...args) => new T.Vector3(...args)
export const rng =
  (seed = 5) =>
  () =>
    (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296
export const $ = (id) => document.getElementById(id)
export const group = (p, x = 0, y = 0, z = 0) => {
  let g = new T.Group()
  p.add(g)
  g.position.set(x, y, z)
  return g
}
const palette = new Map()
export function mat(color, unlit = false) {
  if (color?.isMaterial) return color
  const k = color + '_' + unlit
  if (!palette.has(k))
    palette.set(
      k,
      unlit ? new T.MeshBasicMaterial({ color }) : new T.MeshStandardMaterial({ color, roughness: 0.74 }),
    )
  return palette.get(k)
}
export function mesh(p, geo, m, x = 0, y = 0, z = 0) {
  let o = new T.Mesh(geo, mat(m))
  p.add(o)
  o.position.set(x, y, z)
  return o
}
const cube = new T.BoxGeometry(),
  sphere = new T.SphereGeometry(1, 20, 14)
export function box(p, c, x, y, z, w, h, d) {
  let o = mesh(p, cube, c, x, y, z)
  o.scale.set(w, h, d)
  return o
}
export function ball(p, c, x, y, z, w, h = w, d = w) {
  let o = mesh(p, sphere, c, x, y, z)
  o.scale.set(w, h, d)
  return o
}
export function cyl(p, c, x, y, z, rt, rb, h, n = 16) {
  return mesh(p, new T.CylinderGeometry(rt, rb, h, n), c, x, y, z)
}
export function stick(p, c, a, b, r, rt = r, n = 9) {
  let v = V(...b).sub(V(...a))
  let o = cyl(p, c, ...a, rt, r, v.length(), n)
  o.position.addScaledVector(v, 0.5)
  o.quaternion.setFromUnitVectors(V(0, 1, 0), v.normalize())
  return o
}
export function tube(p, c, pts, r, n = 32) {
  return mesh(p, new T.TubeGeometry(new T.CatmullRomCurve3(pts.map((a) => V(...a))), n, r, 7), c)
}
export function torus(p, c, x, y, z, r, w, n = 60) {
  return mesh(p, new T.TorusGeometry(r, w, 9, n), c, x, y, z)
}
export function light(s, sky = 0xfff8ec, ground = 0x9e829e, intensity = 1.8, position = [-8, 14, 6]) {
  s.add(new T.HemisphereLight(sky, ground, intensity))
  let sun = new T.DirectionalLight(0xfff1dc, 2.3)
  sun.position.set(...position)
  s.add(sun)
  return sun
}
// Combine same-material geometry on rigid, non-animated props.
export function bake(g) {
  const groups = new Map()
  g.updateWorldMatrix(true, true)
  let inv = g.matrixWorld.clone().invert()
  g.traverse((o) => {
    if (!o.isMesh) return
    let a = groups.get(o.material) || []
    let geom = o.geometry.index ? o.geometry.toNonIndexed() : o.geometry.clone()
    geom.applyMatrix4(new T.Matrix4().multiplyMatrices(inv, o.matrixWorld))
    a.push(geom)
    groups.set(o.material, a)
  })
  g.clear()
  for (const [m, a] of groups) {
    mesh(g, mergeGeometries(a), m)
    a.forEach((x) => x.dispose())
  }
  return g
}
export function tex(w, h, draw) {
  let c = document.createElement('canvas')
  c.width = w
  c.height = h
  draw(c.getContext('2d'), w, h)
  let t = new T.CanvasTexture(c)
  t.colorSpace = T.SRGBColorSpace
  return t
}
let glowTex
export function glow(p, x, y, z, size, color, opacity = 0.5) {
  glowTex ??= tex(128, 128, (ctx) => {
    let r = ctx.createRadialGradient(64, 64, 0, 64, 64, 64)
    for (let [f, a] of [
      [0, 1],
      [0.16, 0.66],
      [0.46, 0.19],
      [1, 0],
    ])
      r.addColorStop(f, 'rgba(255,255,255,' + a + ')')
    ctx.fillStyle = r
    ctx.fillRect(0, 0, 128, 128)
  })
  let o = new T.Sprite(
    new T.SpriteMaterial({
      map: glowTex,
      color,
      opacity,
      depthWrite: false,
      blending: T.AdditiveBlending,
      transparent: true,
    }),
  )
  o.scale.setScalar(size)
  o.position.set(x, y, z)
  p.add(o)
  return o
}
export function batch(p, geometry, material, count, place) {
  let o = new T.InstancedMesh(geometry, mat(material), count),
    d = new T.Object3D()
  for (let i = 0; i < count; i++) {
    d.position.set(0, 0, 0)
    d.rotation.set(0, 0, 0)
    d.scale.setScalar(1)
    let color = place(d, i)
    d.updateMatrix()
    o.setMatrixAt(i, d.matrix)
    if (color != null) o.setColorAt(i, new T.Color(color))
  }
  p.add(o)
  return o
}
export function pointCloud(p, pts, sz, color, opacity = 0.85) {
  let g = new T.BufferGeometry().setFromPoints(pts)
  let obj = new T.Points(
    g,
    new T.PointsMaterial({
      size: sz,
      color,
      transparent: true,
      opacity,
      depthWrite: false,
      blending: T.AdditiveBlending,
    }),
  )
  p.add(obj)
  return obj
}
export function timeStr(t) {
  return Math.floor(t / 60) + ':' + String(Math.floor(t % 60)).padStart(2, '0')
}
const svg = (path) =>
  `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="${path}"/></svg>`
const mute = svg('M3 9h4l5-4v14l-5-4H3zM16 9l6 6m0-6-6 6'),
  unmute = svg('M3 9h4l5-4v14l-5-4H3zM16 8q4 4 0 8M19 5q7 7 0 14')
export async function boot(m, init) {
  document.documentElement.style.setProperty('--a', m.accent)
  document.body.className = m.id
  const touch = matchMedia('(pointer:coarse)').matches
  const controls = touch ? m.touch : m.controls
  const fromDisk =
    (location.protocol === 'file:' || ['localhost', '127.0.0.1'].includes(location.hostname)) &&
    location.search.includes('arcade')
  const lobby = fromDisk ? '../../Sakanavvv/docs/index.html' : 'https://sakanavvv.github.io/Sakanavvv/'
  const returnLink = '<a class="backLink" href="' + lobby + '">←　返回游戏厅</a>'
  document.body.innerHTML = `<main id="stage"><canvas id="gl" tabindex="0" aria-label="${m.title}实时游戏画面"></canvas>
 <div id="world" class="layer"></div><div id="hud" class="layer" hidden></div>
 <section id="cinema" class="layer"><header><a class="logo" title="返回游戏厅" href="${lobby}"><i class="insignia"></i> SAKANA　/　ARCADE　0${m.num}</a></header>
 <div class="eyebrow">${m.en}</div><h1>${m.title}</h1><p>${m.description}</p>
 <div id="variant" ${m.variants ? '' : 'hidden'}></div>
 <div class="startRow"><button class="primary" id="start">${m.start} ${svg('M3 12h17m-7-7 7 7-7 7')}</button><span id="help">${controls}</span></div>
 <div id="best"></div></section>
 <div id="flash" class="layer"></div><div id="toast" role="status"></div>
 <section class="layer" id="pauseLayer" hidden><div class="eyebrow">Intermission</div><h2>暂停中</h2><p>${controls}</p><div class="actions"><button class="primary" id="resume">继续</button><button id="reset" class="minor">重来</button><button id="back" class="minor">主菜单</button></div>${returnLink}</section>
 <section class="layer" id="end" hidden><em id="result"></em><h2 id="resultTitle"></h2><p id="resultText"></p><div id="extras"></div><div class="actions"><button id="again" class="primary">再玩一次</button><button id="menu" class="minor">主菜单</button></div>${returnLink}</section>
 <nav id="bar"><button class="icon" id="sound" aria-label="音效">${mute}</button><button class="icon" id="pause" aria-label="暂停" hidden>${svg('M8 5v14M16 5v14')}</button></nav>
 <div id="loading" class="layer">正在准备场景…</div></main>`
  let gl = $('gl'),
    r
  try {
    r = new T.WebGLRenderer({
      canvas: gl,
      antialias: true,
      powerPreference: 'high-performance',
      preserveDrawingBuffer: !!m.photo,
    })
  } catch {
    $('loading').innerHTML = '这台设备未能启动 WebGL 2。<br>请开启硬件加速或换用最新版浏览器。'
    return
  }
  let s = new T.Scene(),
    cam = new T.PerspectiveCamera(55, 1, 0.07, 600)
  let audio,
    master,
    enabled = false,
    beat = 0,
    next = 0,
    played = false
  const input = {
    keys: new Set(),
    px: 0.5,
    py: 0.5,
    dx: 0,
    dy: 0,
    down: false,
    touch,
    axis: (a, b) => Number(input.keys.has(b)) - Number(input.keys.has(a)),
    key: (k) => input.keys.has(k),
  }
  function sound(on) {
    if (on && !audio)
      try {
        audio = new AudioContext()
        master = audio.createGain()
        master.gain.value = 0.36
        master.connect(audio.destination)
      } catch {
        on = false
      }
    enabled = on
    if (audio) {
      if (on) audio.resume().catch(() => {})
      master.gain.setTargetAtTime(enabled ? 0.36 : 0, audio.currentTime, 0.025)
    }
    $('sound').innerHTML = on ? unmute : mute
    $('sound').setAttribute('aria-pressed', String(on))
  }
  function tone(hz, d = 0.18, v = 0.2, kind = 'sine', delay = 0, to = hz) {
    if (!enabled || !audio) return
    let t = audio.currentTime + delay,
      a = audio.createOscillator(),
      b = audio.createGain()
    a.type = kind
    a.frequency.setValueAtTime(hz, t)
    a.frequency.exponentialRampToValueAtTime(to, t + d)
    b.gain.setValueAtTime(0.0001, t)
    b.gain.exponentialRampToValueAtTime(v, t + 0.012)
    b.gain.exponentialRampToValueAtTime(0.0001, t + d + 0.04)
    a.connect(b).connect(master)
    a.start(t)
    a.stop(t + d + 0.06)
  }
  function chime(base = 523) {
    ;[1, 1.25, 1.5, 2].forEach((x, i) => tone(base * x, 0.44, 0.16, 'sine', i * 0.068))
  }
  function music(dt) {
    next -= dt
    if (next > 0 || !enabled) return
    next = m.tempo || 0.55
    let note = m.tune?.[beat % (m.tune?.length ?? 1)]
    if (note) tone(note, next * 3, 0.085, m.voice || 'sine')
    if (beat % 4 === 0 && note) tone(note / 2, next * 5, 0.11, 'sine')
    beat++
  }
  let tt = 0,
    game,
    activePointer
  const c = {
    s,
    cam,
    r,
    gl,
    input,
    tone,
    chime,
    mode: 'intro',
    choice: 0,
    clock: 0,
    elapsed: 0,
    w: 1,
    h: 1,
    ratio: 1,
    toast(str, t = 1.55) {
      tt = t
      $('toast').textContent = str
      $('toast').classList.add('on')
    },
    flash(opacity = 0.85) {
      $('flash').animate([{ opacity }, { opacity: 0 }], { duration: 360 })
    },
    finish(title, result, text, extra = '', again = '再玩一次') {
      if (c.mode !== 'play') return
      $('resultTitle').textContent = title
      $('result').textContent = result
      $('resultText').textContent = text
      $('extras').innerHTML = extra
      $('again').textContent = again
      mode('end')
    },
    best(key = 'score') {
      try {
        return Number(localStorage.getItem('sakana:' + m.id + ':' + key)) || 0
      } catch {
        return 0
      }
    },
    record(value, key = 'score', low = false) {
      let old = c.best(key)
      let isBest = !old || (low ? value < old : value > old)
      if (isBest)
        try {
          localStorage.setItem('sakana:' + m.id + ':' + key, value)
        } catch {}
      return isBest
    },
    start,
    home,
    choose,
  }
  function clear() {
    input.keys.clear()
    input.down = false
    activePointer = undefined
    input.dx = input.dy = 0
  }
  function mode(state) {
    clear()
    c.mode = state
    for (let [el, id] of Object.entries({
      cinema: 'intro',
      hud: 'play',
      pause: 'play',
      pauseLayer: 'pause',
      end: 'end',
    }))
      $(el).hidden = state !== id
    if (state !== 'play') $('toast').classList.remove('on')
    if (state !== 'end') $('extras').replaceChildren()
    document.body.dataset.mode = state
    game?.mode?.(state)
  }
  function choose(n) {
    c.choice = n
    ;[...$('variant').children].forEach((o, i) => {
      o.className = i === n ? 'on' : ''
      o.setAttribute('aria-pressed', i === n)
    })
    game?.preview?.(n)
    $('best').innerHTML = game?.best?.() || ''
  }
  function home() {
    mode('intro')
    choose(c.choice)
  }
  function start() {
    if (!played) {
      sound(true)
      played = true
    }
    c.elapsed = 0
    next = 0
    beat = 0
    mode('play')
    game.start(c.choice)
    gl.focus({ preventScroll: true })
  }
  function pause() {
    if (c.mode === 'play') mode('pause')
    else if (c.mode === 'pause') {
      mode('play')
      gl.focus({ preventScroll: true })
    }
  }
  function resize() {
    c.w = innerWidth
    c.h = innerHeight
    c.ratio = c.w / c.h
    cam.aspect = c.ratio
    cam.updateProjectionMatrix()
    r.setPixelRatio(Math.min(devicePixelRatio, 1.75, Math.sqrt(2350000 / (c.w * c.h))))
    r.setSize(c.w, c.h, false)
    game?.resize?.()
  }
  resize()
  try {
    game = await init(c)
  } catch (e) {
    console.error(e)
    $('loading').textContent = '场景加载失败，请检查连接后刷新重试。'
    return
  }
  m.variants?.forEach((name, i) => {
    let b = document.createElement('button')
    b.textContent = name
    b.onclick = () => choose(i)
    $('variant').append(b)
  })
  $('start').onclick = start
  $('pause').onclick = $('resume').onclick = pause
  $('reset').onclick = start
  $('menu').onclick = $('back').onclick = home
  $('again').onclick = () => {
    if (game.next) game.next()
    start()
  }
  $('sound').onclick = () => {
    played = true
    sound(!enabled)
    if (enabled) chime(392)
  }
  gl.addEventListener('pointerdown', (e) => {
    if (c.mode !== 'play' || activePointer !== undefined) return
    activePointer = e.pointerId
    gl.setPointerCapture(e.pointerId)
    input.down = true
    input.px = e.clientX / c.w
    input.py = e.clientY / c.h
    game.down?.(e)
  })
  gl.addEventListener('pointermove', (e) => {
    if (c.mode !== 'play' || (activePointer !== undefined && activePointer !== e.pointerId)) return
    if (input.down) {
      input.dx += e.clientX - input.px * c.w
      input.dy += e.clientY - input.py * c.h
    }
    input.px = e.clientX / c.w
    input.py = e.clientY / c.h
    game.move?.(e)
  })
  function up(e) {
    if (e.pointerId !== activePointer) return
    input.down = false
    activePointer = undefined
    game.up?.(e)
  }
  for (let k of ['pointerup', 'pointercancel', 'lostpointercapture']) gl.addEventListener(k, up)
  addEventListener('keydown', (e) => {
    if (e.metaKey || e.ctrlKey || e.altKey) return
    if (e.code === 'Escape' || e.code === 'KeyP') {
      if (!e.repeat) pause()
      return
    }
    if (e.target.closest('button,a') && ['Space', 'Enter'].includes(e.code) && c.mode !== 'play') return
    if (e.code === 'Enter' && c.mode === 'intro') {
      start()
      return
    }
    if (c.mode !== 'play') return
    if (e.code.startsWith('Arrow') || e.code === 'Space') e.preventDefault()
    input.keys.add(e.code)
    if (!e.repeat) game.key?.(e.code)
  })
  addEventListener('keyup', (e) => input.keys.delete(e.code))
  addEventListener('blur', () => {
    clear()
    if (c.mode === 'play') pause()
  })
  document.addEventListener('visibilitychange', () => {
    if (document.hidden && c.mode === 'play') pause()
  })
  addEventListener('resize', resize)
  gl.addEventListener('webglcontextlost', (e) => {
    e.preventDefault()
    $('loading').hidden = false
    $('loading').textContent = '图形上下文已暂停，正在恢复…'
    if (c.mode === 'play') pause()
  })
  gl.addEventListener('webglcontextrestored', () => {
    $('loading').hidden = true
  })
  resize()
  home()
  $('loading').hidden = true
  let last = performance.now()
  function frame(now) {
    let dt = clamp((now - last) / 1000, 0, 0.065)
    last = now
    if (c.mode === 'play' || c.mode === 'intro') {
      c.clock += dt
      if (c.mode === 'play') {
        c.elapsed += dt
        music(dt)
      }
      if (tt > 0 && (tt -= dt) <= 0) $('toast').classList.remove('on')
      game.tick(dt, c.mode === 'play')
      input.dx = input.dy = 0
      if (game.render) game.render()
      else r.render(s, cam)
      game.after?.()
    }
    requestAnimationFrame(frame)
  }
  requestAnimationFrame(frame)
}
