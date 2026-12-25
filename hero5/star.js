/* Звезда Halal Code: огранённые изумруды в золоте. Каждая деталь — четырёхугольник с фасками,
   поэтому любая плавно превращается в прямоугольник страницы сайта и обратно. */
import * as T from './three.module.min.js';
const cv = document.getElementById('cv'), btn = document.getElementById('morph');
const still = matchMedia('(prefers-reduced-motion: reduce)').matches, touch = matchMedia('(pointer:coarse)').matches;
let R; try { R = new T.WebGLRenderer({ canvas: cv, antialias: true, alpha: true, powerPreference: 'high-performance' }); } catch (e) { btn.hidden = true; cv.classList.add('nogl'); }
if (R) {
  const C = h => new T.Color(h), GOLD = C(0xffd88a), EM = [C(0x078a61), C(0x04704e), C(0x0c9f71), C(0x035f42)], CREAM = C(0xfff1cf), DEEP = C(0x044533);
  const rad = d => d * Math.PI / 180, P = (r, a) => [r * Math.cos(rad(a)), r * Math.sin(rad(a))], N = .76537;
  const mixp = (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k], len = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
  /* сдвиг углов внутрь на du, dv (в единицах сцены) вдоль сторон */
  function inset(q, du, dv) {
    const u = Math.min(.46, du * 2 / (len(q[0], q[1]) + len(q[3], q[2]))), v = Math.min(.46, dv * 2 / (len(q[0], q[3]) + len(q[1], q[2])));
    return [[u, v], [1 - u, v], [1 - u, 1 - v], [u, 1 - v]].map(([s, t]) => mixp(mixp(q[0], q[1], s), mixp(q[3], q[2], s), t));
  }
  const ccw = q => { let s = 0; for (let i = 0; i < 4; i++) { const a = q[i], b = q[(i + 1) % 4]; s += a[0] * b[1] - b[0] * a[1]; } return s > 0 ? q : [q[1], q[0], q[3], q[2]]; };
  const rect = (x, y, w, h) => [[x, y], [x + w, y], [x + w, y + h], [x, y + h]];
  const part = (q, z, h, c, bev, end) => ({ q: ccw(q), z, h, c, bev, end });

  /* ---------- звезда ---------- */
  const gemA = [], goldA = [], lineA = [];
  for (let k = 0; k < 8; k++) {
    const th = 90 + 45 * k, major = k % 2 === 0;
    for (const s of [-1, 1]) {
      const seg = (r0, r1) => [P(r1, th), P(r1 * N, th + 22.5 * s), P(r0 * N, th + 22.5 * s), P(r0, th)];
      gemA.push(part(inset(ccw(seg(4.75, 6.25)), .05, .05), 0, 1.75, EM[(k + (s > 0)) % 2 ? 0 : 2], .34));
      gemA.push(part(inset(ccw(seg(6.25, 8.1)), .05, .05), 0, 1.2, EM[(k + (s > 0)) % 2 ? 3 : 1], .4));
      lineA.push(part(seg(4.3, 4.68), 0, 1.25, GOLD, .1, 1));
      lineA.push(part(seg(8.2, 8.48), 0, .8, GOLD, .08, 1));
    }
    const d = major ? .98 : .72, r = major ? 9.35 : 9.15, c = P(r, th);
    goldA.push(part([P(d, th), P(d, th + 90), P(d, th + 180), P(d, th + 270)].map(p => [p[0] + c[0], p[1] + c[1]]), .1, major ? 1.3 : 1, GOLD, .26));
    const e = P(7.62, th + 22.5); gemA.push(part([P(.7, th + 22.5), P(.56, th + 112.5), P(.62, th + 202.5), P(.56, th + 292.5)].map(p => [p[0] + e[0], p[1] + e[1]]), 0, .95, EM[2], .22));
  }
  /* ---------- страница сайта ---------- */
  const gemB = [], goldB = [], lineB = [], W = 17.6, H = 12.6, x0 = -W / 2, y0 = -H / 2;
  for (let i = 0; i < 8; i++) gemB.push(part(rect(x0 + .3 + i * 2.125, y0 + H - 1.35, 2.09, 1.05), 0, .35, DEEP, .06));
  gemB.push(part(rect(-8.2, 3.05, 7.3, .85), 0, .6, CREAM, .14), part(rect(-8.2, 1.85, 5.6, .85), 0, .6, CREAM, .14), part(rect(-8.2, .95, 6.4, .34), 0, .3, EM[2], .08), part(rect(-8.2, .4, 5.2, .34), 0, .3, EM[2], .08));
  for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) gemB.push(part(rect(.3 + i * 1.99, -.75 + j * 1.6, 1.92, 1.53), 0, .55 + ((i * 5 + j * 3) % 4) * .22, EM[(i + j * 3) % 4], .32));
  for (let c = 0; c < 3; c++) { const x = -8.2 + c * 5.6; gemB.push(part(rect(x, -4.1, 2.56, 2.5), 0, .7, EM[c], .3), part(rect(x + 2.62, -4.1, 2.56, 2.5), 0, .7, EM[(c + 1) % 4], .3), part(rect(x, -4.75, 3.6, .38), 0, .35, CREAM, .08)); }
  for (let i = 0; i < 7; i++) gemB.push(part(rect(-8.2 + i * 2.36, -5.95, 2.2, .42), 0, .3, DEEP, .07));
  goldB.push(part(rect(-8.2, -.95, 1.85, .95), 0, .75, GOLD, .16), part(rect(-6.35, -.95, 1.85, .95), 0, .75, GOLD, .16));
  for (let c = 0; c < 3; c++) goldB.push(part(rect(-4 + c * 5.6 - .3, -4.78, 1.25, .45), 0, .5, GOLD, .1), part(rect(3.4 + c * 1.7, 5.25, 1.3, .3), .35, .35, GOLD, .06));
  const per = [[W, 0], [H, 1], [W, 2], [H, 3]], t = .26;
  for (const [L, s] of per) for (let i = 0; i < 8; i++) {
    const a = i / 8, b = (i + 1) / 8, e = (k, o) => { const l = W / 2 + o, m = H / 2 + o; return s === 0 ? [-l + 2 * l * k, -m] : s === 1 ? [l, -m + 2 * m * k] : s === 2 ? [l - 2 * l * k, m] : [-l, m - 2 * m * k]; };
    lineB.push(part([e(a, t), e(b, t), e(b, 0), e(a, 0)], 0, .7, GOLD, .08, 1));
  }
  /* пары: ближние по углу; углы подбираем так, чтобы деталь меньше крутило */
  const mid = q => [(q[0][0] + q[1][0] + q[2][0] + q[3][0]) / 4, (q[0][1] + q[1][1] + q[2][1] + q[3][1]) / 4], ang = p => { const m = mid(p.q); return Math.atan2(m[1], m[0]); };
  function pair(A, B, step) {
    A.sort((a, b) => ang(a) - ang(b)); B.sort((a, b) => ang(a) - ang(b));
    return A.map((a, i) => {
      const b = B[i], ma = mid(a.q), mb = mid(b.q); let best = 1e9, sh = 0;
      for (let s = 0; s < 4; s += step) { let d = 0; for (let j = 0; j < 4; j++) { const p = a.q[j], q = b.q[(j + s) % 4]; d += Math.hypot(p[0] - ma[0] - q[0] + mb[0], p[1] - ma[1] - q[1] + mb[1]); } if (d < best) { best = d; sh = s; } }
      const rel = (q, m) => q.map(p => [p[0] - m[0], p[1] - m[1]]);
      return { a, b, ma, mb, ra: rel(a.q, ma), rb: rel([0, 1, 2, 3].map(j => b.q[(j + sh) % 4]), mb), rr: Math.hypot(ma[0], ma[1]), ph: (i * 37 % A.length) / A.length, ax: (i * 2.399) % 6.283 };
    });
  }
  console.assert(gemA.length === gemB.length && goldA.length === goldB.length && lineA.length === lineB.length, 'star parts', gemA.length, gemB.length, goldA.length, goldB.length, lineA.length, lineB.length);

  /* ---------- геометрия: 4 кольца на деталь ---------- */
  const TRI = [];
  for (let r = 0; r < 2; r++) for (let i = 0; i < 4; i++) { const j = (i + 1) % 4, a = r * 4 + i, b = r * 4 + j; TRI.push(a, b, b + 4, a, b + 4, a + 4); }
  for (let i = 0; i < 4; i++) { const j = (i + 1) % 4, M = 16 + i; TRI.push(8 + i, M, 12 + i, M, 12 + j, 12 + i, 8 + i, 8 + j, M, M, 8 + j, 12 + j); }
  TRI.push(12, 13, 14, 12, 14, 15, 0, 2, 1, 0, 3, 2);
  const VN = TRI.length;
  function build(parts, mat) {
    const g = new T.BufferGeometry(), n = parts.length * VN;
    g.setAttribute('position', new T.BufferAttribute(new Float32Array(n * 3), 3)); g.setAttribute('normal', new T.BufferAttribute(new Float32Array(n * 3).fill(1), 3)); g.setAttribute('color', new T.BufferAttribute(new Float32Array(n * 3), 3));
    const m = new T.Mesh(g, mat); m.castShadow = m.receiveShadow = true; m.frustumCulled = false; return { parts, m, g };
  }
  const base = { flatShading: true, vertexColors: true };
  const emerald = new T.MeshPhysicalMaterial({ ...base, metalness: .35, roughness: .24, clearcoat: .55, clearcoatRoughness: .1, ior: 1.5, envMapIntensity: 1.05 });
  const gold = new T.MeshStandardMaterial({ ...base, metalness: 1, roughness: .22, envMapIntensity: 1.5 });
  const sets = [build(pair(gemA, gemB, 1), emerald), build(pair(goldA, goldB, 1), gold), build(pair(lineA, lineB, 2), gold)];

  const scene = new T.Scene(), grp = new T.Group(), cam = new T.PerspectiveCamera(30, 1, 1, 200);
  sets.forEach(s => grp.add(s.m)); scene.add(grp);
  /* золотая искра в центре: 8 лучей; на странице становится значком в шапке */
  const spark = (() => {
    const v = [], ring = []; for (let i = 0; i < 16; i++) ring.push(P(i % 2 ? .95 : i % 4 ? 1.75 : 2.75, 90 + i * 22.5));
    ring.forEach((a, i) => { const b = ring[(i + 1) % 16]; v.push(0, 0, 1.15, ...a, 0, ...b, 0, 0, 0, -.5, ...b, 0, ...a, 0); });
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(v, 3)); g.computeVertexNormals();
    const m = new T.Mesh(g, new T.MeshStandardMaterial({ color: GOLD, metalness: 1, roughness: .16, flatShading: true, envMapIntensity: 1.5 })); m.castShadow = true; grp.add(m); return m;
  })();
  const floor = new T.Mesh(new T.PlaneGeometry(60, 60), new T.ShadowMaterial({ opacity: .42 })); floor.position.z = -.35; floor.receiveShadow = true; grp.add(floor);

  /* ---------- студийный свет ---------- */
  const pm = new T.PMREMGenerator(R);
  function studio(bg, panels) {
    const ev = new T.Scene(); ev.background = C(bg[0]).multiplyScalar(bg[1]);
    panels.forEach(l => { const b = new T.Mesh(new T.PlaneGeometry(l[3], l[4]), new T.MeshBasicMaterial({ color: C(l[5]).multiplyScalar(l[6]), side: T.DoubleSide })); b.position.set(l[0], l[1], l[2]); b.lookAt(0, 0, 0); ev.add(b); });
    return pm.fromScene(ev, .02).texture;
  }
  const SIDE = [[0, 13, 5, 15, 5, 0xffffff, 7], [-13, 5, 7, 3, 13, 0xfff0d0, 7], [13, 1, 6, 2.4, 15, 0xe8fff6, 5], [-6, 8, 13, 4, 4, 0xffffff, 6]];
  emerald.envMap = studio([0x0c3a2a, .8], SIDE.concat([[4, -12, 6, 14, 2.5, 0x3fd6a0, 3], [9, -8, 13, 2, 6, 0xbfffe6, 3]]));
  gold.envMap = spark.material.envMap = studio([0xb58a4a, .75], SIDE.concat([[0, 5, 20, 22, 9, 0xfff2d8, 1.15], [0, -13, 5, 16, 4, 0x5a3408, .5], [7, -6, 14, 2, 6, 0xffe2a8, 4]]));
  const key = new T.DirectionalLight(0xfff3da, 2.6); key.position.set(-9, 13, 17); key.castShadow = true; key.shadow.mapSize.set(touch ? 1024 : 2048, touch ? 1024 : 2048);
  Object.assign(key.shadow.camera, { left: -14, right: 14, top: 14, bottom: -14, near: 4, far: 50 }); key.shadow.radius = 7; key.shadow.normalBias = .04; key.shadow.bias = -.0006; scene.add(key);
  const lamp = new T.PointLight(0xffdf9a, 90, 40, 2); lamp.position.set(0, 0, 9); scene.add(lamp);
  R.shadowMap.enabled = true; R.shadowMap.type = T.PCFSoftShadowMap; R.toneMapping = T.ACESFilmicToneMapping; R.toneMappingExposure = 1.12;

  /* ---------- кадр ---------- */
  const ez = x => x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2, lerp = (a, b, k) => a + (b - a) * k;
  const V = Array.from({ length: 20 }, () => [0, 0, 0]), col = new T.Color(); let m = 0, goal = 0, time = 0;
  function pose() {
    for (const s of sets) {
      const pos = s.g.attributes.position.array, cl = s.g.attributes.color.array; let o = 0;
      for (const p of s.parts) {
        const k = ez(Math.min(1, Math.max(0, (m - p.ph * .38) / .62))), f = Math.sin(k * Math.PI), wave = (1 - k) * Math.sin(time * 1.5 - p.rr * .75) * .16;
        const q = p.ra.map((c, i) => [lerp(c[0], p.rb[i][0], k), lerp(c[1], p.rb[i][1], k)]), h = lerp(p.a.h, p.b.h, k), bev = lerp(p.a.bev, p.b.bev, k), e = p.a.end;
        const r1 = inset(q, e ? 0 : bev * .3, bev * .3), r2 = inset(q, e ? 0 : bev, bev);
        [[q, 0], [q, .52], [r1, .74], [r2, 1]].forEach(([r, z], a) => { for (let i = 0; i < 4; i++) { const v = V[a * 4 + i]; v[0] = r[i][0]; v[1] = r[i][1]; v[2] = z * h; } });
        const g = e ? 0 : 1 - k * .75; // насколько выражена огранка
        for (let i = 0; i < 4; i++) { const a = V[8 + i], b = V[8 + (i + 1) % 4], c = V[12 + i], d = V[12 + (i + 1) % 4], w = .5; for (let x = 0; x < 3; x++) V[16 + i][x] = ((a[x] + b[x]) * (1 - w) + (c[x] + d[x]) * w) / 2; V[16 + i][2] += h * .1 * g; }
        const cx = lerp(p.ma[0], p.mb[0], k) * (1 + f * .3), cy = lerp(p.ma[1], p.mb[1], k) * (1 + f * .3), cz = lerp(p.a.z, p.b.z, k) + wave + f * (2.5 + p.ph * 5);
        if (f > .001) { // поворот в полёте вокруг своей оси
          const an = k * 6.28318, c = Math.cos(an), n = Math.sin(an), x = Math.cos(p.ax), y = Math.sin(p.ax), hz = h / 2;
          for (const v of V) { const z = v[2] - hz, d = (v[0] * x + v[1] * y) * (1 - c), X = v[0] * c + y * z * n + x * d, Y = v[1] * c - x * z * n + y * d, Z = z * c + (x * v[1] - y * v[0]) * n; v[0] = X; v[1] = Y; v[2] = Z + hz; }
        }
        col.copy(p.a.c).lerp(p.b.c, k);
        for (const i of TRI) { const v = V[i]; pos[o] = v[0] + cx; pos[o + 1] = v[1] + cy; pos[o + 2] = v[2] + cz; cl[o] = col.r; cl[o + 1] = col.g; cl[o + 2] = col.b; o += 3; }
      }
      s.g.attributes.position.needsUpdate = s.g.attributes.color.needsUpdate = true;
    }
    const k = ez(m), sc = lerp(1, .2, k); spark.scale.setScalar(sc); spark.position.set(lerp(0, -7.85, k), lerp(0, 5.42, k), lerp(.7, .55, k) + Math.sin(k * Math.PI) * 5); spark.rotation.set(0, Math.sin(time * .8) * .45 * (1 - k), k * 6.283);
  }
  let mx = 0, my = 0, cx = 0, cy = 0, on = true, last = 0, hold = 0;
  function size() {
    const w = cv.clientWidth, h = cv.clientHeight, wide = innerWidth > 1020; R.setPixelRatio(Math.min(devicePixelRatio, touch ? 1.75 : 2)); R.setSize(w, h, false); cam.aspect = w / h;
    let need = wide ? 32 : 23.5;
    if (wide) { const ink = e => { const q = document.createRange(); q.selectNodeContents(e); return q.getBoundingClientRect(); }, t = document.querySelectorAll('.z h1 > span'), gap = ink(t[1]).left - ink(t[0]).right; if (gap > 200) need = Math.max(need, 20.9 * h / gap); }   // камни не касаются слов заголовка
    cam.position.z = Math.max(need, (wide ? Math.max(24, 24 * 1440 / innerWidth * .9) : 23) / Math.min(1, cam.aspect)) / 2 / Math.tan(rad(15)); grp.position.y = wide ? 2.1 : 0; cam.updateProjectionMatrix();
  }
  function draw() { pose(); R.render(scene, cam); }
  function turn() { grp.rotation.set(cy * .55 - .1, cx * .8 + Math.sin(time * .45) * .2, 0); lamp.position.set(cx * 26, -cy * 20 + 2, 9); }
  function go(v) { goal = v; hold = time; btn.textContent = v ? 'Верни звезду' : 'Собери из неё сайт'; if (still) { m = v; draw(); } }
  btn.onclick = () => go(goal ? 0 : 1);
  addEventListener('pointermove', e => { mx = e.clientX / innerWidth - .5; my = e.clientY / innerHeight - .5; }, { passive: true });
  addEventListener('resize', () => { size(); draw(); });
  if (document.fonts) document.fonts.ready.then(() => { size(); draw(); });   // ширина заголовка известна только после загрузки шрифта
  function frame(now) {
    const dt = Math.min(.05, (now - last) / 1000); last = now;
    if (on) { time += dt; if (time - hold > 7) go(goal ? 0 : 1); if (m !== goal) { m += Math.sign(goal - m) * dt / 2.4; if (Math.abs(goal - m) < dt / 3) m = goal; } cx += (mx - cx) * .06; cy += (my - cy) * .06; turn(); draw(); }
    requestAnimationFrame(frame);
  }
  new IntersectionObserver(e => { on = e[0].isIntersecting; }).observe(cv);
  size(); turn(); draw(); if (!still) requestAnimationFrame(frame);
}
