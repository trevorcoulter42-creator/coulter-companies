import * as THREE from 'three';
const { gsap, ScrollTrigger, Lenis } = window;
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), lerp = (a, b, t) => a + (b - a) * t;
const ease = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2, span = (v, a, b) => clamp((v - a) / (b - a));
// phones and tablets get lighter materials, a scene that glides after the finger, and their own choreography
const lite = innerWidth < 820 || matchMedia('(hover:none) and (pointer:coarse)').matches; document.documentElement.classList.toggle('lite', lite);
gsap.registerPlugin(ScrollTrigger); ScrollTrigger.config({ ignoreMobileResize: true });

/* ---------- text ---------- */
const split = (el, words) => { const t = el.textContent; if (!el.closest('[aria-label]')) el.setAttribute('aria-label', t);
  el.innerHTML = t.split(' ').map(w => words ? `<span class="w" aria-hidden="true">${w}</span>` : `<span class="w" aria-hidden="true">${[...w].map(c => `<span class="ch-c">${c}</span>`).join('')}</span>`).join(' '); return $$(words ? '.w' : '.ch-c', el); };
const heroChars = $$('.hero .ln').flatMap(split), footChars = $$('footer .ln').flatMap(split);
const pjs = $$('.pj').map(el => ({ el, chars: split($('.ln', el)), info: $$('.kind,.d', el) }));
$$('.ink').forEach(el => { const c = split(el, lite), h = el.closest('.hold');
  if (still) return gsap.set(c, { opacity: 1 });
  gsap.to(c, { opacity: 1, ease: 'none', stagger: lite ? .3 : .06, duration: lite ? .9 : .3, scrollTrigger: h ? { trigger: '.state', start: 'top 30%', end: 'bottom 170%', scrub: .3 } : { trigger: el, start: 'top 88%', end: 'center 45%', scrub: .3 } }); });

/* ---------- company map: two planes under one ---------- */
const plane = (cx, cy, w = 74, h = 37) => `M${cx} ${cy - h}L${cx + w} ${cy}L${cx} ${cy + h}L${cx - w} ${cy}Z`;
$$('.map').forEach(m => m.innerHTML = `<svg viewBox="0 0 400 292" role="group" aria-label="Coulcrest companies">
  <path d="M200 97V140M200 140L112 178M200 140L288 178" stroke="#3a3a3e" fill="none"/>
  <a class="hold-co" href="https://coulcrest.com/" aria-label="Coulcrest"><path d="${plane(200, 60)}"/><text x="290" y="65">Coulcrest</text></a>
  <a class="here" href="#top" aria-label="Sabal Studios, you are here"><path d="${plane(112, 200)}"/><text x="112" y="268" text-anchor="middle">Sabal Studios</text></a>
  <a href="https://coulcrest.com/#holdings" aria-label="Products"><path d="${plane(288, 200)}"/><text x="288" y="268" text-anchor="middle">Products</text></a></svg>`);

/* ---------- line diagrams, redrawn as you scroll ---------- */
const iso = (x, y, z = 0) => [150 + (x - y) * .866, 150 + (x + y) * .5 - z], P = a => 'M' + a.map(p => p.map(n => n.toFixed(1)).join(' ')).join('L');
const quad = (x, y, w, h, z) => P([iso(x, y, z), iso(x + w, y, z), iso(x + w, y + h, z), iso(x, y + h, z)]) + 'Z';
const draw = {
  site: k => [0, 1, 2].map(i => { const z = (i - 1) * lerp(8, 74, k) - 6, c = i === 2 ? 'f hot' : 'f';
    const inner = i === 2 ? [[-62, -62, 124, 16], [-52, -30, 60, 30], [-52, 14, 104, 34]] : i === 1 ? [[-52, -52, 48, 104], [6, -52, 46, 46], [6, 6, 46, 46]] : [-40, -20, 0, 20, 40].map(v => [-54, v, 108, .1]);
    return `<path class="${c}" d="${quad(-72, -72, 144, 144, z)}"/>` + inner.map(q => `<path class="${i === 2 ? '' : 'dim'}" d="${quad(...q, z)}"/>`).join(''); }).join(''),
  app: k => [0, 1, 2, 3].map(i => { const x = lerp(-6, -66, k) + i * lerp(4, 38, k), a = [[x, 34], [x, -34]], hh = 148, z = -74;
    const f = P([iso(...a[0], z), iso(...a[1], z), iso(...a[1], z + hh), iso(...a[0], z + hh)]) + 'Z', g = P([iso(x, 26, z + 10), iso(x, -26, z + 10), iso(x, -26, z + hh - 18), iso(x, 26, z + hh - 18)]) + 'Z';
    return `<path class="f ${i === 3 ? 'hot' : ''}" d="${f}"/><path class="dim" d="${g}"/>` + (i === 3 ? [0, 1, 2].map(n => `<path d="${P([iso(x, 18, z + 104 - n * 26), iso(x, -18, z + 104 - n * 26)])}"/>`).join('') : ''); }).join(''),
  data: (k, t) => { let s = ''; for (let i = 0; i < 5; i++) { const y = 150 + (2 - i) * lerp(12, 44, k); s += `<ellipse class="f ${i === 4 ? 'hot' : ''}" cx="150" cy="${y}" rx="92" ry="40"/><ellipse class="dim" cx="150" cy="${y}" rx="52" ry="22"/>`;
    for (let j = 0; j < 2; j++) { const a = t * (.5 + i * .12) * (i % 2 ? 1 : -1) + j * 3.14 + i; s += `<circle class="dot" cx="${150 + Math.cos(a) * 92}" cy="${y + Math.sin(a) * 40}" r="3"/>`; } } return s; },
  agent: (k, t) => { let s = ''; const n = 12, R = lerp(46, 118, k); for (let i = 0; i < n; i++) { const a = i / n * 6.283 + t * .12, r = R * (i % 2 ? 1 : .68), x = 150 + Math.cos(a) * r, y = 150 + Math.sin(a) * r, u = (t * .35 + i * .37) % 1;
      s += `<path class="dim" d="M150 150L${x} ${y}"/><circle class="f" cx="${x}" cy="${y}" r="${i % 2 ? 9 : 6}"/><circle class="dot" cx="${lerp(150, x, u)}" cy="${lerp(150, y, u)}" r="2.6"/>`; } return s + '<circle class="f hot" cx="150" cy="150" r="25"/><circle class="dim" cx="150" cy="150" r="13"/>'; }
};
const figs = $$('[data-d]').map(el => ({ el, f: draw[el.dataset.d] })); let figsOn = false;
ScrollTrigger.create({ trigger: '.four', start: 'top bottom', end: 'bottom top', onToggle: s => figsOn = s.isActive });

/* ---------- the scene: real screens as slabs of glass ---------- */
// our own apps, in page order: media/p-NAME0.jpg is the wide screen, p-NAME1.jpg the phone. STEP is how many screens of scroll each one gets
const APPS = ['card', 'grail', 'face', 'kind', 'camp'], A5 = APPS.length, R2 = A5 * 2, STEP = 1.6;
let shards = []; let gl; try { gl = new THREE.WebGLRenderer({ canvas: $('#gl'), antialias: true, powerPreference: 'high-performance' }); } catch { document.body.classList.add('no-gl'); }
const V = 2 * 10 * Math.tan(17.5 * Math.PI / 180); let W = 10, items = [], scene, cam, glow;
if (gl) {
  gl.setClearColor(0x060607); gl.toneMapping = THREE.ACESFilmicToneMapping; gl.toneMappingExposure = 1.15;
  scene = new THREE.Scene(); scene.fog = new THREE.Fog(0x060607, 9, 24); cam = new THREE.PerspectiveCamera(35, 1, .1, 60); cam.position.z = 10;
  // softboxes, only ever seen as reflections
  const env = new THREE.Scene(), box = (x, y, z, w, h, c, i) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(i), side: THREE.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); env.add(m); };
  env.background = new THREE.Color(0x050506);
  box(-7, 3, 3, 1.2, 9, '#ffffff', 9); box(8, 2, -1, 2.2, 8, '#dfe6ff', 6); box(0, 8, 0, 10, 1.4, '#ffffff', 7); box(3, -7, 3, 9, .5, '#ffffff', 4); box(-9, -1, -2, .8, 7, '#dfe6ff', 6);
  scene.environment = new THREE.PMREMGenerator(gl).fromScene(env, .02).texture;
  const load = new THREE.TextureLoader(), aniso = Math.min(lite ? 4 : 16, gl.capabilities.getMaxAnisotropy()), Mat = lite ? THREE.MeshStandardMaterial : THREE.MeshPhysicalMaterial;
  const rr = (w, h, r) => { const s = new THREE.Shape(), x = -w / 2, y = -h / 2; s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.absarc(x + w - r, y + r, r, -Math.PI / 2, 0); s.lineTo(x + w, y + h - r); s.absarc(x + w - r, y + h - r, r, 0, Math.PI / 2); s.lineTo(x + r, y + h); s.absarc(x + r, y + h - r, r, Math.PI / 2, Math.PI); s.lineTo(x, y + r); s.absarc(x + r, y + r, r, Math.PI, Math.PI * 1.5); return s; };
  const slab = (src, w, h, r) => {
    const g = new THREE.Group(), D = .07, b = .014;
    const geo = new THREE.ExtrudeGeometry(rr(w - b * 2, h - b * 2, r), { depth: D, bevelEnabled: true, bevelThickness: b, bevelSize: b, bevelSegments: 3, curveSegments: 14 }); geo.translate(0, 0, -D / 2);
    const body = new THREE.Mesh(geo, src ? new Mat({ color: 0x17181b, metalness: .85, roughness: .24, envMapIntensity: 1.5 })
      : new Mat({ color: 0x0c0e12, metalness: .1, roughness: .06, ...(lite ? {} : { clearcoat: 1 }), transparent: true, opacity: .2, envMapIntensity: .9, depthWrite: false })); g.add(body);
    // a hairline of light along the front edge, so dark slabs still read against the dark
    const rim = new THREE.LineLoop(new THREE.BufferGeometry().setFromPoints(rr(w, h, r).getPoints(14)), new THREE.LineBasicMaterial({ color: 0xffffff, transparent: true, opacity: src ? .34 : .2, toneMapped: false })); rim.position.z = D / 2 + b * .6; g.add(rim);
    let face; if (src) { const m = .03, fw = w - m * 2, fh = h - m * 2, fg = new THREE.ShapeGeometry(rr(fw, fh, Math.max(r - m, .02)), 14), p = fg.attributes.position, uv = fg.attributes.uv; for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i) / fw + .5, p.getY(i) / fh + .5);
      const tex = load.load(src, async x => { try { await x.image.decode(); } catch {} gl.initTexture(x); dirty = true; }); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = aniso;
      face = new THREE.Mesh(fg, new THREE.MeshStandardMaterial({ color: 0x000000, roughness: .16, metalness: 0, emissive: 0xffffff, emissiveMap: tex, envMapIntensity: lite ? .08 : .22, toneMapped: false })); face.position.z = D / 2 + b + .002; g.add(face); }
    scene.add(g); return { g, body, face, rim, wide: w > h };
  };
  // light in the room behind the slabs, tinted by whatever is on show
  glow = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ depthTest: false, depthWrite: false, toneMapped: false, fog: false,
    uniforms: { c: { value: new THREE.Color() }, o: { value: new THREE.Vector2() }, a: { value: 1 }, t: { value: 0 }, k: { value: 1 } },
    vertexShader: 'varying vec2 v; void main(){ v = position.xy; gl_Position = vec4(position.xy, .999, 1.); }',
    fragmentShader: `varying vec2 v; uniform vec3 c; uniform vec2 o; uniform float a, t, k;
      float h(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
      void main(){ vec2 p = (v - o) * vec2(a, 1.); p += .16 * vec2(sin(p.y * 2.1 + t * .17), cos(p.x * 1.7 - t * .13));
        float r = length(p * vec2(.62, 1.)), g = pow(max(0., 1. - r / 1.35), 2.2); vec3 col = vec3(.0018, .0018, .0021) + c * g * k * .62;
        gl_FragColor = vec4(col, 1.);
        #include <colorspace_fragment>
        gl_FragColor.rgb += (h(gl_FragCoord.xy) - .5) / 70.; }` }));
  glow.frustumCulled = false; glow.renderOrder = -10; scene.add(glow);
  // the opening: sabal palm fronds folded out of smoked glass. Each one is a pleated fan that is joined near the stem and
  // splits into long points, and it unfolds in the vertex shader so opening, swaying and closing cost nothing on the CPU
  const glass = new THREE.ShaderMaterial({ side: THREE.DoubleSide, toneMapped: false, fog: false, uniforms: { t: { value: 0 }, k: { value: 1 }, open: { value: 1 }, droop: { value: .2 }, cup: { value: .3 }, costa: { value: .5 }, lo: { value: new THREE.Vector2(-2.7, .9) } },
    vertexShader: `attribute vec4 b; uniform float t, open, droop, cup, costa; varying vec3 n, p;
      vec3 at(float q, float side, float d){ float stem = step(3., b.x), L = b.y, r = d / L, j = .58 + b.w * .05;
        float a = mix(b.x * open, b.x, stem), ha = mix(b.z * open, b.z, stem), full = mix(min(r, j) * L, L * .5, stem), tap = r < j ? 1. : 1. - pow((r - j) / (1. - j), 1.06);
        tap = mix(tap, 1., stem); float w = full * tan(ha) * tap, pw = full * tan(b.z) * 1.2 * tap, x = q * side * w, z = (1. - q) * sqrt(max(pw * pw - w * w, 0.));
        float f = max(r - j, 0.); f *= f * (1. - stem); x += L * f * (b.w * .22 + .1 * sin(t * .5 + b.x * 4.)); z -= L * f * (.25 + .3 * b.w + .1 * sin(t * .4 + b.x * 6.));
        float th = a + atan(x, d), R = length(vec2(x, d)); z -= (droop * R * R * .1 + cup * R * (1. - cos(th))) * (1. - stem);
        return vec3(sin(th) * R, cos(th) * R + costa * (cos(th) - 1.) * smoothstep(0., 1.5, R) * (1. - stem), z); }
      void main(){ float q = position.x, side = position.z, d = position.y * b.y; vec3 o = at(q, side, d); float e = clamp(d, .3, b.y * .96);
        vec3 c = cross(at(1., side, e) - at(0., side, e), at(q, side, e + .02) - at(q, side, e - .02));
        n = normalize(mat3(modelMatrix) * c); vec4 w = modelMatrix * vec4(o, 1.); p = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`,
    fragmentShader: `varying vec3 n, p; uniform float t, k; uniform vec2 lo;
      float h(vec2 q){ return fract(sin(dot(q, vec2(12.9898, 78.233))) * 43758.5453); }
      float lobe(vec3 r, vec3 l, float e){ return pow(max(dot(r, normalize(l - p)), 0.), e); }
      float band(float x, float a, float b, float f){ return smoothstep(a - f, a + f, x) * (1. - smoothstep(b - f * 2.4, b + f * 2.4, x)); }
      void main(){ vec3 v = normalize(cameraPosition - p), m = normalize(n); m *= sign(dot(m, v) + 1e-5);
        m = normalize(m + .1 * vec3(sin(p.y * .9 + p.x * .5 + t * .13), cos(p.x * .8 - p.y * .4 + t * .1), 0.));   // the faint warp of real glass
        vec3 r = reflect(-v, m);
        vec3 a = vec3(-5. + sin(t * .21) * 3., 4.5, 5. + cos(t * .17) * 2.), b = vec3(6., 1. + sin(t * .16) * 4., 3.), c = vec3(1., -6., 6.);
        float x = dot(r, normalize(vec3(-.75, .45, .5))), y = dot(r, normalize(vec3(.85, .15, .5)));
        vec3 o = vec3(.004, .005, .008) + vec3(.012, .016, .026) * (m.y * .5 + .5);
        o += vec3(.62, .66, .71) * lobe(r, a, 14.) + vec3(.15, .175, .22) * lobe(r, a, 3.) + vec3(.34, .41, .51) * lobe(r, b, 16.) + vec3(.03, .045, .085) * lobe(r, c, 2.);
        o += vec3(.24, .265, .30) * band(x, .52, .74, .05) + vec3(.13, .17, .23) * band(y, .56, .82, .06);
        o += vec3(.13, .15, .18) * pow(1. - max(dot(m, v), 0.), 5.);
        gl_FragColor = vec4(o * k * mix(.16, 1., smoothstep(lo.x, lo.y, p.y)), 1.);                                      // quieter low down, where the words are
        #include <colorspace_fragment>
        gl_FragColor.rgb += (h(gl_FragCoord.xy) - .5) / 60.; }` });
  const frond = ({ n, spread, R, stem = 0, ...set }) => { const pos = [], b = [], ix = [], seg = lite ? 22 : 34, half = spread / (n - 1) / 2;
    const blade = (a, L, hw, w) => { for (const side of [-1, 1]) { const q0 = pos.length / 3; for (let i = 0; i <= seg; i++) for (let q = 0; q < 2; q++) { pos.push(q, i / seg, side); b.push(a, L, hw, w); }
        for (let i = 0; i < seg; i++) { const o = q0 + i * 2; ix.push(o, o + 2, o + 1, o + 1, o + 2, o + 3); } } };
    for (let i = 0; i < n; i++) { const a = lerp(-spread / 2, spread / 2, i / (n - 1)), w = Math.sin(i * 12.9898) * .9; blade(a, R * (.7 + .3 * Math.cos(a * .55)) * (1 + w * .05), half, w); }
    if (stem) blade(Math.PI, stem, .022, 0);
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('b', new THREE.Float32BufferAttribute(b, 4)); geo.setIndex(ix);
    const m = new THREE.Mesh(geo, glass.clone()); m.frustumCulled = false; m.userData = m.material.uniforms; for (const k in set) m.userData[k].value = set[k]; scene.add(m); return m; };
  const mo = lite && innerWidth < 820;
  shards = mo ? [ // phones: one whole fan you can read as a palm, and a bigger one behind it, posed by `palms` below
    { g: frond({ n: 15, spread: 3.5, R: 3.5, droop: .5, cup: .25, costa: .35 }) }, { g: frond({ n: 13, spread: 2.9, R: 5.2, droop: .3, cup: .3 }) } ]
  : [
    { g: frond({ n: 11, spread: 2.4, R: 10.4, droop: .3, cup: .15 }), at: [-.62, .74, -1], r: [.35, .5, -2.02], v: [.04, .12, .02], s: 1, i: 1 },
    { g: frond({ n: 11, spread: 2.4, R: 9.6, droop: .25, cup: .25 }), at: [.66, -.74, -2.6], r: [.1, -.6, .5], v: [.03, -.12, .015], s: 1, i: .8 },
    { g: frond({ n: 11, spread: 2.2, R: 8, droop: .2, cup: .3 }), at: [.02, -.98, -6], r: [-.1, .5, -.3], v: [.02, .1, -.02], s: 1, i: .4 } ];
  const M = 'media/', w = s => slab(s && M + s, 4, 2.5, .09), p = s => slab(M + s, 1.12, 2.424, .15);
  items = [...APPS.map(n => w(`p-${n}0.jpg`)), ...APPS.map(n => p(`p-${n}1.jpg`)), w(), w()];   // wide screens, then phones, then two clear slabs
  gl.compile(scene, cam);                                                    // build every material now, not halfway down the page
}
let dirty = true;
const E = new THREE.Euler(), Q = (x, y, z = 0) => new THREE.Quaternion().setFromEuler(E.set(x, y, z, 'YXZ')), N = items.length;
const S = (x, y, z, q, s = 1, d = 1) => ({ p: new THREE.Vector3(x, y, z), q, s, d });
const tall = () => innerWidth < 820;
/* each formation returns where slab i sits; t is time, u is progress through the hold */
let fit = { y: .84, s: 1.3 };   // how big the phone can be, and where, in the space above the project's name
const twOrder = [...APPS.flatMap((_, i) => [i + A5, i]), R2, R2 + 1];
const F = {
  wait: i => { const a = i / N * 6.283 + .35; return S(Math.cos(a) * 1.2, Math.sin(a) * 1.2, -17, Q(0, 0), .01, 0); },
  burst: (i, t, u) => { const m = tall(), a = i / N * 6.283 + .35 + u * .75 + t * .03, rx = (m ? W * .52 : W * .54) * (1 + u * .16), ry = (m ? 2.6 : 2.55) * (1 + u * .16), z = -1.4 - (i * 7 % 5) * .75;
    const g = 1 - z * .1; return S(Math.cos(a) * rx * g, Math.sin(a) * ry * g, z, Q(Math.sin(a) * .5, -Math.cos(a) * .75, Math.cos(a * 2 + i) * .12), m ? .5 : .74, .85); },
  show: n => (i, t, u) => { const m = tall(), role = i === n ? 0 : i === n + A5 ? 1 : 2;
    if (m) { // on a phone the phone screen leads, the wide one drifts behind it, and the others wait above and below
      if (role === 1) return S(lerp(.16, -.16, u) * W, fit.y, .5, Q(lerp(.1, -.06, u), lerp(-.62, .5, u), lerp(-.05, .05, u)), lerp(.94, 1, u) * fit.s, 1);
      if (role === 0) return S(lerp(.42, -.42, u) * W, fit.y + lerp(.4, .2, u), -2.6, Q(.05, lerp(-.5, .35, u), lerp(.05, -.04, u)), W * 1.55 / 4 * Math.min(1, fit.s / 1.15), .5);
      const real = i < R2, past = real && i % A5 < n, up = past ? 1 : -1;
      return real ? S((i >= A5 ? .2 : -.3) * W * up, up * 6.4, -1, Q(up * -1.2, up * .8, 0), 1, .5) : S((i % 2 ? 1 : -1) * W * .5, (i - R2 - .5) * 3, -5, Q(.2, (i % 2 ? -1 : 1) * .7 + u * .25, .1), 1.2, 1); }
    const size = Math.min(W * .56, V * .98) / 4;
    if (role === 0) return S(W * .03, .62, 0, Q(.05 - u * .06, lerp(-.34, .14, u), lerp(-.02, .015, u)), size * lerp(.97, 1.05, u), 1);
    if (role === 1) return S(W * .335, lerp(.25, .62, u), 1.1, Q(.03, lerp(-.62, -.2, u), .03), 1.02, 1);
    const real = i < R2, past = real && i % A5 < n, dir = past ? -1 : 1;
    return real ? S(dir * W * 1.05, past ? 1.2 : -1, past ? 2 : -3, Q(.1, dir * -1.1, dir * -.1), .9, .4) : S((i % 2 ? 1 : -1) * W * (.42 + (i - R2) * .06), (i - R2 - .5) * 1.3, -5 - (i - R2), Q(.2, (i % 2 ? -1 : 1) * .7 + u * .25, .1), 1.2, 1); },
  far: (i, t) => S((i % 2 ? 1 : -1) * W * (.3 + i % 3 * .16), (i / N - .5) * 9, -8 - i % 4 * 1.6, Q(.3, (i % 2 ? -1 : 1) * .8 + t * .02, .1), .95, .35),
  tower: (i, t, u) => { const m = tall(), k = twOrder.indexOf(i), a = k * .2 + t * .1 + u * 1.3, sc = m ? .62 : .98, tilt = lerp(.62, .34, u);
    const q = Q(tilt, 0).multiply(Q(0, a)).multiply(Q(-Math.PI / 2, 0)), y = (k - (N - 1) / 2) * -.54 * sc, v = new THREE.Vector3(0, y, 0).applyQuaternion(Q(tilt, 0));
    return S(m ? .3 : W * .21, v.y + (m ? lerp(-3, .75, u) : lerp(-.2, .85, u)), v.z - 1.4, q, sc * (items[i].wide ? .92 : 1.1), 1.1); }
};
let keys = [], vh = 1, how0, how1, foot, work0;
// glow colour, position and strength for each stop on the page, in step with `keys`
const G = [['#33425c', .35, .25, .3], ['#33425c', .35, .25, .3], ['#2b3444', 0, -.1, .3], ['#2b3444', 0, -.1, .3], ['#3a48d6', .1, .15, .55], ['#3a48d6', .1, .2, .55], ['#12834c', .1, .15, .42], ['#12834c', .1, .2, .42], ['#2486c9', .1, .15, .5], ['#2486c9', .1, .2, .5], ['#6d8a93', .1, .15, .42], ['#6d8a93', .1, .2, .42], ['#c4603f', .1, .15, .42], ['#c4603f', .1, .2, .42], ['#23272f', 0, 0, .22], ['#23272f', 0, 0, .22], ['#7d95ad', .42, -.25, .5], ['#8ea6bd', .42, .1, .62]].map(([c, x, y, k]) => ({ c: new THREE.Color(c), o: new THREE.Vector2(x, y), k }));
const measure = () => {
  vh = innerHeight; const top = s => $(s).offsetTop; const st = top('.state'), w0 = work0 = top('.work'), mk = top('.more'); how0 = top('.how'); how1 = how0 + $('.how').offsetHeight; foot = $('footer').offsetTop; const end = document.documentElement.scrollHeight - vh;
  keys = [[0, F.wait], [vh * .4, F.wait], [st + vh * .3, F.burst], [st + vh * 1.3, F.burst], ...APPS.flatMap((_, n) => { const f = F.show(n); return [[w0 + vh * (n * STEP + .35), f], [w0 + vh * ((n + 1) * STEP - .3), f]]; }), [mk + vh * .1, F.far], [how1 - vh * 1.2, F.far], [how1 - vh * .6, F.tower], [end, F.tower]];
  layPalms(st, w0, mk, end);
  if (gl) { const w = innerWidth, h = gl.domElement.clientHeight || vh; gl.setPixelRatio(Math.min(devicePixelRatio, lite ? ratio : 1.75)); gl.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); W = V * cam.aspect;
    const top = 92, low = vh - 252 - w * .165 - 10, px = V * .95 / h; fit = { y: (h / 2 - (top + low) / 2) * px, s: Math.min(1.5, (low - top) * px / 2.56) }; }
  dirty = true;
};
let ratio = 1.6, slow = 0, seen = 0, vel = 0;
const mouse = { x: 0, y: 0, tx: 0, ty: 0 }; if (matchMedia('(hover:hover)').matches) addEventListener('pointermove', e => { mouse.tx = e.clientX / innerWidth - .5; mouse.ty = e.clientY / innerHeight - .5; });
const arrive = { v: still ? 1 : 0 };
/* phones: where the two palms are at each stop. x is in screen widths; then y, z, tilt, turn, lean, light, how far open */
let palms = [];
const layPalms = (st, w0, mk, end) => { const v = vh; palms = [
  [0,             [.17, -.62, -1, .32, -.42, -.16, 1.1, 1], [-.62, 2.9, -3.6, -.2, .5, -2.25, .5, 1]],
  [v * .95,       [.0, -2.5, -2.2, .1, .35, .1, .34, 1],     [.62, 3.3, -3.6, .2, -.5, 2.5, .3, 1]],
  [w0 - v * 1.1,  [.05, -2.7, -2.2, .2, -.4, -.12, .34, .95],[.7, 3.4, -3.6, .1, -.3, 2.2, .3, .9]],
  [w0 - v * .3,   [.1, -5.4, -2.2, .6, -.6, -.3, 0, .4],     [.9, 5.4, -3.6, .1, -.2, 1.8, 0, .4]],
  [mk - v * .9,   [1.5, -6, -3, .1, -.8, 1.4, 0, .3],       [-1.3, 7, -5, .1, .6, -2.6, 0, .4]],
  [mk - v * .25,  [.5, -.4, -2.2, .2, -.4, .5, .75, 1],       [-.66, 2.8, -4.6, .1, .5, -2.3, .4, 1]],
  [mk + v * 1.4,  [.62, .6, -2.6, .2, -.6, .9, .42, 1],       [-.7, -2.6, -4.6, .1, .5, -.5, .4, 1]],
  [how0 - v * .4, [-.55, -1.2, -2.6, .2, .5, -.6, .45, 1],    [.7, 2.8, -4.6, .1, -.5, 2.3, .4, 1]],
  [how1 - v * .6, [-.5, -3, -4.5, .2, .4, -.5, .75, .7],     [.8, 4, -5.5, .1, -.4, 2.4, .6, .7]],
  [end - v * .5,  [-.5, -1.7, -4.5, .2, .5, -.5, .75, 1],    [.7, 3, -5.5, .1, -.5, 2.2, .6, 1]],
  [end + v,       [-.5, -1.7, -4.5, .2, .6, -.45, .75, 1],   [.7, 3, -5.5, .1, -.6, 2.1, .6, 1]] ]; };
const palmsAt = (y, t) => { let i = 0; while (i < palms.length - 2 && y > palms[i + 1][0]) i++; const A = palms[i], B = palms[i + 1], k = ease(span(y, A[0], B[0]));
  shards.forEach(({ g }, n) => { const q = A[n + 1].map((v, j) => lerp(v, B[n + 1][j], k)), U = g.userData, e = 1 - Math.pow(1 - clamp(arrive.v * 1.2 - n * .15), 3); g.visible = q[6] > .01; if (!g.visible) return;
    g.position.set(q[0] * W, q[1], q[2]); g.rotation.set(q[3] + Math.sin(t * .23 + n) * .06 + vel * .7, q[4] + Math.sin(t * .17 + n * 2) * .16, q[5] + Math.sin(t * .13 + n) * .05 + vel * .15);
    U.k.value = q[6] * e; U.t.value = t * 1.3; U.open.value = lerp(.08, 1, ease(e)) * q[7] * (1 - Math.min(.35, Math.abs(vel) * .7)); if (!n) U.lo.value.set(lerp(-1.5, -4.5, span(y, 0, vh)), lerp(.7, -.5, span(y, 0, vh))); }); };
const place = (y, t) => {
  let i = 0; while (i < keys.length - 2 && y > keys[i + 1][0]) i++;
  const [ya, A] = keys[i], [yb, B] = keys[i + 1], raw = span(y, ya, yb), hold = A === B;
  items.forEach((it, n) => {
    const u = hold ? raw : 0, a = A(n, t, hold ? u : (i ? 1 : 0)), b = hold ? a : B(n, t, 0), k = hold ? 0 : ease(clamp(raw * 1.3 - n / N * .3));
    const g = it.g; g.position.lerpVectors(a.p, b.p, k); if (!hold) g.position.z += Math.sin(k * Math.PI) * -1.1; g.quaternion.slerpQuaternions(a.q, b.q, k); let s = lerp(a.s, b.s, k), d = lerp(a.d, b.d, k);
    if (lite) { g.rotateX(vel * .55); g.position.y += vel * (n % 3 - 1) * .5; }   // slabs lean into a flick
    g.visible = d > .004; g.scale.setScalar(s); if (it.face) it.face.material.emissiveIntensity = d; it.body.material.envMapIntensity = (it.face ? 1.6 : .9) * Math.min(1, d); it.rim.material.opacity = (it.face ? .34 : .2) * Math.min(1, d);
  });
  if (tall() && shards.length === 2) palmsAt(y, t); else {
  // fronds unfold over the first screen, then close and sink back behind the statement, and leave before the work
  const fu = ease(span(y, 0, vh)), out = span(y, work0 - vh * 1.1, work0 - vh * .2), show = out < 1, m = tall();
  shards.forEach(({ g, at, r, v, s, i: lum }, n) => { g.visible = show; if (!show) return; const e = 1 - Math.pow(1 - clamp(arrive.v * 1.25 - n * .12), 3), sc = s * (m ? 1 : clamp(W / 10, .8, 1.25)), U = g.userData;
    g.position.set(lerp(at[0] * W, (n - (shards.length - 1) / 2) * W * .42, fu), lerp(at[1] * V, -4.6 - n * .4, fu) + out * 3, lerp(at[2], -7 - n * 1.2, fu)); g.scale.setScalar(sc);
    g.rotation.set(r[0] + Math.sin(t * .11 + n) * v[0] + mouse.y * .16 + fu * .25 + vel * .5, r[1] + Math.sin(t * v[1]) * .22 + mouse.x * .3, lerp(r[2] + Math.sin(t * .09 + n) * .05, (1 - n) * .5, fu));
    U.k.value = lum * e * lerp(1, .24, fu) * (1 - out); U.t.value = t; U.open.value = lerp(.12, 1, ease(e)) * lerp(1, .82, fu) * (1 - Math.min(.3, Math.abs(vel) * .5)); }); }
  const ga = G[i], gb = G[i + 1], gu = glow.material.uniforms, gk = ease(raw); gu.c.value.lerpColors(ga.c, gb.c, gk); gu.o.value.lerpVectors(ga.o, gb.o, gk); gu.k.value = lerp(ga.k, gb.k, gk) * Math.min(1, arrive.v * 1.5); gu.a.value = cam.aspect; gu.t.value = t;
  cam.position.x = mouse.x * 1.1; cam.position.y = -mouse.y * .7; cam.lookAt(0, 0, 0);
};

/* ---------- project captions, process track ---------- */
const track = $('.track'), thread = $('.thread path'), bead = $('.thread circle'); let TL = 0, TW = 0;
const layTrack = () => { TW = track.scrollWidth; const h = innerHeight, sv = $('.thread'); sv.setAttribute('viewBox', `0 0 ${TW} ${h}`); let d = `M0 ${h * .2}`; const n = Math.max(4, Math.round(TW / (h * 1.1))), seg = TW / n;
  for (let i = 0; i < n; i++) { const y0 = i % 2 ? h * .84 : h * .2, y1 = i % 2 ? h * .2 : h * .84; d += `C${(i + .55) * seg} ${y0} ${(i + .45) * seg} ${y1} ${(i + 1) * seg} ${y1}`; } thread.setAttribute('d', d); TL = thread.getTotalLength(); thread.style.strokeDasharray = TL; };
const captions = y => { const c = (y - work0) / vh; pjs.forEach((p, i) => { const a = i * STEP - (i ? .05 : .1), b = a + STEP + .1, vis = c > a && c < b + .1; p.el.style.visibility = vis ? 'visible' : 'hidden'; if (!vis) return;
  const n = p.chars.length; p.chars.forEach((s, k) => { const o = k / n * .22; s.style.transform = `translate3d(0,${(1 - ease(span(c, a + .22 + o, a + .5 + o))) * 122 - ease(span(c, b - .42 + o * .6, b - .16 + o * .6)) * 122}%,0)`; });
  const v = span(c, a + .4, a + .6) * (1 - span(c, b - .4, b - .22)); p.info.forEach(e => { e.style.opacity = v; e.style.pointerEvents = v > .5 ? 'auto' : 'none'; }); }); };
const slide = y => { const u = span(y, how0, how1 - vh); track.style.transform = `translate3d(${-u * (TW - innerWidth)}px,0,0)`; const l = clamp((u * (TW - innerWidth) + innerWidth * lerp(.55, .96, u)) / TW) * TL; thread.style.strokeDashoffset = TL - l; const p = thread.getPointAtLength(l); bead.setAttribute('cx', p.x); bead.setAttribute('cy', p.y); };

/* ---------- loop ---------- */
const lenis = still ? null : new Lenis({ lerp: .095 }); if (lenis) { lenis.on('scroll', ScrollTrigger.update); gsap.ticker.lagSmoothing(0); }
const dock = $('#dock'); let tick = false, last = -1, prev = 0, glide = scrollY, was = 0;
const all = () => { layTrack(); measure(); last = -1; }; all(); ScrollTrigger.addEventListener('refreshInit', all);
gsap.ticker.add(t => {
  if (lenis) lenis.raf(t * 1000); const real = scrollY, dt = Math.min(.1, t - was || .016); was = t;
  // touch scrolling is the phone's own; the scene eases after it, which hides the steps between frames and gives a flick some weight
  if (lite && !still) { const g0 = glide; glide = Math.abs(real - glide) > vh * 3 ? real : glide + (real - glide) * (1 - Math.exp(-dt * 9)); if (Math.abs(real - glide) < .3) glide = real; vel += (clamp((glide - g0) / dt / vh / 4, -.6, .6) - vel) * (1 - Math.exp(-dt * 7)); if (Math.abs(vel) < .0005) vel = 0; } else glide = real;
  const y = glide;
  // if the phone can't keep up, draw fewer pixels rather than fewer frames
  if (lite && gl && t > 3 && ratio > 1) { seen++; if (dt > .0225) slow++; if (seen === 90) { if (slow > 28) { ratio = Math.max(1, ratio - .25); gl.setPixelRatio(Math.min(devicePixelRatio, ratio)); } seen = slow = 0; } }
  if (figsOn && (!still || dirty) && !(lite && (tick = !tick))) figs.forEach(({ el, f }, i) => { const r = el.getBoundingClientRect(); if (r.bottom < -40 || r.top > innerHeight + 40) return; el.innerHTML = f(still ? 1 : ease(clamp((innerHeight * 1.02 - r.top) / (innerHeight * .75) - (tall() ? 0 : i * .08))), still ? 1 : t); });
  if (y !== last) { captions(y); if (y > how0 - vh && y < how1) slide(y); dock.classList.toggle('away', y > foot - vh * .45); document.body.classList.toggle('past', y > 30); if (Math.abs(y - prev) > (lite ? 24 : 6)) { document.body.classList.toggle('down', y > prev && y > vh * .4 && y < foot); prev = y; } }
  const covered = y > how0 && y < how1 - vh;                                  // light section hides the scene, so skip drawing it
  if (gl && !covered && (!still || dirty || y !== last)) { mouse.x += (mouse.tx - mouse.x) * .05; mouse.y += (mouse.ty - mouse.y) * .05; place(y, still ? 0 : t); gl.render(scene, cam); dirty = false; }
  last = y;
});

/* ---------- dock + anchors ---------- */
const card = $('#card'), pill = $('#pill');
const open = o => { if (o === !card.hidden) return; const h0 = dock.offsetHeight; card.hidden = !o; dock.classList.toggle('on', o); pill.setAttribute('aria-expanded', o); $('.lab', pill).textContent = o ? 'Close' : 'Menu';
  if (!still) { if (o) gsap.fromTo(card, { height: 0, opacity: 0 }, { height: () => 'auto', opacity: 1, duration: .6, ease: 'expo.out', clearProps: 'height,opacity' }); } };
pill.onclick = () => open(card.hidden); addEventListener('keydown', e => { if (e.key === 'Escape' && !card.hidden) { open(false); pill.focus(); } }); document.addEventListener('click', e => !dock.contains(e.target) && open(false));
$$('a[href^="#"]').forEach(a => a.addEventListener('click', e => { e.preventDefault(); open(false); const id = a.getAttribute('href'); const to = id === '#top' ? 0 : id === '#work' ? work0 + vh * .8 : id === '#contact' ? 1e7 : $(id).offsetTop; lenis ? lenis.scrollTo(Math.min(to, lenis.limit), { duration: 2 }) : scrollTo(0, to); }));

/* ---------- arrivals ---------- */
if (!still) {
  gsap.set(heroChars, { yPercent: 122 });
  document.fonts.ready.then(() => { ScrollTrigger.refresh(); gsap.timeline({ delay: .1 }).to(arrive, { v: 1, duration: 2.6, ease: 'power2.out' }, 0).from('.acts .btn,.side', { opacity: 0, y: 18, duration: .9, stagger: .1, ease: 'power2.out' }, .9).to(heroChars, { yPercent: 0, duration: 1.2, ease: 'expo.out', stagger: .022 }, .25); });
  gsap.fromTo(footChars, { yPercent: 122 }, { yPercent: 0, duration: 1.1, ease: 'expo.out', stagger: .025, scrollTrigger: { trigger: 'footer h2', start: 'top 80%' } });
}
