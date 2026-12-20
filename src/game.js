import {
  T,
  boot,
  $,
  group,
  box,
  ball,
  cyl,
  stick,
  tube,
  mesh,
  mat,
  light,
  V,
  batch,
  rng,
  clamp,
  sin,
  cos,
  tau,
  mix,
  damp,
  bake,
  glow,
  torus,
  pointCloud,
} from './kit.js'
boot(
  {
    num: 2,
    id: 'bloom',
    title: '花信飞行',
    en: 'Broom & Bloom',
    start: '乘风起飞',
    accent: '#ffdf86',
    description: '穿过花海上空的金环，替风车镇捎去十封春信。',
    variants: ['蔷薇晨谷', '落日麦田', '蓝月原野'],
    controls: '方向键 / WASD 飞行　·　也可按住拖动',
    touch: '按住拖动控制左右和升降',
    tune: [
      523, 659, 784, 988, 784, 659, 523, 0, 440, 659, 784, 880, 784, 0, 659, 0, 392, 587, 784, 880, 988,
      784, 587, 494, 349, 523, 659, 784, 659, 523, 440, 0,
    ],
    tempo: 0.265,
  },
  (c) => {
    const { s, cam, input } = c,
      rd = rng(191)
    const sky = new T.Mesh(
      new T.SphereGeometry(245, 40, 24),
      new T.ShaderMaterial({
        side: T.BackSide,
        depthWrite: false,
        uniforms: {
          zen: { value: new T.Color() },
          rim: { value: new T.Color() },
          sun: { value: new T.Color() },
        },
        vertexShader:
          'varying vec3 v; void main(){v=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
        fragmentShader: `varying vec3 v;uniform vec3 zen,rim,sun;
 void main(){vec3 d=normalize(v);float l=length(d-normalize(vec3(.41,.24,-1.)));
 vec3 col=mix(rim,zen,pow(smoothstep(-.05,.54,d.y),.42));col=mix(col,sun, .65*exp(-l*5.)+.35*exp(-l*22.));col=mix(col,sun,1.-smoothstep(.082,.085,l));
 gl_FragColor=vec4(col,1.);
 #include <colorspace_fragment>
 }`,
      }),
    )
    s.add(sky)
    const sun = light(s, 0xfff4fe, 0xcc9a81, 1.53, [-3, 8, 4]),
      hemi = s.children.find((o) => o.isHemisphereLight)
    s.fog = new T.FogExp2(0xffe8cd, 0.012)
    const hills = new T.MeshStandardMaterial({ flatShading: true }),
      leaves = new T.MeshStandardMaterial(),
      grass = new T.MeshStandardMaterial({ flatShading: true }),
      cloudMat = new T.MeshStandardMaterial({ roughness: 1 })
    const clouds = group(s)
    batch(clouds, new T.IcosahedronGeometry(1, 2), cloudMat, 205, (o, i) => {
      let j = i % 19,
        x = sin(j * 7.11) * 147,
        y = 13 + ((j * 8.2) % 31)
      o.position.set(x + rd() * 32 - 16, y + rd() * 5, -102 - rd() * 33)
      o.scale.set(6 + rd() * 14, 2 + rd() * 6, 6 + rd() * 7)
    })
    const peaks = batch(s, new T.IcosahedronGeometry(1, 1), hills, 90, (o, i) => {
      let d = i % 2 ? 1 : -1,
        x = (55 + rd() * 103) * d
      o.position.set(x, -5, -rd() * 165)
      o.scale.set(15 + rd() * 24, 6 + rd() * 28, 19 + rd() * 17)
    })
    function witch() {
      const w = group(s),
        lapis = 0x31284e,
        purple = 0x493269,
        hair = 0xa33d28,
        brim = 0x272140
      const parts = group(w)
      // Broom and bundled willow twigs
      stick(parts, 0x724134, [0, -0.31, -1.62], [0, -0.31, 1.44], 0.047, 0.064)
      for (let i = 0; i < 34; i++) {
        let ang = i * 2.4,
          r = 0.085 + 0.22 * rd()
        stick(
          parts,
          [0xd98c35, 0xf9bc53, 0xb86727, 0xffda6c][i % 4],
          [0.04 * cos(ang), -0.31 + 0.04 * sin(ang), 0.88],
          [r * cos(ang), -0.25 + 0.81 * r * sin(ang), 1.85 + rd() * 0.38],
          0.029,
          0.054,
          5,
        )
      }
      for (let z of [1, 1.1, 1.34])
        stick(parts, 0xd9502e, [0, -0.31, z], [0, -0.31, z + 0.052], 0.09 + (z - 1) * 0.26)
      for (let d of [-1, 1]) {
        stick(parts, 0x35304a, [d * 0.17, -0.24, 0.06], [d * 0.34, -0.53, 0.54], 0.096)
        ball(parts, 0x512f36, d * 0.335, -0.48, 0.61, 0.134, 0.133, 0.218)
        stick(parts, 0xbf6433, [d * 0.337, -0.48, 0.44], [d * 0.336, -0.5, 0.51], 0.139)
        stick(parts, purple, [d * 0.17, 0.29, 0], [d * 0.218, 0.04, -0.24], 0.123, 0.114)
        stick(parts, lapis, [d * 0.215, 0.04, -0.24], [d * 0.05, -0.22, -0.76], 0.114, 0.076)
        ball(parts, 0xffba87, d * 0.063, -0.235, -0.79, 0.081)
      }
      let skirt = cyl(parts, lapis, 0, -0.055, 0.01, 0.21, 0.43, 0.54, 20)
      skirt.scale.z = 1.26
      skirt.rotation.x = -0.24
      let trim = cyl(parts, 0xed9140, 0, -0.296, 0.07, 0.412, 0.43, 0.04, 20)
      trim.scale.z = 1.26
      trim.rotation.x = -0.24
      ball(parts, purple, 0, 0.16, -0.07, 0.244, 0.38, 0.27)
      ball(parts, 0xffcca1, 0, 0.596, -0.2, 0.31, 0.319, 0.31)
      for (let i = -3; i <= 3; i++)
        ball(parts, i % 2 ? hair : 0xbc4f25, i * 0.084, 0.545, 0.04 - 0.02 * i * i, 0.107, 0.249, 0.12)
      // Bent hat, gold band and star clasp
      const hat = group(parts, 0, 0.73, -0.145)
      hat.rotation.z = -0.098
      ball(hat, brim, 0, 0, 0, 0.714, 0.064, 0.643)
      cyl(hat, purple, 0, 0.278, 0, 0.139, 0.4, 0.59, 24)
      stick(hat, purple, [0, 0.556, 0], [0.162, 0.87, 0.08], 0.15, 0.07, 18)
      stick(hat, purple, [0.162, 0.867, 0.08], [0.383, 0.817, 0.082], 0.076, 0)
      cyl(hat, 0xe94623, 0, 0.126, 0, 0.329, 0.375, 0.12, 24)
      cyl(hat, 0xffc34d, 0, 0.071, 0, 0.377, 0.39, 0.034, 24)
      ball(hat, 0xffba33, 0.16, 0.125, 0.33, 0.079)
      cyl(parts, 0xd42c21, 0, 0.34, -0.07, 0.276, 0.27, 0.12, 22)
      box(parts, 0x98552b, 0.19, -0.049, 0.38, 0.355, 0.31, 0.147).rotation.z = 0.14
      box(parts, 0xe1833b, 0.19, 0.04, 0.465, 0.37, 0.133, 0.05).rotation.z = 0.14
      ball(parts, 0xffde74, 0.19, -0.006, 0.513, 0.031)
      bake(parts)
      const ribbon = []
      for (let i = 0; i < 14; i++) {
        let part = group(i ? ribbon[i - 1] : w, i ? 0 : -0.13, i ? 0 : 0.374, i ? 0.113 : 0.126)
        box(part, i === 11 ? 0xffb326 : 0xf63620, 0, 0, 0.057, 0.172, 0.03, 0.129)
        ribbon.push(part)
      }
      return { w, ribbon }
    }
    const { w, ribbon } = witch()
    // Tiled hills and flower clusters; same instances are recycled each pass.
    const meadow = group(s),
      tile = group(meadow),
      length = 94
    const height = (x, z) =>
      0.46 * sin((z * tau) / 47 + x * 0.18) +
      0.25 * cos(x * 0.7 - (z * tau) / 94) +
      Math.max(0, Math.abs(x) - 10) * 0.14
    const ground = new T.PlaneGeometry(90, length, 75, 62)
    ground.rotateX(-Math.PI / 2)
    for (let i = 0, a = ground.attributes.position; i < a.count; i++)
      a.setY(i, height(a.getX(i), a.getZ(i)))
    ground.computeVertexNormals()
    mesh(tile, ground, grass)
    const stemGeo = new T.ConeGeometry(0.045, 0.64, 3),
      budGeo = new T.IcosahedronGeometry(0.124, 0)
    const parts = []
    // Five folded petals and a contrasting pistil on each flower.
    const petals = []
    for (let i = 0; i < 5; i++) {
      let a = (i * tau) / 5
      const pt = (b, r, h) => [r * cos(b), h, r * sin(b)]
      let l = pt(a - 0.49, 0.111, 0.048),
        r = pt(a + 0.49, 0.111, 0.048),
        tip = pt(a, 0.159, 0.056),
        m = pt(a, 0.086, 0.0)
      petals.push(0, 0, 0, ...l, ...m, ...m, ...l, ...tip, ...m, ...tip, ...r, 0, 0, 0, ...m, ...r)
    }
    const flowers = new T.BufferGeometry()
    flowers.setAttribute('position', new T.Float32BufferAttribute(petals, 3))
    flowers.computeVertexNormals()
    const flowerCount = input.touch ? 9800 : 16500
    for (let i = 0; i < flowerCount; i++) {
      let x = (rd() - 0.5) * (input.touch ? 39 : 58),
        z = length * (rd() - 0.5),
        y = height(x, z),
        h = 0.17 + rd() * 0.48
      parts.push([x, y, z, h, Math.floor(2 + sin(x * 0.48 + z * 0.065) * 1.99 + rd() * 0.89) % 4])
    }
    let blooms = batch(
      tile,
      flowers,
      new T.MeshStandardMaterial({ flatShading: true, side: T.DoubleSide }),
      parts.length,
      (o, i) => {
        let [x, y, z, h] = parts[i]
        o.position.set(x, y + h, z)
        o.rotation.y = i
        o.rotation.x = sin(i) * 0.46 + 0.31
        o.scale.setScalar(h * 2.66)
        return 0xffffff
      },
    )
    batch(tile, new T.OctahedronGeometry(0.05, 0), 0xffbc24, parts.length, (o, i) => {
      let [x, y, z, h] = parts[i]
      o.position.set(x, y + h + 0.037, z)
      o.scale.setScalar(h * 2.4)
    })
    batch(tile, stemGeo, leaves, parts.length, (o, i) => {
      let [x, y, z, h] = parts[i]
      o.position.set(x, y + h * 0.5, z)
      o.scale.set(1.15, h * 1.6, 1.15)
      o.rotation.x = 0.18 * sin(i)
    })
    function windmill(x, z, h) {
      const base = group(tile, x, height(x, z) - 0.34, z)
      base.rotation.y = -Math.sign(x) * 0.5
      base.scale.setScalar(h)
      cyl(base, 0xfde5b4, 0, 3.4, 0, 1.42, 2.2, 7.4, 14)
      cyl(base, 0xb24332, 0, 8, 0, 0, 2.21, 2.6, 16)
      for (let a = 0; a < tau; a += tau / 8)
        box(base, 0x314358, 1.84 * sin(a), 3.6, 1.84 * cos(a), 0.54, 1, 0.13).rotation.y = a
      cyl(base, 0x834327, 0, 6.8, 0, 1.72, 1.72, 0.28)
      const rotor = group(base, 0, 6.1, 1.97)
      for (let i = 0; i < 4; i++) {
        let arm = group(rotor)
        arm.rotation.z = (i * tau) / 4
        box(arm, 0x763e2d, 0, 2.87, 0, 0.12, 5.77, 0.14)
        box(arm, 0xffefd3, 0.43, 3.454, 0, 0.83, 4.33, 0.071)
        for (let y of [1.34, 5.53, 5.24]) box(arm, 0xd34127, 0.43, y, 0.045, 0.83, 0.135, 0.025)
      }
      ball(rotor, 0xc74c27, 0, 0, 0.15, 0.42)
      bake(rotor)
      rotor.name = 'rotor'
    }
    windmill(-16, -19, 1.22)
    windmill(21, 26, 0.936)
    batch(tile, new T.IcosahedronGeometry(1, 1), leaves, 78, (o, i) => {
      let x = (12 + rd() * 21) * (i % 2 ? 1 : -1),
        z = rd() * 86 - 43
      o.position.set(x, height(x, z) + 1, z)
      o.scale.set(1.25 + rd() * 1.4, 1.4 + rd() * 4, 1.55)
    })
    const field = [tile, tile.clone(), tile.clone()],
      rotors = []
    for (let a of field) {
      meadow.add(a)
      a.traverse((o) => {
        if (o.name === 'rotor') rotors.push(o)
      })
    }
    const dust = pointCloud(
      s,
      Array.from({ length: 460 }, () => V(rd() * 36 - 18, rd() * 14, -rd() * 58)),
      0.064,
      0xfff5bb,
    )
    const rings = Array.from({ length: 5 }, () => {
      let g = group(s)
      torus(g, mat(0xffc149, true), 0, 0, 0, 2.11, 0.094)
      torus(g, mat(0xfff7bf, true), 0, 0, 0.03, 2.23, 0.025)
      let core = group(g)
      box(core, mat(0xfffaca, true), 0, 0, 0, 1, 0.631, 0.087)
      for (let k of [-1, 1]) stick(core, 0xdd692e, [k * 0.48, 0.305, 0.06], [0, -0.043, 0.06], 0.031)
      glow(core, 0, 0, -0.18, 3, 0xffc659, 0.84)
      for (let j = 0; j < 12; j++) {
        let a = (j * tau) / 12
        mesh(g, new T.OctahedronGeometry(0.16), mat(0xfffbdb, true), cos(a) * 2.2, sin(a) * 2.2, 0)
      }
      return { g, core }
    })
    const scenes = [
      [
        '蔷薇晨谷',
        0x089ce9,
        0xfffdf0,
        0xfff8c3,
        0xb4dcb7,
        0x4b924c,
        0x338d45,
        0x408969,
        0xfff7f2,
        [0xf05b8a, 0xffdb75, 0xffe7e8, 0xd73662],
      ],
      [
        '落日麦田',
        0x78489b,
        0xffb96b,
        0xffffbb,
        0xffbc89,
        0xb4742f,
        0x9b6539,
        0x8d5965,
        0xffc894,
        [0xff7425, 0xffcb55, 0xffe6a4, 0xffab32],
      ],
      [
        '蓝月原野',
        0x181546,
        0xea90d5,
        0xdafcff,
        0x8671bd,
        0x35427a,
        0x235c71,
        0x464477,
        0xccb2f3,
        [0x9a71ff, 0x45deff, 0xcccaff, 0xf35ecc],
      ],
    ]
    const hud = $('hud')
    hud.innerHTML = `<div class="meter"><div class="small" id="map"></div><big id="letters"></big><div id="track"></div></div>
 <div class="bottom" id="hint"></div><div id="guide"></div>`
    let x = 0,
      y = 5,
      u = 0,
      v = 0,
      dist = 0,
      passed = 0,
      hits = 0,
      combo = 0,
      pts = 0,
      mx = 0,
      my = 0,
      speed = 13
    function reset() {
      x = u = v = dist = passed = hits = combo = pts = 0
      y = 5
      mx = 0
      my = 5
      speed = 13
      cam.position.set(0, 6.5, 6)
    }
    function way(i) {
      return [Math.sin(i * 1.274 + c.choice * 0.71) * 5.7, 5.54 + sin(i * 2.29) * 2.12, -22 - i * 30 + dist]
    }
    function preview(n) {
      reset()
      let [name, h, r, a, f, g, l, m, k, pal] = scenes[n]
      const un = sky.material.uniforms
      un.zen.value.set(h)
      un.rim.value.set(r)
      un.sun.value.set(a)
      s.fog.color.set(f).lerp(new T.Color(r), 0.56)
      grass.color.set(g)
      leaves.color.set(l)
      cloudMat.color.set(k)
      hills.color.set(m)
      for (let o of field) {
        let b = o.children[1]
        for (let i = 0; i < parts.length; i++) b.setColorAt(i, new T.Color(pal[parts[i][4]]))
        b.instanceColor.needsUpdate = true
      }
      sun.color.set([0xffefdc, 0xffcea3, 0xe5ccff][n])
      hemi.intensity = n === 2 ? 1.11 : 1.57
      $('map').textContent = name + '　/　AIR MAIL'
    }
    function resolve() {
      let [tx, ty] = way(passed),
        d = Math.hypot(x - tx, y - ty)
      passed++
      if (d < 2.19) {
        hits++
        combo++
        pts += Math.round((220 - d * 49) * (1 + 0.075 * Math.min(8, combo)))
        c.chime(380 + Math.min(8, combo) * 39)
        c.flash(0.16)
        c.toast((d < 0.86 ? '正中！' : '收到春信') + '　连击 ×' + combo, 0.86)
      } else {
        combo = 0
        c.tone(240, 0.32, 0.18, 'triangle', 0, 94)
        c.toast('错过了，追下一封', 0.9)
      }
      if (passed === 16) {
        let ok = hits >= 10,
          rec = c.record(pts, 'meadow' + c.choice)
        c.finish(
          ok ? '风车镇已签收' : '再借一阵风',
          hits + ' 封春信　·　' + pts + ' 分' + (rec ? '　新纪录' : ''),
          ok
            ? '花海上空的邮路已完成。换个时辰，去另一片原野吧。'
            : '送达十封即可通关。提前把扫帚对准信封，轻推方向微调。',
        )
      }
    }
    return {
      preview,
      best() {
        let n = c.best('meadow' + c.choice)
        return n ? '航线纪录<strong>' + n + '</strong>' : ''
      },
      start() {
        reset()
        c.toast('飞向信封，穿过金环　·　目标 10 封', 2.3)
      },
      resize() {
        cam.fov = c.ratio < 0.86 ? 72 : 59
        cam.updateProjectionMatrix()
      },
      down() {
        mx = x
        my = y
      },
      tick(dt, play) {
        let t = c.clock
        if (play) {
          let ax = input.axis('KeyA', 'KeyD') + input.axis('ArrowLeft', 'ArrowRight'),
            ay = input.axis('KeyS', 'KeyW') + input.axis('ArrowDown', 'ArrowUp')
          if (input.down) {
            mx = clamp(mx + (input.dx * 19) / c.w, -10, 10)
            my = clamp(my - (input.dy * 14) / c.h, 1.75, 11)
            x = damp(x, mx, 9, dt)
            y = damp(y, my, 9, dt)
            u = (mx - x) * 4
            v = (my - y) * 4
          } else {
            u = damp(u, clamp(ax, -1, 1) * 9.8, 10, dt)
            v = damp(v, clamp(ay, -1, 1) * 7.4, 10, dt)
            x = clamp(x + u * dt, -10, 10)
            y = clamp(y + v * dt, 1.75, 11)
          }
          speed = 13 + passed * 0.26
          dist += dt * speed
          if (way(passed)[2] >= 0) resolve()
          $('letters').innerHTML = '<b>' + hits + '</b> 封　目标 10'
          $('track').textContent = '已飞过 ' + passed + ' / 16 环　　' + pts + ' 分'
          let [gx, gy, gz] = way(passed)
          let dx = gx - x,
            dy = gy - y,
            angle = Math.atan2(-dy, dx)
          $('guide').style.cssText =
            'opacity:' +
            (Math.hypot(dx, dy) < 2.12 ? 0 : 1) +
            ';transform:translate(-50%,-50%) rotate(' +
            angle +
            'rad) translateX(49px)'
          $('hint').textContent = '距下一环　' + Math.max(0, Math.ceil(-gz)) + ' m'
        } else {
          x = 1.1 * sin(t * 0.52)
          y = 4.8 + sin(t * 0.72) * 0.48
          dist = (dist + dt * 6) % 480
          passed = Math.max(0, Math.floor((dist + 8) / 30)) % 16
        }
        field.forEach((o, i) => {
          o.position.z = (dist % length) - length * i - 30
          // Beyond the mist, keep only the hills, trees and windmills.
          o.children[1].visible = o.position.z > -150
          o.children[2].visible = o.children[3].visible = o.position.z > -115
        })
        rotors.forEach((o) => (o.rotation.z = t * 0.61))
        rings.forEach(({ g, core }, i) => {
          let j = i + passed
          g.visible = !play || j < 16
          g.position.set(...way(j))
          core.rotation.y = sin(t * 3) * 0.47
          core.position.y = 0.17 * sin(t * 3.4 + j)
        })
        dust.position.z = dist % 12
        dust.rotation.z = sin(t * 0.32) * 0.18
        w.position.set(x, y + 0.045 * sin(t * 6), 0)
        w.rotation.z = damp(w.rotation.z, -0.049 * u + 0.044 * sin(t * 3), 6, dt)
        w.rotation.x = 0.09 + clamp(v * 0.031, -0.34, 0.34)
        w.rotation.y = -u * 0.026
        ribbon.forEach((o, i) => {
          o.rotation.y = 0.066 * sin(i * 0.76 - t * 8) - 0.024
          o.rotation.x = 0.089 * cos(i * 0.73 - t * 11) + 0.025
        })
        let off = play ? 0 : c.ratio > 1 ? -1.47 : 0
        cam.position.set(x * 0.89 + off, y + (play ? 1.6 : 0.87), play ? 7.15 : 5.25)
        cam.lookAt(x * 0.88 + off, y + (play ? 0.95 : -0.4), -10)
        cam.rotateZ(-w.rotation.z * 0.085)
        sky.position.copy(cam.position)
      },
    }
  },
)
