// The 3D rose-gold YW monogram (models/yw-monogram.glb, generated from the logo's letterforms).
// mountMonogram(canvas, { scroll: element | null, dust: true, intro: true }) → { spin(), destroy() }
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

export function mountMonogram(canvas, { scroll = null, dust = true, intro = true, scale = 1, onLoad } = {}) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.75));
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.05;
  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), .03).texture;
  const cam = new THREE.PerspectiveCamera(30, 1, .1, 100); cam.position.set(0, 0, 6.4);
  const key = new THREE.DirectionalLight(0xffe6dc, 2.4); key.position.set(3, 4, 5); scene.add(key);
  const rim = new THREE.DirectionalLight(0xffd9a0, 3); rim.position.set(-4, 1, -3); scene.add(rim);

  // brushed rose-gold faces with a clear lacquer; polished gold bevels — the printed logo's materials
  const rose = new THREE.MeshPhysicalMaterial({ color: 0xE8A898, metalness: 1, roughness: .32, anisotropy: .85, anisotropyRotation: Math.PI / 2, clearcoat: 1, clearcoatRoughness: .08, envMapIntensity: 1.6 });
  const gold = new THREE.MeshPhysicalMaterial({ color: 0xF2C878, metalness: 1, roughness: .16, clearcoat: .6, envMapIntensity: 1.8 });
  const holder = new THREE.Group(); scene.add(holder);
  new GLTFLoader().load(new URL('../models/yw-monogram.glb', import.meta.url).href, g => {
    g.scene.traverse(o => { if (o.isMesh) { const sw = m => m.name === 'RoseGold' ? rose : gold; o.material = Array.isArray(o.material) ? o.material.map(sw) : sw(o.material); } });
    holder.add(g.scene); loaded = performance.now(); onLoad && onLoad();
  });

  let pts, dm;
  if (dust) {
    const N = innerWidth < 760 ? 260 : 600, pos = new Float32Array(N * 3), seed = new Float32Array(N);
    for (let i = 0; i < N; i++) { pos[i * 3] = (Math.random() - .5) * 8; pos[i * 3 + 1] = (Math.random() - .5) * 5; pos[i * 3 + 2] = (Math.random() - .5) * 4; seed[i] = Math.random(); }
    const dg = new THREE.BufferGeometry(); dg.setAttribute('position', new THREE.BufferAttribute(pos, 3)); dg.setAttribute('seed', new THREE.BufferAttribute(seed, 1));
    dm = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { t: { value: 0 }, c: { value: new THREE.Color('#D8B36E') } },
      vertexShader: `attribute float seed; uniform float t; varying float a; void main(){ vec3 p=position; p.y+=mod(t*.08*(.4+seed)+seed*5.,5.)-2.5; p.x+=sin(t*.3+seed*20.)*.15; vec4 mv=modelViewMatrix*vec4(p,1.); gl_Position=projectionMatrix*mv; a=.35+.65*abs(sin(t*1.5+seed*40.)); gl_PointSize=(2.+seed*3.)*(6./-mv.z)*${Math.min(devicePixelRatio, 1.75).toFixed(2)}; }`,
      fragmentShader: `uniform vec3 c; varying float a; void main(){ float d=length(gl_PointCoord-.5); if(d>.5)discard; gl_FragColor=vec4(c,a*smoothstep(.5,0.,d)); }` });
    pts = new THREE.Points(dg, dm); scene.add(pts);
  }

  function size() {
    const r = canvas.getBoundingClientRect(); if (!r.width) return;
    renderer.setSize(r.width, r.height, false); cam.aspect = r.width / r.height; cam.updateProjectionMatrix();
    holder.scale.setScalar(scale * Math.min(1.2, r.width / Math.max(r.height, 1) * .9));
  }
  const ro = new ResizeObserver(size); ro.observe(canvas); size();

  const m = { x: 0, y: 0, tx: 0, ty: 0 };
  const onMove = e => { m.tx = e.clientX / innerWidth - .5; m.ty = e.clientY / innerHeight - .5; };
  addEventListener('pointermove', onMove, { passive: true });
  let loaded = 0, spinAng = 0, spinVel = 0, visible = true, raf;
  const vis = new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible && !raf) loop(); }, { rootMargin: '100px' }); vis.observe(canvas);
  const clock = new THREE.Clock();
  function loop() {
    if (!visible) { raf = 0; return; }
    const t = clock.getElapsedTime();
    m.x += (m.tx - m.x) * .05; m.y += (m.ty - m.y) * .05;
    const since = loaded ? (performance.now() - loaded) / 1000 : 0;
    const e = !intro || reduced ? 1 : 1 - Math.pow(1 - Math.min(1, since / 2.2), 4); // spin in from edge-on, then settle
    let sp = 0;
    if (scroll) { const r = scroll.getBoundingClientRect(); sp = Math.min(1, Math.max(0, -r.top / Math.max(1, r.height - innerHeight))); }
    spinAng += spinVel; spinVel *= .95; // a flick that coasts to a stop (~1 full turn)
    holder.rotation.y = (1 - e) * -Math.PI * 1.5 + (reduced ? 0 : Math.sin(t * .5) * .18) + m.x * .6 + (scroll ? (sp - .5) * 1.2 : 0) + spinAng; // scroll swings it ±35° — never far enough to show the mirrored back
    holder.rotation.x = (reduced ? 0 : Math.sin(t * .4) * .05) + m.y * .3;
    holder.position.z = (1 - e) * -6;
    key.position.x = 3 + Math.sin(t * .7) * 3; // light sweeping across the metal
    if (dm) dm.uniforms.t.value = t;
    renderer.render(scene, cam);
    raf = requestAnimationFrame(loop);
  }
  loop();
  return {
    spin() { spinVel += .32; },
    destroy() { cancelAnimationFrame(raf); ro.disconnect(); vis.disconnect(); removeEventListener('pointermove', onMove); renderer.dispose(); },
  };
}
