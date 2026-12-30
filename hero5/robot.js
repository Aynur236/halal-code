/* 3D-робот помощника: точная модель (robot.bin, сделана в 3D Builds по картинке fly3), здесь блеск, лицо и движение.
   await create(canvas) -> { mood(name), wave(), start(), stop() }; mood: idle | happy | think */
import * as T from './three.module.min.js';

const U = 300 * 52;                                                    // единицы файла -> сцена: 52 мм = 1
async function load() {
  const r = await fetch(new URL('./robot.bin?v=3', import.meta.url)); if (!r.ok) throw new Error('robot.bin ' + r.status);
  const b = await r.arrayBuffer(), n = new DataView(b).getUint32(0, true), base = 4 + n, out = {};
  for (const [name, nv, ni, p, q, x] of JSON.parse(new TextDecoder().decode(new Uint8Array(b, 4, n)))) {
    const g = new T.BufferGeometry(), src = new Int16Array(b, base + p, nv * 3), pos = new Float32Array(nv * 3); for (let i = 0; i < pos.length; i++) pos[i] = src[i] / U;
    g.setAttribute('position', new T.BufferAttribute(pos, 3)); g.setAttribute('normal', new T.InterleavedBufferAttribute(new T.InterleavedBuffer(new Int8Array(b, base + q, nv * 4), 4), 3, 0, true));
    g.setIndex(new T.BufferAttribute(new Uint16Array(b, base + x, ni), 1)); out[name] = g;
  }
  return out;
}
function starShape(r) { const s = new T.Shape(); for (let i = 0; i < 16; i++) { const a = i * Math.PI / 8, q = i % 2 ? r * .74 : r; s[i ? 'lineTo' : 'moveTo'](q * Math.sin(a), q * Math.cos(a)); } return s; }
const EYE = ['...XX...', '..XXXX..', '..XXXX..', '.XXXXXX.', 'XXXXXXXX', 'XXX..XXX', 'XX....XX', 'XX....XX'];   // глаза с картинки, пиксель в пиксель

export async function create(cv) {
  const G = await load(), still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const R = new T.WebGLRenderer({ canvas: cv, antialias: true, alpha: true });
  R.toneMapping = T.ACESFilmicToneMapping; R.toneMappingExposure = 1.12;
  const scene = new T.Scene(), cam = new T.PerspectiveCamera(26, 1, .1, 40); cam.position.set(0, -.25, 10.1); cam.lookAt(0, -.06, 0);

  /* студия для отражений: большой мягкий свет сверху, золотые полосы по бокам */
  const env = new T.Scene(); env.add(new T.Mesh(new T.SphereGeometry(20, 24, 16), new T.MeshBasicMaterial({ color: 0x10281e, side: T.BackSide })));
  for (const [x, y, z, w, h, c, k] of [[-1, 12, 8, 13, 7, 0xf4fff6, 6], [-10, 3, 8, 1.6, 9, 0xfffaf0, 5], [13, 2, -3, 3, 16, 0xffd98a, 9], [-13, 0, -4, 3, 16, 0xffe2a0, 9], [9, 5, 9, 1.2, 8, 0xffffff, 3], [0, -13, 3, 12, 8, 0xc98a2c, 1.6]]) {
    const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ color: new T.Color(c).multiplyScalar(k), side: T.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); env.add(m);
  }
  const pm = new T.PMREMGenerator(R); scene.environment = pm.fromScene(env, .015).texture; pm.dispose();
  for (const [x, y, z, c, k] of [[-3, 7, 6, 0xfff6e0, 1.5], [7, 2, -4, 0xffcf70, 3], [-7, 2, -4, 0xffd98a, 3]]) { const d = new T.DirectionalLight(c, k); d.position.set(x, y, z); scene.add(d); }

  const green = new T.MeshPhysicalMaterial({ color: 0x0a6b47, metalness: .1, roughness: .34, clearcoat: 1, clearcoatRoughness: .06 });
  const dark = new T.MeshPhysicalMaterial({ color: 0x06432b, metalness: .45, roughness: .22, clearcoat: 1, clearcoatRoughness: .08 });
  const gold = new T.MeshStandardMaterial({ color: 0xe6bd74, metalness: 1, roughness: .27 });
  const lit = new T.MeshStandardMaterial({ color: 0xf0bd55, metalness: .7, roughness: .3, emissive: 0xa86a14, emissiveIntensity: .75 });
  const glass = new T.MeshPhysicalMaterial({ color: 0x030303, metalness: 0, roughness: .12, clearcoat: 1, clearcoatRoughness: .03, envMapIntensity: .55 });
  const add = (p, g, m, x = 0, y = 0, z = 0) => { const o = new T.Mesh(g, m); o.position.set(x, y, z); p.add(o); return o; };

  const bot = new T.Group(); bot.scale.y = 1.03; scene.add(bot);
  add(bot, G.body, green); add(bot, G.visor_frame, gold); add(bot, G.visor_glass, glass); add(bot, G.ears, gold); add(bot, G.belly_plate, gold); add(bot, G.hatch, gold);
  add(bot, G.hatch, gold).scale.x = -1;

  /* глаза: пиксели на стекле экрана */
  const W = 77, H = 58, PX = 8, ec = document.createElement('canvas'); ec.width = W * PX; ec.height = H * PX;                // холст в миллиметрах экрана
  const g2 = ec.getContext('2d'), tex = new T.CanvasTexture(ec); tex.colorSpace = T.SRGBColorSpace; tex.anisotropy = 4;
  const eg = G.visor_glass.clone(), ep = eg.attributes.position, uv = new Float32Array(ep.count * 2);
  for (let i = 0; i < ep.count; i++) { uv[i * 2] = ep.getX(i) * 52 / W + .5; uv[i * 2 + 1] = (ep.getY(i) * 52 - 22) / H + .5; }
  eg.setAttribute('uv', new T.BufferAttribute(uv, 2)); add(bot, eg, new T.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false, toneMapped: false })).scale.set(1.004, 1, 1.004);
  const CW = 2.15, CH = 2.45; let drawn = '';
  function face(kind, open, dx, dy, t) {
    dx = Math.round(dx); dy = Math.round(dy); open = Math.round(open * 4) / 4;
    const dot = kind === 'think' ? Math.floor(t * 4) % 4 : 0, key = [kind, open, dx, dy, dot].join(); if (key === drawn) return; drawn = key;
    g2.clearRect(0, 0, ec.width, ec.height); g2.shadowColor = '#ff9d0a';
    const px = [], cell = (x, y) => px.push([x * PX, y * PX]);
    if (kind === 'think') { for (let k = 0; k < 3; k++) for (let r = 0; r < 4; r++) for (let c = 0; c < 4; c++) if ((r % 3 || c % 3)) cell(W / 2 + (k - 1) * 17 + (c - 2) * CW, H / 2 + (r - 2 - (dot === k ? 2 : 0)) * CH); }
    else for (const cx of [-15.5, 15.5]) for (let r = 0; r < 8; r++) for (let c = 0; c < 8; c++) {
      let on;
      if (kind === 'round') { const h = Math.max(1, 4 * open), y = Math.abs(r - 3.5); on = c > 0 && c < 7 && y < h && !((c === 1 || c === 6) && y > h - 1 && h > 2); }
      else on = open > .6 ? EYE[r][c] === 'X' : open > .3 ? (r > 2 && r < 6 && EYE[r][c] === 'X') : (r === 4);
      if (on) cell(W / 2 + cx + (c - 4 + dx) * CW, H / 2 + 1 + (r - 4 + dy) * CH);
    }
    g2.shadowBlur = 26; g2.fillStyle = '#ffb21e'; for (const [x, y] of px) g2.fillRect(x, y, CW * PX, CH * PX);
    g2.shadowBlur = 0; g2.fillStyle = '#fff6c4'; for (const [x, y] of px) g2.fillRect(x + 1.3, y + 1.3, CW * PX - 2.6, CH * PX - 2.6);
    tex.needsUpdate = true;
  }

  /* руки: плечо поворачивается на шаре, кисть на запястье. Правая рука — зеркало левой */
  const quat = (d, o) => { const y = new T.Vector3(...d).normalize().negate(), x = new T.Vector3(...o).negate(); x.addScaledVector(y, -x.dot(y)).normalize(); return new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(x, y, new T.Vector3().crossVectors(x, y))); };
  const REST = quat([-.1, -1, .08], [-1, 0, .1]), WAVE = quat([-.5, .82, .28], [-.3, 0, -1]), WR = 38.8 / 52, tmp = new T.Euler(), tq = new T.Quaternion();
  const arms = [-1, 1].map(s => {
    const side = new T.Group(); side.scale.x = -s; bot.add(side);
    const a = new T.Group(); a.position.set(-62 / 52, -13 / 52, 4 / 52); a.quaternion.copy(REST); side.add(a);
    add(a, G.shoulder, green); add(a, G.shoulder_button, gold); add(a, G.arm_ring, gold); add(a, G.sleeve, green); add(a, G.wrist, gold);
    const f = new T.Group(); f.position.y = -WR; a.add(f); for (const [n, m] of [['palm', green], ['knuckles', gold], ['fingers', dark]]) add(f, G[n], m, 0, WR);
    return { a, f, s };
  });

  /* золотое свечение снизу */
  const gc = document.createElement('canvas'); gc.width = gc.height = 64; const gx = gc.getContext('2d'), gr = gx.createRadialGradient(32, 32, 0, 32, 32, 32);
  gr.addColorStop(0, 'rgba(255,205,96,.95)'); gr.addColorStop(.4, 'rgba(240,170,50,.35)'); gr.addColorStop(1, 'rgba(240,170,50,0)'); gx.fillStyle = gr; gx.fillRect(0, 0, 64, 64);
  const glow = new T.Sprite(new T.SpriteMaterial({ map: Object.assign(new T.CanvasTexture(gc), { colorSpace: T.SRGBColorSpace }), transparent: true, depthWrite: false, toneMapped: false })); glow.position.set(0, -1.8, -.2); scene.add(glow);

  /* что летает рядом: изумруд, </> и звёздочка */
  const gem = new T.Group(); add(gem, new T.OctahedronGeometry(.2), new T.MeshPhysicalMaterial({ color: 0x18c487, metalness: .2, roughness: .1, clearcoat: 1, flatShading: true, emissive: 0x064a30 })).scale.y = 1.35;
  const code = new T.Group(), bar = (x, y, r, l) => { add(code, new T.CapsuleGeometry(.036, l, 4, 8), gold, x, y).rotation.z = r; };
  bar(-.22, .065, -.85, .15); bar(-.22, -.065, .85, .15); bar(0, 0, -.32, .3); bar(.22, .065, .85, .15); bar(.22, -.065, -.85, .15);
  const star = new T.Group(); add(star, new T.ExtrudeGeometry(starShape(.17), { depth: .05, bevelEnabled: true, bevelSize: .02, bevelThickness: .02, bevelSegments: 1 }), lit, 0, 0, -.025);
  const fly = [[gem, 0, .55, .25], [code, 2.1, 1.25, -.15], [star, 4.2, -.75, .15]]; fly.forEach(f => scene.add(f[0]));

  /* ---------- движение ---------- */
  let kind = 'idle', wantX = 0, wantY = 0, curX = 0, curY = 0, up = 0, waveTill = 0, blinkAt = 2, blinkN = -9, glance = 4, gX = 0, gY = 0, mouse = -9, roundTill = 0, raf = 0, last = 0, clock = 0, prev = 0, w0 = 0, h0 = 0;
  function size() { const w = cv.clientWidth, h = cv.clientHeight; if (!w || (w === w0 && h === h0)) return; w0 = w; h0 = h; R.setPixelRatio(Math.min(devicePixelRatio, 2)); R.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); }
  function pose(t, dt) {
    if (t > glance) { glance = t + 2.5 + Math.random() * 3.5; const c = Math.random(); gX = c < .45 ? 0 : (Math.random() - .5) * 1.4; gY = c < .45 ? 0 : (Math.random() - .5) * .8; if (c > .7) roundTill = t + 1.6; }
    if (t - mouse > 2.5) { wantX = gX; wantY = gY; }
    const k = 1 - Math.exp(-dt * 5); curX += (wantX - curX) * k; curY += (wantY - curY) * k;
    const bob = Math.sin(t * 1.7) * .07; bot.position.y = bob; bot.rotation.set(curY * .2 + Math.sin(t * 1.1) * .02, -.3 + curX * .45 + Math.sin(t * .6) * .05, Math.sin(t * 1.3) * .03);
    if (t > blinkAt) { blinkN = t; blinkAt = t + (Math.random() < .22 ? .32 : 2.2 + Math.random() * 3); }
    const b = t - blinkN, open = b < .2 ? Math.abs(b / .1 - 1) : 1, waving = t < waveTill;
    face(kind === 'think' ? 'think' : kind !== 'happy' && !waving && t < roundTill ? 'round' : 'happy', open, curX * 2, curY * 1.4, t);
    up += ((waving ? 1 : 0) - up) * (1 - Math.exp(-dt * 7));
    for (const { a, f, s } of arms) {
      const u = s < 0 ? up : 0; a.quaternion.slerpQuaternions(REST, WAVE, u);
      tmp.set(Math.sin(t * 1.7 + s) * .035 * (1 - u), 0, Math.sin(t * 1.3 + s * 2) * .02 * (1 - u)); a.quaternion.multiply(tq.setFromEuler(tmp));
      f.rotation.set(Math.sin(t * 9) * .42 * u - .1 * (1 - u) + Math.sin(t * 1.1 + s) * .05, 0, .14 * (1 - u));
    }
    glow.scale.set(1.9 - bob * 2, .5 - bob, 1); glow.material.opacity = .6 + Math.sin(t * 5) * .08;
    fly.forEach(([o, ph, y, tilt], i) => { const a = t * .55 + ph; o.position.set(Math.cos(a) * 1.9, y + Math.sin(a) * tilt + Math.sin(t * 1.4 + i * 2) * .1, Math.sin(a) * 1.3 - 1.35); o.rotation.y = i === 1 ? Math.sin(t * .9) * .6 : t * (1.1 + i * .2); o.rotation.z = Math.sin(t + i) * .15; });
  }
  function draw() { size(); if (w0) R.render(scene, cam); }
  function frame(now) { raf = requestAnimationFrame(frame); if (now - last < 31) return; last = now; const dt = Math.min(.08, (now - prev) / 1000 || .03); prev = now; clock += dt; pose(clock, dt); draw(); }
  function start() { if (still) { pose(1, 1); draw(); return; } if (!raf) { prev = performance.now(); raf = requestAnimationFrame(frame); } }
  function stop() { cancelAnimationFrame(raf); raf = 0; }
  if (matchMedia('(pointer:fine)').matches) addEventListener('pointermove', e => { const r = cv.getBoundingClientRect(); wantX = Math.max(-1, Math.min(1, (e.clientX - r.left - r.width / 2) / 420)); wantY = Math.max(-1, Math.min(1, (e.clientY - r.top - r.height / 2) / 420)); mouse = clock; }, { passive: true });
  return { start, stop, wave() { waveTill = clock + 2.2; }, mood(m) { kind = m; if (still) start(); }, _at(t, q) { clock = t; pose(t, .05); if (q) q({ bot, arms, cam, face, quat }); draw(); } };
}
