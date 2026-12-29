// The storybook space behind the landing page's night sections: one three.js world, drawn in the
// page's hand (docs/assets/site.css, "the hand"), with the camera flying through it as the reader
// scrolls. It is decoration over a page that is already complete: every word, number and link is in
// the HTML, and the hand-drawn CSS pictures it replaces are what a reader sees without JavaScript,
// without WebGL, with motion reduced, or on a small screen without WebGL2. The loader at the bottom
// of docs/index.md decides that, and only then imports this file.
//
// What is drawn, and the scene each part belongs to (the `data-world` names on the page):
//   flight            Ember bursting across the sky with a drawn flame; stars become speed lines
//   hole              paper sheets and bits spiralling down into Black Hole and squeezing smaller
//   bits, trust       the same sheets coming out of the far side, the same size they went in
//   universes         `parallel`: Ember's world splits into bubble universes, one Ember working in
//                     each; each pops, and only its answer travels home to one point
//   orrery            Burxt's sun with Ember in it, and BMX, star, comet and Black Hole on orbits
//   reveal ... sizes  Black Hole up close: the ring, the lensing, the sheets
//
// Style: toon bands and ink outlines on every body, sparkle-shaped stars, a painted night, paper
// grain, and a line that "boils" a little, like a drawing redrawn each few frames. Nothing here is
// photographic. Performance: the pixel ratio is capped, the frame loop stops whenever no night
// section is on screen or the tab is hidden.

import * as T from './vendor/three-subset-0.171.0.min.js';

T.ColorManagement.enabled = false;

// Burxt's palette (docs/assets/site.css): the hero's night, the ember, its glow, and white
const INK = new T.Color('#1d1d1f');
const CHALK = new T.Color('#fff4ec');
const NIGHT = new T.Color('#120a18');
// Ember's own colours, read from docs/assets/burxt-ember-alone.png
const EMBER = { body: '#e85029', inner: '#f4701e', core: '#fec34c', rim: '#ffd149', eye: '#ffffff', pupil: '#232320' };

export function start(base) {
  const sections = [...document.querySelectorAll('[data-world]')];
  if (!sections.length) return;

  const canvas = document.createElement('canvas');
  canvas.className = 'world-canvas';
  canvas.setAttribute('aria-hidden', 'true');
  document.body.prepend(canvas);

  let renderer;
  try {
    renderer = new T.WebGLRenderer({ canvas, antialias: true, alpha: false, powerPreference: 'low-power' });
  } catch (e) { canvas.remove(); return; }
  renderer.setClearColor(NIGHT, 1);
  // Every colour here is written as the page writes it, in sRGB, and passed through untouched: the
  // drawing is flat colour, so there is no lighting maths for a linear space to make correct.
  renderer.outputColorSpace = T.LinearSRGBColorSpace;

  const scene = new T.Scene();
  const camera = new T.PerspectiveCamera(42, 1, 0.1, 900);
  camera.position.set(0, 18, 60);


  // ---- shared pieces --------------------------------------------------------------------------
  const toonVert = `
    varying vec3 vN; varying vec3 vW; varying vec3 vL;
    void main() {
      vec4 w = modelMatrix * vec4(position, 1.0);
      vW = w.xyz; vN = normalize(mat3(modelMatrix) * normal); vL = position;
      gl_Position = projectionMatrix * viewMatrix * w;
    }`;
  // three flat bands lit from the sun at the origin, plus optional stripes for a doodled planet
  const toonFrag = `
    uniform vec3 uBase; uniform vec3 uShade; uniform vec3 uLight; uniform float uStripes; uniform vec3 uStripe;
    varying vec3 vN; varying vec3 vW; varying vec3 vL;
    void main() {
      vec3 l = normalize(-vW);
      float d = dot(normalize(vN), l);
      vec3 c = d > 0.55 ? uLight : (d > -0.05 ? uBase : uShade);
      if (uStripes > 0.0) {
        float s = sin(vL.y * uStripes + sin(vL.x * 3.0) * 0.6);
        if (s > 0.55) c = mix(c, uStripe, 0.55);
      }
      gl_FragColor = vec4(c, 1.0);
      #include <colorspace_fragment>
    }`;
  function toon(base, opts = {}) {
    const b = new T.Color(base);
    return new T.ShaderMaterial({
      vertexShader: toonVert, fragmentShader: toonFrag,
      uniforms: {
        uBase: { value: b }, uShade: { value: opts.shade ? new T.Color(opts.shade) : new T.Color(base).multiplyScalar(0.55) },
        uLight: { value: opts.light ? new T.Color(opts.light) : new T.Color(base).lerp(CHALK, 0.45) },
        uStripes: { value: opts.stripes || 0 }, uStripe: { value: new T.Color(opts.stripe || '#ffffff') },
      },
    });
  }
  // the ink outline: the same shape, a little larger, drawn inside-out in ink
  const inkMat = new T.MeshBasicMaterial({ color: INK, side: T.BackSide });
  function inked(geom, mat, thickness = 1.06) {
    const g = new T.Group();
    g.add(new T.Mesh(geom, mat));
    const o = new T.Mesh(geom, inkMat); o.scale.setScalar(thickness); g.add(o);
    return g;
  }

  // ---- the painted night ---------------------------------------------------------------------
  const sky = new T.Mesh(new T.SphereGeometry(600, 32, 16), new T.ShaderMaterial({
    side: T.BackSide, depthWrite: false,
    uniforms: { uNight: { value: NIGHT }, uNight2: { value: new T.Color('#1a0f1f') }, uDusk: { value: new T.Color('#2a1220') }, uGold: { value: new T.Color('#e8512a') } },
    vertexShader: `varying vec3 vD; void main(){ vD = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }`,
    fragmentShader: `
      uniform vec3 uNight, uNight2, uDusk, uGold; varying vec3 vD;
      float h(vec3 p){ return fract(sin(dot(p, vec3(12.9898,78.233,37.719))) * 43758.5453); }
      float n(vec3 p){ vec3 i=floor(p), f=fract(p); f=f*f*(3.0-2.0*f);
        return mix(mix(mix(h(i),h(i+vec3(1,0,0)),f.x),mix(h(i+vec3(0,1,0)),h(i+vec3(1,1,0)),f.x),f.y),
                   mix(mix(h(i+vec3(0,0,1)),h(i+vec3(1,0,1)),f.x),mix(h(i+vec3(0,1,1)),h(i+vec3(1,1,1)),f.x),f.y),f.z); }
      float fbm(vec3 p){ float a=0.5, s=0.0; for(int i=0;i<4;i++){ s+=a*n(p); p*=2.03; a*=0.5; } return s; }
      void main(){
        float w = fbm(vD * 2.2 + 3.0);
        float v = fbm(vD * 4.0 - 7.0);
        // painted washes: the noise is cut into a few flat bands, so it reads as brushed, not photographic
        float b1 = smoothstep(0.50, 0.57, w), b2 = smoothstep(0.61, 0.68, w), b3 = smoothstep(0.58, 0.64, v) * (1.0 - b2);
        vec3 c = mix(uNight, uNight2, 0.35 + 0.35 * vD.y);
        c = mix(c, uNight2, b1 * 0.8);
        c = mix(c, uDusk, b2 * 0.75);
        c = mix(c, uGold, b3 * 0.12);
        // the ember's glow from below, as on the hero
        c = mix(c, uGold, smoothstep(-0.15, -0.85, vD.y) * 0.32);
        gl_FragColor = vec4(c, 1.0);
        #include <colorspace_fragment>
      }`,
  }));
  scene.add(sky);

  // ---- stars: dots, four-point sparkles and little doodled rings ------------------------------
  function starField(count, rMin, rMax, sizeMin, sizeMax) {
    const pos = new Float32Array(count * 3), size = new Float32Array(count), kind = new Float32Array(count), phase = new Float32Array(count), tint = new Float32Array(count);
    for (let i = 0; i < count; i++) {
      const u = Math.random() * 2 - 1, th = Math.random() * Math.PI * 2, r = rMin + Math.random() * (rMax - rMin);
      const s = Math.sqrt(1 - u * u);
      pos.set([r * s * Math.cos(th), r * u * 0.8, r * s * Math.sin(th)], i * 3);
      const k = Math.random();
      kind[i] = k < 0.62 ? 0 : (k < 0.93 ? 1 : 2);
      size[i] = sizeMin + Math.pow(Math.random(), 3) * (sizeMax - sizeMin) * (kind[i] > 0 ? 1.8 : 1);
      phase[i] = Math.random() * 6.28; tint[i] = Math.random();
    }
    const g = new T.BufferGeometry();
    g.setAttribute('position', new T.BufferAttribute(pos, 3));
    g.setAttribute('aSize', new T.BufferAttribute(size, 1));
    g.setAttribute('aKind', new T.BufferAttribute(kind, 1));
    g.setAttribute('aPhase', new T.BufferAttribute(phase, 1));
    g.setAttribute('aTint', new T.BufferAttribute(tint, 1));
    return g;
  }
  const starMat = new T.ShaderMaterial({
    transparent: true, depthWrite: false,
    uniforms: { uTime: { value: 0 }, uSpeed: { value: 0 }, uPx: { value: 1 } },
    vertexShader: `
      attribute float aSize, aKind, aPhase, aTint; uniform float uTime, uSpeed, uPx;
      varying float vKind, vTint, vTw, vStretch;
      void main(){
        vec4 mv = modelViewMatrix * vec4(position,1.0);
        vKind = aKind; vTint = aTint; vTw = 0.75 + 0.25 * sin(uTime * 1.7 + aPhase);
        vStretch = uSpeed;
        float s = aSize * uPx * (1.0 + uSpeed * 4.5) * (aKind > 0.5 ? vTw : 1.0);
        gl_PointSize = s * (220.0 / -mv.z);
        gl_Position = projectionMatrix * mv;
      }`,
    fragmentShader: `
      varying float vKind, vTint, vTw, vStretch;
      void main(){
        vec2 p = gl_PointCoord * 2.0 - 1.0;
        vec3 white = vec3(1.0), glow = vec3(1.0, 0.847, 0.722), peach = vec3(1.0, 0.698, 0.478);
        vec3 c = vTint < 0.6 ? white : (vTint < 0.85 ? glow : peach);
        float a = 0.0;
        if (vStretch > 0.05) {
          // speed lines: a chunky horizontal dash, like a comic panel
          float w = mix(1.0, 0.18, vStretch);
          a = 1.0 - smoothstep(w - 0.12, w, length(vec2(p.x, p.y / 0.16 * w)));
        } else if (vKind < 0.5) {
          a = 1.0 - smoothstep(0.35, 0.55, length(p));
        } else if (vKind < 1.5) {
          // a four-point sparkle: the area under two crossed curves
          vec2 q = abs(p);
          float d = pow(q.x, 0.5) + pow(q.y, 0.5);
          a = 1.0 - smoothstep(0.78, 0.92, d);
        } else {
          // a little doodled ring
          float r = length(p);
          a = (1.0 - smoothstep(0.62, 0.72, r)) * smoothstep(0.38, 0.48, r);
        }
        if (a < 0.02) discard;
        gl_FragColor = vec4(c, a * vTw);
        #include <colorspace_fragment>
      }`,
  });
  const farStars = new T.Points(starField(2200, 160, 420, 1.2, 5.5), starMat);
  const nearStars = new T.Points(starField(500, 30, 150, 0.8, 3.2), starMat);
  scene.add(farStars, nearStars);

  // ---- Burxt's sun, with Ember in it ----------------------------------------------------------
  const sunGroup = new T.Group(); scene.add(sunGroup);
  const sunBody = inked(new T.SphereGeometry(2.4, 40, 24), new T.ShaderMaterial({
    vertexShader: `varying vec3 vN; varying vec3 vV; void main(){ vec4 mv = modelViewMatrix*vec4(position,1.0); vV = normalize(-mv.xyz); vN = normalize(normalMatrix*normal); gl_Position = projectionMatrix*mv; }`,
    fragmentShader: `varying vec3 vN; varying vec3 vV; void main(){ float d = dot(vN, vV);
      vec3 c = d > 0.72 ? vec3(1.0,0.847,0.722) : (d > 0.4 ? vec3(1.0,0.541,0.298) : vec3(0.91,0.318,0.165));
      gl_FragColor = vec4(c,1.0);
      #include <colorspace_fragment>
    }`,
  }), 1.05);
  sunGroup.add(sunBody);
  const halo = new T.Mesh(new T.PlaneGeometry(1, 1), new T.ShaderMaterial({
    transparent: true, depthWrite: false,
    uniforms: { uTime: { value: 0 }, uFade: { value: 1 } },
    vertexShader: `varying vec2 vUv; void main(){ vUv = uv; vec4 c = modelViewMatrix * vec4(0.0,0.0,0.0,1.0); c.xy += position.xy * 13.0; gl_Position = projectionMatrix * c; }`,
    fragmentShader: `uniform float uTime, uFade; varying vec2 vUv; void main(){
      vec2 p = vUv * 2.0 - 1.0; float r = length(p), a = atan(p.y, p.x);
      // drawn rays: twelve fat triangles that turn slowly, then two flat glow rings
      float ray = step(0.5, fract(a / 6.2832 * 12.0 + uTime * 0.01));
      float rays = ray * step(0.40, r) * (1.0 - step(0.40 + 0.14 * (0.6 + 0.4 * sin(a * 12.0 + uTime)), r));
      float ring1 = step(0.30, r) * (1.0 - step(0.37, r));
      float ring2 = step(0.37, r) * (1.0 - step(0.46, r));
      vec4 c = vec4(0.0);
      c = mix(c, vec4(1.0,0.541,0.298,0.55), ring1);
      c = mix(c, vec4(0.91,0.318,0.165,0.28), ring2 * (1.0 - ray));
      c = mix(c, vec4(1.0,0.816,0.659,0.75), rays);
      c.a *= uFade;
      if (c.a < 0.01) discard;
      gl_FragColor = c;
      #include <colorspace_fragment>
    }`,
  }));
  halo.renderOrder = -1; sunGroup.add(halo);
  // (Ember, who lives in the sun, is made below with the other Embers)

  // ---- the bodies on their orbits -------------------------------------------------------------
  const TILT = new T.Euler(0.18, 0, 0.06);
  function orbitLine(r, ecc = 0) {
    const pts = [];
    for (let i = 0; i <= 160; i++) { const a = i / 160 * Math.PI * 2; pts.push(new T.Vector3(Math.cos(a) * r * (1 + ecc), 0, Math.sin(a) * r)); }
    const line = new T.Line(new T.BufferGeometry().setFromPoints(pts), new T.LineDashedMaterial({ color: CHALK, dashSize: 0.7, gapSize: 0.55, transparent: true, opacity: 0.45 }));
    line.computeLineDistances(); line.rotation.copy(TILT); scene.add(line);
    return line;
  }
  const bodies = {};
  function body(name, r, a0, period, obj, ecc = 0) { orbitLine(r, ecc); scene.add(obj); bodies[name] = { r, a0, period, obj, ecc }; }

  const bmx = inked(new T.SphereGeometry(0.85, 32, 20), toon('#fff4ec', { stripes: 7, stripe: '#e8512a', shade: '#ffb27a', light: '#ffffff' }));
  body('bmx', 10.5, 5.6, 110, bmx);
  const starP = new T.Group();
  starP.add(inked(new T.SphereGeometry(0.7, 32, 20), toon('#ff8a4c')));
  const ring = new T.Mesh(new T.RingGeometry(1.05, 1.22, 48), new T.MeshBasicMaterial({ color: CHALK, side: T.DoubleSide }));
  ring.rotation.x = 1.25; starP.add(ring);
  body('star', 13.6, 1.0, 140, starP);
  const cometG = new T.Group();
  cometG.add(inked(new T.SphereGeometry(0.42, 24, 16), toon('#ffffff', { light: '#ffffff', shade: '#ffd8b8' }), 1.1));
  const tailMat = new T.ShaderMaterial({
    transparent: true, depthWrite: false, side: T.DoubleSide,
    vertexShader: `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }`,
    fragmentShader: `varying vec2 vUv; void main(){
      float b = vUv.y; // 1 at the head, 0 at the end of the tail
      vec3 c = b > 0.66 ? vec3(1.0) : (b > 0.33 ? vec3(1.0,0.847,0.722) : vec3(1.0,0.698,0.478));
      float stripe = step(0.5, fract(vUv.x * 3.0 + b * 1.5));
      gl_FragColor = vec4(mix(c, c * 0.85, stripe), 0.35 + 0.55 * b);
      #include <colorspace_fragment>
    }`,
  });
  const tail = new T.Mesh(new T.ConeGeometry(0.62, 6.5, 16, 1, true), tailMat);
  tail.geometry.rotateZ(Math.PI / 2); tail.geometry.translate(3.4, 0, 0);
  cometG.add(tail); cometG.userData.tail = tail;
  body('comet', 15.8, 2.5, 170, cometG, 0.12);

  // Black Hole: a dark ball, a chunky ring of orange and gold, a chalk photon ring, and lensing in
  // the last pass
  const bh = new T.Group();
  bh.add(inked(new T.SphereGeometry(1.0, 40, 24), new T.MeshBasicMaterial({ color: '#07040a' }), 1.08));
  const diskMat = new T.ShaderMaterial({
    transparent: true, side: T.DoubleSide, depthWrite: false,
    uniforms: { uTime: { value: 0 } },
    vertexShader: `varying vec2 vP; void main(){ vP = position.xy; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }`,
    fragmentShader: `uniform float uTime; varying vec2 vP; void main(){
      float r = length(vP), a = atan(vP.y, vP.x);
      float t = (r - 1.35) / 1.9;               // 0 inside edge, 1 outside edge
      float swirl = fract((a + 2.6 / r + uTime * (0.9 / r)) / 6.2832 * 5.0);
      vec3 c = t < 0.22 ? vec3(1.0,0.816,0.659) : (t < 0.5 ? vec3(1.0,0.541,0.298) : (t < 0.78 ? vec3(0.91,0.318,0.165) : vec3(0.706,0.22,0.06)));
      c = mix(c, c * 0.72, step(0.62, swirl));
      float edge = smoothstep(0.0, 0.04, t) * (1.0 - smoothstep(0.96, 1.0, t));
      float inkLine = step(0.985, abs(sin((t) * 3.1416 * 4.0)));
      c = mix(c, vec3(0.114,0.114,0.122), inkLine * 0.6);
      gl_FragColor = vec4(c, edge);
      #include <colorspace_fragment>
    }`,
  });
  const disk = new T.Mesh(new T.RingGeometry(1.35, 3.25, 96, 1), diskMat);
  disk.rotation.x = -1.2; bh.add(disk);
  // the photon ring is drawn at the page's line weight (--hand-line, 2.5 px) at the distances Black
  // Hole is framed from, about 65 px to a unit
  const photon = new T.Mesh(new T.RingGeometry(1.1, 1.14, 96), new T.MeshBasicMaterial({ color: CHALK, transparent: true, opacity: 0.85, depthWrite: false }));
  bh.add(photon); bh.userData.photon = photon;
  // Black Hole has the outermost orbit, so the camera can look at it with the sun behind it
  body('bh', 21, 3.5, 220, bh);

  // ---- paper sheets and bits ------------------------------------------------------------------
  // one InstancedMesh of drawn sheets (white paper, ink edge, ruled lines) and one of bits ("0" and "1")
  const SHEETS = 26;
  const sheetMat = new T.ShaderMaterial({
    transparent: true, side: T.DoubleSide, depthWrite: false,
    uniforms: { uFade: { value: 0 } },
    vertexShader: `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * instanceMatrix * vec4(position,1.0); }`,
    fragmentShader: `uniform float uFade; varying vec2 vUv; void main(){
      vec2 e = min(vUv, 1.0 - vUv);
      float edge = step(min(e.x, e.y * 0.77), 0.07);
      float ruled = step(0.82, fract(vUv.y * 5.0)) * step(0.18, vUv.x) * step(vUv.x, 0.82) * step(0.18, vUv.y) * step(vUv.y, 0.85);
      vec3 c = mix(vec3(1.0), vec3(0.114,0.114,0.122), max(edge, ruled * 0.7));
      gl_FragColor = vec4(c, uFade);
      #include <colorspace_fragment>
    }`,
  });
  const sheets = new T.InstancedMesh(new T.PlaneGeometry(0.62, 0.8), sheetMat, SHEETS);
  sheets.frustumCulled = false; scene.add(sheets);
  const bitCanvas = document.createElement('canvas'); bitCanvas.width = 128; bitCanvas.height = 64;
  const bx = bitCanvas.getContext('2d');
  bx.fillStyle = '#fff4ec'; bx.font = '700 52px ui-monospace, Menlo, monospace'; bx.textAlign = 'center'; bx.textBaseline = 'middle';
  bx.fillText('0', 32, 34); bx.fillStyle = '#ff8a4c'; bx.fillText('1', 96, 34);
  const bitTex = new T.CanvasTexture(bitCanvas);
  const BITS = 40;
  const bitGeom = new T.PlaneGeometry(0.42, 0.42);
  const bitKind = new Float32Array(BITS); for (let i = 0; i < BITS; i++) bitKind[i] = i % 2;
  bitGeom.setAttribute('aKind', new T.InstancedBufferAttribute(bitKind, 1));
  const bitMat = new T.ShaderMaterial({
    transparent: true, side: T.DoubleSide, depthWrite: false,
    uniforms: { uMap: { value: bitTex }, uFade: { value: 0 } },
    vertexShader: `attribute float aKind; varying vec2 vUv; void main(){ vUv = vec2((uv.x + aKind) * 0.5, uv.y); gl_Position = projectionMatrix * modelViewMatrix * instanceMatrix * vec4(position,1.0); }`,
    fragmentShader: `uniform sampler2D uMap; uniform float uFade; varying vec2 vUv; void main(){ vec4 t = texture2D(uMap, vUv); if (t.a < 0.1) discard; gl_FragColor = vec4(t.rgb, t.a * uFade); }`,
  });
  const bits = new T.InstancedMesh(bitGeom, bitMat, BITS);
  bits.frustumCulled = false; scene.add(bits);
  const seeds = Array.from({ length: Math.max(SHEETS, BITS) }, () => ({ a: Math.random() * 6.28, r: 5 + Math.random() * 4, y: (Math.random() - 0.5) * 2.5, s: Math.random(), spin: Math.random() * 6.28 }));

  // ---- Ember, modelled ---------------------------------------------------------------------------
  // The same character as the 2D Ember (docs/assets/burxt-ember-alone.png): a teardrop flame with a
  // gold rim, a lighter flame inside and a lighter one inside that, two white eyes looking right, a
  // smile, two little feet, and no arms. Toon bands and the page's ink line, like every other body.
  // The tip flickers in the vertex shader; the eyes blink; each scene poses it.
  const emberTime = { value: 0 };
  const flicker = `
    uniform float uTime; uniform float uGrow; uniform float uSeed;
    vec3 flick(vec3 p, vec3 n) {
      float k = smoothstep(0.15, 1.2, p.y);
      p.x += k * k * (0.07 * sin(uTime * 7.0 + p.y * 4.0 + uSeed) + 0.035 * sin(uTime * 13.0 + uSeed * 2.0));
      p.z += k * k * 0.03 * sin(uTime * 9.0 + uSeed);
      return p + n * uGrow;
    }`;
  // the profile, bottom to tip: a round base, then a flame that narrows to a point
  const EMBER_R = 0.62, EMBER_BASE = -1.0, EMBER_TIP = 1.2, EMBER_FLAT = 0.74;
  const prof = [];
  const baseTop = EMBER_BASE + EMBER_R;
  for (let i = 0; i <= 10; i++) { const th = i / 10 * Math.PI / 2; prof.push(new T.Vector2(Math.max(0.001, EMBER_R * Math.sin(th)), EMBER_BASE + EMBER_R * (1 - Math.cos(th)))); }
  for (let i = 1; i <= 24; i++) { const v = i / 24; prof.push(new T.Vector2(Math.max(0.001, EMBER_R * Math.pow(Math.cos(v * Math.PI / 2), 1.15)), baseTop + v * (EMBER_TIP - baseTop))); }
  const emberR = (y) => y < baseTop ? Math.sqrt(Math.max(0, EMBER_R * EMBER_R - (baseTop - y) ** 2)) : EMBER_R * Math.pow(Math.cos((y - baseTop) / (EMBER_TIP - baseTop) * Math.PI / 2), 1.15);
  const bodyGeom = new T.LatheGeometry(prof, 40); bodyGeom.scale(1, 1, EMBER_FLAT); bodyGeom.computeVertexNormals();
  const emberBodyMat = (seed) => new T.ShaderMaterial({
    uniforms: { uTime: emberTime, uGrow: { value: 0 }, uSeed: { value: seed } },
    vertexShader: flicker + `
      varying vec3 vN; varying vec3 vL;
      void main() { vL = position; vN = normalize(normalMatrix * normal);
        gl_Position = projectionMatrix * modelViewMatrix * vec4(flick(position, normal), 1.0); }`,
    fragmentShader: `
      varying vec3 vN; varying vec3 vL;
      // a teardrop from y=b (round) to y=t (point), half as wide as w at its widest
      float drop(vec2 p, float b, float t, float w) {
        float v = (p.y - b) / (t - b); if (v < 0.0 || v > 1.0) return 0.0;
        float hw = w * sqrt(min(1.0, v * 3.2)) * pow(1.0 - v, 0.75);
        return step(abs(p.x), hw);
      }
      void main() {
        float d = dot(normalize(vN), normalize(vec3(-0.35, 0.55, 0.76)));
        vec3 base = vec3(0.91, 0.314, 0.161);                       // #e85029
        vec3 c = d > 0.62 ? vec3(0.95, 0.42, 0.24) : (d > -0.1 ? base : vec3(0.74, 0.24, 0.12));
        if (vL.z > 0.12) {
          if (drop(vL.xy, -0.95, 0.45, 0.47) > 0.5) c = d > -0.1 ? vec3(0.957, 0.439, 0.118) : vec3(0.8, 0.36, 0.1);   // #f4701e
          if (drop(vL.xy, -0.8, 0.05, 0.31) > 0.5) c = vec3(0.996, 0.765, 0.298);                                        // #fec34c
        }
        gl_FragColor = vec4(c, 1.0);
        #include <colorspace_fragment>
      }`,
  });
  function shellMat(color, grow, seed) {
    return new T.ShaderMaterial({
      side: T.BackSide,
      uniforms: { uTime: emberTime, uGrow: { value: grow }, uSeed: { value: seed }, uColor: { value: new T.Color(color) } },
      vertexShader: flicker + `void main(){ gl_Position = projectionMatrix * modelViewMatrix * vec4(flick(position, normal), 1.0); }`,
      fragmentShader: `uniform vec3 uColor; void main(){ gl_FragColor = vec4(uColor, 1.0);
        #include <colorspace_fragment>
      }`,
    });
  }
  const eyeGeom = new T.SphereGeometry(0.2, 20, 14), pupilGeom = new T.SphereGeometry(0.085, 14, 10), glintGeom = new T.SphereGeometry(0.03, 8, 6);
  const footGeom = new T.SphereGeometry(1, 16, 10);
  const smileGeom = new T.TorusGeometry(0.2, 0.028, 8, 24, Math.PI * 0.7);
  const whiteMat = new T.MeshBasicMaterial({ color: EMBER.eye }), pupilMat = new T.MeshBasicMaterial({ color: EMBER.pupil });
  const footMat = new T.MeshBasicMaterial({ color: EMBER.body }), footRim = new T.MeshBasicMaterial({ color: EMBER.rim, side: T.BackSide });
  const inkBack = new T.MeshBasicMaterial({ color: INK, side: T.BackSide });
  function makeEmber(seed = 0) {
    const g = new T.Group();
    // the body, then Ember's own gold rim, then the page's ink line outside it
    g.add(new T.Mesh(bodyGeom, emberBodyMat(seed)), new T.Mesh(bodyGeom, shellMat(EMBER.rim, 0.07, seed)), new T.Mesh(bodyGeom, shellMat('#1d1d1f', 0.1, seed)));
    const eyeY = -0.26, front = (x) => Math.sqrt(Math.max(0, emberR(eyeY) ** 2 - x * x)) * EMBER_FLAT;
    const eyes = [];
    for (const sx of [-1, 1]) {
      const e = new T.Group(); const x = sx * 0.21;
      e.position.set(x, eyeY, front(x) - 0.04);
      const white = new T.Mesh(eyeGeom, whiteMat); white.scale.set(1.05, 0.95, 0.6);
      const line = new T.Mesh(eyeGeom, inkBack); line.scale.set(1.17, 1.07, 0.66);
      const pupil = new T.Mesh(pupilGeom, pupilMat); pupil.position.set(0.07, -0.01, 0.1);
      const glint = new T.Mesh(glintGeom, whiteMat); glint.position.set(0.1, 0.03, 0.17);
      e.add(white, line, pupil, glint); g.add(e); eyes.push(e);
    }
    const smile = new T.Mesh(smileGeom, pupilMat);
    smile.rotation.z = Math.PI + Math.PI * 0.15; smile.position.set(0, -0.5, front(0) - 0.02); g.add(smile);
    for (const sx of [-1, 1]) {
      const f = new T.Mesh(footGeom, footMat); f.scale.set(0.17, 0.1, 0.15); f.position.set(sx * 0.2, -1.03, 0.04);
      const fr = new T.Mesh(footGeom, footRim); fr.scale.set(0.21, 0.135, 0.19); fr.position.copy(f.position);
      g.add(f, fr);
    }
    let nextBlink = 1 + Math.random() * 3, blinkT = -1;
    g.userData.tick = (t, dt) => {
      // a blink every few seconds: the eyes close for a tenth of a second
      if (blinkT < 0 && t > nextBlink) blinkT = 0;
      let open = 1;
      if (blinkT >= 0) { blinkT += dt; open = Math.max(0.08, Math.abs(1 - blinkT / 0.06)); if (blinkT > 0.12) { blinkT = -1; nextBlink = t + 2 + Math.random() * 3.5; } }
      for (const e of eyes) e.scale.y = open;
    };
    return g;
  }
  const embers = [];
  function ember(seed) { const e = makeEmber(seed); scene.add(e); embers.push(e); return e; }

  // Ember at home, in the sun
  const sunEmber = ember(0.3); sunEmber.scale.setScalar(0.95);

  // Ember in flight, with a drawn flame behind it
  const flyer = ember(1.7);
  const flameMat = new T.ShaderMaterial({
    transparent: true, depthWrite: false,
    uniforms: { uTime: { value: 0 }, uFade: { value: 0 } },
    vertexShader: `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }`,
    fragmentShader: `uniform float uTime, uFade; varying vec2 vUv; void main(){
      // a chunky drawn flame trail: three flat bands that taper and flicker
      float x = vUv.x;                     // 1 at Ember, 0 at the tip of the trail
      float y = abs(vUv.y - 0.5) * 2.0;
      float wob = 0.06 * sin(x * 18.0 - uTime * 14.0);
      float w = x * 0.95 + wob;
      if (y > w) discard;
      float k = y / max(w, 0.001);
      vec3 c = k < 0.4 ? vec3(1.0,0.816,0.659) : (k < 0.75 ? vec3(1.0,0.541,0.298) : vec3(0.91,0.318,0.165));
      if (k > 0.9) c = vec3(0.114,0.114,0.122);
      gl_FragColor = vec4(c, uFade * smoothstep(0.0, 0.25, x));
      #include <colorspace_fragment>
    }`,
  });
  const flame = new T.Mesh(new T.PlaneGeometry(5.5, 1.3), flameMat);
  flame.renderOrder = 9; scene.add(flame);

  // ---- parallel universes ------------------------------------------------------------------------
  // `parallel` splits Ember's world: one sealed bubble universe per core, each with its own sky and an
  // Ember working inside, joined to the trunk by a stream of light. When the work is done each bubble
  // pops, its whole space gone in one move, and only its answer travels home along the stream, where
  // every answer lands on one point. The rig is turned to face the camera, and every bubble fans out
  // to the LEFT of the trunk, so nothing crosses the story's words in the right-hand column.
  const UNI_AT = new T.Vector3(-34, 8, 24);
  const UNIVERSES = 8;
  const rig = new T.Group(); scene.add(rig);
  const trunkEmber = makeEmber(4.2); trunkEmber.scale.setScalar(0.45); rig.add(trunkEmber); embers.push(trunkEmber);
  const bubbleMat = (tint) => new T.ShaderMaterial({
    transparent: true, depthWrite: false,
    uniforms: { uTint: { value: new T.Color(tint) }, uFade: { value: 1 }, uTime: emberTime },
    vertexShader: `varying vec3 vN; varying vec3 vO; varying vec3 vV;
      void main(){ vO = normalize(position); vec4 mv = modelViewMatrix * vec4(position,1.0); vV = normalize(-mv.xyz); vN = normalize(normalMatrix * normal); gl_Position = projectionMatrix * mv; }`,
    fragmentShader: `uniform vec3 uTint; uniform float uFade, uTime; varying vec3 vN; varying vec3 vO; varying vec3 vV;
      float h(vec3 p){ return fract(sin(dot(p, vec3(12.9898,78.233,37.719))) * 43758.5453); }
      void main(){
        float f = 1.0 - abs(dot(vN, vV));
        // its own sky: a tinted night with a little starfield of its own
        vec3 c = mix(vec3(0.071,0.039,0.094), uTint, 0.5);
        float a = 0.34;
        vec3 cell = floor(vO * 9.0); vec3 fr = fract(vO * 9.0) - 0.5;
        if (h(cell) > 0.86 && length(fr) < 0.13) { c = mix(vec3(1.0), vec3(1.0,0.847,0.722), h(cell + 3.0)); a = 0.95; }
        // a soap-film rim, shifting between the ember and its glow, and a hard ink edge
        vec3 film = mix(vec3(1.0,0.541,0.298), vec3(1.0,0.847,0.722), 0.5 + 0.5 * sin(f * 9.0 + uTime));
        c = mix(c, film, smoothstep(0.55, 0.9, f));
        a = mix(a, 0.95, smoothstep(0.55, 0.9, f));
        if (f > 0.965) { c = vec3(1.0,0.957,0.925); a = 1.0; }
        // a highlight, like light on a soap bubble
        float hl = smoothstep(0.93, 0.99, dot(vN, normalize(vec3(-0.5, 0.6, 0.62))));
        c = mix(c, vec3(1.0), hl * 0.8);
        gl_FragColor = vec4(c, a * uFade);
        #include <colorspace_fragment>
      }`,
  });
  const TINTS = ['#2a1220', '#5a2414', '#3a1630', '#e8512a', '#4a1c18', '#2a1a28', '#7a2e16', '#3d1420'];
  const streamMat = new T.MeshBasicMaterial({ color: '#ff8a4c', transparent: true, opacity: 0.9, depthWrite: false });
  const glowMat = new T.MeshBasicMaterial({ color: '#e8512a', transparent: true, opacity: 0.25, depthWrite: false });
  const sparkTex = (() => {
    const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d');
    x.fillStyle = EMBER.rim; x.strokeStyle = '#1d1d1f'; x.lineWidth = 5;
    x.beginPath(); for (let i = 0; i < 8; i++) { const r = i % 2 ? 11 : 28, a = i * Math.PI / 4 - Math.PI / 2; x.lineTo(32 + Math.cos(a) * r, 32 + Math.sin(a) * r); } x.closePath(); x.fill(); x.stroke();
    return new T.CanvasTexture(c); })();
  const universes = [];
  for (let i = 0; i < UNIVERSES; i++) {
    // a fan to the left: from up-left round to down-left, alternate bubbles a little further out
    const ang = (104 + i / (UNIVERSES - 1) * 152) * Math.PI / 180;
    const R = i % 2 ? 5.4 : 4.1;
    const end = new T.Vector3(Math.cos(ang) * R, Math.sin(ang) * R * 0.82, 0);
    const curve = new T.QuadraticBezierCurve3(new T.Vector3(0, 0, 0), new T.Vector3(end.x * 0.45, end.y * 0.12, 0), end);
    const stream = new T.Mesh(new T.TubeGeometry(curve, 40, 0.045, 6, false), streamMat);
    const glow = new T.Mesh(new T.TubeGeometry(curve, 40, 0.13, 6, false), glowMat);
    const bubble = new T.Mesh(new T.SphereGeometry(0.78, 32, 20), bubbleMat(TINTS[i]));
    const worker = makeEmber(i * 1.37); worker.scale.setScalar(0.3); embers.push(worker);
    // its own piece of work: a few sheets beside it, a different number in every universe
    const work = new T.Group();
    for (let k = 0; k < 1 + (i % 3); k++) { const sh = new T.Mesh(new T.PlaneGeometry(0.2, 0.26), whiteMat); sh.position.set(0.32, -0.15 + k * 0.05, 0.05 + k * 0.01); sh.rotation.z = (k - 1) * 0.2; work.add(sh); }
    const pop = new T.Mesh(new T.RingGeometry(0.74, 0.78, 40), new T.MeshBasicMaterial({ color: '#fff4ec', transparent: true, depthWrite: false, side: T.DoubleSide }));
    const spark = new T.Sprite(new T.SpriteMaterial({ map: sparkTex, transparent: true, depthTest: false }));
    spark.renderOrder = 9; spark.scale.setScalar(0.55);
    rig.add(stream, glow, bubble, worker, work, pop, spark);
    universes.push({ curve, end, stream, glow, bubble, worker, work, pop, spark, idx: stream.geometry.index.count, lean: (i % 3 - 1) * 0.3, spin: i % 2 ? 0.5 : -0.4 });
  }
  // the one result, where every answer lands
  const result = new T.Sprite(new T.SpriteMaterial({ map: sparkTex, transparent: true, depthTest: false }));
  result.renderOrder = 10; rig.add(result);

  // ---- the last pass: lensing round Black Hole, paper grain, and a boiling line ---------------
  const rt = new T.WebGLRenderTarget(2, 2, { samples: 0 });
  const post = new T.Mesh(new T.PlaneGeometry(2, 2), new T.ShaderMaterial({
    depthTest: false, depthWrite: false,
    uniforms: { tScene: { value: rt.texture }, uHole: { value: new T.Vector3(-9, -9, 0) }, uAspect: { value: 1 }, uTime: { value: 0 }, uRes: { value: new T.Vector2(1, 1) } },
    vertexShader: `varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }`,
    fragmentShader: `
      uniform sampler2D tScene; uniform vec3 uHole; uniform float uAspect, uTime; uniform vec2 uRes; varying vec2 vUv;
      float h(vec2 p){ return fract(sin(dot(p, vec2(12.9898,78.233))) * 43758.5453); }
      float n(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.0-2.0*f); return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y); }
      void main(){
        vec2 uv = vUv;
        // the boil: the whole drawing shifts by under a pixel, redrawn eight times a second
        float step8 = floor(uTime * 8.0);
        uv += (vec2(n(uv * 9.0 + step8), n(uv * 9.0 - step8 + 4.0)) - 0.5) * (1.2 / uRes);
        // lensing: light passing Black Hole is bent round it; inside the horizon there is no light
        vec2 d = (uv - uHole.xy) * vec2(uAspect, 1.0);
        float r = length(d), R = uHole.z;
        if (R > 0.0 && r > R * 0.98) {
          float bend = R * R * 0.9 / r;
          uv -= normalize(d) / vec2(uAspect, 1.0) * bend * smoothstep(R * 8.0, R, r);
        }
        vec3 c = texture2D(tScene, uv).rgb;
        // paper grain, multiplied in, and a soft vignette
        float g = h(floor(vUv * uRes / 1.5) + step8 * 0.0);
        c *= 0.93 + 0.07 * g;
        vec2 v = vUv - 0.5; c *= 1.0 - dot(v, v) * 0.45;
        gl_FragColor = vec4(c, 1.0);
      }`,
  }));
  const postScene = new T.Scene(); postScene.add(post);
  const postCam = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1);

  // ---- sizing ---------------------------------------------------------------------------------
  let W = 1, H = 1;
  function resize() {
    W = innerWidth; H = innerHeight;
    let dpr = Math.min(devicePixelRatio || 1, 2);
    if (W * H * dpr * dpr > 3.2e6) dpr = Math.max(1, Math.sqrt(3.2e6 / (W * H)));
    renderer.setPixelRatio(dpr); renderer.setSize(W, H, false);
    rt.setSize(Math.round(W * dpr), Math.round(H * dpr));
    camera.aspect = W / H; camera.updateProjectionMatrix();
    post.material.uniforms.uAspect.value = W / H;
    post.material.uniforms.uRes.value.set(W * dpr, H * dpr);
    starMat.uniforms.uPx.value = dpr;
  }
  resize(); addEventListener('resize', resize);

  // ---- where everything is at a given moment --------------------------------------------------
  const orrery = document.querySelector('.orrery');
  const labels = {
    bh: document.querySelector('.body.bh .arm > a'), bmx: document.querySelector('.body.bmx .arm > a'),
    star: document.querySelector('.body.star .arm > a'), comet: document.querySelector('.body.comet .arm > a'),
  };
  let orbitClock = 0;
  const v = new T.Vector3();
  function placeBodies(dt) {
    const paused = orrery && orrery.matches(':hover, :focus-within');
    if (!paused) orbitClock += dt;
    for (const k in bodies) {
      const b = bodies[k];
      const a = b.a0 + orbitClock / b.period * Math.PI * 2;
      v.set(Math.cos(a) * b.r * (1 + b.ecc), 0, Math.sin(a) * b.r).applyEuler(TILT);
      b.obj.position.copy(v);
    }
    bmx.rotation.y += dt * 0.3;
    cometG.lookAt(0, 0, 0); cometG.rotateY(Math.PI / 2);   // a comet's tail points away from the sun
  }

  // ---- the camera's path: one pose per scene, eased as the reader scrolls ---------------------
  const wantPos = new T.Vector3(), wantLook = new T.Vector3(), curLook = new T.Vector3(0, 0, 0);
  const right = new T.Vector3(), up = new T.Vector3(0, 1, 0), tmp = new T.Vector3();
  const narrow = () => W < 720;
  const narrowList = () => W <= 700;    // below this the orrery is a plain list (site.css), not labels
  // offset the subject so it sits beside the words: left of the story's right-hand text, right of
  // Black Hole up close's left-hand text, and above the words on a phone
  const out = new T.Vector3(), tan = new T.Vector3();
  function frame(subject, dist, side, height, p) {
    // look back towards the sun from outside the subject's orbit, a little round and above, so the
    // sun hides behind the subject instead of filling the picture
    out.set(subject.x, 0, subject.z); if (out.lengthSq() < 1e-6) out.set(0, 0, 1); out.normalize();
    tan.copy(up).cross(out);
    // from the sun's side, looking outwards: the sun stays behind the camera and the subject is seen
    // against open sky
    const az = 0.45 + 0.25 * p;
    const dir = tmp.copy(out).multiplyScalar(-Math.cos(az)).addScaledVector(tan, Math.sin(az));
    dir.y = 0.28 + height; dir.normalize();
    if (narrow()) dist *= 1.35;           // smaller on a phone, where the words sit over the picture
    wantPos.copy(subject).addScaledVector(dir, dist);
    right.copy(dir).cross(up).normalize().negate();
    wantLook.copy(subject);
    if (narrow()) wantLook.y -= dist * 0.3; else wantLook.addScaledVector(right, -side * dist * 0.22);
  }
  const pose = {
    flight(p) { wantPos.set(-60 + p * 40, 10, 70); wantLook.set(wantPos.x + 12, 9, 0); },
    hole(p) { frame(bodies.bh.obj.position, 16 - p * 2, -1, 0.05, p); },
    bits(p) { frame(bodies.bh.obj.position, 16, -1, -0.12, 1 + p); },
    universes(p) { frame(UNI_AT, 13, -0.55, 0.05, p); },
    orrery(p) {
      // the system sits in the right-hand column, beside the words; on a phone, under them
      wantPos.set(0, 34 + p * 3, 52 - p * 3);
      if (narrow()) { wantPos.multiplyScalar(1.45); wantLook.set(0, 9, 0); } else wantLook.set(-12, -1, 0);
    },
    reveal(p) { frame(bodies.bh.obj.position, 22 - p * 5, 1, 0.1, p); },
    customs(p) { frame(bodies.bh.obj.position, 26, 1.0, 0.6, p); },
    fixed(p) { frame(bodies.bh.obj.position, 20, 1.25, 0.3, p); },
    recipe(p) { frame(bodies.bh.obj.position, 18, 1.25, 0.0, p * 0.5); },
    better(p) { frame(bodies.bh.obj.position, 20, 1.25, 0.35, 0.5 + p); },
    trust(p) { frame(bodies.bh.obj.position, 18, 1.25, -0.1, 1.5 + p); },
    sizes(p) { frame(bodies.bh.obj.position, 21 + p * 2, 1.25, 0.25, 2 + p); },
  };

  function activeScene() {
    let best = null, bestD = 1e9, mid = H / 2;
    for (const s of sections) {
      const r = s.getBoundingClientRect();
      if (r.bottom < 0 || r.top > H) continue;
      const c = (r.top + r.bottom) / 2, d = Math.abs(c - mid);
      if (d < bestD) { bestD = d; best = { el: s, r }; }
    }
    if (!best) return null;
    const p = Math.min(1, Math.max(0, (mid - best.r.top) / Math.max(1, best.r.height)));
    return { name: best.el.getAttribute('data-world'), p };
  }

  // ---- motion for the sheets, bits, the flying Ember and the universes ------------------------
  const DISK_PLANE = new T.Euler(-1.2 + Math.PI / 2, 0, 0);
  const M = new T.Matrix4(), Q = new T.Quaternion(), S = new T.Vector3(), P = new T.Vector3(), E = new T.Euler();
  let fadeIn = 0, fadeOut = 0, fadeFly = 0, fadeUni = 0;
  const ease = (x) => x * x * (3 - 2 * x), clamp01 = (x) => Math.min(1, Math.max(0, x));
  function animateParts(name, t, dt) {
    const near = (k) => (name === k ? 1 : 0);
    const k = 1 - Math.exp(-dt * 3);
    fadeIn += ((near('hole') || near('recipe') || near('reveal')) - fadeIn) * k;
    fadeOut += ((near('bits') || near('trust')) - fadeOut) * k;
    fadeFly += (near('flight') - fadeFly) * k;
    fadeUni += (near('universes') - fadeUni) * k;
    const hole = bodies.bh.obj.position;
    sheetMat.uniforms.uFade.value = Math.max(fadeIn, fadeOut);
    bitMat.uniforms.uFade.value = Math.max(fadeIn, fadeOut);
    const n = Math.max(SHEETS, BITS);
    for (let i = 0; i < n; i++) {
      const sd = seeds[i];
      const life = (t * 0.12 + sd.s) % 1;
      if (fadeIn >= fadeOut) {
        // in: a spiral that tightens and squeezes the sheet smaller as it falls
        const r = 0.9 + sd.r * Math.pow(1 - life, 1.4);
        const a = sd.a + life * 9.0;
        P.set(Math.cos(a) * r, sd.y * (1 - life) * 0.8, Math.sin(a) * r).applyEuler(DISK_PLANE).add(hole);
        S.setScalar(Math.max(0.02, 1 - life * 0.95));
      } else {
        // out: the far side, the same size they went in, streaming away in a fan
        const a = sd.a * 0.25 - 0.4;
        const r = 1.2 + life * 9;
        P.set(Math.cos(a) * r, sd.y * life, Math.sin(a) * r * 0.5).add(hole);
        S.setScalar(Math.min(1, life * 6));
      }
      E.set(sd.spin + t * 0.6, sd.spin * 2 + t * 0.4, 0); Q.setFromEuler(E);
      M.compose(P, Q, S);
      if (i < SHEETS) sheets.setMatrixAt(i, M);
      if (i < BITS) { if (i < SHEETS) { P.x += 0.5; P.y += 0.4; M.compose(P, Q, S); } bits.setMatrixAt(i, M); }
    }
    sheets.instanceMatrix.needsUpdate = true; bits.instanceMatrix.needsUpdate = true;
    sheets.visible = bits.visible = sheetMat.uniforms.uFade.value > 0.01;

    // the flyer: held in the left of the view, bobbing, with its flame behind
    camera.getWorldDirection(tmp);
    right.copy(tmp).cross(up).normalize();
    const fx = narrow() ? 0 : -0.22, fy = narrow() ? 0.18 : 0.02;
    const dist = 9;
    const hh = Math.tan(camera.fov * Math.PI / 360) * dist, ww = hh * camera.aspect;
    P.copy(camera.position).addScaledVector(tmp, dist).addScaledVector(right, fx * ww * 2).addScaledVector(up, fy * hh * 2 + Math.sin(t * 3) * 0.12);
    flyer.position.copy(P);
    const fs = narrow() ? 0.4 : 0.52, fl = narrow() ? 0.47 : 0.63;
    // flying: leaning into the flight, facing the reader, with the flame streaming behind
    flyer.quaternion.copy(camera.quaternion); flyer.rotateZ(-0.75); flyer.rotateY(0.3);
    flyer.scale.setScalar(fs * (0.2 + 0.8 * fadeFly)); flyer.visible = fadeFly > 0.01;
    flame.position.copy(P).addScaledVector(right, -2.9 * fl - 0.35).addScaledVector(up, -0.42 * fs / 0.52).addScaledVector(tmp, 0.8);
    flame.quaternion.copy(camera.quaternion);
    flame.scale.setScalar(fl);
    flameMat.uniforms.uFade.value = fadeFly; flame.visible = fadeFly > 0.01;
    starMat.uniforms.uSpeed.value = fadeFly * 0.85;

    // the universes: split, work, pop, and only the answers come home; a seven-second loop
    rig.visible = fadeUni > 0.01;
    if (rig.visible) {
      // The rig is placed in the VIEW, not the world: a fixed distance in front of the camera, the trunk
      // just left of the centre line (clear of the words), and scaled so the whole fan fits inside the
      // picture at any width, even while the camera is still easing in from the scene before.
      const D = 13, hh = Math.tan(camera.fov * Math.PI / 360) * D, ww = hh * camera.aspect;
      const fx = narrow() ? 0.3 : -0.13, fy = narrow() ? 0.55 : 0.0;
      // the fan reaches 6.2 units left of the trunk and 5.2 above and below it, at scale 1
      const fit = Math.min((ww * (1 + fx) - 0.4) / 6.2, (hh - 0.7 - Math.abs(fy) * hh) / 5.2, narrow() ? 0.5 : 0.8);
      tmp.setFromMatrixColumn(camera.matrixWorld, 2);            // the camera looks down -z
      rig.position.copy(camera.position).addScaledVector(tmp, -D);
      tmp.setFromMatrixColumn(camera.matrixWorld, 0); rig.position.addScaledVector(tmp, fx * ww);
      tmp.setFromMatrixColumn(camera.matrixWorld, 1); rig.position.addScaledVector(tmp, fy * hh);
      rig.quaternion.copy(camera.quaternion);
      rig.scale.setScalar(fit * (0.6 + 0.4 * fadeUni));
      const cyc = (t % 7) / 7;
      const grow = ease(clamp01(cyc / 0.2));              // the worlds split off along their streams
      const popped = cyc > 0.6;                             // every universe pops at once
      const home = ease(clamp01((cyc - 0.62) / 0.26));      // the answers travel back along the streams
      const streamsFade = 1 - clamp01((cyc - 0.92) / 0.08);
      trunkEmber.position.set(0.15, -1.05, 0.2); trunkEmber.rotation.set(0, -0.4, 0.08);
      for (const u of universes) {
        u.stream.geometry.setDrawRange(0, Math.floor(u.idx * grow));
        u.glow.geometry.setDrawRange(0, Math.floor(u.idx * grow));
        u.stream.material.opacity = 0.9 * streamsFade * fadeUni; u.glow.material.opacity = 0.25 * streamsFade * fadeUni;
        u.curve.getPoint(Math.max(0.001, grow), P);
        const s = popped ? 0 : grow;
        u.bubble.position.copy(P); u.bubble.scale.setScalar(Math.max(0.001, s));
        u.bubble.visible = !popped && grow > 0.02;
        u.bubble.material.uniforms.uFade.value = fadeUni;
        u.worker.position.copy(P).add(tmp.set(-0.05, -0.05 + Math.sin(t * 5 + u.lean * 9) * 0.05, 0.3));
        u.worker.rotation.set(0, u.spin, u.lean + Math.sin(t * 3 + u.lean) * 0.08);
        u.worker.scale.setScalar(0.26 * s); u.worker.visible = !popped && grow > 0.3;
        u.work.position.copy(P); u.work.rotation.z = Math.sin(t * 4 + u.spin) * 0.12; u.work.visible = u.worker.visible;
        u.work.scale.setScalar(Math.max(0.001, s));
        // the pop: a ring that flashes out and is gone
        const pk = clamp01((cyc - 0.6) / 0.06);
        u.pop.position.copy(u.end); u.pop.scale.setScalar(1 + pk * 0.5);
        u.pop.material.opacity = (pk > 0 && pk < 1 ? 1 - pk : 0) * fadeUni; u.pop.visible = pk > 0 && pk < 1;
        // the answer: born where its universe was, home along the stream
        u.curve.getPoint(1 - home, P); u.spark.position.copy(P);
        u.spark.material.opacity = fadeUni * (cyc > 0.61 && home < 1 ? 1 : 0); u.spark.material.rotation = t * 2;
        u.spark.visible = u.spark.material.opacity > 0.01;
      }
      // every answer lands on one point: one result, whatever the number of universes
      const landed = cyc > 0.88 ? ease(clamp01((cyc - 0.88) / 0.05)) * streamsFade : 0;
      result.position.set(0, 0, 0.1); result.scale.setScalar(0.4 + 0.6 * landed);
      result.material.opacity = landed * fadeUni; result.material.rotation = -t; result.visible = landed > 0.01;
    }
  }

  // ---- the frame loop -------------------------------------------------------------------------
  const clock = new T.Clock();
  let running = false, raf = 0, onScreen = new Set(), t = 0;
  const hp = new T.Vector3();
  function render() {
    raf = 0;
    if (!running) return;
    const dt = Math.min(0.05, clock.getDelta());
    t += dt;
    placeBodies(dt);
    const act = activeScene();
    if (act && pose[act.name]) pose[act.name](act.p);
    const k = 1 - Math.exp(-dt * 2.2);
    camera.position.lerp(wantPos, k);
    curLook.lerp(wantLook, k);
    camera.lookAt(curLook);
    camera.updateMatrixWorld();

    // Ember sits inside the sun's glow, just in front of the ball, facing the camera
    tmp.copy(camera.position).normalize();
    sunEmber.position.copy(tmp).multiplyScalar(3.1);
    sunEmber.quaternion.copy(camera.quaternion);
    emberTime.value = t;
    for (const e of embers) e.userData.tick(t, dt);
    // the ring is turned to the camera every frame and tipped nearly edge-on, the way a black hole is
    // always drawn, wherever the camera is on the orbit
    bh.userData.photon.lookAt(camera.position);
    disk.lookAt(camera.position); disk.rotateX(1.3);
    halo.material.uniforms.uTime.value = t;
    const closeToHole = act && ['hole', 'bits', 'reveal', 'customs', 'fixed', 'recipe', 'better', 'trust', 'sizes'].includes(act.name);
    const hf = halo.material.uniforms.uFade;
    hf.value += ((closeToHole ? 0.3 : 1) - hf.value) * (1 - Math.exp(-dt * 2));
    diskMat.uniforms.uTime.value = t;
    starMat.uniforms.uTime.value = t;
    flameMat.uniforms.uTime.value = t;
    animateParts(act ? act.name : '', t, dt);

    // the lens, in screen space
    hp.copy(bodies.bh.obj.position).project(camera);
    const behind = hp.z > 1;
    const dist = camera.position.distanceTo(bodies.bh.obj.position);
    const Rscreen = behind ? 0 : (1.0 / (dist * Math.tan(camera.fov * Math.PI / 360))) * 0.5;
    post.material.uniforms.uHole.value.set(hp.x * 0.5 + 0.5, hp.y * 0.5 + 0.5, Rscreen);
    post.material.uniforms.uTime.value = t;

    // the orrery's labels follow their bodies, clamped inside the picture so they stay readable
    if (orrery && !narrowList()) {
      const or = orrery.getBoundingClientRect();
      if (or.bottom > 0 && or.top < H) {
        for (const key in labels) {
          const a = labels[key]; if (!a) continue;
          v.copy(bodies[key].obj.position).project(camera);
          let x = (v.x * 0.5 + 0.5) * W - or.left, y = (-v.y * 0.5 + 0.5) * H - or.top;
          x = Math.min(or.width - 70, Math.max(70, x)); y = Math.min(or.height - 60, Math.max(10, y));
          a.style.setProperty('--x', x.toFixed(1) + 'px'); a.style.setProperty('--y', y.toFixed(1) + 'px');
        }
        v.set(0, 0, 0).project(camera);
        const sx = (v.x * 0.5 + 0.5) * W - or.left, sy = (-v.y * 0.5 + 0.5) * H - or.top;
        orrery.style.setProperty('--sx', Math.min(or.width - 60, Math.max(60, sx)).toFixed(1) + 'px');
        orrery.style.setProperty('--sy', Math.min(or.height - 80, Math.max(20, sy)).toFixed(1) + 'px');
      }
    }

    renderer.setRenderTarget(rt); renderer.render(scene, camera);
    renderer.setRenderTarget(null); renderer.render(postScene, postCam);
    raf = requestAnimationFrame(render);
  }
  function update() {
    const want = onScreen.size > 0 && !document.hidden;
    canvas.classList.toggle('is-on', onScreen.size > 0);
    if (want && !running) { running = true; clock.getDelta(); if (!raf) raf = requestAnimationFrame(render); }
    if (!want) running = false;
  }
  const io = new IntersectionObserver((es) => {
    for (const e of es) { if (e.isIntersecting) onScreen.add(e.target); else onScreen.delete(e.target); }
    update();
  });
  // the night sections, not each scene: the canvas shows whenever any of them is on screen
  const nights = new Set(sections.map((s) => s.closest('.story, .cosmos, .bhr') || s));
  nights.forEach((n) => io.observe(n));
  document.addEventListener('visibilitychange', update);

  // first pose without easing, so the first frame is not a long swoop
  const first = activeScene();
  placeBodies(0);
  if (first && pose[first.name]) { pose[first.name](first.p); camera.position.copy(wantPos); curLook.copy(wantLook); }
  document.documentElement.classList.add('world-on');
}
