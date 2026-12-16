// 3D scene: obsidian glass monolith in deep space.
// Bundled with esbuild into assets/js/monolith.js (see README "Rebuild the 3D scene").
import {
  WebGLRenderer, Scene, PerspectiveCamera, Color, Fog, Group, BoxGeometry, EdgesGeometry,
  LineSegments, LineBasicMaterial, MeshPhysicalMaterial, Mesh, PlaneGeometry, ShaderMaterial,
  CanvasTexture, SRGBColorSpace, AdditiveBlending, PointLight, DirectionalLight, AmbientLight,
  BufferGeometry, Float32BufferAttribute, Points, PointsMaterial, RingGeometry, MeshBasicMaterial,
  DoubleSide, Vector2, Raycaster, PMREMGenerator, ACESFilmicToneMapping, MathUtils,
} from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';

const CYAN = new Color('#00F0FF');
const canvas = document.getElementById('scene');
const isSmall = () => innerWidth < 820;

const renderer = new WebGLRenderer({ canvas, antialias: !isSmall(), powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(devicePixelRatio, isSmall() ? 1.25 : 1.75));
renderer.setSize(innerWidth, innerHeight, false);
renderer.toneMapping = ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.05;
renderer.outputColorSpace = SRGBColorSpace;

const scene = new Scene();
scene.background = new Color('#050811');
scene.fog = new Fog('#050811', 9, 26);
const pmrem = new PMREMGenerator(renderer);
scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;

const camera = new PerspectiveCamera(38, innerWidth / innerHeight, 0.1, 100);

// ---------- Monolith ----------
const W = 1.7, H = 3.7, D = 1.7;
const monolith = new Group();
scene.add(monolith);

const glass = new MeshPhysicalMaterial({
  color: '#070b16', metalness: 0.15, roughness: 0.06, transmission: 0.55, thickness: 1.2, ior: 1.45,
  clearcoat: 1, clearcoatRoughness: 0.05, transparent: true, opacity: 0.92, envMapIntensity: 1.3,
  attenuationColor: new Color('#0a2a3a'), attenuationDistance: 2.5,
});
const body = new Mesh(new BoxGeometry(W, H, D), glass);
monolith.add(body);

const core = new Mesh(new BoxGeometry(W * 0.55, H * 0.8, D * 0.55),
  new MeshBasicMaterial({ color: '#00b8c8', transparent: true, opacity: 0.07, blending: AdditiveBlending, depthWrite: false }));
monolith.add(core);

const edges = new LineSegments(new EdgesGeometry(new BoxGeometry(W * 1.002, H * 1.002, D * 1.002)),
  new LineBasicMaterial({ color: CYAN, transparent: true, opacity: 0.75, blending: AdditiveBlending }));
monolith.add(edges);

// ---------- Holographic faces ----------
const FACES = [
  { title: 'TANSIN HABIB', kicker: 'ID // 00', lines: ['JUNIOR FULL STACK DEVELOPER', 'ICT ENGINEER · BENG 2026', 'VANTAA · FINLAND'], metric: '856H', metricLabel: 'IT INTERNSHIP', type: 0 },
  { title: 'TTT TAXI', kicker: 'PROJECT // 01', lines: ['RIDER · DRIVER · DISPATCH', 'REACT · TYPESCRIPT · SUPABASE', 'FI · SV · EN'], metric: '86', metricLabel: 'AUTOMATED TESTS', type: 1 },
  { title: 'MYTH AI AGENT', kicker: 'PROJECT // 02', lines: ['TOOL-CALLING AGENT LOOP', 'CLAUDE · CHATGPT · GEMINI · OLLAMA', 'LIVE TRACE · COMPARE MODE'], metric: '5', metricLabel: 'AI PROVIDERS, 1 CHAT', type: 3 },
  { title: 'DATA CENTRE OPS', kicker: 'PROJECT // 03', lines: ['8-RACK DATA HALL CONSOLE', 'ASHRAE ALARMS · RUNBOOKS', '3D HALL · PRACTICE TICKETS'], metric: '5', metricLabel: 'FAULT DRILLS', type: 2 },
];

function faceTexture(f, avatar) {
  const c = document.createElement('canvas');
  c.width = 512; c.height = 1100;
  const g = c.getContext('2d');
  g.strokeStyle = 'rgba(0,240,255,.55)'; g.lineWidth = 2;
  // corner brackets
  const br = (x, y, dx, dy) => { g.beginPath(); g.moveTo(x, y + dy * 40); g.lineTo(x, y); g.lineTo(x + dx * 40, y); g.stroke(); };
  br(18, 18, 1, 1); br(494, 18, -1, 1); br(18, 1082, 1, -1); br(494, 1082, -1, -1);
  g.fillStyle = 'rgba(0,240,255,.8)'; g.font = '500 22px "JetBrains Mono", monospace'; g.fillText(f.kicker, 44, 70);
  g.fillStyle = '#e6fdff'; g.font = '800 46px Unbounded, "Arial Black", sans-serif';
  const words = f.title.split(' ');
  if (words.length > 1 && g.measureText(f.title).width > 430) { g.fillText(words[0], 44, 135); g.fillText(words.slice(1).join(' '), 44, 188); }
  else g.fillText(f.title, 44, 150);
  if (avatar) {
    g.save(); g.beginPath(); g.arc(256, 760, 120, 0, Math.PI * 2); g.clip();
    g.globalAlpha = 0.85; g.drawImage(avatar, 136, 615, 240, 288); g.restore();
    g.beginPath(); g.arc(256, 760, 128, 0, Math.PI * 2); g.stroke();
  }
  g.font = '400 21px "JetBrains Mono", monospace'; g.fillStyle = 'rgba(200,245,255,.85)';
  f.lines.forEach((l, i) => g.fillText(l, 44, 250 + i * 36));
  // shader window frame at 380-600 (filled by the live shader plane)
  g.strokeStyle = 'rgba(0,240,255,.35)'; g.strokeRect(44, 380, 424, 210);
  g.fillStyle = 'rgba(0,240,255,.7)'; g.font = '400 16px "JetBrains Mono", monospace';
  g.fillText(avatar ? 'LIVE // SIGNAL' : 'LIVE // PREVIEW', 52, 372);
  g.fillStyle = '#00F0FF'; g.font = '800 92px Unbounded, "Arial Black", sans-serif';
  g.fillText(f.metric, 44, avatar ? 990 : 760);
  g.fillStyle = 'rgba(200,245,255,.8)'; g.font = '500 22px "JetBrains Mono", monospace';
  g.fillText(f.metricLabel, 44, avatar ? 1030 : 805);
  if (!avatar) {
    g.strokeStyle = 'rgba(0,240,255,.25)';
    for (let i = 0; i < 8; i++) { const h = 40 + ((i * 37) % 90); g.strokeRect(44 + i * 53, 1030 - h, 38, h); }
  }
  const t = new CanvasTexture(c); t.colorSpace = SRGBColorSpace; t.anisotropy = 4;
  return t;
}

const holoVert = `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }`;
const holoFrag = `
uniform sampler2D map; uniform float uTime; uniform float uActive; varying vec2 vUv;
void main(){
  vec4 t = texture2D(map, vUv);
  float scan = 0.82 + 0.18 * sin(vUv.y * 900.0 - uTime * 6.0);
  float flick = 0.94 + 0.06 * sin(uTime * 23.0 + vUv.y * 4.0);
  float sweep = smoothstep(0.0, 0.03, 0.03 - abs(fract(uTime * 0.12) - vUv.y)) * 0.6;
  vec3 col = t.rgb * scan * flick + vec3(0.0, 0.94, 1.0) * sweep * 0.25;
  float a = t.a * (0.55 + 0.45 * uActive) + sweep * 0.08;
  gl_FragColor = vec4(col * (0.7 + 0.5 * uActive), a);
}`;

// Live shader thumbnails, one per face
const thumbFrag = `
uniform float uTime; uniform int uType; uniform float uActive; varying vec2 vUv;
float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1,311.7))) * 43758.5453); }
float noise(vec2 p){ vec2 i=floor(p), f=fract(p); vec2 u=f*f*(3.0-2.0*f);
  return mix(mix(hash(i),hash(i+vec2(1,0)),u.x), mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),u.x), u.y); }
void main(){
  vec2 uv = vUv; vec3 cy = vec3(0.0,0.94,1.0); vec3 col = vec3(0.0); float t = uTime;
  if (uType == 0) { // radar / signal
    vec2 p = uv - 0.5; p.x *= 2.0; float r = length(p); float a = atan(p.y,p.x);
    float rings = smoothstep(0.02,0.0,abs(fract(r*6.0 - t*0.4)-0.5)-0.46);
    float beam = smoothstep(0.6,0.0,mod(a - t*1.5, 6.2831)) * step(r,0.48);
    col = cy * (rings*0.5 + beam*0.7) * smoothstep(0.5,0.3,r);
  } else if (uType == 1) { // taxi routes on a city grid
    vec2 g = uv * vec2(10.0, 5.0); vec2 f = abs(fract(g)-0.5);
    float grid = smoothstep(0.48,0.5,max(f.x,f.y)) * 0.18;
    float route = 0.0;
    for (int i=0;i<3;i++){ float fi=float(i); float y = 0.25+0.25*fi + 0.08*sin(uv.x*8.0+fi*2.0);
      float d = abs(uv.y - y); route += smoothstep(0.012,0.0,d) * (0.35 + 0.65*smoothstep(0.08,0.0,abs(fract(uv.x - t*0.18*(1.0+fi*0.4))-0.5)-0.42)); }
    col = cy*grid + mix(cy, vec3(1.0,0.85,0.2), 0.35)*route;
  } else if (uType == 2) { // rack thermal heatmap
    vec2 cell = floor(uv * vec2(8.0, 6.0)); vec2 f = fract(uv*vec2(8.0,6.0));
    float temp = noise(cell*0.7 + vec2(t*0.25, 0.0)) + 0.35*noise(cell*2.1 - t*0.4);
    float hot = smoothstep(0.75,1.1,temp);
    vec3 c = mix(vec3(0.0,0.35,0.55), cy, temp) ; c = mix(c, vec3(1.0,0.45,0.2), hot);
    float frame = step(0.08,f.x)*step(f.x,0.92)*step(0.1,f.y)*step(f.y,0.9);
    col = c * frame * 0.85;
  } else { // neural noise field
    vec2 p = uv*vec2(6.0,3.0); float n = noise(p + t*0.3) * 0.6 + noise(p*2.3 - t*0.5)*0.4;
    float lines = smoothstep(0.03,0.0,abs(fract(n*6.0)-0.5)-0.45);
    col = mix(cy, vec3(0.7,0.4,1.0), uv.x) * (lines*0.8 + n*0.15);
  }
  float edge = smoothstep(0.0,0.02,uv.x)*smoothstep(1.0,0.98,uv.x)*smoothstep(0.0,0.04,uv.y)*smoothstep(1.0,0.96,uv.y);
  gl_FragColor = vec4(col * (0.75 + 0.45*uActive), (0.85) * edge);
}`;

const faceMats = [];
const thumbMats = [];
const facePlanes = [];
function buildFaces(avatar) {
  FACES.forEach((f, i) => {
    const angle = i * Math.PI / 2;
    const holder = new Group();
    holder.rotation.y = angle;
    const mat = new ShaderMaterial({
      uniforms: { map: { value: faceTexture(f, null) }, uTime: { value: 0 }, uActive: { value: 0 } },
      vertexShader: holoVert, fragmentShader: holoFrag, transparent: true, depthWrite: false, blending: AdditiveBlending,
    });
    const plane = new Mesh(new PlaneGeometry(W * 0.92, H * 0.92), mat);
    plane.position.z = D / 2 + 0.004;
    plane.userData.face = i;
    holder.add(plane);
    const tmat = new ShaderMaterial({
      uniforms: { uTime: { value: 0 }, uType: { value: f.type }, uActive: { value: 0 } },
      vertexShader: holoVert, fragmentShader: thumbFrag, transparent: true, depthWrite: false, blending: AdditiveBlending,
    });
    // shader window: canvas rect x 44..468 of 512, y 380..590 of 1100
    const pw = W * 0.92, ph = H * 0.92;
    const tw = pw * (424 / 512), th = ph * (210 / 1100);
    const thumb = new Mesh(new PlaneGeometry(tw, th), tmat);
    thumb.position.set(-pw / 2 + pw * (256 / 512), ph / 2 - ph * (485 / 1100), D / 2 + 0.006);
    holder.add(thumb);
    monolith.add(holder);
    faceMats.push(mat); thumbMats.push(tmat); facePlanes.push(plane);
  });
}

// ---------- Lights ----------
scene.add(new AmbientLight('#1a2a44', 0.6));
const key = new DirectionalLight('#9fdcff', 0.5); key.position.set(3, 6, 5); scene.add(key);
const rimA = new PointLight(CYAN, 30, 12); rimA.position.set(-2.6, 1.5, -2.2); scene.add(rimA);
const rimB = new PointLight(CYAN, 22, 12); rimB.position.set(2.8, -1.2, -2.4); scene.add(rimB);
const under = new PointLight('#2b6cff', 10, 8); under.position.set(0, -3.2, 1.5); scene.add(under);

// ---------- Space: stars, dust, base ring ----------
function stars(count, spread, size, opacity) {
  const pos = [];
  for (let i = 0; i < count; i++) {
    const r = spread * (0.35 + Math.random() * 0.65), th = Math.random() * Math.PI * 2, ph = Math.acos(2 * Math.random() - 1);
    pos.push(r * Math.sin(ph) * Math.cos(th), r * Math.cos(ph), r * Math.sin(ph) * Math.sin(th));
  }
  const g = new BufferGeometry(); g.setAttribute('position', new Float32BufferAttribute(pos, 3));
  return new Points(g, new PointsMaterial({ color: '#bfefff', size, sizeAttenuation: true, transparent: true, opacity, depthWrite: false }));
}
const farStars = stars(isSmall() ? 900 : 1800, 40, 0.06, 0.8); scene.add(farStars);
const dust = stars(isSmall() ? 160 : 320, 7, 0.025, 0.55); dust.material.color = CYAN; scene.add(dust);

const ringMat = new MeshBasicMaterial({ color: CYAN, transparent: true, opacity: 0.35, side: DoubleSide, blending: AdditiveBlending, depthWrite: false });
const ring = new Mesh(new RingGeometry(1.65, 1.67, 128), ringMat); ring.rotation.x = -Math.PI / 2; ring.position.y = -H / 2 - 0.45; scene.add(ring);
const ring2 = new Mesh(new RingGeometry(2.1, 2.105, 128, 1, 0, Math.PI * 1.4), ringMat.clone()); ring2.material.opacity = 0.2;
ring2.rotation.x = -Math.PI / 2; ring2.position.y = -H / 2 - 0.45; scene.add(ring2);

// ---------- Scroll-driven camera orbit ----------
const sections = [...document.querySelectorAll('[data-face]')];
let targetAngle = 0, angle = 0, targetPull = 0, pull = 0, targetShift = 0, shift = 0;
let activeFace = 0;
const mouse = new Vector2(), mouseLerp = new Vector2();

function readScroll() {
  const mid = scrollY + innerHeight * 0.5;
  // continuous face index from section centres
  let f = 0;
  for (let i = 0; i < sections.length; i++) {
    const s = sections[i], top = s.offsetTop, h = s.offsetHeight, c = top + h / 2;
    const next = sections[i + 1];
    const nc = next ? next.offsetTop + next.offsetHeight / 2 : c + h;
    if (mid >= c && mid < nc) { f = i + MathUtils.smoothstep(mid, c + (nc - c) * 0.25, nc - (nc - c) * 0.25); break; }
    if (mid < c && i === 0) f = 0;
    if (!next && mid >= c) f = i + Math.min(1, (mid - c) / (h || 1));
  }
  const faceCount = FACES.length;
  const orbitF = Math.min(f, faceCount - 1 + 0.0001);
  targetAngle = orbitF * Math.PI / 2 + Math.max(0, f - (faceCount - 1)) * 0.6;
  targetPull = Math.max(0, f - (faceCount - 1)) ; // past the project faces, pull back
  activeFace = Math.round(Math.min(f, faceCount - 1));
  const sec = sections[Math.min(Math.round(f), sections.length - 1)];
  const side = sec ? sec.dataset.side : 'center';
  targetShift = isSmall() ? 0 : side === 'left' ? 2.05 : side === 'right' ? -2.05 : 0;
  document.documentElement.style.setProperty('--face', activeFace);
}
addEventListener('scroll', readScroll, { passive: true });
addEventListener('pointermove', (e) => { mouse.set(e.clientX / innerWidth - 0.5, e.clientY / innerHeight - 0.5); }, { passive: true });

// Click a face to jump to its section
const ray = new Raycaster(); const ndc = new Vector2(); let hoverFace = -1;
function pick(e) {
  ndc.set((e.clientX / innerWidth) * 2 - 1, -(e.clientY / innerHeight) * 2 + 1);
  ray.setFromCamera(ndc, camera);
  const hit = ray.intersectObjects(facePlanes, false)[0];
  return hit ? hit.object.userData.face : -1;
}
canvas.addEventListener('pointermove', (e) => { hoverFace = pick(e); canvas.style.cursor = hoverFace >= 0 ? 'pointer' : ''; });
canvas.addEventListener('click', (e) => {
  const f = pick(e);
  const target = document.querySelector(`[data-face][data-face-index="${f}"]`);
  if (target) target.scrollIntoView({ behavior: 'smooth' });
});

function resize() {
  camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix();
  renderer.setSize(innerWidth, innerHeight, false);
  readScroll();
}
addEventListener('resize', resize);

let running = true;
document.addEventListener('visibilitychange', () => { running = !document.hidden; if (running) { last = performance.now(); loop(); } });

const start = performance.now();
let last = start;
function loop() {
  if (!running) return;
  requestAnimationFrame(loop);
  const now = performance.now();
  const t = (now - start) / 1000;
  const dt = Math.min(0.1, (now - last) / 1000); last = now;
  const k = 1 - Math.exp(-dt * 3.6);
  angle += (targetAngle - angle) * k;
  pull += (targetPull - pull) * k;
  shift += (targetShift - shift) * k;
  mouseLerp.lerp(mouse, k);

  const small = isSmall();
  const radius = (small ? 9.6 : 8.2) + pull * 3.2;
  const camY = 0.4 + pull * 1.6 - mouseLerp.y * 0.6;
  // Orbit: camera goes around the monolith; face i faces the camera at angle i*90deg
  camera.position.set(Math.sin(angle) * radius + mouseLerp.x * 0.6, camY, Math.cos(angle) * radius);
  camera.lookAt(0, small ? -0.9 : 0, 0);
  // Shift the monolith sideways (in camera space) to make room for the text panel
  const right = { x: Math.cos(angle), z: -Math.sin(angle) };
  monolith.position.set(right.x * shift, Math.sin(t * 0.8) * 0.12 + (small ? 0.9 : 0), right.z * shift);
  monolith.rotation.y = Math.sin(t * 0.3) * 0.05;
  ring.position.x = ring2.position.x = monolith.position.x; ring.position.z = ring2.position.z = monolith.position.z;
  ring.position.y = ring2.position.y = monolith.position.y - H / 2 - 0.45;
  ring2.rotation.z = t * 0.25;
  farStars.rotation.y = t * 0.004; dust.rotation.y = -t * 0.02;
  core.material.opacity = 0.06 + 0.03 * Math.sin(t * 1.7);
  edges.material.opacity = 0.6 + 0.2 * Math.sin(t * 1.3);

  for (let i = 0; i < faceMats.length; i++) {
    const want = (i === activeFace && pull < 0.5) || i === hoverFace ? 1 : 0;
    faceMats[i].uniforms.uTime.value = t; thumbMats[i].uniforms.uTime.value = t;
    const a = faceMats[i].uniforms.uActive; a.value += (want - a.value) * Math.min(1, k * 1.5);
    thumbMats[i].uniforms.uActive.value = a.value;
  }
  renderer.render(scene, camera);
}

function boot(avatar) {
  buildFaces(avatar);
  resize();
  document.documentElement.classList.add('scene-ready');
  loop();
}
(document.fonts ? document.fonts.ready : Promise.resolve()).then(() => boot(null));
