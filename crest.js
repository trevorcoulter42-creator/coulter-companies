/* Coulcrest landing. Four C-shaped rings, Coulcrest and the three it holds, that lock into a single C.
   Scroll: locked with the name running through it, then pulled apart and named, then locked again as the camera goes through the middle. */
import * as T from './three.module.min.js';
const $ = s => document.querySelector(s), root = document.documentElement, still = matchMedia('(prefers-reduced-motion: reduce)').matches;
const act = $('#act'), hold = $('#holdings'), stage = $('#stage'), cv = $('#scene'), facts = $('.facts'), tags = [...document.querySelectorAll('.tag')], lines = [...document.querySelectorAll('.leads path')];
const small = matchMedia('(max-width:820px), (pointer:coarse)').matches;   // phones and tablets get a lighter scene, so Safari has no reason to reload the page
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), soft = t => t * t * t * (t * (6 * t - 15) + 10), span = (v, a, b) => soft(clamp((v - a) / (b - a))), mix = (a, b, t) => a + (b - a) * t;


let R; try { R = new T.WebGLRenderer({ canvas: cv, antialias: true, powerPreference: 'high-performance' }); } catch (e) { root.classList.add('flat'); }
if (R) Promise.race([Promise.all([document.fonts.load('700 100px "Inter Tight"', 'coul'), document.fonts.load('300 100px "Inter Tight"', 'crest')]), new Promise(r => setTimeout(r, 2500))]).catch(() => {}).then(run);

function run() {
  R.toneMapping = T.ACESFilmicToneMapping; R.toneMappingExposure = 1.05; R.shadowMap.enabled = true; R.shadowMap.type = T.PCFSoftShadowMap;
  const scene = new T.Scene(), cam = new T.PerspectiveCamera(30, 1, .1, 80), D = 5 / Math.tan(Math.PI / 12); cam.position.z = D; scene.background = new T.Color(0x050506);

  /* the studio: only soft boxes, seen as reflections */
  { const s = new T.Scene(), box = (x, y, z, w, h, k, c = 0xffffff) => { const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ color: new T.Color(c).multiplyScalar(k), side: T.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); s.add(m); };
    s.background = new T.Color(0x08080a);
    box(0, 9, 2, 12, 3.2, 9); box(-9, 1.5, 3, 1.3, 11, 13); box(9, 0, -2, 2.4, 9, 7, 0xdfe8ff); box(5, 3, 9, .7, 8, 8); box(-1, 2, 11, 13, 8, 1.7); box(-9, 0, -6, 6, 8, 2.4); box(3, -5, 9, 5, 2, .8); box(0, -9, 0, 14, 3, .7, 0xcfd8ff); box(0, 2, -10, 9, 1, 4);
    const p = new T.PMREMGenerator(R); scene.environment = p.fromScene(s, 0, .1, 40).texture; p.dispose(); }
  const key = new T.DirectionalLight(0xffffff, 2.6); key.position.set(-5, 8, 9); key.castShadow = true; key.shadow.mapSize.setScalar(small ? 1024 : 2048); Object.assign(key.shadow.camera, { left: -7, right: 7, top: 7, bottom: -7, near: 1, far: 30 }); key.shadow.bias = -.0006; key.shadow.normalBias = .03; key.shadow.radius = 5; scene.add(key); const fill = new T.DirectionalLight(0xffffff, 1.1); fill.position.set(1, 1, 10); scene.add(fill);

  /* a rounded bar swept round a C, with rounded ends and exact normals */
  const GAP = .7;
  const bar = (r0, r1, h, r, z = 0, steps = small ? 96 : 150, K = 6) => {
    const w = (r1 - r0) / 2, mid = (r0 + r1) / 2, prof = []; for (let c = 0; c < 4; c++) for (let k = 0; k <= K; k++) { const a = (c + k / K) * Math.PI / 2; prof.push([[1, -1, -1, 1][c] * (w - r), [1, 1, -1, -1][c] * (h - r), Math.cos(a), Math.sin(a), 0]); } prof.push([...prof[0]]); for (let i = 1; i < prof.length; i++) { const [a, b] = [prof[i - 1], prof[i]]; b[4] = a[4] + Math.hypot(b[0] + r * b[2] - a[0] - r * a[2], b[1] + r * b[3] - a[1] - r * a[3]); }
    const P = [], N = [], U = [], I = [], G = [], M = prof.length, rows = [], a0 = GAP, a1 = Math.PI * 2 - GAP, e = r / mid;
    for (let k = 0; k <= K; k++) { const f = Math.PI / 2 * (1 - k / K); rows.push([a0 + e * (1 - Math.sin(f)), f, -1]); } for (let i = 1; i < steps; i++) rows.push([mix(a0 + e, a1 - e, i / steps), 0, 1]); for (let k = 0; k <= K; k++) { const f = Math.PI / 2 * k / K; rows.push([a1 - e * (1 - Math.sin(f)), f, 1]); }
    const put = (a, x, zz, nr, nz, nt) => { const c = Math.cos(a), s = Math.sin(a); P.push(c * x, s * x, zz + z); N.push(c * nr - s * nt, s * nr + c * nt, nz); G.push(-s, c, 0, 1); };
    rows.forEach(([a, f, sg]) => prof.forEach(([x, y, nx, ny, d]) => { const q = r * Math.cos(f); put(a, mid + x + nx * q, y + ny * q, nx * Math.cos(f), ny * Math.cos(f), sg * Math.sin(f)); U.push(a * mid, d); }));
    for (let i = 0; i < rows.length - 1; i++) for (let j = 0; j < M - 1; j++) { const a = i * M + j, b = a + 1, c = a + M, d = b + M; I.push(a, c, b, b, c, d); }
    for (const [i, sg] of [[0, -1], [rows.length - 1, 1]]) { const b = P.length / 3; prof.forEach(([x, y]) => { put(rows[i][0], mid + x, y, 0, 0, sg); U.push(x, y); }); for (let j = 1; j < M - 1; j++) sg < 0 ? I.push(b, b + j, b + j + 1) : I.push(b, b + j + 1, b + j); }
    return { P, N, U, I, G };
  };
  const geo = parts => { const P = [], N = [], U = [], I = [], G = []; for (const p of parts) { const o = P.length / 3; for (const v of p.P) P.push(v); for (const v of p.N) N.push(v); for (const v of p.U) U.push(v); for (const v of p.G) G.push(v); for (const v of p.I) I.push(v + o); } const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(N, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(U, 2)); g.setAttribute('tangent', new T.Float32BufferAttribute(G, 4)); g.setIndex(I); return g; };

  /* foil: every flake tilts its own way, as on a graded card */
  const foil = () => { const n = small ? 512 : 1024, C = 11, d = new Uint8Array(n * n * 4), pt = []; let s = 813; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647; for (let i = 0; i < C * C; i++) pt.push([rnd(), rnd(), rnd() * 2 - 1, rnd() * 2 - 1]);
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const u = x / n * C, v = y / n * C, cx = Math.floor(u), cy = Math.floor(v); let best = 9, w; for (let j = -1; j < 2; j++) for (let i = -1; i < 2; i++) { const p = pt[(cy + j + C) % C * C + (cx + i + C) % C], q = (cx + i + p[0] - u) ** 2 + (cy + j + p[1] - v) ** 2; if (q < best) { best = q; w = p; } } const o = (y * n + x) * 4; d[o] = 128 + w[2] * 24; d[o + 1] = 128 + w[3] * 24; d[o + 2] = 250; d[o + 3] = 255; }
    const t = new T.DataTexture(d, n, n); t.wrapS = t.wrapT = T.RepeatWrapping; t.magFilter = T.LinearFilter; t.minFilter = T.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 8; t.repeat.set(.6, .6); t.needsUpdate = true; return t; };

  const H = [.42, .56, .7, .84], RAD = [[2.86, 3.5], [2.23, 2.81], [1.63, 2.18], [1.06, 1.58]], lock = { value: 1 };
  const cards = []; for (let i = 0, n = 25, h = H[2] / n; i < n; i++) cards.push(bar(1.63 + (i % 3 === 1 ? .018 : 0), 2.18 - (i * 7 % 5) * .011, h * .8, h * .3, -H[2] + h * (2 * i + 1), small ? 60 : 110, small ? 2 : 6));
  const mat = [
    new T.MeshPhysicalMaterial({ color: 0x6b6d76, metalness: 1, roughness: .16 }),
    new T.MeshPhysicalMaterial({ color: 0xffffff, metalness: 1, roughness: .14, clearcoat: 1, clearcoatRoughness: .04, envMapIntensity: 1.35 }),
    new T.MeshPhysicalMaterial({ color: 0xe9e6de, roughness: .42, envMapIntensity: .5, emissive: 0xe9e6de, emissiveIntensity: 0 }),
    new T.MeshPhysicalMaterial({ color: 0xffffff, metalness: 1, roughness: .16, normalMap: foil(), normalScale: new T.Vector2(.9, .9) })];
  const group = new T.Group(), rings = RAD.map(([a, b], i) => {
    const m = mat[i], dim = m.userData.dim = { value: 1 };
    m.onBeforeCompile = s => { s.uniforms.uLock = lock; s.uniforms.uDim = dim; const mid = ((a + b) / 2).toFixed(3), prev = (H[i - 1] ?? 0).toFixed(3);
      s.vertexShader = 'varying vec3 vP;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvP = position;');
      s.fragmentShader = 'varying vec3 vP; uniform float uLock, uDim;\n' + s.fragmentShader
        .replace('#include <lights_physical_fragment>', (i === 1 ? `{ vec3 vv = normalize(vViewPosition); float f = dot(normal, vv), q = clamp(.5 + .42 * dot(normal, normalize(vec3(-.7, .75, .1))) + .34 * (1. - f) + .1 * sin(atan(vP.y, vP.x) * 2.), 0., 1.);
          vec3 c0 = vec3(.02, .85, .50), c1 = vec3(.0, .62, .95), c2 = vec3(.22, .18, 1.), c3 = vec3(.95, .16, .72); diffuseColor.rgb = q < .4 ? mix(c0, c1, q / .4) : q < .7 ? mix(c1, c2, (q - .4) / .3) : mix(c2, c3, (q - .7) / .3); }\n` : i === 3 ? 'diffuseColor.rgb = mix(vec3(.95), .68 + .4 * cos(6.2832 * (dot(normal, normalize(vec3(.8, .5, .3))) * 1.5 + dot(normalize(vViewPosition), normal) * .8 + vec3(0., .33, .67))), .8);\n' : '') + '#include <lights_physical_fragment>')
        .replace('#include <opaque_fragment>', `float rr = length(vP.xy), hug = rr > ${mid} ? (1. - smoothstep(${prev} - .10, ${prev} + .10, abs(vP.z))) * smoothstep(${(b - .07).toFixed(3)}, ${b.toFixed(3)}, rr) : ${i < 3 ? `(1. - smoothstep(${a.toFixed(3)}, ${(a + .07).toFixed(3)}, rr))` : '0.'};
          outgoingLight *= (1. - .93 * hug * uLock) * uDim;\n#include <opaque_fragment>`); };
    const o = new T.Mesh(geo(i === 2 ? cards : [bar(a, b, H[i], .055)]), m); o.castShadow = o.receiveShadow = true; o.userData.i = i; group.add(o); return o; });
  scene.add(group);

  /* the paper in the middle, which becomes the page below */
  const paper = new T.Mesh(new T.CircleGeometry(1.075, 96), new T.MeshBasicMaterial({ color: 0xf5f4f2, toneMapped: false })); scene.add(paper);

  /* the name, standing in the same space so the rings pass in front of it and behind it */
  const word = (() => { const c = document.createElement('canvas'), g = c.getContext('2d'), S = 440; c.width = 2048; c.height = 512; g.textBaseline = 'alphabetic'; g.fillStyle = '#fff';
    const set = w => { g.font = `${w} ${S}px "Inter Tight","Helvetica Neue",Arial,sans-serif`; try { g.letterSpacing = -S * .068 + 'px'; } catch (e) {} };
    set(700); const a = g.measureText('coul').width; set(300); const b = g.measureText('crest').width, k = Math.min(1, 2020 / (a + b)); g.setTransform(k, 0, 0, k, (2048 - (a + b) * k) / 2 + 6, 400); set(700); g.fillText('coul', 0, 0); set(300); g.fillText('crest', a, 0);
    const t = new T.CanvasTexture(c); t.anisotropy = 16; t.colorSpace = T.SRGBColorSpace; const m = new T.Mesh(new T.PlaneGeometry(1, .25), new T.MeshBasicMaterial({ map: t, transparent: true, alphaTest: .02, toneMapped: false, color: 0xf4f4f5 })); scene.add(m); return m; })();

  let W = 1, HH = 1, tall = false, vw = 16; let parked = false; const size = () => { if (parked) return; W = stage.clientWidth; HH = stage.clientHeight; tall = W / HH < .8; R.setPixelRatio(Math.min(devicePixelRatio, 1.75)); R.setSize(W, HH, false); cam.aspect = W / HH; cam.updateProjectionMatrix(); vw = 10 * W / HH; if (still) requestAnimationFrame(frame); };
  let mx = 0, my = 0, px = 0, py = 0, sy = -1, hot = -1, over = false, live = true, t0 = performance.now(), last = t0; const v = new T.Vector3(), ray = new T.Raycaster(), mouse = new T.Vector2(9, 9), hov = [1, 1, 1, 1];
  const prog = () => clamp(scrollY / (act.offsetHeight - HH * 1.6));

  function frame(now) {
    const dt = Math.min(.05, (now - last) / 1000), t = still ? 0 : now / 1000, p = prog(); last = now; if (sy < 0 || still) sy = p; sy += (p - sy) * (1 - Math.exp(-dt * 9)); if (Math.abs(p - sy) < 1e-4) sy = p; px += (mx - px) * .06; py += (my - py) * .06;
    const born = still ? 1 : 1 - Math.pow(1 - clamp((now - t0) / 2600), 4), open = span(sy, .1, .42), shut = span(sy, .6, .8), go = clamp((sy - .76) / .24), b = open * (1 - shut);
    const fit = tall ? Math.min(.74, vw / 7.6) : Math.min(1.04, vw / 11), wide = tall ? Math.min(.4, vw / 12.8) : Math.min(.66, vw / 25);
    const s = mix(mix(fit, wide, open), mix(wide, tall ? .5 : .8, shut), shut) * Math.pow(tall ? 24 : 15, go * go);
    const a = 1 - open, idle = 1 - shut;
    group.scale.setScalar(s); group.position.set(tall ? -.17 * vw * b : .035 * vw * b, mix(tall ? 1.35 : .35, tall ? -.25 : .15, open) * idle, 0);
    group.rotation.set((mix(tall ? -.42 : -.3, tall ? -1.02 : -.16, open) + py * .1) * idle, (mix(-.62, tall ? .06 : -1.03, open) + px * .16 + Math.sin(t * .35) * .05 * a) * idle, 0);
    rings.forEach((r, i) => { const k = 1 - clamp(born * 1.25 - i * .08), dir = i % 2 ? -1 : 1, sway = Math.sin(t * .42 - i * .55);
      r.position.z = (tall ? [6.9, 2.5, -2.1, -6.6] : [7.6, 2.3, -2.7, -7.6])[i] * b;
      r.rotation.set(dir * k * 2.6 + a * idle * (.13 * i) * Math.sin(t * .5 - i * .5), k * 3.4 + a * idle * .1 * i * Math.cos(t * .41 - i * .6), dir * k * 2 + sway * (.34 * a + .22 * b) * idle * dir);
      const aim = hot < 0 || hot === i ? 1 : .32; hov[i] += (mix(1, aim, b) - hov[i]) * .12; mat[i].userData.dim.value = hov[i] * (i === 2 ? 1 - .2 * b : 1); }); mat[2].emissiveIntensity = .3 * shut;
    lock.value = Math.max(shut, .85 * a * born * clamp(1 - b));
    paper.scale.setScalar(Math.max(.001, s * span(sy, .7, .84))); paper.visible = sy > .7; paper.position.z = 0;
    const ww = tall ? Math.min(vw * .86, 5.6) * (1 - 3.3 * fit / D) : Math.min(vw * .94, 17.5); word.scale.set(ww, ww, 1); word.position.set(0, tall ? group.position.y - 2.35 * fit - .35 : group.position.y - .15, tall ? 3.3 * fit : 0); word.material.opacity = (still ? 1 : clamp((now - t0 - 500) / 900)) * (1 - span(sy, .06, .24)); word.visible = word.material.opacity > .01;
    stage.style.setProperty('--a', 1 - span(sy, .04, .16)); facts.classList.toggle('off', sy > .14); const lab = span(sy, .34, .44) * (1 - span(sy, .58, .66)); stage.style.setProperty('--b', lab); stage.classList.toggle('ink', go > .82); stage.classList.toggle('thru', go >= .3 && go <= .82); hold.classList.toggle('in', go > .93); stage.classList.toggle('two', sy > .12 && go < .3 || go > .82);
    R.render(scene, cam);
    group.updateMatrixWorld(); tags.forEach((g, i) => { const on = lab > .02; g.style.visibility = on ? 'visible' : 'hidden'; if (!on) return; const r = rings[i];
      if (tall) { v.set(RAD[i][1], 0, r.position.z).applyMatrix4(group.matrixWorld).project(cam); } else v.set(0, -RAD[i][1], r.position.z).applyMatrix4(group.matrixWorld).project(cam);
      const x = (v.x + 1) / 2 * W, y = (1 - v.y) / 2 * HH, k = hot < 0 || hot === i ? 1 : .4; let ex = x, ey = HH - (HH < 620 ? 60 : 104);
      if (tall) { ex = W - 128; ey = y; } g.style.opacity = lab * k; g.style.transform = tall ? `translate(${ex}px,${ey - 22}px)` : `translate(${ex}px,${ey}px) translateX(-50%)`;
      lines[i].style.opacity = lab * k * .55; lines[i].setAttribute('d', tall ? `M${Math.min(x + 4, ex - 8)} ${y}H${ex}` : `M${x} ${y + 12}V${ey - 2}`); }); lines.forEach(l => { if (lab <= .02) l.style.opacity = 0; });
    if (over && lab > .5) { ray.setFromCamera(mouse, cam); const h = ray.intersectObjects(rings)[0]; aimAt(h ? h.object.userData.i : -1); cv.style.cursor = h ? 'pointer' : ''; } else if (over && hot >= 0) { aimAt(-1); cv.style.cursor = ''; }
  }
  const aimAt = i => { hot = i; };
  tags.forEach((g, i) => { g.addEventListener('pointerenter', () => { over = false; aimAt(i); }); g.addEventListener('pointerleave', () => aimAt(-1)); g.addEventListener('focus', () => aimAt(i)); g.addEventListener('blur', () => aimAt(-1)); });
  cv.addEventListener('pointermove', e => { if (e.pointerType !== 'mouse') return; over = true; mouse.set(e.clientX / W * 2 - 1, 1 - e.clientY / HH * 2); }); cv.addEventListener('pointerleave', () => over = false); cv.addEventListener('click', () => { if (over && hot >= 0) tags[hot].click(); });
  addEventListener('pointermove', e => { if (e.pointerType === 'mouse') { mx = e.clientX / innerWidth * 2 - 1; my = e.clientY / innerHeight * 2 - 1; } }, { passive: true });

  /* below the landing the scene gives its picture memory back, and takes it again just before it is seen */
  const park = p => { if (p === parked) return; parked = p; if (p) { R.setSize(2, 2, false); R.render(scene, cam); key.shadow.map?.dispose(); key.shadow.map = null; } else { size(); frame(performance.now()); } };
  new ResizeObserver(size).observe(stage); size(); root.classList.add('on');
  R.compile(scene, cam); t0 = last = performance.now();
  if (still) { addEventListener('scroll', () => requestAnimationFrame(frame), { passive: true }); requestAnimationFrame(frame); }
  else { const loop = n => { if (!live) return; frame(n); requestAnimationFrame(loop); }; new IntersectionObserver(e => { const was = live; live = e[0].isIntersecting; park(!live); if (live && !was) { last = performance.now(); requestAnimationFrame(loop); } }).observe(stage); requestAnimationFrame(loop); }
}

/* Faceroll: the three reels keep rolling through its pictures. Each reel owns two images and swaps them, so nothing piles up */
{ const reels = [...document.querySelectorAll('.reel')], N = 9, at = [0, 1, 2]; let seen = false, busy = false, k = 0;
  if (!still && reels.length) { new IntersectionObserver(e => seen = e[0].isIntersecting).observe(reels[0].parentNode);
    const spare = reels.map(() => { const im = new Image(); im.alt = ''; return im; }), o = { duration: 700, easing: 'cubic-bezier(.3,1.25,.4,1)', fill: 'both' };
    setInterval(async () => { if (!seen || busy || document.hidden) return; busy = true; const i = k++ % 3, next = (at[i] + 3) % N, reel = reels[i], old = reel.firstElementChild, im = spare[i];
      try { im.removeAttribute('srcset'); im.src = `work/pic${next}${small ? '-s' : ''}.jpg`; await im.decode(); at[i] = next; reel.append(im);
        const a = old.animate([{ transform: 'none' }, { transform: 'translateY(100%)' }], o), b = im.animate([{ transform: 'translateY(-100%)' }, { transform: 'none' }], o); await b.finished; old.remove(); a.cancel(); b.cancel(); spare[i] = old; } catch (e) {} busy = false; }, 1300); } }
