import * as THREE from 'three';
import { lookOf, type Look } from './looks';
import { build, glossy } from './shape';

const INK = '#1A1540', TAU = Math.PI * 2;
export type Mood = 'smug' | 'watch' | 'proud' | 'shock';
const SHOULDER = new THREE.Vector3(0.62, 1.25, 0.55);

/** The star of the show: sits on y = 0, looks along +z and never apologises. */
export function makeCat() {
  const root = new THREE.Group(), head = new THREE.Group(), mat = glossy(30), wet = glossy(120);
  root.add(head);
  head.position.set(0, 2.3, 0.2);
  const mesh = (parent: THREE.Object3D, m: THREE.Material = mat) => { const o = new THREE.Mesh(new THREE.BufferGeometry(), m); parent.add(o); return o; };
  const body = mesh(root), face = mesh(head), tail = mesh(root), arm = mesh(root), paw = mesh(root);
  const ears = [mesh(head), mesh(head)], pupils = [mesh(head, wet), mesh(head, wet)], lids = [mesh(new THREE.Group()), mesh(new THREE.Group())];
  ears.forEach((ear, i) => ear.position.set(i ? 0.62 : -0.62, 0.62, -0.02));
  lids.forEach((lid, i) => { const box = lid.parent!; box.position.set(i ? 0.4 : -0.4, 0.06, 0.66); box.scale.set(0.315, 0.315, 0.24); head.add(box); });
  tail.position.set(-0.55, 0.3, -0.55);

  let worn = '';
  function dress(id: Look, bell: boolean) {
    if (worn === id + bell) return;
    worn = id + bell;
    const { fur, pale, glove, eye } = lookOf(id), dark = '#' + new THREE.Color(fur).multiplyScalar(0.62).getHexString(), stripes = id === 'tabby' || id === 'cowboy' || id === 'king';
    const put = (m: THREE.Mesh, draw: Parameters<typeof build>[0]) => { m.geometry.dispose(); m.geometry = build(draw); };
    put(body, (s) => {
      s.ball(fur, 0, 0.86, 0, 1.08, 1, 0.92).ball(fur, 0, 1.5, 0.02, 0.8, 0.74, 0.72).ball(pale, 0, 1.12, 0.42, 0.62, 0.8, 0.56);
      s.ball(fur, -0.78, 0.36, 0.42, 0.42, 0.4, 0.6).ball(fur, 0.78, 0.36, 0.42, 0.42, 0.4, 0.6).ball(glove, -0.8, 0.17, 0.94, 0.32, 0.18, 0.28).ball(glove, 0.8, 0.17, 0.94, 0.32, 0.18, 0.28);
      s.ball(fur, -0.36, 0.7, 0.74, 0.22, 0.6, 0.24).ball(glove, -0.36, 0.18, 0.96, 0.27, 0.19, 0.3);
      for (const x of [-0.45, -0.36, -0.27]) s.ball(dark, x, 0.17, 1.24, 0.018, 0.08, 0.02);
      if (stripes) for (const y of [0.75, 1.1, 1.45]) for (const k of [-1, 1]) s.ball(dark, k * (1.08 - (y - 0.7) * 0.3), y, 0.15, 0.09, 0.09, 0.4);
      s.ring(id === 'tux' ? '#FF3E5E' : id === 'snow' ? '#38B6FF' : '#2B4BFF', 0, 1.8, 0.14, 0.6, 0.1, Math.PI / 2 - 0.2);
      s.ball('#FFC21A', 0, 1.62, 0.78, bell ? 0.21 : 0.12); if (bell) s.ball('#8A5A00', 0, 1.55, 0.95, 0.05).ring('#FFE98A', 0, 1.62, 0.78, 0.2, 0.03, Math.PI / 2);
      if (id === 'king') s.ball('#E8303A', 0, 1.3, -0.35, 1.05, 0.9, 0.72).ring('#FFFFFF', 0, 1.78, 0, 0.72, 0.16, Math.PI / 2 - 0.15);
      if (id === 'cowboy') s.cone('#E8303A', 0, 1.42, 0.66, 0.42, 0.5, Math.PI, 0, 3);
    });
    put(face, (s) => {
      s.ball(fur, 0, 0, 0, 1.1, 0.88, 0.86).ball(fur, -0.62, -0.2, 0.16, 0.46, 0.42, 0.46).ball(fur, 0.62, -0.2, 0.16, 0.46, 0.42, 0.46);
      if (id === 'tux' || id === 'wizard') s.slab(pale, [[0, 0.5], [0.2, -0.1], [-0.2, -0.1]], 0.62, 0.17, 0.05);
      s.ball(pale, -0.21, -0.28, 0.72, 0.31, 0.24, 0.25).ball(pale, 0.21, -0.28, 0.72, 0.31, 0.24, 0.25).ball(pale, 0, -0.46, 0.64, 0.3, 0.2, 0.24);
      s.ball('#FF7FA8', 0, -0.13, 0.94, 0.11, 0.075, 0.07).pipe(INK, [[0, -0.19, 0.96], [0, -0.3, 0.965]], 0.02, 3);
      // One corner of the mouth goes up much further: that is the whole attitude.
      s.pipe(INK, [[0, -0.3, 0.965], [0.14, -0.37, 0.95], [0.33, -0.31, 0.93], [0.5, -0.14, 0.84]], 0.026).pipe(INK, [[0, -0.3, 0.965], [-0.14, -0.36, 0.95], [-0.27, -0.33, 0.94]], 0.026);
      for (const k of [-1, 1]) {
        s.ball('#FFFFFF', k * 0.4, 0.06, 0.63, 0.31, 0.31, 0.2).ball(eye, k * 0.4, 0.05, 0.67, 0.265, 0.265, 0.19).ball('#FF8FB0', k * 0.68, -0.2, 0.6, 0.15, 0.08, 0.06, 0, 0);
        for (const [y, d] of [[-0.2, 0.05], [-0.29, -0.05], [-0.38, -0.14]]) s.pipe(id === 'snow' ? '#B9C6E8' : '#FFFFFF', [[k * 0.42, y, 0.82], [k * 0.85, y + d, 0.72], [k * 1.24, y + d * 2.2, 0.5]], 0.014, 5);
      }
      s.pipe(dark, [[-0.62, 0.42, 0.68], [-0.42, 0.45, 0.76], [-0.2, 0.38, 0.8]], 0.035, 6).pipe(dark, [[0.2, 0.5, 0.75], [0.42, 0.64, 0.66], [0.64, 0.56, 0.6]], 0.035, 6);
      if (stripes) for (const x of [-0.2, 0, 0.2]) s.ball(dark, x, 0.72 - Math.abs(x) * 0.3, 0.44, 0.05, 0.2, 0.12, -x);
      if (id === 'chef') { s.tube('#FFFFFF', 0, 0.94, -0.05, 0.52, 0.5, 0.42).ball('#FFFFFF', 0, 1.36, -0.05, 0.5, 0.36, 0.46); for (let i = 0; i < 6; i++) s.ball('#FFFFFF', Math.sin((i / 6) * TAU) * 0.44, 1.3, Math.cos((i / 6) * TAU) * 0.4 - 0.05, 0.32); s.tube('#E8303A', 0, 0.8, -0.05, 0.53, 0.53, 0.12); }
      if (id === 'cowboy') s.group(0, 0.78, -0.02, () => s.pot('#8A4A1C', 0, 0, 0, [[0.5, 0.02], [0.95, 0.03], [1.28, 0.2], [1.24, 0.26], [0.9, 0.12], [0.6, 0.1]]).pot('#8A4A1C', 0, 0.05, 0, [[0.62, 0], [0.56, 0.35], [0.4, 0.62], [0.02, 0.52]]).tube('#FFC21A', 0, 0.18, 0, 0.63, 0.65, 0.13).ball('#FFFFFF', 0, 0.2, 0.62, 0.11), -0.12);
      if (id === 'star') { const star = (x: number) => { const p: [number, number][] = []; for (let i = 0; i < 10; i++) { const a = (i / 10) * TAU, r = i % 2 ? 0.21 : 0.42; p.push([x + Math.sin(a) * r, 0.08 + Math.cos(a) * r]); } return p; }; s.slab('#FFE14D', star(-0.43), 0.86, 0.05).slab('#FFE14D', star(0.43), 0.86, 0.05).box('#FFE14D', 0, 0.12, 0.9, 0.3, 0.06, 0.05); for (const x of [-0.43, 0.43]) s.ball('#3A1E8C', x, 0.08, 0.92, 0.16, 0.16, 0.05).ball('#FFFFFF', x - 0.05, 0.14, 0.965, 0.045, 0.045, 0.02); s.ball('#FFD0E6', 0, 0.92, 0.1, 0.4, 0.34, 0.34).ball('#FF9FCB', 0.24, 1.08, 0.2, 0.26); }
      if (id === 'wizard') { s.cone('#3B1E9E', 0.05, 1.42, -0.1, 0.72, 1.5, -0.1, -0.12).tube('#3B1E9E', 0, 0.74, -0.03, 0.98, 1.05, 0.09).ring('#FFC21A', 0, 0.84, -0.04, 0.68, 0.07, Math.PI / 2); for (const [x, y, z] of [[-0.18, 1.12, 0.48], [0.22, 1.36, 0.34], [0.02, 1.68, 0.2]]) s.ball('#FFE14D', x, y, z, 0.09, 0.09, 0.05); }
      if (id === 'king') { s.tube('#FFC21A', 0, 0.94, -0.02, 0.56, 0.5, 0.3); for (let i = 0; i < 7; i++) { const a = (i / 7) * TAU; s.cone('#FFC21A', Math.sin(a) * 0.5, 1.2, Math.cos(a) * 0.5 - 0.02, 0.16, 0.36).ball(i % 2 ? '#3FE0FF' : '#E8303A', Math.sin(a) * 0.52, 1.41, Math.cos(a) * 0.52 - 0.02, 0.08); } s.ball('#E8303A', 0, 0.94, 0.52, 0.1); }
    });
    ears.forEach((ear, i) => { const k = i ? 1 : -1; put(ear, (s) => s.cone(fur, 0, 0.16, 0, 0.4, 0.78, -0.05, -k * 0.32, 14).group(k * 0.01, 0.12, 0.13, () => s.cone('#FF9FBC', 0, 0, 0.05, 0.25, 0.52, -0.08, -k * 0.32, 10))); });
    pupils.forEach((p) => put(p, (s) => s.ball(INK, 0, 0, 0, 0.09, 0.2, 0.05).ball('#FFFFFF', 0.05, 0.08, 0.04, 0.045, 0.045, 0.02)));
    lids.forEach((lid) => { lid.geometry.dispose(); lid.geometry = build((s) => { s.add(new THREE.SphereGeometry(1, 20, 10, 0, TAU, 0, Math.PI / 2), dark === fur ? fur : id === 'snow' ? '#E6D4F0' : '#' + new THREE.Color(fur).multiplyScalar(0.8).getHexString(), new THREE.Matrix4()); }); });
    put(tail, (s) => { const p: [number, number, number][] = [[0, 0, 0], [-0.7, 0, 0.1], [-1.1, 0.4, 0.25], [-1, 1, 0.3], [-1.25, 1.5, 0.3]]; s.pipe(fur, p, 0.17, 26).ball(id === 'tux' ? pale : dark, -1.27, 1.55, 0.3, 0.2, 0.26, 0.2); if (stripes) for (const [x, y] of [[-1.05, 0.7], [-1.04, 1.1]]) s.ball(dark, x, y, 0.3, 0.2, 0.07, 0.2); });
    put(arm, (s) => s.tube(fur, 0, 0.5, 0, 0.2, 0.27, 1, 0, 0, 12));
    put(paw, (s) => { s.ball(glove, 0, 0, 0, 0.31, 0.27, 0.34).ball(glove, 0, 0.02, -0.26, 0.23, 0.21, 0.2); for (const x of [-0.17, 0, 0.17]) s.ball(glove, x, 0, 0.26, 0.105, 0.13, 0.12).ball('#FF9FBC', x, -0.05, 0.36, 0.05, 0.05, 0.03); });
  }
  dress('tux', false);

  const REST = new THREE.Vector3(0.38, 0.2, 1.02), hand = REST.clone(), want = REST.clone(), dir = new THREE.Vector3(), UP = new THREE.Vector3(0, 1, 0);
  let t = 0, blink = 2.4, lid = 0.05, twitch = 1.5, mood: Mood = 'smug', lookX = 0, lookY = 0, nod = 0;
  return {
    root, head, dress,
    mood(m: Mood) { mood = m; if (m === 'proud') blink = 0.55; },
    /** Where the pushing paw goes, in the cat's own space; null puts it back down. */
    reach(p: THREE.Vector3 | null) { want.copy(p ?? REST); },
    look(x: number, y: number) { lookX = x; lookY = y; },
    nod() { nod = 1; },
    update(dt: number) {
      t += dt; blink -= dt; twitch -= dt; nod = Math.max(0, nod - dt * 2.4);
      const breath = Math.sin(t * 2.1);
      body.scale.set(1 + breath * 0.008, 1 + breath * 0.014, 1 + breath * 0.01);
      const ease = 1 - Math.exp(-dt * 9), quick = 1 - Math.exp(-dt * 26);
      // A slow blink is how a cat says it is very pleased with itself.
      const slow = mood === 'proud', span = slow ? 1.1 : 0.22, shut = blink < 0 ? Math.sin(Math.min(1, -blink / span) * Math.PI) : 0;
      if (blink < -span) blink = slow ? 1.2 : 2 + Math.random() * 3;
      const open = mood === 'shock' ? -0.75 : mood === 'watch' ? -0.32 : 0.02;
      lid += (open + (1.45 - open) * shut - lid) * (1 - Math.exp(-dt * 30));
      lids[0].rotation.x = lid; lids[1].rotation.x = lid - (mood === 'smug' ? 0.2 : 0);
      const hide = shut > 0.55;
      pupils.forEach((p, i) => { p.visible = !hide; const x = (i ? 0.4 : -0.4) + lookX * 0.1, y = 0.03 + lookY * 0.1; p.position.x += (x - p.position.x) * ease; p.position.y += (y - p.position.y) * ease; p.position.z = 0.845 - Math.abs(lookX) * 0.02; const w = mood === 'watch' || mood === 'shock' ? 1.7 : 1; p.scale.x += (w - p.scale.x) * ease; });
      head.rotation.y += (lookX * 0.32 - head.rotation.y) * ease;
      head.rotation.x += (-lookY * 0.24 + Math.sin(nod * Math.PI) * 0.25 - head.rotation.x) * ease;
      head.rotation.z += ((mood === 'smug' ? 0.09 : mood === 'proud' ? -0.13 : 0) + Math.sin(t * 0.9) * 0.02 - head.rotation.z) * ease;
      head.position.y = 2.3 + breath * 0.022;
      if (twitch < -0.3) twitch = 1.4 + Math.random() * 3;
      ears[0].rotation.z = twitch < 0 ? Math.sin(twitch * 42) * 0.2 : 0;
      ears[1].rotation.z = mood === 'shock' ? -0.25 : Math.sin(t * 0.7) * 0.03;
      tail.rotation.z = Math.sin(t * (mood === 'watch' ? 4.2 : 1.7)) * (mood === 'watch' ? 0.12 : 0.17);
      tail.rotation.y = Math.sin(t * 1.1) * 0.12;
      hand.lerp(want, quick);
      paw.position.copy(hand);
      dir.copy(hand).sub(SHOULDER);
      const far = dir.length();
      arm.position.copy(SHOULDER); arm.scale.set(1, far, 1); arm.quaternion.setFromUnitVectors(UP, dir.divideScalar(far));
      paw.rotation.x = want === REST ? 0 : -Math.min(0.5, Math.max(0, dir.y + 0.5));
    },
  };
}
export type Cat = ReturnType<typeof makeCat>;
