// The storybook space behind the landing page's night sections: one three.js world, drawn in the
// page's hand (docs/assets/site.css, "the hand"), with the camera flying through it as the reader
// scrolls. It is decoration over a page that is already complete: every word, number and link is in
// the HTML, and the hand-drawn pictures it replaces are what a reader sees without JavaScript,
// without WebGL, with motion reduced, or on a small screen without WebGL2. The loader at the bottom
// of docs/index.md decides that, and only then imports this file.
//
// What is drawn, and the scene each part belongs to (the `data-world` names on the page):
//   flight            Ember at the controls of its rocket, bursting through space, engine blazing
//   hole, reveal      the rocket in front, Ember at the window looking out at Black Hole, huge, with
//                     paper, bits, rocks, dust and a small planet torn into a stream spiralling in
//   bits, trust       the same sheets coming out of the far side, the same size they went in
//   universes         `parallel`: one world splits along a seam of light into a world per core, an
//                     Ember on each; they work, every world pops at once, and only the answers come
//                     home, to one point
//   orrery            Burxt as a blazing sun, the system on glowing rings full of glittering dust, the
//                     bodies lit from the sun's side
//   customs ... sizes Black Hole up close
//
// Style: toon bands and ink outlines on every body, sparkle-shaped stars, the hero's night, paper
// grain, a line that "boils" a little, and light that glows: a bloom pass and rays from the sun.
// Performance: the pixel ratio is capped, the glow is worked out at a quarter of the size, and the
// frame loop stops whenever no night section is on screen or the tab is hidden.

import * as T from './vendor/three-subset-0.171.0.min.js';

T.ColorManagement.enabled = false;

// Burxt's palette (docs/assets/site.css): the hero's night, the ember, its glow, and white
const INK = new T.Color('#1d1d1f');
const CHALK = new T.Color('#fff4ec');
const NIGHT = new T.Color('#120a18');
// Ember's own colours, read from docs/assets/burxt-ember-alone.png
const EMBER = { body: '#e85029', rim: '#ffd149', eye: '#ffffff', pupil: '#232320' };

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
  renderer.setClearColor(NIGHT, 0);
  // Every colour here is written as the page writes it, in sRGB, and passed through untouched: the
  // drawing is flat colour, so there is no lighting maths for a linear space to make correct.
  renderer.outputColorSpace = T.LinearSRGBColorSpace;

  const scene = new T.Scene();
  const camera = new T.PerspectiveCamera(42, 1, 0.1, 900);
  camera.position.set(0, 18, 60);
  const time = { value: 0 };

  // ---- shared pieces --------------------------------------------------------------------------
  // Three flat bands. A planet is lit from the sun at the origin, and its dark side is nearly the
  // night, so it reads as a silhouette with a lit crescent; anything Ember rides in is lit from the
  // viewer's upper left instead, so it is always seen.
  const toonVert = `
    varying vec3 vN; varying vec3 vW; varying vec3 vL; varying vec3 vV;
    void main() {
      vec4 w = modelMatrix * vec4(position, 1.0);
      vW = w.xyz; vN = normalize(mat3(modelMatrix) * normal); vL = position; vV = normalize(normalMatrix * normal);
      gl_Position = projectionMatrix * viewMatrix * w;
    }`;
  const toonFrag = `
    uniform vec3 uBase; uniform vec3 uShade; uniform vec3 uLight; uniform float uStripes; uniform vec3 uStripe;
    uniform float uView; uniform float uCut; uniform float uHi;
    varying vec3 vN; varying vec3 vW; varying vec3 vL; varying vec3 vV;
    void main() {
      float d = uView > 0.5 ? dot(normalize(vV), normalize(vec3(-0.4, 0.55, 0.73))) : dot(normalize(vN), normalize(-vW));
      vec3 c = d > uHi ? uLight : (d > uCut ? uBase : uShade);
      if (uStripes > 0.0) {
        float s = sin(vL.y * uStripes + sin(vL.x * 3.0) * 0.6);
        if (s > 0.55 && d > uCut) c = mix(c, uStripe, 0.55);
      }
      gl_FragColor = vec4(c, 0.0);      // alpha is the glow mask: painted things do not glow
      #include <colorspace_fragment>
    }`;
  function toon(baseColor, opts = {}) {
    return new T.ShaderMaterial({
      vertexShader: toonVert, fragmentShader: toonFrag,
      uniforms: {
        uBase: { value: new T.Color(baseColor) },
        uShade: { value: opts.shade ? new T.Color(opts.shade) : new T.Color(baseColor).multiplyScalar(0.55) },
        uLight: { value: opts.light ? new T.Color(opts.light) : new T.Color(baseColor).lerp(CHALK, 0.45) },
        uStripes: { value: opts.stripes || 0 }, uStripe: { value: new T.Color(opts.stripe || '#ffffff') },
        uView: { value: opts.view ? 1 : 0 }, uCut: { value: opts.cut ?? -0.05 }, uHi: { value: opts.hi ?? 0.55 },
      },
    });
  }
  // a planet: lit crescent, dark body
  const planet = (c, opts = {}) => toon(c, { cut: 0.3, hi: 0.72, shade: new T.Color(c).lerp(NIGHT, 0.86).getStyle(), light: new T.Color(c).lerp(CHALK, 0.55).getStyle(), ...opts });
  // the ink outline: the same shape pushed out along its normals, drawn inside-out in ink
  function inflate(color, grow) {
    return new T.ShaderMaterial({
      side: T.BackSide, uniforms: { uColor: { value: new T.Color(color) }, uGrow: { value: grow } },
      vertexShader: `uniform float uGrow; void main(){ gl_Position = projectionMatrix * modelViewMatrix * vec4(position + normal * uGrow, 1.0); }`,
      fragmentShader: `uniform vec3 uColor; void main(){ gl_FragColor = vec4(uColor, 0.0);
        #include <colorspace_fragment>
      }`,
    });
  }
  // flat paint that does not glow: drawn opaque, but with nothing in the glow mask
  const paint = (color, side = T.FrontSide) => new T.MeshBasicMaterial({ color, side, opacity: 0 });
  const inkMat = paint(INK, T.BackSide);
  function inked(geom, mat, thickness = 1.06) {
    const g = new T.Group();
    g.add(new T.Mesh(geom, mat));
    const o = new T.Mesh(geom, inkMat); o.scale.setScalar(thickness); g.add(o);
    return g;
  }
  function inkedBy(geom, mat, grow = 0.035) {
    const g = new T.Group();
    g.add(new T.Mesh(geom, mat), new T.Mesh(geom, inflate('#1d1d1f', grow)));
    return g;
  }
  // light: added, never painted over, so it glows (the bloom pass picks up what is brightest)
  const glow = (opts) => new T.ShaderMaterial({ transparent: true, depthWrite: false, blending: T.AdditiveBlending, ...opts });

  // ---- the night ------------------------------------------------------------------------------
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
        // a faint band of the galaxy across the sky, as behind any photograph of a comet
        float mw = exp(-pow(dot(vD, normalize(vec3(0.35, 0.8, -0.45))) / 0.2, 2.0));
        c += vec3(0.1, 0.085, 0.12) * mw * (0.35 + 0.9 * fbm(vD * 9.0));
        gl_FragColor = vec4(c, 0.0);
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
    uniforms: { uTime: time, uSpeed: { value: 0 }, uPx: { value: 1 } },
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
        vec3 white = vec3(1.0), peach = vec3(1.0, 0.847, 0.722), ember = vec3(1.0, 0.698, 0.478);
        vec3 c = vTint < 0.6 ? white : (vTint < 0.85 ? peach : ember);
        float a = 0.0;
        if (vStretch > 0.05) {
          // speed lines: a chunky horizontal dash, like a comic panel
          float w = mix(1.0, 0.18, vStretch);
          a = 1.0 - smoothstep(w - 0.12, w, length(vec2(p.x, p.y / 0.16 * w)));
        } else if (vKind < 0.5) {
          a = 1.0 - smoothstep(0.35, 0.55, length(p));
        } else if (vKind < 1.5) {
          vec2 q = abs(p);
          float d = pow(q.x, 0.5) + pow(q.y, 0.5);
          a = 1.0 - smoothstep(0.78, 0.92, d);
        } else {
          float r = length(p);
          a = (1.0 - smoothstep(0.62, 0.72, r)) * smoothstep(0.38, 0.48, r);
        }
        if (a < 0.02) discard;
        gl_FragColor = vec4(c, a * vTw);
        #include <colorspace_fragment>
      }`,
  });
  scene.add(new T.Points(starField(2200, 160, 420, 1.2, 5.5), starMat), new T.Points(starField(500, 30, 150, 0.8, 3.2), starMat));

  // glittering dust: a bright core with a small cross, added to what is behind it
  const dustFrag = `
    varying float vA; varying vec3 vC;
    void main(){
      vec2 p = gl_PointCoord * 2.0 - 1.0; vec2 q = abs(p);
      float core = 1.0 - smoothstep(0.0, 0.45, length(p));
      float cross = max(0.0, 1.0 - q.x * 7.0) * max(0.0, 1.0 - q.y) + max(0.0, 1.0 - q.y * 7.0) * max(0.0, 1.0 - q.x);
      float a = (core + cross * 0.7) * vA;
      if (a < 0.01) discard;
      gl_FragColor = vec4(vC * a, a);
    }`;
  const dustColour = `vec3 tint(float k){ return k < 0.45 ? vec3(1.0, 0.847, 0.722) : (k < 0.8 ? vec3(1.0, 0.62, 0.36) : vec3(1.0)); }`;

  // ---- Burxt's sun, blazing -------------------------------------------------------------------
  const sunGroup = new T.Group(); scene.add(sunGroup);
  const sunBody = inked(new T.SphereGeometry(2.4, 40, 24), new T.ShaderMaterial({
    vertexShader: `varying vec3 vN; varying vec3 vV; void main(){ vec4 mv = modelViewMatrix*vec4(position,1.0); vV = normalize(-mv.xyz); vN = normalize(normalMatrix*normal); gl_Position = projectionMatrix*mv; }`,
    fragmentShader: `varying vec3 vN; varying vec3 vV; void main(){ float d = dot(vN, vV);
      vec3 c = d > 0.6 ? vec3(1.0) : (d > 0.3 ? vec3(1.0,0.9,0.8) : vec3(1.0,0.72,0.5));
      gl_FragColor = vec4(c,1.0);
      #include <colorspace_fragment>
    }`,
  }), 1.03);
  sunGroup.add(sunBody);
  // the corona: a soft glow, two rings and slowly turning rays, all light
  const halo = new T.Mesh(new T.PlaneGeometry(1, 1), glow({
    uniforms: { uTime: time, uFade: { value: 1 } },
    vertexShader: `varying vec2 vUv; void main(){ vUv = uv; vec4 c = modelViewMatrix * vec4(0.0,0.0,0.0,1.0); c.xy += position.xy * 22.0; gl_Position = projectionMatrix * c; }`,
    fragmentShader: `uniform float uTime, uFade; varying vec2 vUv; void main(){
      vec2 p = vUv * 2.0 - 1.0; float r = length(p), a = atan(p.y, p.x);
      float soft = exp(-r * 6.0) * 1.1 + exp(-r * 2.2) * 0.25;
      float ray = step(0.5, fract(a / 6.2832 * 16.0 + uTime * 0.01));
      float rays = ray * smoothstep(0.24, 0.26, r) * (1.0 - smoothstep(0.26, 0.26 + 0.12 * (0.6 + 0.4 * sin(a * 16.0 + uTime)), r));
      float ring = smoothstep(0.19, 0.2, r) * (1.0 - smoothstep(0.215, 0.225, r));
      vec3 c = vec3(1.0, 0.72, 0.45) * soft + vec3(1.0, 0.85, 0.7) * rays * 0.7 + vec3(1.0, 0.6, 0.32) * ring * 0.5;
      gl_FragColor = vec4(c * uFade, 1.0);
    }`,
  }));
  halo.renderOrder = -1; sunGroup.add(halo);
  // the flare: a long streak of light across the sun
  const flare = new T.Mesh(new T.PlaneGeometry(1, 1), glow({
    uniforms: { uFade: { value: 1 } },
    vertexShader: `varying vec2 vUv; void main(){ vUv = uv; vec4 c = modelViewMatrix * vec4(0.0,0.0,0.0,1.0); c.xy += position.xy * vec2(70.0, 2.2); gl_Position = projectionMatrix * c; }`,
    fragmentShader: `uniform float uFade; varying vec2 vUv; void main(){
      vec2 p = vUv * 2.0 - 1.0;
      float a = exp(-abs(p.y) * 5.0) * pow(1.0 - abs(p.x), 3.0);
      gl_FragColor = vec4(vec3(1.0, 0.82, 0.62) * a * 0.9 * uFade, 1.0);
    }`,
  }));
  flare.renderOrder = -1; sunGroup.add(flare);

  // ---- comets -----------------------------------------------------------------------------------
  // A comet as the photographs show one: a dark, cratered nucleus in a fiery orange halo, white-hot on
  // the side away from the sun, and a long tail flowing from white through peach into blue-violet and
  // a faint pink, with fragments and fine dust streaming along it. The blue is the page's one cool
  // accent; it is what makes a comet read as a comet. Among the dust, a few faint code glyphs: the
  // playground is the comet. The tail is drawn along a direction given each frame, always away from
  // the sun, so it cannot be left pointing the wrong way by a fixed pose.
  const extraPoints = [];
  const glyphTex = (() => {
    const c = document.createElement('canvas'); c.width = 256; c.height = 32; const x = c.getContext('2d');
    x.fillStyle = '#fff'; x.font = '700 26px ui-monospace, Menlo, monospace'; x.textAlign = 'center'; x.textBaseline = 'middle';
    '{}();=<>'.split('').forEach((g, i) => x.fillText(g, i * 32 + 16, 17));
    return new T.CanvasTexture(c);
  })();
  function rockGeometry(seed) {
    const g = new T.SphereGeometry(1, 40, 28), p = g.attributes.position, v = new T.Vector3();
    const craters = Array.from({ length: 10 }, (_, i) => ({
      c: new T.Vector3(Math.sin(i * 2.4 + seed) * Math.cos(i * 1.7), Math.cos(i * 2.4 + seed), Math.sin(i * 1.7 + seed)).normalize(),
      r: 0.22 + (i % 3) * 0.12 }));
    for (let i = 0; i < p.count; i++) {
      v.fromBufferAttribute(p, i).normalize();
      let r = 1 + 0.08 * Math.sin(v.x * 5 + seed) * Math.sin(v.y * 4.3) + 0.05 * Math.sin(v.z * 9 + v.x * 3);
      for (const k of craters) {
        const d = Math.acos(Math.min(1, v.dot(k.c))) / k.r;
        if (d < 1) r -= 0.1 * (1 - d * d); else if (d < 1.3) r += 0.035 * (1.3 - d) / 0.3;
      }
      r *= 1 + 0.2 * v.x * v.x;                      // a potato, not a ball
      p.setXYZ(i, v.x * r, v.y * r * 0.85, v.z * r);
    }
    g.computeVertexNormals();
    return g;
  }
  const cometRockMat = () => new T.ShaderMaterial({
    uniforms: { uSun: { value: new T.Vector3(1, 0, 0) } },
    vertexShader: `varying vec3 vN; varying vec3 vP; void main(){ vN = normalize(mat3(modelMatrix) * normal); vP = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }`,
    fragmentShader: `uniform vec3 uSun; varying vec3 vN; varying vec3 vP;
      void main(){
        float d = dot(normalize(vN), normalize(uSun));
        float speck = fract(sin(dot(floor(vP * 12.0), vec3(12.9898, 78.233, 37.719))) * 43758.5453);
        vec3 c = d > 0.55 ? vec3(1.0, 0.7, 0.45) : (d > 0.15 ? vec3(0.66, 0.38, 0.24) : (d > -0.2 ? vec3(0.32, 0.19, 0.15) : vec3(0.12, 0.07, 0.08)));
        gl_FragColor = vec4(c * (0.82 + 0.28 * speck), 0.0);
        #include <colorspace_fragment>
      }`,
  });
  // the halo, a disc facing the camera just in front of the nucleus: a fiery rim on the leading side,
  // a wide orange coma, and the white-hot glow behind it where the tail begins
  const haloMat = () => glow({
    uniforms: { uLead: { value: new T.Vector2(1, 0) }, uSize: { value: 1 }, uR: { value: 1 }, uFade: { value: 1 } },
    vertexShader: `uniform float uSize, uR; varying vec2 vP; void main(){ vP = position.xy;
      vec4 c = modelViewMatrix * vec4(0.0, 0.0, 0.0, 1.0); c.z += uR * 1.3; c.xy += position.xy * uSize; gl_Position = projectionMatrix * c; }`,
    fragmentShader: `uniform vec2 uLead; uniform float uR, uSize, uFade; varying vec2 vP;
      void main(){
        vec2 p = vP; float k = uR / uSize, r = length(p);
        float lead = dot(p / max(r, 1e-4), uLead);
        float rim = exp(-pow((r - k * 1.08) / (k * 0.3), 2.0)) * (0.3 + 0.7 * smoothstep(-0.4, 0.8, lead));
        vec2 q = p + uLead * k * 1.75; float hot = exp(-dot(q, q) / (k * k * 0.55));
        float coma = exp(-r / (k * 1.5)) * 0.5;
        vec3 c = vec3(1.0, 0.52, 0.22) * (coma + rim * 1.2) + vec3(1.0, 0.96, 0.9) * hot * 0.85;
        // over the rock itself the glow thins, so the cratered nucleus reads through it
        c *= mix(0.3, 1.0, smoothstep(k * 0.75, k * 1.05, length(p + uLead * k * 0.25)));
        gl_FragColor = vec4(c * (1.0 - smoothstep(0.7, 1.0, r)) * uFade, 1.0);
      }`,
  });
  function tailGeom(n) {
    const pos = [], idx = [];
    for (let i = 0; i <= n; i++) { const t = i / n; pos.push(t, -1, 0, t, 1, 0); if (i < n) { const a = i * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); } }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(new Float32Array(pos), 3)); g.setIndex(idx);
    return g;
  }
  // the tail's spine: a gentle curve from the head, along the direction away from the sun, bent back
  // against the comet's motion; across it, the tail always turns its face to the camera
  const tailAxis = `
    uniform vec3 uHead, uDir, uBend; uniform float uLen, uWidth, uTime, uFade;
    vec3 axisAt(float t){ return uHead + (uDir * t + uBend * t * t) * uLen; }
    vec3 perpAt(float t, vec3 p){ vec3 tg = normalize(uDir + 2.0 * uBend * t); return normalize(cross(tg, cameraPosition - p)); }
    float widthAt(float t){ return uWidth * (0.28 + 0.72 * pow(t, 0.6)); }`;
  const tailUniforms = () => ({ uHead: { value: new T.Vector3() }, uDir: { value: new T.Vector3(1, 0, 0) }, uBend: { value: new T.Vector3() },
    uLen: { value: 10 }, uWidth: { value: 2 }, uTime: time, uFade: { value: 1 } });
  const tailMat = (core) => glow({
    side: T.DoubleSide, uniforms: { ...tailUniforms(), uCore: { value: core } },
    vertexShader: tailAxis + `uniform float uCore; varying float vT, vS;
      void main(){ float t = position.x; vec3 p = axisAt(t);
        vec3 q = p + perpAt(t, p) * position.y * widthAt(t) * (uCore > 0.5 ? 0.42 : 1.0);
        vT = t; vS = position.y; gl_Position = projectionMatrix * viewMatrix * vec4(q, 1.0); }`,
    fragmentShader: `uniform float uTime, uFade, uCore; varying float vT, vS;
      vec3 ramp(float t){
        vec3 a = vec3(1.0), b = vec3(1.0, 0.816, 0.659), c = vec3(0.8, 0.72, 1.0), d = vec3(0.42, 0.44, 0.96), e = vec3(0.92, 0.55, 0.82);
        t = clamp(t, 0.0, 1.0);
        return t < 0.1 ? mix(a, b, t / 0.1) : (t < 0.3 ? mix(b, c, (t - 0.1) / 0.2) : (t < 0.6 ? mix(c, d, (t - 0.3) / 0.3) : mix(d, e, (t - 0.6) / 0.4)));
      }
      void main(){
        float t = vT, s = vS;
        float across = exp(-s * s * (uCore > 0.5 ? 3.5 : 1.6));
        float streak = 0.55 + 0.45 * sin(s * 17.0 + t * 5.0 - uTime * 0.9) * sin(s * 7.0 - t * 2.0 + uTime * 0.4);
        float fall = smoothstep(0.0, 0.025, t) * pow(1.0 - t, 1.3);
        vec3 col = ramp(t * (uCore > 0.5 ? 0.6 : 1.0) + s * 0.1);
        gl_FragColor = vec4(col * across * (uCore > 0.5 ? 0.75 : 0.5 * streak) * fall * uFade, 1.0);
      }`,
  });
  // what streams along the tail: fine dust, bright fragments drawn as streaks, and a few glyphs
  const fragMat = () => glow({
    uniforms: { ...tailUniforms(), uPx: { value: 1 }, uWorld: { value: 1 }, uScreen: { value: new T.Vector2(1, 0) }, uGlyph: { value: glyphTex } },
    vertexShader: tailAxis + `attribute float aP, aS, aOff, aK, aG; uniform float uPx, uWorld; varying float vA, vK, vG; varying vec3 vC;
      void main(){
        float t = fract(uTime * aS + aP); vec3 p = axisAt(t); p += perpAt(t, p) * aOff * widthAt(t) * 0.75;
        vec4 mv = viewMatrix * vec4(p, 1.0);
        vK = aK; vG = aG;
        vC = aK > 1.5 ? mix(vec3(1.0, 0.45, 0.32), vec3(1.0, 0.86, 0.72), smoothstep(0.04, 0.2, t)) : mix(vec3(1.0, 0.97, 0.92), vec3(0.78, 0.74, 1.0), t);
        vA = uFade * smoothstep(0.0, 0.04, t) * (1.0 - t) * (aK > 1.5 ? 0.5 : (aK > 0.5 ? 1.0 : 0.8));
        float size = aK < 0.5 ? 0.09 : (aK < 1.5 ? 0.6 : 0.32);
        gl_PointSize = size * uWorld * uPx * 900.0 / -mv.z;
        gl_Position = projectionMatrix * mv;
      }`,
    fragmentShader: `uniform vec2 uScreen; uniform sampler2D uGlyph; varying float vA, vK, vG; varying vec3 vC;
      void main(){
        vec2 p = gl_PointCoord * 2.0 - 1.0; p.y = -p.y; float a;
        if (vK < 0.5) a = 1.0 - smoothstep(0.1, 1.0, length(p));
        else if (vK < 1.5) {
          vec2 q = vec2(dot(p, uScreen), dot(p, vec2(-uScreen.y, uScreen.x)));
          a = exp(-q.y * q.y * 70.0) * (q.x > -0.25 ? exp(-(q.x + 0.25) * (q.x + 0.25) * 1.6) : exp(-(q.x + 0.25) * (q.x + 0.25) * 40.0)) * 1.4;
        } else a = texture2D(uGlyph, vec2((gl_PointCoord.x + vG) / 8.0, gl_PointCoord.y)).a * 0.6;
        if (a < 0.02) discard;
        gl_FragColor = vec4(vC * a * vA, 1.0);
      }`,
  });
  function makeComet({ R, len, width, dust = 400, frags = 24, glyphs = 24, seed = 0 }) {
    const nucleus = new T.Group();
    const rock = rockGeometry(seed), rm = cometRockMat();
    nucleus.add(new T.Mesh(rock, rm), new T.Mesh(rock, inflate('#1d1d1f', 0.05)));
    const halo = new T.Mesh(new T.PlaneGeometry(2, 2), haloMat());
    const tail = new T.Mesh(tailGeom(72), tailMat(0)), core = new T.Mesh(tailGeom(72), tailMat(1));
    const N = dust + frags + glyphs;
    const aP = new Float32Array(N), aS = new Float32Array(N), aOff = new Float32Array(N), aK = new Float32Array(N), aG = new Float32Array(N);
    for (let i = 0; i < N; i++) {
      const k = i < dust ? 0 : (i < dust + frags ? 1 : 2);
      aK[i] = k; aP[i] = Math.random(); aG[i] = Math.floor(Math.random() * 8);
      aS[i] = k === 0 ? 0.05 + Math.random() * 0.08 : (k === 1 ? 0.09 + Math.random() * 0.1 : 0.035 + Math.random() * 0.03);
      aOff[i] = (Math.random() + Math.random() + Math.random() - 1.5) * (k === 1 ? 0.6 : 0.8);
    }
    const g = new T.BufferGeometry();
    g.setAttribute('position', new T.BufferAttribute(new Float32Array(N * 3), 3));
    for (const [k, v] of Object.entries({ aP, aS, aOff, aK, aG })) g.setAttribute(k, new T.BufferAttribute(v, 1));
    const pts = new T.Points(g, fragMat());
    for (const m of [halo, tail, core, pts]) m.frustumCulled = false;
    const group = new T.Group(); group.add(tail, core, pts, halo, nucleus);
    scene.add(group);
    extraPoints.push(pts.material);
    const mats = [tail.material, core.material, pts.material];
    const a = new T.Vector3(), b = new T.Vector3();
    return {
      group, nucleus,
      set(head, dir, bend, fade = 1, scale = 1) {
        group.visible = fade > 0.01;
        if (!group.visible) return;
        nucleus.position.copy(head); nucleus.scale.setScalar(R * scale);
        halo.position.copy(head);
        halo.material.uniforms.uR.value = R * scale; halo.material.uniforms.uSize.value = R * scale * 3.4; halo.material.uniforms.uFade.value = fade;
        for (const m of mats) { const u = m.uniforms; u.uHead.value.copy(head); u.uDir.value.copy(dir); u.uBend.value.copy(bend); u.uLen.value = len * scale; u.uWidth.value = width * scale; u.uFade.value = fade; }
        pts.material.uniforms.uWorld.value = R * scale;
        rm.uniforms.uSun.value.copy(dir).negate();
        // the tail's direction on screen, for the halo's white-hot side and the fragments' streaks
        a.copy(head).project(camera); b.copy(head).addScaledVector(dir, len * scale * 0.2).project(camera);
        const sx = (b.x - a.x) * camera.aspect, sy = b.y - a.y, l = Math.hypot(sx, sy) || 1;
        pts.material.uniforms.uScreen.value.set(sx / l, sy / l);
        halo.material.uniforms.uLead.value.set(-sx / l, -sy / l);
      },
    };
  }

  // ---- the bodies on their orbits -------------------------------------------------------------
  const TILT = new T.Euler(0.18, 0, 0.06);
  function ringLine(r, ecc, colour, opacity) {
    const pts = [];
    for (let i = 0; i <= 200; i++) { const a = i / 200 * Math.PI * 2; pts.push(new T.Vector3(Math.cos(a) * r * (1 + ecc), 0, Math.sin(a) * r)); }
    const line = new T.Line(new T.BufferGeometry().setFromPoints(pts), new T.LineBasicMaterial({ color: colour, transparent: true, opacity, blending: T.AdditiveBlending, depthWrite: false }));
    line.rotation.copy(TILT); scene.add(line);
    return line;
  }
  // the orbits glow; between them, fainter rings, like grooves in a record
  for (let r = 4.5; r < 25; r += 0.85) ringLine(r, 0, '#ff8a4c', 0.05 + 0.05 * Math.sin(r * 2.7) ** 2);
  const bodies = {};
  function body(name, r, a0, period, obj, ecc = 0) { ringLine(r, ecc, '#ffd8b8', 0.5); scene.add(obj); bodies[name] = { r, a0, period, obj, ecc }; }

  const bmx = inked(new T.SphereGeometry(0.85, 32, 20), planet('#fff4ec', { stripes: 7, stripe: '#e8512a' }));
  bmx.scale.setScalar(1.5); body('bmx', 10.5, 5.6, 110, bmx);
  const starP = new T.Group();
  starP.add(inked(new T.SphereGeometry(0.7, 32, 20), planet('#ff8a4c')));
  const ring = new T.Mesh(new T.RingGeometry(1.05, 1.22, 48), paint('#ffd8b8', T.DoubleSide));
  ring.rotation.x = 1.25; starP.add(ring);
  starP.scale.setScalar(1.5); body('star', 13.6, 1.0, 140, starP);
  // comet: the same comet as the playground's strip, small, its tail turned from the sun as it goes
  const orreryComet = makeComet({ R: 0.5, len: 7.5, width: 1.7, dust: 300, frags: 10, glyphs: 10, seed: 1 });
  const cometG = orreryComet.nucleus;
  body('comet', 15.8, 2.5, 170, cometG, 0.12);

  // the dust on the rings: most of it close to the four orbits, the rest along a faint spiral
  {
    const N = 5200, orbits = [10.5, 13.6, 15.8, 21];
    const aR = new Float32Array(N), aA = new Float32Array(N), aY = new Float32Array(N), aP = new Float32Array(N), aT = new Float32Array(N);
    for (let i = 0; i < N; i++) {
      let r, a = Math.random() * Math.PI * 2;
      if (Math.random() < 0.6) { const g = (Math.random() + Math.random() + Math.random() - 1.5) * 0.9; r = orbits[i % 4] + g; }
      else { r = 4 + Math.pow(Math.random(), 0.8) * 22; a = r * 0.42 + (Math.random() < 0.5 ? 0 : Math.PI) + (Math.random() - 0.5) * 0.9; }
      aR[i] = r; aA[i] = a; aY[i] = (Math.random() - 0.5) * 0.35; aP[i] = Math.random() * 6.28; aT[i] = Math.random();
    }
    const g = new T.BufferGeometry();
    g.setAttribute('position', new T.BufferAttribute(new Float32Array(N * 3), 3));
    g.setAttribute('aR', new T.BufferAttribute(aR, 1)); g.setAttribute('aA', new T.BufferAttribute(aA, 1));
    g.setAttribute('aY', new T.BufferAttribute(aY, 1)); g.setAttribute('aP', new T.BufferAttribute(aP, 1)); g.setAttribute('aT', new T.BufferAttribute(aT, 1));
    var ringDust = new T.Points(g, glow({
      uniforms: { uTime: time, uPx: { value: 1 }, uFade: { value: 1 } },
      vertexShader: dustColour + `
        attribute float aR, aA, aY, aP, aT; uniform float uTime, uPx, uFade; varying float vA; varying vec3 vC;
        void main(){
          float a = aA + uTime * 1.8 / aR;
          vec4 mv = modelViewMatrix * vec4(cos(a) * aR, aY, sin(a) * aR, 1.0);
          float tw = 0.35 + 0.65 * pow(0.5 + 0.5 * sin(uTime * 2.3 + aP), 3.0);
          vA = tw * uFade * 1.4; vC = tint(aT);
          gl_PointSize = (1.6 + 3.4 * tw) * uPx * (70.0 / -mv.z);
          gl_Position = projectionMatrix * mv;
        }`,
      fragmentShader: dustFrag,
    }));
    ringDust.rotation.copy(TILT); ringDust.frustumCulled = false; scene.add(ringDust);
  }

  // ---- Black Hole: white-hot ring, a swirling disk across the frame, light bent over the top ----
  const bh = new T.Group();
  bh.add(inked(new T.SphereGeometry(1.0, 40, 24), paint('#050208'), 1.03));
  const diskRamp = `
    vec3 ramp(float t){
      return t < 0.015 ? vec3(1.0, 0.92, 0.82) : (t < 0.08 ? vec3(1.0,0.72,0.46) : (t < 0.18 ? vec3(1.0,0.8,0.6) : (t < 0.34 ? vec3(1.0,0.58,0.3) :
             (t < 0.55 ? vec3(1.0,0.42,0.18) : (t < 0.78 ? vec3(0.91,0.29,0.12) : vec3(0.7,0.17,0.06))))));
    }`;
  const disk = new T.Mesh(new T.RingGeometry(1.2, 9.5, 200, 1), glow({
    side: T.DoubleSide,
    uniforms: { uTime: time },
    vertexShader: `varying vec2 vP; void main(){ vP = position.xy; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }`,
    fragmentShader: diskRamp + `uniform float uTime; varying vec2 vP; void main(){
      float r = length(vP), a = atan(vP.y, vP.x);
      float t = (r - 1.2) / 8.3;
      // streaks that wind tighter and turn faster near the middle, in a few flat steps
      float swirl = fract((a + 3.2 / r + uTime * (1.3 / r)) / 6.2832 * 7.0 + 0.15 * sin(r * 3.0));
      float streak = swirl < 0.55 ? 1.0 : (swirl < 0.8 ? 0.72 : 0.5);
      float side = 0.7 + 0.5 * cos(a - 0.5);              // the side turning towards us is brighter
      float fall = smoothstep(0.0, 0.012, t) * (1.0 - smoothstep(0.5, 1.0, t));
      gl_FragColor = vec4(ramp(t) * streak * side * fall * 1.05, 1.0);
    }`,
  }));
  bh.add(disk);
  // the white-hot inner edge of the disk, where it is fastest
  disk.add(new T.Mesh(new T.RingGeometry(1.0, 1.5, 128, 1), glow({ side: T.DoubleSide,
    vertexShader: `varying float vR; void main(){ vR = length(position.xy); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }`,
    fragmentShader: `varying float vR; void main(){ float a = exp(-pow((vR - 1.12) / 0.045, 2.0)); gl_FragColor = vec4(vec3(1.0, 0.95, 0.88) * a * 1.4, 1.0); }` })));
  // the far side of the disk, bent over the top of the hole and, thinner, under it
  const arc = new T.Mesh(new T.RingGeometry(1.05, 3.8, 128, 1), glow({
    uniforms: { uTime: time },
    vertexShader: `varying vec2 vP; void main(){ vP = position.xy; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }`,
    fragmentShader: diskRamp + `uniform float uTime; varying vec2 vP; void main(){
      float r = length(vP), a = atan(vP.y, vP.x), s = sin(a);
      float w = s > 0.0 ? 0.25 + 1.1 * pow(s, 1.3) : 0.2 + 0.55 * pow(-s, 1.6);
      float t = (r - 1.05) / w;
      if (t > 1.0) discard;
      float swirl = step(0.6, fract(a / 6.2832 * 9.0 - uTime * 0.25));
      vec3 c = ramp(0.05 + t * 0.6) * pow(1.0 - t, 1.2) * (1.0 - 0.25 * swirl) * 1.7 + vec3(1.0, 0.9, 0.8) * exp(-t * 18.0) * 0.8;
      gl_FragColor = vec4(c, 1.0);
    }`,
  }));
  bh.add(arc);
  const photon = new T.Mesh(new T.RingGeometry(1.04, 1.075, 128), glow({
    vertexShader: `void main(){ gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }`,
    fragmentShader: `void main(){ gl_FragColor = vec4(1.0, 0.98, 0.95, 1.0); }`,
  }));
  bh.add(photon);
  // Black Hole has the outermost orbit, so the camera can look at it with the sun behind it
  body('bh', 21, 3.5, 220, bh);

  // what falls in: dust in a spiral, and a small planet torn into a stream
  const PLANET_R = 5.6, PLANET_SPEED = 0.22;
  const torn = inked(new T.SphereGeometry(0.38, 24, 16), toon('#5a2414', { view: true, light: '#b4380f', shade: '#1a0f1f' }), 1.06);
  scene.add(torn);
  {
    const N = 1800;
    const aR = new Float32Array(N), aA = new Float32Array(N), aS = new Float32Array(N), aP = new Float32Array(N), aK = new Float32Array(N), aT = new Float32Array(N);
    for (let i = 0; i < N; i++) {
      aK[i] = i < 700 ? 1 : 0; aR[i] = 2.2 + Math.random() * 7; aA[i] = Math.random() * 6.2832;
      aS[i] = 0.05 + Math.random() * 0.08; aP[i] = Math.random(); aT[i] = Math.random();
    }
    const g = new T.BufferGeometry();
    g.setAttribute('position', new T.BufferAttribute(new Float32Array(N * 3), 3));
    for (const [k, v] of Object.entries({ aR, aA, aS, aP, aK, aT })) g.setAttribute(k, new T.BufferAttribute(v, 1));
    var infall = new T.Points(g, glow({
      uniforms: { uTime: time, uPx: { value: 1 }, uFade: { value: 0 }, uFrame: { value: new T.Matrix4() }, uPR: { value: PLANET_R }, uPS: { value: PLANET_SPEED } },
      vertexShader: dustColour + `
        attribute float aR, aA, aS, aP, aK, aT; uniform float uTime, uPx, uFade, uPR, uPS; uniform mat4 uFrame;
        varying float vA; varying vec3 vC;
        void main(){
          float L = fract(uTime * aS + aP), r, a;
          if (aK < 0.5) { r = 1.3 + (aR - 1.3) * pow(1.0 - L, 1.6); a = aA + L * 7.0; }
          else {
            // a stream from the planet: each grain left it when the planet was further back on its orbit
            float te = uTime - L / aS;
            r = 1.3 + (uPR - 1.3) * pow(1.0 - L, 1.15) + (aA - 3.14) * 0.05 * (1.0 - L);
            a = te * uPS + L * 4.2;
          }
          vec4 w = uFrame * vec4(cos(a) * r, sin(a) * r, (aA - 3.14) * 0.03 * r, 1.0);
          vec4 mv = viewMatrix * w;
          float hot = smoothstep(3.0, 1.3, r);
          vC = mix(tint(aT), vec3(1.0), hot);
          vA = uFade * smoothstep(0.0, 0.06, L) * (1.0 - smoothstep(0.9, 1.0, L)) * (0.6 + 0.4 * sin(uTime * 3.0 + aA * 9.0));
          gl_PointSize = (1.6 + 2.2 * aT) * uPx * (60.0 / -mv.z);
          gl_Position = projectionMatrix * mv;
        }`,
      fragmentShader: dustFrag,
    }));
    infall.frustumCulled = false; scene.add(infall);
  }
  // and a few rocks
  const rockGeom = new T.SphereGeometry(0.16, 10, 8);
  const rockMat = toon('#3a2a30', { view: true, light: '#7a4a3a', shade: '#120a18' });
  const rocks = Array.from({ length: 16 }, (_, i) => { const m = inked(rockGeom, rockMat, 1.2); m.scale.set(1, 0.7 + (i % 3) * 0.2, 0.9); scene.add(m); return { m, r: 3 + i * 0.42, a: i * 0.8, s: 0.04 + (i % 4) * 0.015 }; });

  // ---- paper sheets and bits ------------------------------------------------------------------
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
    uniforms: { uTime: time, uGrow: { value: 0 }, uSeed: { value: seed } },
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
        gl_FragColor = vec4(c, 0.0);
        #include <colorspace_fragment>
      }`,
  });
  function shellMat(color, grow, seed) {
    return new T.ShaderMaterial({
      side: T.BackSide,
      uniforms: { uTime: time, uGrow: { value: grow }, uSeed: { value: seed }, uColor: { value: new T.Color(color) } },
      vertexShader: flicker + `void main(){ gl_Position = projectionMatrix * modelViewMatrix * vec4(flick(position, normal), 1.0); }`,
      fragmentShader: `uniform vec3 uColor; void main(){ gl_FragColor = vec4(uColor, 0.0);
        #include <colorspace_fragment>
      }`,
    });
  }
  const eyeGeom = new T.SphereGeometry(0.2, 20, 14), pupilGeom = new T.SphereGeometry(0.085, 14, 10), glintGeom = new T.SphereGeometry(0.03, 8, 6);
  const footGeom = new T.SphereGeometry(1, 16, 10);
  const smileGeom = new T.TorusGeometry(0.2, 0.028, 8, 24, Math.PI * 0.7);
  const whiteMat = paint(EMBER.eye), pupilMat = paint(EMBER.pupil);
  const footMat = paint(EMBER.body), footRim = paint(EMBER.rim, T.BackSide);
  const inkBack = paint(INK, T.BackSide);
  function makeEmber(seed = 0) {
    const g = new T.Group();
    // the body, then Ember's own gold rim, then the page's ink line outside it
    g.add(new T.Mesh(bodyGeom, emberBodyMat(seed)), new T.Mesh(bodyGeom, shellMat(EMBER.rim, 0.07, seed)), new T.Mesh(bodyGeom, shellMat('#1d1d1f', 0.1, seed)));
    const eyeY = -0.26, front = (x) => Math.sqrt(Math.max(0, emberR(eyeY) ** 2 - x * x)) * EMBER_FLAT;
    const eyes = [], pupils = [];
    for (const sx of [-1, 1]) {
      const e = new T.Group(); const x = sx * 0.21;
      e.position.set(x, eyeY, front(x) - 0.04);
      const white = new T.Mesh(eyeGeom, whiteMat); white.scale.set(1.05, 0.95, 0.6);
      const line = new T.Mesh(eyeGeom, inkBack); line.scale.set(1.17, 1.07, 0.66);
      const pupil = new T.Mesh(pupilGeom, pupilMat); pupil.position.set(0.07, -0.01, 0.1);
      const glint = new T.Mesh(glintGeom, whiteMat); glint.position.set(0.1, 0.03, 0.17);
      e.add(white, line, pupil, glint); g.add(e); eyes.push(e); pupils.push(pupil, glint);
    }
    const smile = new T.Mesh(smileGeom, pupilMat);
    smile.rotation.z = Math.PI + Math.PI * 0.15; smile.position.set(0, -0.5, front(0) - 0.02); g.add(smile);
    for (const sx of [-1, 1]) {
      const f = new T.Mesh(footGeom, footMat); f.scale.set(0.17, 0.1, 0.15); f.position.set(sx * 0.2, -1.03, 0.04);
      const fr = new T.Mesh(footGeom, footRim); fr.scale.set(0.21, 0.135, 0.19); fr.position.copy(f.position);
      g.add(f, fr);
    }
    // where Ember looks: -1..1 across and up, in its own frame
    g.userData.look = (x, y) => { for (let i = 0; i < pupils.length; i++) { pupils[i].position.x = x * 0.08 + (i % 2 ? 0.03 : 0); pupils[i].position.y = y * 0.06 + (i % 2 ? 0.04 : -0.01); } };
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

  // Ember at home, in the sun
  const sunEmber = makeEmber(0.3); sunEmber.scale.setScalar(0.95); scene.add(sunEmber); embers.push(sunEmber);

  // ---- Ember's rocket -------------------------------------------------------------------------
  // A round, friendly hull in white and peach with ember stripes and fins, a round window with Ember
  // at the controls behind the glass, and a chunky engine flame in Ember's colours that flickers
  // and throws sparks. Lit from the viewer's side, like Ember.
  const rocket = new T.Group(); scene.add(rocket);
  const hullProf = [[0.001, -1.45], [0.38, -1.45], [0.52, -1.32], [0.6, -1.08], [0.645, -0.6], [0.655, 0], [0.63, 0.5], [0.56, 0.95], [0.43, 1.35], [0.26, 1.68], [0.11, 1.86], [0.001, 1.93]].map(([r, y]) => new T.Vector2(r, y));
  const hullR = (y) => { for (let i = 1; i < hullProf.length; i++) if (y <= hullProf[i].y) { const a = hullProf[i - 1], b = hullProf[i]; return a.x + (b.x - a.x) * (y - a.y) / (b.y - a.y); } return 0; };
  const hullGeom = new T.LatheGeometry(hullProf, 48); hullGeom.computeVertexNormals();
  rocket.add(inkedBy(hullGeom, toon('#fff4ec', { view: true, light: '#ffffff', shade: '#ffb27a' }), 0.04));
  const emberPaint = toon('#e85029', { view: true, light: '#ff8a4c', shade: '#b4380f' });
  for (const y of [-0.85, 1.05]) {
    const band = new T.Mesh(new T.TorusGeometry(hullR(y) + 0.01, 0.075, 8, 48), emberPaint);
    band.rotation.x = Math.PI / 2; band.position.y = y; rocket.add(band);
  }
  const finGeom = new T.SphereGeometry(1, 16, 12);
  for (const th of [Math.PI / 3, Math.PI, Math.PI * 5 / 3]) {
    const f = inkedBy(finGeom, emberPaint, 0.06);
    f.scale.set(0.07, 0.55, 0.36); f.position.set(Math.sin(th) * 0.72, -1.02, Math.cos(th) * 0.72); f.rotation.y = th;
    rocket.add(f);
  }
  const nozzle = new T.Mesh(new T.LatheGeometry([[0.3, -1.42], [0.36, -1.6], [0.45, -1.76]].map(([r, y]) => new T.Vector2(r, y)), 32), paint('#3a2a30', T.DoubleSide));
  rocket.add(nozzle);
  // the window, the cockpit behind it, Ember at the controls, and the glass
  const WIN_Y = 0.25, WIN_Z = hullR(WIN_Y);
  const rim = inkedBy(new T.TorusGeometry(0.34, 0.065, 12, 40), emberPaint, 0.03); rim.position.set(0, WIN_Y, WIN_Z); rocket.add(rim);
  const cockpit = new T.Mesh(new T.RingGeometry(0, 0.34, 32), paint('#1a0f1f')); cockpit.position.set(0, WIN_Y, WIN_Z - 0.06); rocket.add(cockpit);
  const pilot = makeEmber(1.7); pilot.scale.setScalar(0.24); pilot.position.set(0, WIN_Y - 0.08, WIN_Z - 0.05); rocket.add(pilot); embers.push(pilot);
  // the glass, with Black Hole's ring reflected faintly in it
  const glass = new T.Mesh(new T.SphereGeometry(0.33, 24, 16), glow({
    vertexShader: `varying vec2 vP; void main(){ vP = position.xy / 0.33; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }`,
    fragmentShader: `varying vec2 vP; void main(){
      vec2 q = (vP - vec2(-0.3, 0.32)) * vec2(1.0, 2.6); float r = length(q);
      float ring = exp(-pow((r - 0.32) / 0.06, 2.0)) * (0.6 + 0.4 * step(0.0, q.y));
      gl_FragColor = vec4(vec3(1.0, 0.6, 0.3) * ring * 0.35 + vec3(1.0) * 0.04, 1.0); }`,
  }));
  glass.scale.z = 0.3; glass.position.set(0, WIN_Y, WIN_Z); rocket.add(glass);
  const glint = new T.Mesh(new T.TorusGeometry(0.24, 0.025, 6, 16, 1.1), new T.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.8 }));
  glint.position.set(0, WIN_Y, WIN_Z + 0.09); glint.rotation.z = 1.75; rocket.add(glint);
  // the engine: a long flame and a white-hot core, both light
  const flameMat = (hot) => glow({
    side: T.DoubleSide, uniforms: { uTime: time, uHot: { value: hot }, uFade: { value: 1 } },
    vertexShader: `uniform float uTime; varying float vK;
      void main(){
        vec3 p = position; float k = clamp((-1.75 - p.y) / 3.0, 0.0, 1.0);
        float f = 1.0 + 0.14 * sin(uTime * 31.0) + 0.07 * sin(uTime * 47.0 + p.x * 5.0);
        p.y = -1.75 - (-1.75 - p.y) * f; p.x += k * 0.05 * sin(uTime * 23.0 + k * 6.0);
        vK = k; gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
      }`,
    fragmentShader: `uniform float uHot, uFade; varying float vK; void main(){
      float k = vK * (1.0 - uHot * 0.4);
      vec3 c = k < 0.12 ? vec3(1.0) : (k < 0.32 ? vec3(1.0,0.816,0.659) : (k < 0.6 ? vec3(1.0,0.541,0.298) : vec3(0.91,0.318,0.165)));
      gl_FragColor = vec4(c * pow(1.0 - vK, 1.1) * uFade, 1.0);
    }`,
  });
  const flameGeom = (r, len) => { const g = new T.ConeGeometry(r, len, 24, 8, true); g.rotateX(Math.PI); g.translate(0, -1.75 - len / 2, 0); return g; };
  const engine = [new T.Mesh(flameGeom(0.46, 3.0), flameMat(0)), new T.Mesh(flameGeom(0.24, 1.6), flameMat(1))];
  rocket.add(...engine);
  {
    const N = 140, aP = new Float32Array(N), aX = new Float32Array(N), aZ = new Float32Array(N), aS = new Float32Array(N), aT = new Float32Array(N);
    for (let i = 0; i < N; i++) { aP[i] = Math.random(); aX[i] = Math.random() * 2 - 1; aZ[i] = Math.random() * 2 - 1; aS[i] = 0.9 + Math.random() * 1.4; aT[i] = Math.random(); }
    const g = new T.BufferGeometry();
    g.setAttribute('position', new T.BufferAttribute(new Float32Array(N * 3), 3));
    for (const [k, v] of Object.entries({ aP, aX, aZ, aS, aT })) g.setAttribute(k, new T.BufferAttribute(v, 1));
    var sparks = new T.Points(g, glow({
      uniforms: { uTime: time, uPx: { value: 1 }, uFade: { value: 1 } },
      vertexShader: dustColour + `
        attribute float aP, aX, aZ, aS, aT; uniform float uTime, uPx, uFade; varying float vA; varying vec3 vC;
        void main(){
          float L = fract(uTime * aS + aP);
          vec4 mv = modelViewMatrix * vec4(aX * L * 0.9, -2.0 - L * 4.2, aZ * L * 0.9, 1.0);
          vC = mix(vec3(1.0), tint(aT), smoothstep(0.0, 0.4, L));
          vA = uFade * (1.0 - L);
          gl_PointSize = (1.5 + 2.5 * aT) * uPx * (40.0 / -mv.z);
          gl_Position = projectionMatrix * mv;
        }`,
      fragmentShader: dustFrag,
    }));
    sparks.frustumCulled = false; rocket.add(sparks);
  }

  // ---- parallel universes ------------------------------------------------------------------------
  // `parallel` splits Ember's world along a seam of light: one world into two, two into four, four
  // into eight, a world per core, each a universe of its own with an Ember on it. They work; then
  // every world pops at once, its whole space gone in one move, and only the answers come home,
  // landing on one point as one result. The rig is placed in the VIEW, beside the words.
  const rig = new T.Group(); scene.add(rig);
  const LEVEL_R = [1.15, 0.92, 0.74, 0.6];
  // each split moves the two halves apart along one axis: across, then up and down, then across
  const OFFS = [[1.9, 0], [0, 1.25], [1.05, 0]];
  const SPLIT = [[0.08, 0.2], [0.28, 0.36], [0.4, 0.47]];
  // how far each stage reaches from the middle, across and up, with room for the Embers
  const EXT = [[1.25, 1.3], [2.95, 1.05], [2.95, 2.1], [3.65, 2.1]];
  const TINTS = ['#e8512a', '#ff8a4c', '#b4380f', '#ffb27a', '#e8512a', '#ff8a4c', '#b4380f', '#ffb27a'];
  const worldMat = (tint) => new T.ShaderMaterial({
    side: T.DoubleSide, uniforms: { uTint: { value: new T.Color(tint) }, uTime: time },
    vertexShader: `varying vec3 vO; varying vec3 vV; void main(){ vO = position; vV = normalize(normalMatrix * normal); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }`,
    fragmentShader: `uniform vec3 uTint; uniform float uTime; varying vec3 vO; varying vec3 vV;
      void main(){
        if (!gl_FrontFacing) { gl_FragColor = vec4(1.0, 0.95, 0.88, 1.0); return; }    // inside: the seam's light, which glows
        vec3 n = normalize(vO);
        float d = dot(normalize(vV), normalize(vec3(-0.4, 0.55, 0.73)));
        float h = sin(n.x * 5.0 + sin(n.y * 4.0 + uTime * 0.2) * 1.4) * sin(n.z * 4.0 + n.y * 2.0) + 0.3 * sin(n.x * 11.0 + n.z * 9.0 + uTime * 0.1);
        float land = smoothstep(0.1, 0.16, h), coast = exp(-pow((h - 0.13) / 0.045, 2.0));
        vec3 c = mix(vec3(0.165, 0.07, 0.125), uTint, land);
        c = d > 0.55 ? mix(c, vec3(1.0, 0.957, 0.925), 0.3) : (d > -0.1 ? c : c * 0.5);
        float rim = pow(1.0 - abs(normalize(vV).z), 3.0);
        c += vec3(1.0, 0.78, 0.55) * coast * 0.7 + uTint * rim * 0.6;
        gl_FragColor = vec4(c, coast * 0.8);
        #include <colorspace_fragment>
      }`,
  });
  const sphereG = new T.SphereGeometry(1, 32, 20);
  // half spheres, cut across (left, right) and up and down (top, bottom)
  const halfG = [new T.SphereGeometry(1, 24, 20, -Math.PI / 2, Math.PI), new T.SphereGeometry(1, 24, 20, Math.PI / 2, Math.PI), new T.SphereGeometry(1, 24, 16, 0, Math.PI * 2, 0, Math.PI / 2), new T.SphereGeometry(1, 24, 16, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2)];
  const seamMat = () => glow({
    uniforms: { uA: { value: 0 } },
    vertexShader: `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }`,
    fragmentShader: `uniform float uA; varying vec2 vUv; void main(){
      vec2 p = vUv * 2.0 - 1.0;
      float a = exp(-abs(p.x) * 26.0) * (1.0 - p.y * p.y) * 1.4 + exp(-abs(p.x) * 6.0) * (1.0 - abs(p.y)) * 0.35;
      gl_FragColor = vec4(vec3(1.0, 0.9, 0.78) * a * uA, 1.0);
    }`,
  });
  // nodes of the tree: level 0 has one, level 3 has eight; each keeps a world and, if it splits, two halves and a seam
  const nodes = [];
  for (let l = 0; l < 4; l++) for (let i = 0; i < (1 << l); i++) {
    const n = { l, i, world: new T.Mesh(sphereG, worldMat(TINTS[(i * (1 << (3 - l))) % 8])) };
    n.world.add(new T.Mesh(sphereG, inflate('#1d1d1f', 0.035)));
    rig.add(n.world);
    if (l < 3) {
      const ax = l === 1 ? 1 : 0;           // the middle split is up and down
      n.halves = [new T.Mesh(halfG[ax * 2], n.world.material), new T.Mesh(halfG[ax * 2 + 1], n.world.material)];
      n.seam = new T.Mesh(new T.PlaneGeometry(0.7, 3.4), seamMat());
      if (ax) n.seam.rotation.z = Math.PI / 2;
      rig.add(...n.halves, n.seam);
    }
    nodes.push(n);
  }
  // where a node is when the splits have got as far as s[0..2]
  function nodePos(l, i, s, out) {
    out.set(0, 0, 0);
    for (let k = 0; k < l; k++) {
      const bit = (i >> (l - 1 - k)) & 1, sign = bit ? 1 : -1;
      out.x += OFFS[k][0] * sign * s[k]; out.y += OFFS[k][1] * sign * s[k];
    }
    return out;
  }
  const workers = Array.from({ length: 8 }, (_, i) => { const e = makeEmber(i * 1.37); rig.add(e); embers.push(e); return e; });
  const sparkTex = (() => {
    const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d');
    x.fillStyle = EMBER.rim; x.strokeStyle = '#1d1d1f'; x.lineWidth = 5;
    x.beginPath(); for (let i = 0; i < 8; i++) { const r = i % 2 ? 11 : 28, a = i * Math.PI / 4 - Math.PI / 2; x.lineTo(32 + Math.cos(a) * r, 32 + Math.sin(a) * r); } x.closePath(); x.fill(); x.stroke();
    return new T.CanvasTexture(c); })();
  const answers = Array.from({ length: 8 }, () => { const s = new T.Sprite(new T.SpriteMaterial({ map: sparkTex, transparent: true, depthTest: false })); s.renderOrder = 9; s.scale.setScalar(0.5); rig.add(s); return s; });
  const pops = Array.from({ length: 8 }, () => { const m = new T.Mesh(new T.RingGeometry(0.9, 1.0, 40), glow({ uniforms: { uA: { value: 0 } }, vertexShader: `void main(){ gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }`, fragmentShader: `uniform float uA; void main(){ gl_FragColor = vec4(vec3(1.0,0.9,0.8) * uA, 1.0); }` })); rig.add(m); return m; });
  // the glitter each world leaves when it pops
  {
    const N = 8 * 26, aI = new Float32Array(N), aX = new Float32Array(N), aY = new Float32Array(N), aT = new Float32Array(N);
    for (let i = 0; i < N; i++) { aI[i] = Math.floor(i / 26); const a = Math.random() * 6.2832, r = 0.4 + Math.random(); aX[i] = Math.cos(a) * r; aY[i] = Math.sin(a) * r; aT[i] = Math.random(); }
    const g = new T.BufferGeometry();
    g.setAttribute('position', new T.BufferAttribute(new Float32Array(N * 3), 3));
    for (const [k, v] of Object.entries({ aI, aX, aY, aT })) g.setAttribute(k, new T.BufferAttribute(v, 1));
    var burst = new T.Points(g, glow({
      uniforms: { uPop: { value: 0 }, uPx: { value: 1 }, uAt: { value: Array.from({ length: 8 }, () => new T.Vector3()) } },
      vertexShader: dustColour + `
        attribute float aI, aX, aY, aT; uniform float uPop, uPx; uniform vec3 uAt[8]; varying float vA; varying vec3 vC;
        void main(){
          vec3 c = uAt[int(aI)];
          vec4 mv = modelViewMatrix * vec4(c + vec3(aX, aY, 0.2) * (0.5 + uPop * 1.1), 1.0);
          vA = uPop > 0.0 && uPop < 1.0 ? (1.0 - uPop) : 0.0; vC = tint(aT);
          gl_PointSize = (2.0 + 3.0 * aT) * uPx * (40.0 / -mv.z);
          gl_Position = projectionMatrix * mv;
        }`,
      fragmentShader: dustFrag,
    }));
    burst.frustumCulled = false; rig.add(burst);
  }
  const result = new T.Sprite(new T.SpriteMaterial({ map: sparkTex, transparent: true, depthTest: false }));
  result.renderOrder = 10; rig.add(result);

  // ---- the bodies up close: the night strips above comet, BMX and star, and the playground -------
  // Each is a small scene pinned to its strip on the page (the canvas shows only through the strip),
  // facing the camera and scaled to the strip's height, so it stays in place however the camera eases.
  function paint2d(w, h, draw) { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); return new T.CanvasTexture(c); }
  // flat paper: opaque, does not glow, and fades by dithering so it never needs blending
  const flatMat = (map) => new T.ShaderMaterial({
    side: T.DoubleSide, uniforms: { uMap: { value: map }, uFade: { value: 1 }, uTint: { value: new T.Color(1, 1, 1) } },
    vertexShader: `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }`,
    fragmentShader: `uniform sampler2D uMap; uniform float uFade; uniform vec3 uTint; varying vec2 vUv;
      void main(){ vec4 t = texture2D(uMap, vUv);
        float h = fract(sin(dot(floor(gl_FragCoord.xy), vec2(12.9898, 78.233))) * 43758.5453);
        if (t.a < 0.5 || uFade < 0.01) discard;
        gl_FragColor = vec4(t.rgb * uTint, 0.0);
        #include <colorspace_fragment>
      }`,
  });
  // light: a soft disc, a ring that flashes, and a star with spikes
  const discMat = (c) => glow({ uniforms: { uA: { value: 0 }, uC: { value: new T.Color(c) } },
    vertexShader: `varying vec2 vP; void main(){ vP = position.xy; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }`,
    fragmentShader: `uniform float uA; uniform vec3 uC; varying vec2 vP; void main(){ float r = length(vP);
      gl_FragColor = vec4(uC * (exp(-r * 5.0) * 1.2 + exp(-r * 2.0) * 0.3) * (1.0 - smoothstep(0.8, 1.0, r)) * uA, 1.0); }` });
  const ringFlashMat = (c) => glow({ uniforms: { uA: { value: 0 }, uC: { value: new T.Color(c) } },
    vertexShader: `varying vec2 vP; void main(){ vP = uv * 2.0 - 1.0; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }`,
    fragmentShader: `uniform float uA; uniform vec3 uC; varying vec2 vP; void main(){ float r = length(vP);
      gl_FragColor = vec4(uC * exp(-pow((r - 0.75) / 0.08, 2.0)) * uA, 1.0); }` });
  const starMatB = () => glow({ uniforms: { uA: { value: 0 }, uTime: time },
    vertexShader: `varying vec2 vP; void main(){ vP = position.xy; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }`,
    fragmentShader: `uniform float uA, uTime; varying vec2 vP; void main(){
      vec2 p = vP; float r = length(p); vec2 q = abs(p);
      float spikes = exp(-q.y * 40.0) * exp(-q.x * 2.4) + exp(-q.x * 40.0) * exp(-q.y * 2.4);
      vec2 d = abs(vec2(p.x + p.y, p.x - p.y)) * 0.7071;
      spikes += 0.45 * (exp(-d.y * 50.0) * exp(-d.x * 5.0) + exp(-d.x * 50.0) * exp(-d.y * 5.0));
      float core = exp(-r * 14.0) * 2.0 + exp(-r * 4.0) * 0.5;
      vec3 c = vec3(1.0, 0.95, 0.88) * core + vec3(1.0, 0.85, 0.65) * spikes * (0.85 + 0.15 * sin(uTime * 3.0));
      gl_FragColor = vec4(c * uA, 1.0); }` });
  const plane = (w, h, mat) => { const m = new T.Mesh(new T.PlaneGeometry(w, h), mat); m.frustumCulled = false; return m; };
  const page = (x, w, h, lines, title) => {
    x.fillStyle = '#ffffff'; x.strokeStyle = '#1d1d1f'; x.lineWidth = 6;
    x.beginPath(); x.roundRect ? x.roundRect(3, 3, w - 6, h - 6, 8) : x.rect(3, 3, w - 6, h - 6); x.fill(); x.stroke();
    x.fillStyle = '#1d1d1f'; x.font = '700 15px ui-monospace, Menlo, monospace'; x.textBaseline = 'top';
    lines.forEach((l, i) => { x.fillStyle = l.c || '#1d1d1f'; x.font = (l.b ? '700 ' : '500 ') + (l.s || 13) + 'px ' + (l.m ? 'ui-monospace, Menlo, monospace' : 'system-ui, sans-serif'); x.fillText(l.t, 14, 16 + i * (l.g || 20)); });
  };

  // the playground's comet, streaking past
  const streakComet = makeComet({ R: 0.9, len: 20, width: 3.8, dust: 700, frags: 34, glyphs: 30, seed: 2 });
  // the evidence: the comet settled on its orbit round Burxt's sun
  const orbitRig = new T.Group(); scene.add(orbitRig);
  const orbitComet = makeComet({ R: 0.2, len: 6, width: 1.1, dust: 300, frags: 14, glyphs: 14, seed: 3 });
  const ORB = { a: 3.2, b: 2.2, tilt: new T.Euler(0.95, 0, -0.12) };
  ORB.c = Math.sqrt(ORB.a * ORB.a - ORB.b * ORB.b); ORB.e = ORB.c / ORB.a;
  {
    const pts = [];
    for (let i = 0; i <= 160; i++) { const E = i / 160 * Math.PI * 2; pts.push(new T.Vector3(ORB.c + ORB.a * Math.cos(E), ORB.b * Math.sin(E), 0).applyEuler(ORB.tilt)); }
    orbitRig.add(new T.Line(new T.BufferGeometry().setFromPoints(pts), new T.LineBasicMaterial({ color: '#ffd8b8', transparent: true, opacity: 0.45, blending: T.AdditiveBlending, depthWrite: false })));
    orbitRig.add(inked(new T.SphereGeometry(0.42, 32, 20), toon('#ffffff', { view: true, light: '#ffffff', shade: '#ffd0a8' }), 1.04));
    const g = plane(5, 5, discMat('#ffb06e')); g.material.uniforms.uA.value = 1.1; orbitRig.add(g);
    const f = plane(3.4, 3.4, starMatB()); f.material.uniforms.uA.value = 0.9; f.position.z = 0.5; orbitRig.add(f);
  }
  let orbE = 0;

  // star: a document's pages drift together, glow and collapse into a star; when it lights, the app
  // shines out of it and its button is pressed. The misspelled name is a dark speck turned back.
  const birthRig = new T.Group(); scene.add(birthRig);
  const sbmxTex = paint2d(128, 166, (x, w, h) => page(x, w, h, [{ t: ':props:', m: 1, c: '#b4380f' }, { t: 'count: Int', m: 1 }, { t: '# Counter', m: 1, b: 1 }, { t: 'The count', m: 1 }, { t: 'is {{ … }}', m: 1, c: '#b4380f' }, { t: ':button:', m: 1, c: '#b4380f' }, { t: 'increment', m: 1 }]));
  const pagesB = Array.from({ length: 7 }, (_, i) => { const m = plane(0.62, 0.8, flatMat(sbmxTex)); birthRig.add(m); return { m, a: i * 0.9 + 0.3, r: 2.6 + (i % 3) * 0.45 }; });
  const gather = plane(3, 3, discMat('#ffd0a8')); birthRig.add(gather);
  const flash = plane(4, 4, ringFlashMat('#fff4ec')); birthRig.add(flash);
  const newStar = plane(3.2, 3.2, starMatB()); birthRig.add(newStar);
  const appTex = (n) => paint2d(256, 160, (x, w, h) => {
    x.fillStyle = '#ffffff'; x.strokeStyle = '#1d1d1f'; x.lineWidth = 6;
    x.beginPath(); x.roundRect ? x.roundRect(3, 3, w - 6, h - 6, 16) : x.rect(3, 3, w - 6, h - 6); x.fill(); x.stroke();
    x.fillStyle = '#1d1d1f'; x.textBaseline = 'top'; x.font = '700 26px system-ui, sans-serif'; x.fillText('Counter', 20, 18);
    x.font = '500 21px system-ui, sans-serif'; x.fillText('The count is ' + n + '.', 20, 58);
    x.fillStyle = n ? '#b4380f' : '#e8512a'; x.beginPath(); x.roundRect ? x.roundRect(20, 98, 132, 40, 20) : x.rect(20, 98, 132, 40); x.fill();
    x.fillStyle = '#ffffff'; x.font = '600 19px system-ui, sans-serif'; x.fillText('increment', 40, 108);
  });
  const app0 = appTex(0), app1 = appTex(1);
  const app = plane(2.4, 1.5, flatMat(app0)); birthRig.add(app);
  const beam = plane(1, 1, glow({ uniforms: { uA: { value: 0 } },
    vertexShader: `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }`,
    fragmentShader: `uniform float uA; varying vec2 vUv; void main(){ float w = mix(0.08, 0.5, vUv.x); float a = exp(-pow((vUv.y - 0.5) / w, 2.0) * 3.0) * (1.0 - vUv.x * 0.6);
      gl_FragColor = vec4(vec3(1.0, 0.86, 0.7) * a * uA * 0.6, 1.0); }` }));
  birthRig.add(beam);
  const speck = inked(new T.SphereGeometry(0.2, 20, 14), paint('#1d1d1f'), 1.15); birthRig.add(speck);
  const speckTex = paint2d(160, 48, (x) => { x.font = '700 30px ui-monospace, Menlo, monospace'; x.textBaseline = 'middle'; x.fillStyle = '#ffb27a'; x.fillText('cuont', 6, 26); });
  const speckLabel = plane(1.0, 0.3, flatMat(speckTex)); birthRig.add(speckLabel);
  const refuse = plane(1.2, 1.2, ringFlashMat('#ff5a3a')); birthRig.add(refuse);

  // BMX: a planet of pages inside a press ring; clean pages fly out of the ring, and a tornPage one is
  // caught at it and falls back
  const pressRig = new T.Group(); scene.add(pressRig);
  const surfTex = paint2d(512, 256, (x, w, h) => {
    x.fillStyle = '#ffb27a'; x.fillRect(0, 0, w, h);
    for (let r = 0; r < 6; r++) for (let c = 0; c < 16; c++) {
      const px = c * 32 + (r % 2) * 16 + 3, py = r * 43 + 4;
      x.fillStyle = '#fff4ec'; x.fillRect(px, py, 26, 35);
      x.fillStyle = 'rgba(29,29,31,.35)'; for (let k = 0; k < 4; k++) x.fillRect(px + 4, py + 7 + k * 7, k === 0 ? 12 : 18, 2);
    }
  });
  surfTex.wrapS = 1000; // RepeatWrapping
  const surfMat = new T.ShaderMaterial({
    uniforms: { uMap: { value: surfTex } },
    vertexShader: `varying vec2 vUv; varying vec3 vV; void main(){ vUv = uv; vV = normalize(normalMatrix * normal); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }`,
    fragmentShader: `uniform sampler2D uMap; varying vec2 vUv; varying vec3 vV; void main(){
      vec3 t = texture2D(uMap, vUv * vec2(2.0, 1.0)).rgb; float d = dot(normalize(vV), normalize(vec3(-0.4, 0.55, 0.73)));
      vec3 c = d > 0.55 ? mix(t, vec3(1.0), 0.15) : (d > -0.05 ? t * 0.9 : t * vec3(0.42, 0.3, 0.36));
      gl_FragColor = vec4(c, 0.0);
      #include <colorspace_fragment>
    }`,
  });
  const pressPlanet = inkedBy(new T.SphereGeometry(1.35, 48, 32), surfMat, 0.045); pressRig.add(pressPlanet);
  const RING_R = 2.35, RING_TILT = new T.Euler(1.25, 0, 0.14);
  const pressRing = new T.Group(); pressRing.rotation.copy(RING_TILT); pressRig.add(pressRing);
  pressRing.add(inkedBy(new T.TorusGeometry(RING_R, 0.12, 12, 96), toon('#e8512a', { view: true, light: '#ff8a4c', shade: '#b4380f' }), 0.03));
  pressRing.add(new T.Mesh(new T.TorusGeometry(RING_R, 0.035, 6, 96), glow({ vertexShader: `void main(){ gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }`, fragmentShader: `void main(){ gl_FragColor = vec4(1.0, 0.85, 0.7, 1.0); }` })));
  const htmlTex = paint2d(128, 166, (x, w, h) => page(x, w, h, [{ t: 'Receipt', b: 1, s: 17, g: 26 }, { t: '#1042', b: 1, s: 17, g: 30 }, { t: 'Thank you,', s: 13 }, { t: 'Ada. Your', s: 13 }, { t: 'total is', s: 13 }, { t: '£52.75.', s: 13, b: 1 }]));
  const tornTex = paint2d(128, 166, (x, w, h) => {
    x.save(); x.beginPath(); x.moveTo(3, 40);
    for (let i = 0; i <= 8; i++) x.lineTo(3 + i * (w - 6) / 8, i % 2 ? 22 : 44);
    x.lineTo(w - 3, h - 3); x.lineTo(3, h - 3); x.closePath(); x.fillStyle = '#ffffff'; x.fill(); x.lineWidth = 6; x.strokeStyle = '#1d1d1f'; x.stroke(); x.clip();
    x.fillStyle = '#1d1d1f'; x.font = '500 13px ui-monospace, Menlo, monospace'; x.fillText('Dear', 14, 70);
    x.fillStyle = 'rgba(232,81,42,.25)'; x.fillRect(10, 80, 112, 24); x.fillStyle = '#b4380f'; x.font = '700 13px ui-monospace, Menlo, monospace'; x.fillText('{{ customer', 14, 97);
    x.restore();
  });
  const outPages = Array.from({ length: 6 }, (_, i) => { const m = plane(0.5, 0.65, flatMat(htmlTex)); pressRig.add(m); return { m, th: i * 1.05 + 0.4, ph: i / 6 }; });
  const tornPage = plane(0.55, 0.72, flatMat(tornTex)); pressRig.add(tornPage);
  const stop = plane(1.3, 1.3, ringFlashMat('#ff5a3a')); pressRig.add(stop);
  const stopTex = paint2d(64, 64, (x) => { x.fillStyle = '#b4380f'; x.beginPath(); x.arc(32, 32, 26, 0, 7); x.fill(); x.strokeStyle = '#fff4ec'; x.lineWidth = 5; x.stroke();
    x.strokeStyle = '#ffffff'; x.lineWidth = 7; x.beginPath(); x.moveTo(22, 22); x.lineTo(42, 42); x.moveTo(42, 22); x.lineTo(22, 42); x.stroke(); });
  const stopMark = plane(0.4, 0.4, flatMat(stopTex)); pressRig.add(stopMark);

  // ---- pinning a scene to its strip --------------------------------------------------------------
  const skyEls = { comet: document.querySelector('.sky-comet'), press: document.querySelector('.sky-bmx'), birth: document.querySelector('.sky-star'), streak: document.querySelector('.sky-streak') };
  const camF = new T.Vector3(), camX = new T.Vector3(), camY = new T.Vector3();
  // place `rig` at (ax, ay) of the element's box, `D` ahead of the camera, so that `worldH` units
  // fill the box's height (and `worldW` its width); false when the box is off screen
  function pinTo(el, rig, D, worldH, worldW, ax, ay) {
    if (!el) { rig.visible = false; return false; }
    const r = el.getBoundingClientRect();
    if (r.bottom < 0 || r.top > H || r.height < 1) { rig.visible = false; return false; }
    camX.setFromMatrixColumn(camera.matrixWorld, 0); camY.setFromMatrixColumn(camera.matrixWorld, 1); camF.setFromMatrixColumn(camera.matrixWorld, 2).negate();
    const hh = Math.tan(camera.fov * Math.PI / 360) * D, ww = hh * camera.aspect;
    const nx = (r.left + r.width * ax) / W * 2 - 1, ny = 1 - (r.top + r.height * ay) / H * 2;
    rig.position.copy(camera.position).addScaledVector(camF, D).addScaledVector(camX, nx * ww).addScaledVector(camY, ny * hh);
    rig.quaternion.copy(camera.quaternion);
    rig.scale.setScalar(Math.min(r.height / H * 2 * hh / worldH, r.width / W * 2 * ww / worldW));
    rig.visible = true;
    return true;
  }
  const head = new T.Vector3(), dirV = new T.Vector3(), bendV = new T.Vector3(), sunW = new T.Vector3(), prevHead = new T.Vector3();
  const lerp = (a, b, x) => a + (b - a) * x;
  const skyScene = new Map([[skyEls.comet, 'comet'], [skyEls.press, 'press'], [skyEls.birth, 'birth'], [skyEls.streak, 'streak']]);
  function animateSkies(t, dt, act) {
    // until the camera has arrived at a strip's pose it may be passing the sun or Black Hole, so the
    // strip keeps its own night over the canvas and lifts it only then
    for (const [el, name] of skyScene) if (el) el.classList.toggle('is-live', !!act && act.name === name && camera.position.distanceTo(wantPos) < 3);
    // the playground: the comet streaks across the top of the section, its tail away from the sun
    const streakRig = streakDummy;
    if (pinTo(skyEls.streak, streakRig, 15, 9, 40, narrow() ? 0.82 : 0.66, narrow() ? 0.62 : 0.6)) {
      streakRig.updateMatrixWorld();
      head.copy(streakRig.position);
      dirV.copy(head).normalize();                              // away from the sun, at the origin
      bendV.copy(up).cross(dirV).multiplyScalar(-0.12);
      streakComet.set(head, dirV, bendV, 1, streakRig.scale.x);
    } else streakComet.set(head, dirV, bendV, 0);

    // the evidence: on its orbit, its tail always pointing away from this sun
    if (pinTo(skyEls.comet, orbitRig, 14, 3.6, 13, narrow() ? 0.24 : 0.2, 0.5)) {
      orbE += dt * 0.55 / (1 - ORB.e * Math.cos(orbE));          // faster near the sun, as Kepler says
      orbitRig.updateMatrixWorld();
      head.set(ORB.c + ORB.a * Math.cos(orbE), ORB.b * Math.sin(orbE), 0).applyEuler(ORB.tilt);
      prevHead.set(ORB.c + ORB.a * Math.cos(orbE - 0.05), ORB.b * Math.sin(orbE - 0.05), 0).applyEuler(ORB.tilt);
      orbitRig.localToWorld(head); orbitRig.localToWorld(prevHead); sunW.setFromMatrixPosition(orbitRig.matrixWorld);
      dirV.copy(head).sub(sunW).normalize();
      bendV.copy(prevHead).sub(head).normalize().multiplyScalar(0.35);   // the dust tail lags behind the motion
      orbitComet.set(head, dirV, bendV, 1, orbitRig.scale.x);
    } else orbitComet.set(head, dirV, bendV, 0);

    // star: born from the document, every 8 seconds
    if (pinTo(skyEls.birth, birthRig, 14, 1.9, 8.6, 0.56, 0.5)) {
      const c = (t % 8) / 8, ease = (x) => x * x * (3 - 2 * x), cl = (x) => Math.min(1, Math.max(0, x));
      for (let i = 0; i < pagesB.length; i++) {
        const P = pagesB[i], L = cl((c - i * 0.02) / 0.34), r = P.r * Math.pow(1 - L, 1.3) + 0.05, a = P.a + L * 3.6;
        P.m.position.set(Math.cos(a) * r * 1.35 - 0.8, Math.sin(a) * r * 0.62, 0.1 * i);
        P.m.rotation.z = a * 0.7; P.m.scale.setScalar(1 - 0.85 * L);
        P.m.material.uniforms.uTint.value.setScalar(1 + 1.6 * L);
        P.m.visible = c < 0.38;
      }
      gather.position.set(-0.8, 0, 0.4); gather.material.uniforms.uA.value = c < 0.42 ? cl((c - 0.15) / 0.25) * 1.2 : 0;
      const f = cl((c - 0.38) / 0.1); flash.position.set(-0.8, 0, 0.5); flash.scale.setScalar(0.4 + f * 1.6); flash.material.uniforms.uA.value = f > 0 && f < 1 ? (1 - f) * 0.55 : 0;
      const lit = c > 0.4 ? cl((c - 0.4) / 0.06) * (1 - cl((c - 0.94) / 0.06)) : 0;
      newStar.position.set(-0.8, 0, 0.45); newStar.scale.setScalar(0.6 + 0.4 * lit); newStar.material.uniforms.uA.value = lit * 0.95;
      const out = ease(cl((c - 0.48) / 0.12)), gone = 1 - cl((c - 0.94) / 0.06);
      app.position.set(lerp(-0.8, 1.9, out), lerp(0, 0.15, out), 0.7); app.scale.setScalar((0.2 + 0.8 * out) * gone);
      app.material.uniforms.uFade.value = out * gone; app.visible = out > 0.01;
      app.material.uniforms.uMap.value = c > 0.72 ? app1 : app0;
      beam.position.set((lerp(-0.8, 1.9, out) - 1.2 * out - 0.8) / 2, 0.07, 0.25); beam.scale.set(Math.max(0.01, out * 1.5), 1.1, 1);
      beam.material.uniforms.uA.value = out * gone * (c > 0.72 && c < 0.76 ? 1.8 : 1);
      // the speck: in with the pages, turned back at the edge with a flash, and left dark
      const sIn = ease(cl(c / 0.3)), sBack = ease(cl((c - 0.3) / 0.12));
      speck.position.set(lerp(-3.9, -2.2, sIn) - sBack * 0.9, lerp(-0.9, -0.45, sIn) - sBack * 0.25, 0.3);
      speckLabel.position.copy(speck.position).add(new T.Vector3(0, -0.42, 0));
      const rf = cl((c - 0.3) / 0.1); refuse.position.copy(speck.position); refuse.scale.setScalar(0.5 + rf); refuse.material.uniforms.uA.value = rf > 0 && rf < 1 ? (1 - rf) * 1.4 : 0;
    }

    // BMX: pages printed outward through the ring; a tornPage one caught and dropped, every 5 seconds
    if (pinTo(skyEls.press, pressRig, 14, 4.2, 11, 0.5, 0.5)) {
      pressPlanet.rotation.y += dt * 0.15;
      for (const P of outPages) {
        const L = (t / 3 + P.ph) % 1, r = RING_R + L * 2.6;
        P.m.position.set(Math.cos(P.th) * r, Math.sin(P.th) * r, 0).applyEuler(RING_TILT);
        P.m.rotation.z = P.th + L * 2; P.m.scale.setScalar(0.6 + 0.5 * Math.min(1, L * 4));
        P.m.scale.multiplyScalar(1 - Math.max(0, (L - 0.75) / 0.25));
        P.m.visible = P.m.position.z > -0.4 || Math.hypot(P.m.position.x, P.m.position.y) > 1.5;   // not through the planet
      }
      const c = (t % 5) / 5, cl = (x) => Math.min(1, Math.max(0, x));
      const th = -0.35, outL = cl(c / 0.32), back = cl((c - 0.55) / 0.3);
      const r = c < 0.55 ? lerp(1.35, RING_R, outL * outL * (3 - 2 * outL)) + (c > 0.32 ? Math.sin(t * 40) * 0.03 : 0) : lerp(RING_R, 1.2, back);
      tornPage.position.set(Math.cos(th) * r, Math.sin(th) * r, 0).applyEuler(RING_TILT); tornPage.position.z += 0.35;
      tornPage.rotation.z = -0.3 + back * 2; tornPage.scale.setScalar(1 - 0.7 * back); tornPage.visible = c < 0.86;
      const sf = cl((c - 0.32) / 0.14);
      stop.position.copy(tornPage.position); stop.scale.setScalar(0.5 + sf); stop.material.uniforms.uA.value = sf > 0 && sf < 1 ? (1 - sf) * 1.5 : 0;
      stopMark.position.copy(tornPage.position).add(new T.Vector3(0.3, 0.38, 0.1)); stopMark.visible = c > 0.32 && c < 0.6;
    }
  }
  const streakDummy = new T.Group(); scene.add(streakDummy);

  // ---- the orrery's foreground: two large bodies drifting past close to the camera ---------------
  // Unnamed rocks of the system, dark on the side away from Burxt's sun, so the system behind them
  // has depth; they carry no label because they stand for nothing on the page.
  const fore = [
    { m: inked(new T.SphereGeometry(1, 48, 32), planet('#ff8a4c', { cut: 0.12, hi: 0.6 }), 1.02), x: 0.8, y: -0.78, D: 11, R: 2.4, ph: 0 },
    { m: inked(new T.SphereGeometry(1, 32, 20), planet('#ffb27a'), 1.03), x: -0.9, y: 0.8, D: 15, R: 1.0, ph: 2 },
  ];
  fore.forEach((f) => scene.add(f.m));
  let foreK = 0;
  function animateFore(t, dt, act) {
    foreK += (((act && act.name === 'orrery') ? 1 : 0) - foreK) * (1 - Math.exp(-dt * 2.5));
    camX.setFromMatrixColumn(camera.matrixWorld, 0); camY.setFromMatrixColumn(camera.matrixWorld, 1); camF.setFromMatrixColumn(camera.matrixWorld, 2).negate();
    for (const f of fore) {
      f.m.visible = foreK > 0.01;
      if (!f.m.visible) continue;
      const hh = Math.tan(camera.fov * Math.PI / 360) * f.D, ww = hh * camera.aspect;
      const x = f.x + 0.04 * Math.sin(t * 0.12 + f.ph), y = f.y + 0.02 * Math.cos(t * 0.1 + f.ph);
      f.m.position.copy(camera.position).addScaledVector(camF, f.D).addScaledVector(camX, x * ww).addScaledVector(camY, y * hh);
      f.m.scale.setScalar(f.R * (narrow() ? 0.6 : 1) * foreK);
      f.m.rotation.y += dt * 0.05;
    }
  }

  // ---- the last passes: lensing, glow, rays from the sun, grain and a boiling line ---------------
  // the scene is drawn with headroom above white where the device allows it (WebGL2), so light that
  // adds up past white keeps its colour and is brought back by a tone curve, not clipped to white
  const rt = new T.WebGLRenderTarget(2, 2, { samples: 0, type: renderer.capabilities.isWebGL2 ? T.HalfFloatType : T.UnsignedByteType });
  const rtA = new T.WebGLRenderTarget(2, 2), rtB = new T.WebGLRenderTarget(2, 2);
  const quadVert = `varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }`;
  const pass = (frag, uniforms) => new T.ShaderMaterial({ depthTest: false, depthWrite: false, uniforms, vertexShader: quadVert, fragmentShader: frag });
  // what is bright enough to glow: by how light it is, so white and peach glow and the night does not
  // what glows: only light (written with the glow mask in alpha), and of that, what is bright
  const brightMat = pass(`uniform sampler2D tIn; varying vec2 vUv; void main(){
      vec4 s = texture2D(tIn, vUv); float l = dot(s.rgb, vec3(0.3, 0.55, 0.15));
      gl_FragColor = vec4(min(s.rgb, vec3(1.2)) * clamp(s.a, 0.0, 1.0) * smoothstep(0.45, 1.0, l), 1.0); }`, { tIn: { value: null } });
  const blurMat = pass(`uniform sampler2D tIn; uniform vec2 uDir; varying vec2 vUv; void main(){
      vec3 s = texture2D(tIn, vUv).rgb * 0.227;
      s += (texture2D(tIn, vUv + uDir * 1.38).rgb + texture2D(tIn, vUv - uDir * 1.38).rgb) * 0.316;
      s += (texture2D(tIn, vUv + uDir * 3.23).rgb + texture2D(tIn, vUv - uDir * 3.23).rgb) * 0.070;
      gl_FragColor = vec4(s, 1.0); }`, { tIn: { value: null }, uDir: { value: new T.Vector2() } });
  const postMat = pass(`
      uniform sampler2D tScene, tBloom; uniform vec3 uHole, uSun; uniform float uAspect, uTime, uBloom, uRays; uniform vec2 uRes; varying vec2 vUv;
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
          float bend = R * R * 0.3 / r;
          uv += normalize(d) / vec2(uAspect, 1.0) * bend * smoothstep(R * 8.0, R, r);
        }
        vec3 c = texture2D(tScene, uv).rgb;
        c += min(texture2D(tBloom, uv).rgb, vec3(0.9)) * uBloom;
        // rays: the glow smeared outwards from the sun, along lines through it
        if (uRays > 0.0 && uSun.z > 0.0) {
          vec2 dir = (uSun.xy - vUv) / 28.0; vec3 acc = vec3(0.0); vec2 p = vUv;
          for (int i = 0; i < 28; i++) { acc += texture2D(tBloom, p).rgb * (1.0 - float(i) / 28.0); p += dir; }
          c += acc / 28.0 * uRays;
        }
        // the tone curve: above 0.8 the brightest channel rolls off towards 1 and the others are
        // scaled with it, so an over-bright orange stays orange instead of turning white
        float m = max(c.r, max(c.g, c.b));
        if (m > 0.8) c *= (0.8 + 0.2 * (1.0 - exp(-(m - 0.8) / 0.2))) / m;
        // paper grain, multiplied in, and a soft vignette
        float g = h(floor(vUv * uRes / 1.5));
        c *= 0.93 + 0.07 * g;
        vec2 v = vUv - 0.5; c *= 1.0 - dot(v, v) * 0.45;
        gl_FragColor = vec4(min(c, vec3(1.0)), 1.0);
      }`, { tScene: { value: rt.texture }, tBloom: { value: rtA.texture }, uHole: { value: new T.Vector3(-9, -9, 0) }, uSun: { value: new T.Vector3() }, uAspect: { value: 1 }, uTime: time, uRes: { value: new T.Vector2(1, 1) }, uBloom: { value: 0.75 }, uRays: { value: 0 } });
  const quad = new T.Mesh(new T.PlaneGeometry(2, 2), postMat);
  const postScene = new T.Scene(); postScene.add(quad);
  const postCam = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  function run(mat, target) { quad.material = mat; renderer.setRenderTarget(target); renderer.render(postScene, postCam); }

  // ---- sizing ---------------------------------------------------------------------------------
  let W = 1, H = 1;
  const pointMats = [starMat, ringDust.material, infall.material, sparks.material, burst.material, ...extraPoints];
  function resize() {
    W = innerWidth; H = innerHeight;
    let dpr = Math.min(devicePixelRatio || 1, 2);
    if (W * H * dpr * dpr > 3.2e6) dpr = Math.max(1, Math.sqrt(3.2e6 / (W * H)));
    renderer.setPixelRatio(dpr); renderer.setSize(W, H, false);
    rt.setSize(Math.round(W * dpr), Math.round(H * dpr));
    rtA.setSize(Math.max(2, Math.round(W * dpr / 4)), Math.max(2, Math.round(H * dpr / 4)));
    rtB.setSize(rtA.width, rtA.height);
    camera.aspect = W / H; camera.updateProjectionMatrix();
    postMat.uniforms.uAspect.value = W / H;
    postMat.uniforms.uRes.value.set(W * dpr, H * dpr);
    for (const m of pointMats) m.uniforms.uPx.value = dpr;
  }
  resize(); addEventListener('resize', resize);

  // ---- where everything is at a given moment --------------------------------------------------
  const orrery = document.querySelector('.orrery');
  const labels = {
    bh: document.querySelector('.body.bh .arm > a'), bmx: document.querySelector('.body.bmx .arm > a'),
    star: document.querySelector('.body.star .arm > a'), comet: document.querySelector('.body.comet .arm > a'),
  };
  let orbitClock = 0;
  const cometDir = new T.Vector3(), cometBend = new T.Vector3();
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
    // a comet's tail points away from the sun, and its dust tail lags behind its motion
    cometDir.copy(cometG.position).normalize();
    cometBend.set(0, 1, 0).cross(cometDir).multiplyScalar(0.18);
    orreryComet.set(cometG.position, cometDir, cometBend, 1, 1);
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
  const UNI_AT = new T.Vector3(-34, 8, 24);
  const pose = {
    flight(p) { wantPos.set(-60 + p * 40, 10, 70); wantLook.set(wantPos.x + 12, 9, 0); },
    hole(p) { frame(bodies.bh.obj.position, 13 - p * 1.5, -2.1, 0.05, p); },
    bits(p) { frame(bodies.bh.obj.position, 16, -1, -0.12, 1 + p); },
    universes(p) { frame(UNI_AT, 13, -0.55, 0.05, p); },
    orrery(p) {
      // the system sits in the right-hand column, beside the words; on a phone, under them
      wantPos.set(0, 34 + p * 3, 52 - p * 3);
      if (narrow()) { wantPos.multiplyScalar(1.45); wantLook.set(0, 9, 0); } else wantLook.set(-12, -1, 0);
    },
    reveal(p) { frame(bodies.bh.obj.position, 12 - p * 2, 1.0, 0.1, p); },
    customs(p) { frame(bodies.bh.obj.position, 26, 1.0, 0.6, p); },
    fixed(p) { frame(bodies.bh.obj.position, 20, 1.25, 0.3, p); },
    recipe(p) { frame(bodies.bh.obj.position, 18, 1.25, 0.0, p * 0.5); },
    better(p) { frame(bodies.bh.obj.position, 20, 1.25, 0.35, 0.5 + p); },
    trust(p) { frame(bodies.bh.obj.position, 18, 1.25, -0.1, 1.5 + p); },
    // the bodies up close: deep space beyond the system, with the sun off to the right, so a comet
    // pinned here has its tail streaming up and to the left
    streak(p) { wantPos.set(-26, 9 + p * 2, 6); wantLook.set(-26, 8.5 + p * 2, -10); },
    comet(p) { wantPos.set(-30, 10, 10 - p * 4); wantLook.set(-30, 9, -10); },
    press(p) { wantPos.set(-34, 6 + p * 3, 2); wantLook.set(-36, 5, -12); },
    birth(p) { wantPos.set(-30, 12 - p * 3, -4); wantLook.set(-26, 12, -18); },
    sizes(p) { frame(bodies.bh.obj.position, 21 + p * 2, 1.25, 0.25, 2 + p); },
  };
  // where the rocket sits in the view in each scene: across and up (as fractions of the half-view),
  // how far away, which way its nose points on screen, how far its window turns to us, its size, and
  // where Ember looks
  const ROCKET = {
    streak: { wide: [0.86, 0.72, 9, -2.0, 0.3, 0.2, -0.8, 0.8], phone: [0.88, 0.85, 9, -2.0, 0.3, 0.14, -0.8, 0.8] },
    flight: { wide: [-0.5, -0.05, 9, -1.0, -0.25, 1.35, 1, 0.2], phone: [0, 0.25, 9, -1.0, -0.25, 0.8, 1, 0.2] },
    hole: { wide: [-0.16, -0.58, 7, 0.75, 0.35, 0.42, -0.6, 0.8], phone: [0.62, 0.62, 8, 0.5, 0.35, 0.28, 0.2, 1] },
    reveal: { wide: [0.72, -0.42, 4.2, -0.3, 0, 0.7, -1, 0.9], phone: [0.55, 0.3, 6, -0.3, 0, 0.32, -1, 0.9] },
  };
  const rk = [0, 0, 9, 0, 0, 0, 0, 0];
  let rkShown = 0;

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

  // ---- motion ---------------------------------------------------------------------------------
  const M = new T.Matrix4(), Q = new T.Quaternion(), S = new T.Vector3(), P = new T.Vector3(), E = new T.Euler();
  const fwd = new T.Vector3(), camR = new T.Vector3(), camU = new T.Vector3();
  let fadeIn = 0, fadeOut = 0, fadeFly = 0, fadeUni = 0, fadeFall = 0;
  const ease = (x) => x * x * (3 - 2 * x), clamp01 = (x) => Math.min(1, Math.max(0, x));
  const sArr = [0, 0, 0];
  function animateParts(name, t, dt) {
    const near = (k) => (name === k ? 1 : 0);
    const k = 1 - Math.exp(-dt * 3);
    fadeIn += ((near('hole') || near('recipe') || near('reveal')) - fadeIn) * k;
    fadeOut += ((near('bits') || near('trust')) - fadeOut) * k;
    fadeFly += (near('flight') - fadeFly) * k;
    fadeUni += (near('universes') - fadeUni) * k;
    fadeFall += ((['hole', 'reveal', 'customs', 'fixed', 'recipe', 'better', 'sizes'].includes(name) ? 1 : 0) - fadeFall) * k;
    const hole = bodies.bh.obj.position;
    const DF = disk.matrixWorld;

    // sheets and bits: into the disk's spiral, or out of the far side
    sheetMat.uniforms.uFade.value = Math.max(fadeIn, fadeOut);
    bitMat.uniforms.uFade.value = Math.max(fadeIn, fadeOut);
    const n = Math.max(SHEETS, BITS);
    for (let i = 0; i < n; i++) {
      const sd = seeds[i];
      const life = (t * 0.12 + sd.s) % 1;
      if (fadeIn >= fadeOut) {
        const r = 1.2 + sd.r * Math.pow(1 - life, 1.4);
        const a = sd.a + life * 9.0;
        P.set(Math.cos(a) * r, Math.sin(a) * r, sd.y * (1 - life) * 0.25).applyMatrix4(DF);
        S.setScalar(Math.max(0.02, 1 - life * 0.95));
      } else {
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

    // the dust, the rocks and the torn planet, falling in
    infall.material.uniforms.uFrame.value.copy(DF);
    infall.material.uniforms.uFade.value = fadeFall; infall.visible = fadeFall > 0.01;
    const pa = t * PLANET_SPEED;
    torn.position.set(Math.cos(pa) * PLANET_R, Math.sin(pa) * PLANET_R, 0).applyMatrix4(DF);
    torn.visible = fadeFall > 0.01; torn.scale.setScalar(fadeFall);
    for (const r of rocks) {
      const life = (t * r.s + r.a) % 1, rr = 1.3 + r.r * Math.pow(1 - life, 1.5), a = r.a * 3 + life * 6;
      r.m.position.set(Math.cos(a) * rr, Math.sin(a) * rr, 0.1).applyMatrix4(DF);
      r.m.rotation.set(t + r.a, t * 0.7, 0); r.m.visible = fadeFall > 0.01; r.m.scale.setScalar(fadeFall * (1 - life * 0.7));
    }

    // the rocket: placed in the view, eased from one scene's place to the next
    camR.setFromMatrixColumn(camera.matrixWorld, 0); camU.setFromMatrixColumn(camera.matrixWorld, 1); fwd.setFromMatrixColumn(camera.matrixWorld, 2).negate();
    const spec = ROCKET[name];
    const want = spec ? (narrow() ? spec.phone : spec.wide) : null;
    if (want && name === 'streak' && skyEls.streak) {
      // beside the comet in its strip: pinned to the strip, not eased, so it scrolls with it
      const r = skyEls.streak.getBoundingClientRect();
      for (let j = 0; j < 8; j++) rk[j] = want[j];
      rk[0] = (r.left + r.width * want[0]) / W * 2 - 1; rk[1] = 1 - (r.top + r.height * want[1]) / H * 2;
    } else if (want) for (let j = 0; j < 8; j++) rk[j] += (want[j] - rk[j]) * (1 - Math.exp(-dt * 2.5));
    rkShown += ((want ? 1 : 0) - rkShown) * (want ? k : 1 - Math.exp(-dt * 8));
    rocket.visible = rkShown > 0.01;
    if (rocket.visible) {
      const hh = Math.tan(camera.fov * Math.PI / 360) * rk[2], ww = hh * camera.aspect;
      const bob = Math.sin(t * 3) * 0.08 * hh * 0.1;
      rocket.position.copy(camera.position).addScaledVector(fwd, rk[2]).addScaledVector(camR, rk[0] * ww).addScaledVector(camU, rk[1] * hh + bob);
      rocket.quaternion.copy(camera.quaternion); rocket.rotateZ(rk[3] + Math.sin(t * 2.1) * 0.03); rocket.rotateY(rk[4]);
      rocket.scale.setScalar(rk[5] * (0.3 + 0.7 * rkShown));
      pilot.userData.look(rk[6], rk[7]);
      const burn = 0.35 + 0.65 * Math.max(fadeFly, 0.4);
      for (const e of engine) e.material.uniforms.uFade.value = burn;
      sparks.material.uniforms.uFade.value = burn;
    }
    starMat.uniforms.uSpeed.value = fadeFly * 0.85;

    // the universes: one world splits, and splits, and splits; they work; they pop; the answers come home
    rig.visible = fadeUni > 0.01;
    if (rig.visible) {
      // the rig sits in the view: a fixed distance ahead, centred in the space left of the words (or
      // above them on a phone), and scaled so the whole tree fits, even while the camera eases in
      const D = 13, hh = Math.tan(camera.fov * Math.PI / 360) * D, ww = hh * camera.aspect;
      let fx, fy, aw, ah;
      if (narrow()) { fx = 0; fy = 0.56; aw = ww - 0.25; ah = hh * 0.42 - 0.2; }
      else { const left = -ww + 0.5, rightEdge = -0.12 * ww; fx = (left + rightEdge) / 2 / ww; fy = 0; aw = (rightEdge - left) / 2; ah = hh - 0.7; }
      const cyc = (t % 9) / 9;
      for (let j = 0; j < 3; j++) sArr[j] = ease(clamp01((cyc - SPLIT[j][0]) / (SPLIT[j][1] - SPLIT[j][0])));
      // big while it is one world (its height four tenths of the view), then pulling back as it
      // splits, so each stage fills the space it has
      const stageFit = (l) => Math.min(aw / EXT[l][0], ah / EXT[l][1], l === 0 ? 0.4 * hh / LEVEL_R[0] : 9);
      let fit = stageFit(0);
      for (let j = 0; j < 3; j++) fit += (stageFit(j + 1) - fit) * sArr[j];
      rig.position.copy(camera.position).addScaledVector(fwd, D).addScaledVector(camR, fx * ww).addScaledVector(camU, fy * hh);
      rig.quaternion.copy(camera.quaternion);
      rig.scale.setScalar(fit * (0.6 + 0.4 * fadeUni));
      const popped = cyc > 0.66, popK = clamp01((cyc - 0.66) / 0.08);
      const home = ease(clamp01((cyc - 0.68) / 0.18));
      for (const nd of nodes) {
        const born = nd.l === 0 ? 1 : sArr[nd.l - 1] >= 1 ? 1 : 0;           // shown once its parent's split is complete
        const splitting = nd.l < 3 ? sArr[nd.l] : 0;
        nodePos(nd.l, nd.i, sArr, P);
        const r = LEVEL_R[nd.l];
        nd.world.position.copy(P); nd.world.scale.setScalar(r);
        nd.world.visible = !popped && born > 0 && splitting <= 0 && !(nd.l === 0 && cyc > 0.96);
        if (nd.halves) {
          const live = born > 0 && splitting > 0 && splitting < 1 && !popped;
          const off = OFFS[nd.l], rr = r + (LEVEL_R[nd.l + 1] - r) * splitting;
          nd.halves[0].visible = nd.halves[1].visible = live;
          nd.halves[0].position.set(P.x - off[0] * splitting, P.y - off[1] * splitting, 0);
          nd.halves[1].position.set(P.x + off[0] * splitting, P.y + off[1] * splitting, 0);
          nd.halves[0].scale.setScalar(rr); nd.halves[1].scale.setScalar(rr);
          // the seam: it glows on the whole world just before the split, then blazes as it opens
          const pre = clamp01((cyc - (SPLIT[nd.l][0] - 0.05)) / 0.05);
          const a = born > 0 && !popped ? (splitting < 1 ? pre * (1 - splitting * 0.85) : 0) : 0;
          nd.seam.position.set(P.x, P.y, r * 0.2); nd.seam.scale.setScalar(r * (1 + splitting * 0.6));
          nd.seam.material.uniforms.uA.value = a * 1.3; nd.seam.visible = a > 0.01;
        }
      }
      // the Embers: exactly one on each world, centred on it; while a world splits, one on each half
      const lvl = sArr[2] >= 1 ? 3 : sArr[1] >= 1 ? 2 : sArr[0] >= 1 ? 1 : 0;
      const splitting = lvl < 3 && sArr[lvl] > 0;
      const dl = splitting ? lvl + 1 : lvl, per = 1 << (3 - dl);
      const r = splitting ? LEVEL_R[lvl] + (LEVEL_R[lvl + 1] - LEVEL_R[lvl]) * sArr[lvl] : LEVEL_R[lvl];
      for (let i = 0; i < 8; i++) {
        const w = workers[i], g = Math.floor(i / per), work = cyc > 0.47;
        w.visible = !popped && i % per === 0;
        if (!w.visible) continue;
        nodePos(dl, g, sArr, P);
        w.position.set(P.x, P.y - r * 0.12 + (work ? Math.sin(t * 6 + g) * 0.04 : 0), r * 1.02);
        w.rotation.set(0, dl < 3 ? 0 : -0.25 + (g % 3) * 0.25, work ? Math.sin(t * 3 + g) * 0.12 : 0);
        w.scale.setScalar(r * 0.5);
        w.userData.look(dl < 3 ? 0.3 : (g % 4) / 1.5 - 1, -0.3);
      }
      // the pop, the glitter, and the answers home
      for (let i = 0; i < 8; i++) {
        nodePos(3, i, sArr, P);
        burst.material.uniforms.uAt.value[i].copy(P);
        pops[i].position.set(P.x, P.y, 0.3); pops[i].scale.setScalar(LEVEL_R[3] * (1 + popK * 0.7));
        pops[i].material.uniforms.uA.value = popK > 0 && popK < 1 ? 1 - popK : 0; pops[i].visible = popK > 0 && popK < 1;
        const s = answers[i];
        s.position.set(P.x * (1 - home), P.y * (1 - home) + Math.sin(home * Math.PI) * 0.9, 0.5);
        s.material.opacity = cyc > 0.67 && home < 1 ? 1 : 0; s.material.rotation = t * 2; s.visible = s.material.opacity > 0;
      }
      burst.material.uniforms.uPop.value = popK;
      const landed = cyc > 0.86 ? ease(clamp01((cyc - 0.86) / 0.05)) * (1 - clamp01((cyc - 0.97) / 0.03)) : 0;
      result.position.set(0, 0, 0.6); result.scale.setScalar(0.5 + 0.7 * landed);
      result.material.opacity = landed; result.material.rotation = -t; result.visible = landed > 0.01;
    }
  }

  // ---- the frame loop -------------------------------------------------------------------------
  const clock = new T.Clock();
  let running = false, raf = 0, onScreen = new Set(), t = 0;
  const hp = new T.Vector3();
  let rays = 0;
  function render() {
    raf = 0;
    if (!running) return;
    const dt = Math.min(0.05, clock.getDelta());
    t += dt; time.value = t;
    placeBodies(dt);
    const act = activeScene();
    if (act && pose[act.name]) pose[act.name](act.p);
    const k = 1 - Math.exp(-dt * 2.2);
    camera.position.lerp(wantPos, k);
    curLook.lerp(wantLook, k);
    camera.lookAt(curLook);
    camera.updateMatrixWorld();

    // Ember sits in front of the blazing sun, facing the camera
    tmp.copy(camera.position).normalize();
    sunEmber.position.copy(tmp).multiplyScalar(3.1);
    sunEmber.quaternion.copy(camera.quaternion);
    for (const e of embers) e.userData.tick(t, dt);
    // the rings of light face the camera; the disk is tipped nearly edge-on, the way a black hole is
    // always drawn, wherever the camera is on the orbit
    photon.lookAt(camera.position); arc.lookAt(camera.position);
    disk.lookAt(camera.position); disk.rotateX(-1.32);
    bh.updateMatrixWorld(true);
    const closeToHole = act && ['hole', 'bits', 'reveal', 'customs', 'fixed', 'recipe', 'better', 'trust', 'sizes'].includes(act.name);
    const hf = halo.material.uniforms.uFade;
    hf.value += ((closeToHole ? 0.3 : 1) - hf.value) * (1 - Math.exp(-dt * 2));
    flare.material.uniforms.uFade.value = hf.value;
    animateParts(act ? act.name : '', t, dt);
    animateSkies(t, dt, act);
    animateFore(t, dt, act);

    // the lens, in screen space
    hp.copy(bodies.bh.obj.position).project(camera);
    const behind = hp.z > 1;
    const dist = camera.position.distanceTo(bodies.bh.obj.position);
    const Rscreen = behind ? 0 : (1.0 / (dist * Math.tan(camera.fov * Math.PI / 360))) * 0.5;
    postMat.uniforms.uHole.value.set(hp.x * 0.5 + 0.5, hp.y * 0.5 + 0.5, Rscreen);
    // rays from the sun: strongest over the orrery
    v.set(0, 0, 0).project(camera);
    const sunOn = v.z < 1 && Math.abs(v.x) < 1.4 && Math.abs(v.y) < 1.4;
    rays += (((act && act.name === 'orrery') ? 0.9 : 0.25) - rays) * (1 - Math.exp(-dt * 2));
    postMat.uniforms.uSun.value.set(v.x * 0.5 + 0.5, v.y * 0.5 + 0.5, sunOn ? 1 : 0);
    postMat.uniforms.uRays.value = rays;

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

    // the scene, then what glows in it at a quarter of the size, blurred twice, then all of it together
    renderer.setRenderTarget(rt); renderer.render(scene, camera);
    brightMat.uniforms.tIn.value = rt.texture; run(brightMat, rtA);
    const px = 1 / rtA.width, py = 1 / rtA.height;
    for (const s of [1, 2.2]) {
      blurMat.uniforms.tIn.value = rtA.texture; blurMat.uniforms.uDir.value.set(px * s, 0); run(blurMat, rtB);
      blurMat.uniforms.tIn.value = rtB.texture; blurMat.uniforms.uDir.value.set(0, py * s); run(blurMat, rtA);
    }
    run(postMat, null);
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
