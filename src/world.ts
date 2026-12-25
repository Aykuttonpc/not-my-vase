import * as THREE from 'three';
import { makeCat } from './cat';
import { PLACES } from './data';
import { PRIZES, type Prize } from './events';
import { HOP, depthAt, windOn, type Fall, type Happening } from './fall';
import { HALF, goalAt, type Layout, type Wall } from './layout';
import type { Look } from './looks';
import { SWEET, needle, type Push } from './push';
import { makeScenery, type Scenery } from './scenery';
import { build, crowd, glossy } from './shape';
import { BREAKS, BREAK_BITS, MODELS, SOFTS, SOFT_BITS, cloud } from './things';

export type Mode = 'home' | 'shelf' | 'fall' | 'land' | 'close' | 'cat';
const EDGE = -1.2, REST = -2.95, HIGH = 8.3, SHARDS = 320, COINS = 72, WALLS = 12, BARS = 6, BAR = 0.86, LINES = 44, PUFFS = 26, CAT_X = -0.35, CAT_Z = -4.15;
const LAY = -1.08, TAU = Math.PI * 2;
const ease = (k: number) => (k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2);
const out = (k: number) => 1 - Math.pow(1 - k, 3);
type Pose = { x: number; y: number; z: number; pitch: number; wide: number; shift: number };

/** All pictures of the game. The rules live in fall.ts and push.ts; this only shows where they are. */
export function makeWorld() {
  const root = new THREE.Group(), camera = new THREE.PerspectiveCamera(62, 0.5, 0.12, 700), fog = new THREE.Fog('#7DEBD0', 30, 95);
  const sun = new THREE.DirectionalLight('#ffffff', 2.3), rim = new THREE.DirectionalLight('#ffffff', 1), sky = new THREE.HemisphereLight('#ffffff', '#88aaff', 2.1);
  sun.position.set(4, 9, 7); rim.position.set(-6, 3, -4);
  root.add(camera, sun, sun.target, rim, rim.target, sky);

  const cat = makeCat(), things = new THREE.Group(), glossyThing = glossy(70);
  cat.root.position.set(CAT_X, 0, CAT_Z);
  const thing = new THREE.Mesh(new THREE.BufferGeometry(), glossyThing);
  thing.frustumCulled = false;
  things.add(thing); root.add(things);
  const models: THREE.BufferGeometry[] = [];

  const breakMat = glossy(60), softMat = glossy(10), veilMat = new THREE.MeshLambertMaterial({ vertexColors: true, transparent: true, opacity: 0.9 });
  const goldMat = new THREE.MeshPhongMaterial({ color: '#FFB800', emissive: '#8A4B00', specular: '#FFF6C8', shininess: 90, flatShading: true });
  let smashers: THREE.InstancedMesh[] = [], golden: THREE.InstancedMesh[] = [], softs: THREE.InstancedMesh[] = [];
  const veils = crowd(build(cloud), 14, veilMat);
  const basic = (color: string, opacity = 1) => new THREE.MeshBasicMaterial({ color, transparent: opacity < 1, opacity, depthWrite: opacity >= 1 });
  // One stretch of barrier; the arrow on it points at the hole.
  const bars = crowd(build((s) => {
    s.brick('#FF2E63', 0, 0, 0, BAR * 0.98, 0.5, 1.5, 0.12); s.box('#FFFFFF', 0, 0.27, 0.6, BAR * 0.98, 0.05, 0.16); s.box('#FFFFFF', 0, 0.27, -0.6, BAR * 0.98, 0.05, 0.16);
    for (const z of [-1, 1]) s.box('#FFE14D', 0.02, 0.28, z * 0.17, 0.2, 0.08, 0.6, 0, 0, z * 0.75);
  }), WALLS * BARS, glossy(60));
  const halos = crowd(new THREE.TorusGeometry(0.78, 0.055, 6, 28), 40, basic('#FFF04A'));
  const trail = crowd(build((s) => s.tube('#FF9A00', 0, 0, 0, 0.42, 0.42, 0.1, 0, 0, 20).tube('#FFD93A', 0, 0.03, 0, 0.35, 0.35, 0.1, 0, 0, 20).tube('#FFF3A8', 0, 0.06, 0, 0.18, 0.18, 0.1, 0, 0, 16)), 40, new THREE.MeshBasicMaterial({ vertexColors: true }));
  const shards = crowd(new THREE.BoxGeometry(0.24, 0.24, 0.09), SHARDS, new THREE.MeshLambertMaterial());
  const coins = crowd(build((s) => s.tube('#FFC21A', 0, 0, 0, 0.26, 0.26, 0.09, Math.PI / 2, 0, 16).tube('#FFE98A', 0, 0, 0, 0.17, 0.17, 0.12, Math.PI / 2, 0, 16)), COINS, glossy(90));
  const lines = crowd(new THREE.BoxGeometry(0.045, 1, 0.045), LINES, basic('#FFFFFF', 0.5)), winds = crowd(new THREE.BoxGeometry(1, 0.05, 0.05), 24, basic('#FFFFFF', 0.75));
  const puffs = crowd(new THREE.SphereGeometry(1, 12, 9), PUFFS, new THREE.MeshLambertMaterial({ color: '#FFFFFF' }));
  shards.count = SHARDS; coins.count = COINS; lines.count = LINES; winds.count = 24; puffs.count = PUFFS;
  shards.setColorAt(0, new THREE.Color('#ffffff'));

  const target = (c: string) => build((s) => { const d = (k: string, r: number, y: number) => s.tube(k, 0, y, 0, r, r, 0.08, 0, 0, 44); d('#FFFFFF', 1.12, 0.26); d(c, 1, 0.3); d('#FFFFFF', 0.72, 0.34); d(c, 0.44, 0.38); d('#FFE14D', 0.15, 0.41); });
  const goal = new THREE.Group(), plain = target('#F2263B'), prized = Object.fromEntries(Object.entries(PRIZES).map(([id, p]) => [id, target(p.color)])) as Record<Prize, THREE.BufferGeometry>, targetMat = glossy(20);
  const aims = [0, 1].map(() => {
  const aim = new THREE.Group(), rings = new THREE.Mesh(plain, targetMat), beam = new THREE.Mesh(new THREE.CylinderGeometry(1, 1, 16, 32, 1, true), new THREE.MeshBasicMaterial({ color: '#FFF04A', transparent: true, opacity: 0.2, side: THREE.DoubleSide, depthWrite: false, fog: false }));
  beam.position.y = 8;
  const pulse = new THREE.Mesh(new THREE.RingGeometry(0.93, 1, 44), new THREE.MeshBasicMaterial({ color: '#FFFFFF', transparent: true, opacity: 0.8, depthWrite: false, fog: false }));
  pulse.rotation.x = -Math.PI / 2; pulse.position.y = 0.5;
  aim.add(rings, beam, pulse); goal.add(aim);
  return { aim, rings, beam, pulse };
  });
  const plumb = new THREE.Mesh(new THREE.BoxGeometry(0.09, 1, 0.09), new THREE.MeshBasicMaterial({ color: '#FFFFFF', transparent: true, opacity: 0.55, depthWrite: false, fog: false }));
  const dot = new THREE.Mesh(new THREE.RingGeometry(0.3, 0.48, 28), new THREE.MeshBasicMaterial({ color: '#1B1464', transparent: true, opacity: 0.85, depthWrite: false, fog: false }));
  dot.rotation.x = -Math.PI / 2;
  const blob = new THREE.Mesh(new THREE.CircleGeometry(0.75, 24), new THREE.MeshBasicMaterial({ color: '#1B1040', transparent: true, opacity: 0.28, depthWrite: false }));
  blob.rotation.x = -Math.PI / 2;
  const wave = new THREE.Mesh(new THREE.RingGeometry(0.8, 1, 48), new THREE.MeshBasicMaterial({ color: '#FFFFFF', transparent: true, depthWrite: false, side: THREE.DoubleSide }));
  wave.rotation.x = -Math.PI / 2; wave.visible = false;
  const crater = new THREE.Mesh(build((s) => { s.tube('#2A1B52', 0, 0.44, 0, 1.5, 1.5, 0.05, 0, 0, 14); s.tube('#46307A', 0, 0.46, 0, 1.1, 1.1, 0.05, 0, 0, 12); for (let i = 0; i < 13; i++) { const a = (i / 13) * TAU; s.box(i % 2 ? '#F2263B' : '#FFFFFF', Math.sin(a) * 1.6, 0.5, Math.cos(a) * 1.6, 0.62, 0.26, 0.5, 0.35, 0.4, a); } }), glossy(10));
  crater.visible = false;
  const splat = new THREE.Mesh(build((s) => { s.tube('#FF3E9A', 0, 0.44, 0, 1.3, 1.3, 0.05, 0, 0, 26); for (let i = 0; i < 9; i++) { const a = (i / 9) * TAU, d = 1.5 + (i % 3) * 0.4; s.tube('#FF3E9A', Math.sin(a) * d, 0.44, Math.cos(a) * d, 0.34, 0.34, 0.05); } }), glossy(80));
  splat.visible = false;
  const flash = new THREE.Mesh(new THREE.PlaneGeometry(4, 4), new THREE.MeshBasicMaterial({ color: '#FFFFFF', transparent: true, depthTest: false, depthWrite: false, fog: false }));
  flash.position.z = -0.3; flash.renderOrder = 99; flash.frustumCulled = false; camera.add(flash);
  root.add(veils, bars, halos, trail, shards, coins, lines, winds, puffs, goal, plumb, dot, blob, wave, crater, splat);

  let place = -1, dark = false, scene: Scenery | null = null, layout: Layout | null = null, which = 0, mode: Mode = 'home', t = 0, since = 0, k = 1, span = 0.5, tan = 0.62, kick = 0, shake = 0, punch = 0, tipX = 0, big = 1, landed = 0, white = 0, tip = 0;
  let paint = false, sw = 0, seenU = 0, shiftHome = 0, shiftCat = 0.5, breakColors: string[] = [];
  const from: Pose = { x: 0, y: 2.5, z: 5.2, pitch: -0.1, wide: 0.62, shift: 0 }, now: Pose = { ...from }, want: Pose = { ...from };
  const o = new THREE.Object3D(), v = new THREE.Vector3(), corner = new THREE.Vector3(), color = new THREE.Color(), hand = new THREE.Vector3(), OFF = new THREE.Matrix4().makeScale(0, 0, 0);
  const P = new Float32Array(SHARDS * 9), C = new Float32Array(COINS * 7), F = new Float32Array(PUFFS * 6), L = new Float32Array(LINES * 3);
  for (let i = 0; i < LINES; i++) { const a = Math.random() * TAU, d = 3.2 + Math.random() * 9; L[i * 3] = Math.sin(a) * d; L[i * 3 + 1] = Math.random() * 60; L[i * 3 + 2] = Math.cos(a) * d; }
  for (const [m, n] of [[shards, SHARDS], [coins, COINS], [lines, LINES], [winds, 24], [puffs, PUFFS]] as const) for (let i = 0; i < n; i++) m.setMatrixAt(i, OFF);
  let nextShard = 0, nextCoin = 0, nextPuff = 0;
  const deep = () => PLACES[Math.max(0, place)].deep, depth = (u: number) => -deep() * depthAt(u), tall = () => MODELS[place * 3 + which].tall * big;

  function burst(x: number, y: number, z: number, n: number, colors: string[], power: number, vy: number, size = 1, wide = 0.3, life = 1) {
    for (let c = 0; c < n; c++) {
      const i = nextShard, j = i * 9, a = Math.random() * TAU, up = Math.random(), s = power * (0.35 + Math.random() * 0.65);
      nextShard = (nextShard + 1) % SHARDS;
      P[j] = x + Math.sin(a) * wide; P[j + 1] = y + Math.random() * 0.4; P[j + 2] = z + Math.cos(a) * wide;
      P[j + 3] = Math.sin(a) * s; P[j + 4] = vy + up * power * 0.9; P[j + 5] = Math.cos(a) * s; P[j + 6] = Math.random() * 6; P[j + 7] = (0.8 + Math.random() * 0.9) * life; P[j + 8] = size * (0.6 + Math.random() * 1.1);
      shards.setColorAt(i, color.set(colors[c % colors.length]));
    }
    shards.instanceColor!.needsUpdate = true;
  }
  function spray(x: number, y: number, z: number, n: number, power: number) {
    for (let c = 0; c < n; c++) { const j = nextCoin * 7, a = Math.random() * TAU, s = power * (0.3 + Math.random() * 0.7); nextCoin = (nextCoin + 1) % COINS; C[j] = x; C[j + 1] = y; C[j + 2] = z; C[j + 3] = Math.sin(a) * s * 0.6; C[j + 4] = power * (0.7 + Math.random() * 0.7); C[j + 5] = Math.cos(a) * s * 0.6; C[j + 6] = 1.25 + Math.random() * 0.4; }
  }
  function puffAt(x: number, y: number, z: number, n: number, size: number, reach: number) {
    for (let c = 0; c < n; c++) { const j = nextPuff * 6, a = (c / n) * TAU + Math.random(); nextPuff = (nextPuff + 1) % PUFFS; F[j] = x + Math.sin(a) * reach * 0.4; F[j + 1] = y; F[j + 2] = z + Math.cos(a) * reach * 0.4; F[j + 3] = 1; F[j + 4] = size * (0.7 + Math.random() * 0.6); F[j + 5] = a; }
  }
  const tint = () => {
    if (!scene) return;
    const { plan } = scene, dim = dark ? 0.3 : 1;
    sky.color.set('#FFFFFF').multiplyScalar(dark ? 0.35 : 1); sky.groundColor.set(plan.fill).multiplyScalar(dim); sun.color.set(plan.key).multiplyScalar(dark ? 0.4 : 1); rim.color.set(plan.fill).multiplyScalar(dark ? 0.8 : 1);
    fog.color.set(plan.fog).multiplyScalar(dark ? 0.12 : 1); fog.near = plan.near; fog.far = plan.far;
    (scene.sky.material as THREE.MeshBasicMaterial).color.setScalar(dark ? 0.2 : 1);
    breakMat.emissive.setScalar(dark ? 0.55 : 0.06); glossyThing.emissive.setScalar(dark ? 0.35 : 0.04);
  };
  function pose(p: Pose, f: Fall | null, tx: number) {
    p.shift = 0; p.wide = tan;
    if (mode === 'home' || mode === 'shelf') { p.x = sw * 0.45; p.y = 2.5; p.z = 5.2; p.pitch = -0.1; p.shift = mode === 'home' ? shiftHome : 0; }
    else if (mode === 'cat') { p.x = CAT_X + sw; p.y = 2.1; p.z = 3.6; p.pitch = -0.04; p.shift = shiftCat; }
    else if (mode === 'close') { p.x = CAT_X + sw + 0.1; p.y = 2.25; p.z = 0.9 - Math.min(0.5, since * 0.35); p.pitch = 0; p.shift = 0.08; }
    else if (mode === 'land') { const near = landed === 2; p.x = tx * 0.6; p.y = -deep() + (near ? 4.6 : 5.4); p.z = near ? 7.4 : 9; p.pitch = near ? -0.46 : -0.5; p.shift = 0.3; }
    else if (f) {
      const y = things.position.y, hop = f.hop >= 0 ? Math.sin((f.hop / HOP) * Math.PI) : 0, at = Math.min(5.5, y + HIGH - hop * 1.6), d = Math.max(3.5, Math.min(11, at - y)), lean = Math.atan(0.2 * tan), low = Math.atan(0.3 * tan);
      p.x = f.x * 0.55; p.y = at; p.z = -d * Math.tan(lean + low); p.pitch = -Math.PI / 2 - lean; p.wide = tan * (1 + 0.1 * Math.min(1, f.u * 3) + kick * 0.05);
    }
  }

  return {
    root, camera, cat,
    get place() { return place; },
    /** Where the swinging shelf is right now: the thing starts its fall there. */
    get swing() { return sw; },
    fit(aspect: number, home = 0, shop = 0.5) { camera.aspect = aspect; tan = Math.max(0.6, 0.352 / aspect); shiftHome = home; shiftCat = shop; },
    setPlace(p: number, night: boolean) {
      if (p === place && night === dark && scene) return;
      dark = night;
      if (p !== place || !scene) {
        place = p;
        if (scene) { scene.stage.remove(cat.root); root.remove(scene.root); scene.dispose(); }
        scene = makeScenery(p); root.add(scene.root); scene.stage.add(cat.root);
        if (!scene.plan.soft && !scene.space) scene.tiles.position.z = -1.7;
        for (const m of [...golden, ...smashers, ...softs]) { root.remove(m); m.geometry.dispose(); m.dispose(); }
        smashers = BREAKS[p].map((d) => crowd(build(d), 40, breakMat)); golden = smashers.map((m) => crowd(m.geometry, 3, goldMat)); softs = SOFTS[p].map((d) => crowd(build(d), 24, softMat));
        root.add(...smashers, ...golden, ...softs);
        for (const g of models) g.dispose();
        models.length = 0;
        for (let i = 0; i < 3; i++) models.push(build(MODELS[p * 3 + i].draw).translate(0, -MODELS[p * 3 + i].tall / 2, 0));
        breakColors = BREAK_BITS[p]; goal.position.y = -deep(); layout = null;
        for (const m of [halos, trail, veils, bars]) m.count = 0;
      }
      tint();
    },
    setThing(i: number, giant = false) { which = i; big = giant ? 1.45 : 1; thing.geometry = models[i]; thing.visible = true; crater.visible = splat.visible = wave.visible = false; },
    setLayout(l: Layout, ring: number, wet: boolean) {
      layout = l; paint = wet; goal.visible = true;
      aims.forEach(({ aim, rings, beam }, i) => {
        const at = l.goals[i]; aim.visible = !!at; if (!at) return;
        aim.position.x = goalAt(l, i, 0); rings.geometry = at.prize ? prized[at.prize] : plain; beam.material.color.set(at.prize ? PRIZES[at.prize].color : '#FFF04A'); beam.material.opacity = at.prize ? 0.32 : 0.2;
        rings.scale.set(ring * at.size, 1, ring * at.size); beam.scale.set(ring * at.size, 1, ring * at.size);
      });
      for (const m of [...smashers, ...golden, ...softs, halos, trail, veils, bars]) m.count = 0;
      for (const it of l.items) {
        o.rotation.set(LAY, 0, 0); o.position.set(it.x, depth(it.u), 0); o.scale.setScalar((it.look === 3 ? 1.05 : 1.3) * (it.gold ? 1.3 : 1));
        if (it.is === 'coin') { o.rotation.x = -0.35; o.scale.setScalar(1); o.updateMatrix(); trail.setMatrixAt(trail.count++, o.matrix); continue; }
        if (it.is === 'smash') { const m = (it.gold ? golden : smashers)[it.look]; o.updateMatrix(); m.setMatrixAt(m.count++, o.matrix); if (it.look < 3) { o.rotation.x = -Math.PI / 2; o.scale.setScalar(it.gold ? 1.35 : 1); o.updateMatrix(); halos.setMatrixAt(halos.count++, o.matrix); } continue; }
        const m = softs[Math.abs(it.look) % softs.length], rule = PLACES[place].rule;
        if (rule === 'drawers') { o.rotation.x = -Math.PI / 2; o.scale.set(it.half * 2, 1.3, 1.3); } else o.scale.setScalar(it.half * (rule === 'laundry' ? 2.1 : 1.75));
        o.updateMatrix(); m.setColorAt(m.count, color.set('#ffffff')); m.setMatrixAt(m.count++, o.matrix);
      }
      for (const c of l.veils) { o.rotation.set(LAY, 0, 0); o.position.set(c.x, depth(c.u), 0.1); o.scale.setScalar(1.5); o.updateMatrix(); veils.setMatrixAt(veils.count++, o.matrix); }
      for (const w of l.walls) for (let j = 0; j < BARS; j++) { barAt(w, j); o.updateMatrix(); bars.setMatrixAt(bars.count++, o.matrix); }
      for (const m of [...smashers, ...golden, ...softs, halos, trail, veils, bars]) { m.instanceMatrix.needsUpdate = true; if (m.instanceColor) m.instanceColor.needsUpdate = true; }
    },
    dress: (look: Look, bell: boolean) => cat.dress(look, bell),
    go(m: Mode, sec = 0.45) {
      Object.assign(from, now); mode = m; since = 0; k = sec ? 0 : 1; span = sec || 1;
      if (m === 'fall') { seenU = 0; tipX = things.rotation.x; }
      cat.mood(m === 'close' ? 'proud' : 'smug'); cat.look(0, 0);
      if (m === 'home' || m === 'shelf' || m === 'cat' || m === 'close') { things.scale.setScalar(1); shake = 0; white = 0; }
    },
    nod: () => cat.nod(),
    /** What just happened in the rules, turned into pieces and shaking. */
    happen(n: Happening, f: Fall) {
      const x = f.x, y = things.position.y, fast = -deep() / f.layout.seconds;
      if (n.is === 'smash') {
        // Pieces fly outwards and stay behind, so they never hide the thing being steered.
        const it = f.layout.items[n.i], c = paint ? ['#FF3E9A', '#FF9ACB'] : [breakColors[Math.min(it.look, breakColors.length - 1)], '#FFFFFF', '#FFE14D'];
        burst(it.x, depth(it.u), 0, it.look === 3 ? 30 : 13, c, 11, fast * 0.42, 0.95, 0.75, 0.42); spray(it.x, depth(it.u) + 0.5, 0, it.gold ? 9 : 1, it.gold ? 8 : 5); punch = 1; kick = 1; shake = Math.max(shake, 0.16 + n.chain * 0.02); hide(f);
      } else if (n.is === 'soft') {
        const it = f.layout.items[n.i]; burst(f.x, y, 0, 9, [SOFT_BITS[place], '#FFFFFF'], 4, fast * 0.5); puffAt(f.x, y - 0.2, 0, 4, 0.55, 1); punch = -1;
        if (paint) { let c = 0; for (let i = 0; i < n.i; i++) if (f.layout.items[i].is === 'soft' && Math.abs(f.layout.items[i].look) % softs.length === Math.abs(it.look) % softs.length) c++; const m = softs[Math.abs(it.look) % softs.length]; m.setColorAt(c, color.set('#FF6FB5')); m.instanceColor!.needsUpdate = true; }
      } else if (n.is === 'turn') { kick = 2.4; punch = 1.5; shake = Math.max(shake, 0.3); burst(x, y, 0, 16, ['#FFE14D', '#FFFFFF', '#3FE0FF'], 7, fast * 0.55, 0.7, 0.9, 0.5); spray(x, y + 0.5, 0, 4, 6); }
      else if (n.is === 'coin') { const at = f.layout.items[n.i]; let c = 0; for (let i = 0; i < n.i; i++) if (f.layout.items[i].is === 'coin') c++; trail.setMatrixAt(c, OFF); trail.instanceMatrix.needsUpdate = true; spray(at.x, depth(at.u) + 0.3, 0, 2, 5); }
      else if (n.is === 'near') { kick = 1.3; burst(x - Math.sign(f.layout.walls[n.i].x) * 0.5, y, 0, 8, ['#FFE14D', '#FFFFFF'], 6, fast * 0.6, 0.5, 0.2, 0.4); }
      else if (n.is === 'bonk') {
        // The stretch that was hit flies off, so the thing never seems to pass through a solid bar.
        const w = f.layout.walls[n.i];
        for (let j = 0; j < BARS; j++) { barAt(w, j); if (Math.abs(o.position.x - x) < BAR * 0.5 + f.body) bars.setMatrixAt(n.i * BARS + j, OFF); }
        bars.instanceMatrix.needsUpdate = true;
        burst(x, y, 0, 22, ['#FF2E63', '#FFFFFF', '#FFE14D'], 9, fast * 0.5, 1.1, 0.7, 0.6); punch = -1.4; shake = Math.max(shake, 0.5);
      } else if (n.is === 'burst') { burst(x, y, 0, 90, ['#FF4F6D', '#FFE14D', '#3FE0FF', '#FF4FA0', '#7CFFB0'], 13, fast * 0.8, 1.2); shake = 0.6; kick = 2; white = 0.35; }
      else if (n.is === 'hop') { puffAt(x, -deep() + 0.4, 0, 8, 0.6, 2); shake = 0.3; punch = -1.6; }
      else {
        const bits = MODELS[place * 3 + which].bits, y0 = -deep() + 0.6; landed = f.landing; tipX = 0;
        if (paint) { splat.visible = true; splat.position.set(x, -deep(), 0); }
        puffAt(x, y0 - 0.2, 0, f.landing ? 12 : 6, f.landing ? 0.62 : 0.5, f.landing ? 4.2 : 1.6);
        if (f.landing || f.thing.explodes) {
          const best = f.landing === 2; thing.visible = false;
          burst(x, y0, 0, best ? 130 : 60, f.thing.explodes ? ['#7CFFB0', '#FF5FD0', '#FFE14D', '#FFFFFF'] : bits, best ? 11 : 8, best ? 5 : 3.5, best ? 1.5 : 1.25);
          wave.visible = true; wave.position.set(x, y0 + 0.1, 0); shake = best ? 1.1 : 0.45;
          if (f.landing) spray(x, y0, 0, best ? 44 : 18, best ? 9 : 7);
          if (best) { crater.visible = true; crater.position.set(x, -deep(), 0); aims[f.hit].aim.visible = false; }
        } else shake = 0.14;
      }
    },
    party(n: number) { v.set(now.x, now.y + 1, now.z - 7); burst(v.x, v.y, v.z, n, ['#FF4F3A', '#FFC800', '#00C2C7', '#FF3E9A', '#2B6BFF', '#FFFFFF'], 7, 3, 1); spray(v.x, v.y, v.z, 14, 5); },
    /** Middle of the falling thing on the screen, as parts of its width and height. */
    where(into: { x: number; y: number }) { v.copy(things.position).project(camera); into.x = v.x / 2 + 0.5; into.y = 0.5 - v.y / 2; return into; },

    frame(dt: number, push: Push | null, f: Fall | null, ahead: number) {
      if (!scene) return;
      t += dt; since += dt; k = Math.min(1, k + dt / span);
      const rule = PLACES[place].rule, front = mode !== 'fall' && mode !== 'land', swings = rule === 'swing' && front;
      if (swings) sw = Math.sin(t * 1.9) * 1.5; else if (front) sw = 0;
      scene.stage.position.x = sw; scene.stage.rotation.z = rule === 'swing' ? sw * -0.03 : rule === 'clouds' ? Math.sin(t * 1.1) * 0.015 : 0;
      punch *= Math.exp(-dt * 9); kick *= Math.exp(-dt * 6); shake *= Math.exp(-dt * 5.5); white = Math.max(0, white - dt);
      flash.visible = white > 0; flash.material.opacity = Math.min(1, white * 2.4);

      // The thing itself: sliding, teetering, falling, or lying where it landed.
      const h = tall() / 2, s = big;
      if (front) {
        const a = push ? push.slide : 0, z = REST + (EDGE + 0.02 - REST) * a;
        if (push && push.at >= 0) {
          const n = needle(push), lean = n < SWEET ? Math.sin((n / SWEET) * Math.PI * 0.5) * 0.42 : 0.42 + (n - SWEET) * 1.5, wob = Math.sin(t * 19) * 0.05 * (1 - Math.min(1, Math.abs(n - SWEET) * 2)) + Math.sin(t * 9) * 0.05, r = lean + wob;
          things.rotation.set(r, 0, Math.sin(t * 13) * 0.035); things.position.set(sw, Math.cos(r) * h, EDGE + Math.sin(r) * h);
        } else { things.rotation.set(0, 0, push && a > 0 && a < 1 ? Math.sin(a * 40) * 0.03 : 0); things.position.set(sw, h, z); }
        things.scale.setScalar(s);
        // The paw always comes from the side, so the thing never hides it.
        const fear = push && push.at >= 0;
        cat.mood(mode === 'close' ? 'proud' : fear ? 'watch' : 'smug');
        if (mode === 'home' || mode === 'cat' || mode === 'close') cat.reach(null);
        else { hand.set(things.position.x - sw - CAT_X + 0.46 * s, Math.min(1.05, h * 1.1) + (fear ? 0.12 : 0), things.position.z - CAT_Z - 0.42 * s - (fear ? 0.12 : 0)); cat.reach(hand); }
        blob.visible = true; blob.position.set(sw, 0.05, Math.min(z, EDGE - 0.4)); blob.scale.setScalar(s * (1 - a * 0.25));
      } else if (f && mode === 'fall') {
        const u = Math.min(1, f.u + (f.hop < 0 && !f.over ? ahead / f.layout.seconds : 0)), hop = f.hop >= 0 ? Math.sin(Math.min(1, f.hop / HOP) * Math.PI) * 6 : 0, first = out(Math.min(1, since / 0.32)), x = f.x + Math.max(-0.05, Math.min(0.05, f.vx * ahead));
        things.position.set(x, Math.min(depth(u) + hop + (1 - first) * h, 9) + (f.u >= 1 ? h * 0.6 : 0), EDGE * (1 - first));
        const tilt = Math.max(-0.55, Math.min(0.55, f.vx * -0.07));
        things.rotation.set(tipX + (LAY - tipX) * first + Math.sin(t * 3.1) * 0.08, Math.sin(t * 2.3) * 0.22, tilt + Math.sin(t * 2.7) * 0.07 + (f.hop >= 0 ? f.hop * 6 : 0));
        const sq = 1 + punch * 0.22; things.scale.set(s * sq, s * (2 - sq) * 1.04, s * sq);
        seenU = u;
      } else if (f && mode === 'land') {
        const wob = Math.exp(-since * 4) * Math.sin(since * 17), hopY = landed || since > 0.5 ? 0 : Math.sin((since / 0.5) * Math.PI) * 0.7;
        things.position.set(f.x + (landed ? 0 : Math.min(1, since * 1.6) * 0.5), -deep() + h * 0.86 + hopY + 0.1, 0.1); things.rotation.set(0, 0.2, landed ? 0 : -Math.min(1, since * 2.2) * 1.2 + wob * 0.35); things.scale.set(s * (1 + wob * 0.2), s * (1 - wob * 0.24), s * (1 + wob * 0.2));
        blob.position.set(things.position.x, -deep() + 0.46, 0.1); blob.scale.setScalar(s * 1.2); blob.visible = thing.visible;
      }

      const falling = mode === 'fall' && f !== null, show = falling && k > 0.55;
      if (falling) blob.visible = false;
      scene.stage.visible = front || (mode === 'fall' && k < 0.5); scene.back.visible = front || (mode === 'fall' && k < 0.6);
      if (front) cat.update(dt);
      plumb.visible = show && f!.u < 0.985; dot.visible = show && f!.u > 0.35;
      if (show) {
        const y = things.position.y, ground = -deep(), len = Math.min(60, y - ground - 1);
        plumb.position.set(things.position.x, y - 0.9 - len / 2, 0); plumb.scale.y = Math.max(0.01, len);
        dot.position.set(things.position.x, ground + 0.52, 0); dot.scale.setScalar(1.1 + Math.sin(t * 9) * 0.08);
      }
      goal.visible = mode === 'fall' || mode === 'land';
      const beat = (t * 1.6) % 1;
      aims.forEach(({ aim, rings, beam, pulse }, i) => {
        if (!layout?.goals[i]) return;
        if (f && layout.goals[i].sway) aim.position.x = goalAt(layout, i, f.time + (falling ? ahead : 0));
        beam.visible = pulse.visible = falling; pulse.scale.setScalar(rings.scale.x * (2.6 - beat * 1.6)); pulse.material.opacity = beat * 0.9;
      });

      // Whole swarms at once; nothing below makes new objects.
      const mist = scene.space && seenU > 0 && !front;
      if (scene.day) {
        const air = !front && (mode === 'land' || depthAt(seenU) > 0.57), plan = air ? scene.air2 : scene.plan;
        if (scene.day.visible !== air) { scene.day.visible = air; scene.sky.visible = !air; fog.color.set(plan.fog).multiplyScalar(dark ? 0.12 : 1); fog.near = plan.near; fog.far = plan.far; white = air ? 0.5 : 0; }
        scene.ground.visible = air; scene.tiles.visible = !air; if (scene.air) scene.air.visible = air;
        goal.visible = goal.visible && air; dot.visible = dot.visible && air;
        scene.earth!.visible = !air; const near = mist ? depthAt(seenU) / 0.57 : 0; scene.earth!.position.set(front ? 7.6 : 0, front ? 6 : -deep() * 0.57 - 46 + near * 26, front ? -40 : 6); scene.earth!.scale.setScalar(front ? 0.42 : 1 + near * near * 1.6); scene.earth!.rotation.y = t * 0.12;
      }
      v.set(0, 0, 0);
      moveShards(dt); moveCoins(dt); movePuffs(dt);
      const speed = falling ? Math.min(1, since * 2) : 0;
      lines.visible = speed > 0;
      if (speed) {
        for (let i = 0; i < LINES; i++) { const top = now.y + 4, y = top - (((top + L[i * 3 + 1]) % 60) + 60) % 60; o.position.set(L[i * 3] + now.x * 0.5, y, L[i * 3 + 2]); o.rotation.set(0, 0, 0); o.scale.set(1, 3.4 * speed, 1); o.updateMatrix(); lines.setMatrixAt(i, o.matrix); }
        lines.instanceMatrix.needsUpdate = true;
      }
      const wind = falling ? windOn(f!) : 0;
      winds.visible = wind !== 0;
      if (wind) {
        for (let i = 0; i < 24; i++) { const q = i * 0.618, z = ((q * 7) % 1) * 9 - 4, x = ((((t * wind * 4 + q * 22) % 14) + 14) % 14) - 7; o.position.set(x + now.x, things.position.y - 2 + ((q * 13) % 1) * 5, z); o.rotation.set(0, 0, 0); o.scale.set(1.2 + (i % 3) * 0.7, 1, 1); o.updateMatrix(); winds.setMatrixAt(i, o.matrix); }
        winds.instanceMatrix.needsUpdate = true;
      }
      if (wave.visible) { const q = since / 0.55; if (q >= 1 || mode !== 'land') wave.visible = false; else { wave.scale.setScalar(1 + out(q) * (landed === 2 ? 11 : 6)); (wave.material as THREE.MeshBasicMaterial).opacity = 1 - q; } }

      pose(want, f, f ? goalAt(f.layout, f.hit, f.time) * 0.5 + f.x * 0.5 : 0);
      const q = mode === 'fall' ? out(k) : ease(k), jx = Math.sin(t * 71) * shake * 0.3, jy = Math.sin(t * 57 + 2) * shake * 0.3;
      for (const key of ['x', 'y', 'z', 'pitch', 'wide', 'shift'] as const) now[key] = from[key] + (want[key] - from[key]) * q;
      camera.position.set(now.x + jx, now.y + jy * (falling ? 0 : 1), now.z + jy * (falling ? 1 : 0)); camera.rotation.set(now.pitch, 0, falling ? Math.max(-0.1, Math.min(0.1, (tip += (f!.vx * -0.012 - tip) * Math.min(1, dt * 12)))) : (tip = 0));
      camera.fov = (Math.atan(now.wide) * 360) / Math.PI; camera.updateProjectionMatrix(); camera.projectionMatrix.elements[9] -= now.shift; camera.updateMatrixWorld();
      scene.sky.position.copy(camera.position); if (scene.day) scene.day.position.copy(camera.position);
      sun.target.position.copy(camera.position); sun.position.set(camera.position.x + 3.5, camera.position.y + 9, camera.position.z + (front ? 8 : 5)); sun.target.updateMatrixWorld();
      rim.target.position.copy(camera.position); rim.position.set(camera.position.x - 7, camera.position.y + 2, camera.position.z - 4); rim.target.updateMatrixWorld();
    },
    attach(s: THREE.Scene) { s.fog = fog; },
  };

  function barAt(w: Wall, j: number) {
    const s = Math.sign(w.x), edge = w.x - s * (w.free + 0.62);
    o.rotation.set(0, s > 0 ? 0 : Math.PI, 0); o.position.set(edge - s * (j + 0.5) * BAR, depth(w.u), 0); o.scale.setScalar(Math.abs(o.position.x) > HALF + 2.2 ? 0 : 1);
  }
  function hide(f: Fall) {
    // Instances are taken off by laying the rest out again, in the same order as before.
    if (!layout) return;
    const all = [...smashers, ...golden], counts = all.map(() => 0); let ring = 0;
    for (let i = 0; i < layout.items.length; i++) { const it = layout.items[i]; if (it.is !== 'smash') continue; const kind = it.look + (it.gold ? smashers.length : 0), c = counts[kind]++, r = it.look < 3 ? ring++ : -1; if (f.gone[i]) { all[kind].setMatrixAt(c, OFF); all[kind].instanceMatrix.needsUpdate = true; if (r >= 0) { halos.setMatrixAt(r, OFF); halos.instanceMatrix.needsUpdate = true; } } }
  }
  function moveShards(dt: number) {
    const floor = mode === 'land' ? -deep() + 0.5 : -1e6; let live = false;
    for (let i = 0; i < SHARDS; i++) {
      const j = i * 9; if (P[j + 7] <= 0) continue;
      live = true; P[j + 7] -= dt;
      if (P[j + 7] <= 0) { shards.setMatrixAt(i, OFF); continue; }
      P[j + 4] -= 15 * dt; P[j] += P[j + 3] * dt; P[j + 1] += P[j + 4] * dt; P[j + 2] += P[j + 5] * dt; P[j + 6] += dt * 9;
      if (P[j + 1] < floor && P[j + 4] < 0) { P[j + 1] = floor; P[j + 4] *= -0.4; P[j + 3] *= 0.6; P[j + 5] *= 0.6; }
      o.position.set(P[j], P[j + 1], P[j + 2]); o.rotation.set(P[j + 6], P[j + 6] * 0.7, i); o.scale.setScalar(P[j + 8] * Math.min(1, P[j + 7] * 3)); o.updateMatrix(); shards.setMatrixAt(i, o.matrix);
    }
    shards.visible = live; if (live) shards.instanceMatrix.needsUpdate = true;
  }
  function moveCoins(dt: number) {
    let live = false;
    corner.set(now.wide * camera.aspect * 0.78 * 5, now.wide * 0.9 * 5, -5).applyMatrix4(camera.matrixWorld);
    for (let i = 0; i < COINS; i++) {
      const j = i * 7; if (C[j + 6] <= 0) continue;
      live = true; C[j + 6] -= dt;
      if (C[j + 6] <= 0) { coins.setMatrixAt(i, OFF); continue; }
      const home = C[j + 6] < 0.62;
      if (home) { const q = Math.min(1, dt * (5 + (0.62 - C[j + 6]) * 26)); C[j] += (corner.x - C[j]) * q; C[j + 1] += (corner.y - C[j + 1]) * q; C[j + 2] += (corner.z - C[j + 2]) * q; }
      else { C[j + 4] -= 17 * dt; C[j] += C[j + 3] * dt; C[j + 1] += C[j + 4] * dt; C[j + 2] += C[j + 5] * dt; if (mode === 'land' && C[j + 1] < -deep() + 0.7) { C[j + 1] = -deep() + 0.7; C[j + 4] = Math.abs(C[j + 4]) * 0.5; } }
      o.position.set(C[j], C[j + 1], C[j + 2]); o.rotation.set(0, t * 9 + i, 0.2); o.scale.setScalar(home ? 0.35 + C[j + 6] : 1.15); o.updateMatrix(); coins.setMatrixAt(i, o.matrix);
    }
    coins.visible = live; if (live) coins.instanceMatrix.needsUpdate = true;
  }
  function movePuffs(dt: number) {
    let live = false;
    for (let i = 0; i < PUFFS; i++) {
      const j = i * 6; if (F[j + 3] <= 0) continue;
      live = true; F[j + 3] -= dt * 2.3; if (F[j + 3] <= 0) { puffs.setMatrixAt(i, OFF); continue; }
      const q = 1 - F[j + 3]; F[j] += Math.sin(F[j + 5]) * dt * 3.4 * F[j + 3]; F[j + 2] += Math.cos(F[j + 5]) * dt * 3.4 * F[j + 3]; F[j + 1] += dt * 0.8;
      o.position.set(F[j], F[j + 1], F[j + 2]); o.rotation.set(0, 0, 0); o.scale.setScalar(F[j + 4] * Math.sin(Math.min(1, q * 1.15 + 0.12) * Math.PI)); o.updateMatrix(); puffs.setMatrixAt(i, o.matrix);
    }
    puffs.visible = live; if (live) puffs.instanceMatrix.needsUpdate = true;
  }
}
export type World = ReturnType<typeof makeWorld>;
