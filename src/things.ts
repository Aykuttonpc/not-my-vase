import * as THREE from 'three';
import type { Shape } from './shape';

type Draw = (s: Shape) => void;
export type Model = { draw: Draw; tall: number; bits: string[] };
const WOOD = '#B9692E', INK = '#2A2350', GOLD = '#FFC21A', RED = '#F23A3A';
const TAU = Math.PI * 2, ID = new THREE.Matrix4();
const around = (n: number, f: (a: number, i: number) => void) => { for (let i = 0; i < n; i++) f((i / n) * TAU, i); };
const wedge = (a: number) => new THREE.SphereGeometry(0.65, 7, 20, 0, a);
/** Two-sided, because one side of a thin bowl would be missing from behind. */
function dish() {
  const front = new THREE.SphereGeometry(1.05, 24, 8, 0, TAU, 0, 0.82);
  front.rotateX(-Math.PI / 2); front.translate(0, 0, 0.92);
  const a = front.toNonIndexed(), p = a.getAttribute('position').array, n = a.getAttribute('normal').array, at = [...p], up = [...n];
  for (let i = 0; i < p.length; i += 9) for (const k of [0, 6, 3]) for (let j = 0; j < 3; j++) { at.push(p[i + k + j]); up.push(-n[i + k + j]); }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(at, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(up, 3));
  return g;
}

/** The 24 things to push, three per place, standing on y = 0 and looking at the player. */
export const MODELS: Model[] = [
  { tall: 1.5, bits: ['#2F6BFF', '#FFFFFF', '#2F6BFF', '#FF5FA8'], draw: (s) => {
    s.pot('#2F6BFF', 0, 0, 0, [[0.02, 0], [0.3, 0.01], [0.34, 0.08], [0.56, 0.42], [0.56, 0.72], [0.3, 1.02], [0.22, 1.18], [0.34, 1.34], [0.3, 1.33], [0.16, 1.15]]);
    s.ring('#FFFFFF', 0, 0.36, 0, 0.53, 0.05, Math.PI / 2).ring('#FFFFFF', 0, 0.82, 0, 0.49, 0.05, Math.PI / 2).ring(GOLD, 0, 1.33, 0, 0.33, 0.045, Math.PI / 2);
    around(9, (a) => { s.ball('#FFFFFF', Math.sin(a) * 0.565, 0.59, Math.cos(a) * 0.565, 0.09); });
    s.pipe('#23B567', [[0, 1.1, 0], [0.02, 1.5, 0.02], [-0.05, 1.75, 0.05]], 0.035).pipe('#23B567', [[0, 1.1, 0], [0.2, 1.45, 0], [0.34, 1.6, 0.05]], 0.03);
    for (const [x, y, z, c] of [[-0.05, 1.82, 0.07, '#FF5FA8'], [0.37, 1.66, 0.07, GOLD]] as const) { around(5, (a) => s.ball(c, x + Math.sin(a) * 0.13, y + Math.cos(a) * 0.13, z, 0.1, 0.1, 0.05)); s.ball(c === GOLD ? '#FF7A1A' : '#FFE14D', x, y, z + 0.05, 0.07); }
  } },
  { tall: 1.2, bits: [RED, '#FFF6D8', RED, '#3FC463'], draw: (s) => {
    s.pot(RED, 0, 0, 0, [[0.02, 0.1], [0.24, 0.02], [0.52, 0.3], [0.62, 0.66], [0.46, 0.98], [0.2, 1.02], [0.02, 0.88]]);
    s.pipe(WOOD, [[0, 0.88, 0], [0.03, 1.1, 0], [0.1, 1.26, 0]], 0.05).ball('#3FC463', 0.3, 1.18, 0, 0.24, 0.07, 0.13, 0.4);
    s.ball('#FF9C8F', -0.3, 0.74, 0.42, 0.1, 0.16, 0.05, -0.4);
  } },
  { tall: 1.15, bits: ['#FFFFFF', '#37C8FF', '#FFFFFF', '#FF7FB6'], draw: (s) => {
    ['#FFFFFF', '#37C8FF', '#FFFFFF', '#FF7FB6', '#FFFFFF', '#FFD23D', '#FFFFFF'].forEach((v, i) => { s.pot(v, Math.sin(i * 2.1) * 0.05, i * 0.13, Math.cos(i * 1.7) * 0.04, [[0.02, 0.02], [0.32, 0], [0.42, 0.05], [0.7, 0.15], [0.68, 0.18], [0.4, 0.09], [0.02, 0.07]]); });
    s.tube('#FFFFFF', 0.02, 1.05, 0, 0.22, 0.17, 0.26).ring('#37C8FF', 0.02, 1.16, 0, 0.21, 0.03, Math.PI / 2).ring('#FFFFFF', 0.27, 1.06, 0, 0.09, 0.03);
  } },
  { tall: 1, bits: ['#FFF7E8', '#FFC21A', '#8F7BFF', '#FFF7E8'], draw: (s) => {
    s.brick('#8F7BFF', 0, 0.18, 0, 1.5, 0.36, 0.86, 0.1).brick('#7461E8', 0, 0.72, -0.5, 1.5, 0.8, 0.12, 0.1, 0, -0.25);
    s.brick('#FFFFFF', 0, 0.76, -0.43, 0.8, 0.34, 0.06, 0.08, 0, -0.25).ball(GOLD, 0, 0.76, -0.39, 0.12, 0.12, 0.04);
    for (const x of [-0.5, 0, 0.5]) for (const z of [-0.2, 0.22]) s.ball(x === 0 && z > 0 ? '#FFD9B0' : '#FFFFFF', x, 0.42, z, 0.19, 0.25, 0.19);
  } },
  { tall: 1.55, bits: ['#FFFFFF', '#2B8CFF', '#FFFFFF', '#D8EEFF'], draw: (s) => {
    s.brick('#FFFFFF', 0, 0.55, 0, 0.92, 1.1, 0.72, 0.16).tube('#FFFFFF', 0, 1.2, 0, 0.18, 0.44, 0.34).tube('#2B8CFF', 0, 1.42, 0, 0.21, 0.21, 0.2);
    s.brick('#2B8CFF', 0, 0.5, 0.36, 0.74, 0.5, 0.06, 0.1).ring('#FFFFFF', 0.46, 0.92, 0, 0.22, 0.07);
    s.ball('#FFFFFF', -0.12, 0.52, 0.41, 0.14, 0.14, 0.03).ball('#FFFFFF', 0.08, 0.47, 0.41, 0.17, 0.12, 0.03);
  } },
  { tall: 1.4, bits: ['#FF8A1F', '#7A431D', '#C98A4B', '#FF8A1F'], draw: (s) => {
    s.pot('#FF8A1F', 0, 0, 0, [[0.02, 0], [0.42, 0.01], [0.62, 0.3], [0.62, 0.72], [0.46, 1]]).pot('#FFD23D', 0, 1, 0, [[0.52, 0], [0.5, 0.1], [0.3, 0.22], [0.02, 0.25]]);
    s.ball('#FFD23D', 0, 1.32, 0, 0.12).ball('#D9964F', 0, 0.52, 0.55, 0.32, 0.32, 0.1);
    for (const [x, y] of [[-0.12, 0.62], [0.1, 0.66], [0.14, 0.42], [-0.08, 0.38], [0.0, 0.52]]) s.ball('#5A2E12', x, y, 0.64, 0.05);
  } },
  { tall: 1.6, bits: ['#E8622C', '#7A431D', '#3FC463', '#FF5FA8'], draw: (s) => {
    s.tube('#E8622C', 0, 0.36, 0, 0.5, 0.34, 0.72).tube('#FF7F45', 0, 0.72, 0, 0.58, 0.55, 0.2).tube('#6B3A1C', 0, 0.81, 0, 0.48, 0.48, 0.06);
    s.pipe('#2FB457', [[0, 0.8, 0], [0.02, 1.15, 0], [0, 1.4, 0.05]], 0.05).ball('#3FC463', -0.26, 1.02, 0, 0.26, 0.08, 0.13, -0.5).ball('#3FC463', 0.26, 1.08, 0, 0.26, 0.08, 0.13, 0.5);
    around(7, (a) => s.ball('#FF5FA8', Math.sin(a) * 0.26, 1.5 + Math.cos(a) * 0.26, 0.08, 0.16, 0.16, 0.07)); s.ball('#FFE14D', 0, 1.5, 0.14, 0.17, 0.17, 0.1);
  } },
  { tall: 1.3, bits: ['#FFFFFF', '#FF4F6D', '#2B8CFF', GOLD], draw: (s) => {
    [RED, '#FFFFFF', '#2B8CFF', '#FFFFFF', GOLD, '#FFFFFF'].forEach((v, i) => s.group(0, 0.65, 0, () => { s.group(0, 0, 0, () => s.add(wedge(TAU / 6), v, ID), 0, (i / 6) * TAU); }, 0.5, 0, 0.35));
  } },
  { tall: 1.2, bits: ['#2FA84F', '#FF4F5E', '#FF4F5E', '#1E7A38'], draw: (s) => {
    s.ball('#34B257', 0, 0.6, 0, 0.8, 0.6, 0.6);
    for (let i = 0; i < 10; i++) { const a = (i / 10) * TAU, pts: [number, number, number][] = []; for (let k = 1; k < 8; k++) { const t = (k / 8) * Math.PI, r = Math.sin(t) * 0.6; pts.push([-Math.cos(t) * 0.8, 0.6 + Math.sin(a) * r, Math.cos(a) * r]); } s.pipe('#14662E', pts, 0.045, 10); }
    s.pipe('#8BC34A', [[0.76, 0.6, 0], [0.92, 0.75, 0], [0.88, 0.95, 0.06]], 0.045);
  } },
  { tall: 1.85, bits: [RED, '#2B8CFF', '#FFFFFF', '#FFC9A3'], draw: (s) => {
    s.tube('#6B3A1C', -0.2, 0.09, 0.08, 0.16, 0.2, 0.18).tube('#6B3A1C', 0.2, 0.09, 0.08, 0.16, 0.2, 0.18);
    s.pot('#2B6BFF', 0, 0.12, 0, [[0.4, 0], [0.5, 0.2], [0.4, 0.55], [0.26, 0.72]]).ring('#3A2317', 0, 0.4, 0, 0.49, 0.05, Math.PI / 2).box(GOLD, 0, 0.4, 0.51, 0.18, 0.15, 0.06);
    s.ball('#FFC9A3', 0, 0.94, 0, 0.32).ball('#FFFFFF', 0, 0.74, 0.22, 0.31, 0.34, 0.18).ball('#FF9C8A', 0, 0.94, 0.33, 0.1);
    s.ball(INK, -0.12, 1.03, 0.29, 0.045).ball(INK, 0.12, 1.03, 0.29, 0.045).ball('#FFFFFF', -0.13, 0.84, 0.33, 0.13, 0.07, 0.07, 0.3).ball('#FFFFFF', 0.13, 0.84, 0.33, 0.13, 0.07, 0.07, -0.3);
    s.cone(RED, 0, 1.45, -0.02, 0.38, 0.78, 0, -0.06).ball('#FFFFFF', 0.03, 1.84, -0.02, 0.09);
    s.ball('#2B6BFF', -0.46, 0.55, 0.1, 0.14, 0.26, 0.14, -0.4).ball('#2B6BFF', 0.46, 0.55, 0.1, 0.14, 0.26, 0.14, 0.4);
  } },
  { tall: 1.5, bits: ['#E9F1FF', '#9DB4DC', '#E9F1FF', RED], draw: (s) => {
    s.tube('#6F83B5', 0, 0.06, 0, 0.36, 0.42, 0.12).tube('#8C9FCC', 0, 0.36, 0, 0.07, 0.09, 0.6);
    s.group(0, 0.85, 0.05, () => { s.add(dish(), '#EDF3FF', ID); s.ring('#9DB4DC', 0, 0, 0.2, 0.76, 0.04).pipe('#6F83B5', [[-0.5, -0.4, 0.15], [-0.1, -0.1, 0.6], [0, 0, 0.68]], 0.035).pipe('#6F83B5', [[0.5, -0.4, 0.15], [0.1, -0.1, 0.6], [0, 0, 0.68]], 0.035).ball(RED, 0, 0, 0.68, 0.12); }, -0.35, 0.25);
  } },
  { tall: 1.5, bits: ['#332C5E', '#FFFFFF', '#332C5E', GOLD], draw: (s) => {
    s.brick('#3B3370', 0, 0.86, -0.18, 1.7, 1.16, 0.5, 0.1).brick('#574CA6', 0, 1.46, -0.16, 1.8, 0.1, 0.62, 0.04).brick('#3B3370', 0, 0.62, 0.24, 1.7, 0.2, 0.6, 0.06).box('#FFFFFF', 0, 0.74, 0.28, 1.5, 0.08, 0.4);
    for (let i = 0; i < 10; i++) if (i % 7 !== 2 && i % 7 !== 6) s.box('#14112B', -0.66 + i * 0.147, 0.8, 0.19, 0.07, 0.07, 0.24);
    for (let i = 1; i < 11; i++) s.box('#B9B6D6', -0.75 + i * 0.136, 0.785, 0.4, 0.012, 0.012, 0.18);
    s.box(GOLD, 0, 1.12, 0.09, 0.9, 0.05, 0.03).brick('#FFFFFF', 0, 1.24, 0.12, 0.56, 0.32, 0.04, 0.04, 0, -0.1);
    for (const x of [-0.75, 0.75]) s.tube('#332C5E', x, 0.28, 0.42, 0.08, 0.06, 0.56).box('#332C5E', x, 0.2, -0.18, 0.16, 0.4, 0.44);
  } },
  { tall: 1.4, bits: ['#C8D4EA', '#FF3E9A', '#FF3E9A', '#C8D4EA'], draw: (s) => {
    s.tube('#D5DFF2', 0, 0.48, 0, 0.56, 0.44, 0.96).ring('#8FA3C7', 0, 0.94, 0, 0.56, 0.045, Math.PI / 2).ring('#8FA3C7', 0, 0.08, 0, 0.45, 0.04, Math.PI / 2).tube('#FF3E9A', 0, 0.94, 0, 0.52, 0.52, 0.06);
    s.brick('#FF3E9A', 0, 0.42, 0.44, 0.6, 0.36, 0.16, 0.08).ring('#8FA3C7', 0, 0.95, 0, 0.58, 0.03, 0, Math.PI);
    for (const [x, h] of [[-0.3, 0.34], [-0.14, 0.5], [0.06, 0.28], [0.26, 0.42]]) s.ball('#FF3E9A', x, 0.95 - h / 2, 0.5 - Math.abs(x) * 0.12, 0.08, h / 2, 0.06);
  } },
  { tall: 1.55, bits: ['#FFFFFF', '#FFFFFF', '#CFE4FF', '#FFFFFF'], draw: (s) => {
    s.tube('#FFFFFF', 0, 0.22, 0.02, 0.26, 0.36, 0.44).pot('#FFFFFF', 0, 0.38, 0.14, [[0.2, 0], [0.4, 0.12], [0.5, 0.32], [0.44, 0.36], [0.3, 0.26], [0.02, 0.2]]).ring('#BBD7FF', 0, 0.76, 0.14, 0.42, 0.075, Math.PI / 2);
    s.brick('#FFFFFF', 0, 1.08, -0.38, 0.96, 0.72, 0.36, 0.1).brick('#BBD7FF', 0, 1.47, -0.38, 1.04, 0.1, 0.44, 0.04).ball(GOLD, 0.26, 1.54, -0.34, 0.08, 0.05, 0.08);
    s.group(0, 0.8, -0.18, () => s.ring('#BBD7FF', 0, 0.42, 0, 0.36, 0.06).ball('#FFFFFF', 0, 0.42, -0.03, 0.36, 0.36, 0.05), -0.15);
  } },
  { tall: 1.7, bits: ['#3C4468', '#5B6596', '#3C4468', '#FFC21A'], draw: (s) => {
    s.ball('#4A5488', 0, 0.68, 0, 0.7).ball('#8C98D0', -0.24, 0.98, 0.42, 0.16, 0.1, 0.08, 0.6).tube(GOLD, 0, 1.4, 0, 0.16, 0.24, 0.16);
    s.ring('#8F9CCB', 0, 1.56, 0, 0.13, 0.05).ring('#8F9CCB', 0, 1.74, 0, 0.12, 0.045, 0, TAU, 0, Math.PI / 2).ring(GOLD, 0, 0.68, 0, 0.7, 0.05, Math.PI / 2);
  } },
  { tall: 1.3, bits: ['#D99346', '#FFFFFF', RED, '#8CD94B'], draw: (s) => {
    s.brick('#D99346', 0, 0.36, 0, 1.4, 0.7, 0.86, 0.1);
    for (let r = 0; r < 3; r++) for (let c = 0; c < 7; c++) s.box((r + c) % 2 ? '#B9732B' : '#EDB166', -0.57 + c * 0.19, 0.16 + r * 0.2, 0.44, 0.17, 0.17, 0.05);
    s.ring('#B9732B', 0, 0.68, 0, 0.62, 0.05, 0, Math.PI).brick(RED, 0.2, 0.72, 0.06, 0.86, 0.1, 0.9, 0.04);
    for (let i = 0; i < 4; i++) s.box('#FFFFFF', -0.13 + i * 0.22, 0.73, 0.06, 0.1, 0.11, 0.91);
    s.tube('#2F8F4E', -0.46, 0.92, 0, 0.07, 0.13, 0.56).ball('#FFD23D', -0.2, 0.8, -0.1, 0.18).pipe('#E8A24A', [[0.2, 0.74, -0.2], [0.42, 1.1, -0.22], [0.52, 1.25, -0.22]], 0.12);
  } },
  { tall: 1.45, bits: ['#E3EAFF', '#FF7FD1', '#7DF0FF', '#FFE14D'], draw: (s) => {
    const c = ['#FFFFFF', '#CBD6FF', '#FF9FDD', '#8DEBFF', '#FFFFFF', '#FFE98A', '#B9C6FF'];
    s.ball('#8E9BCB', 0, 0.66, 0, 0.62);
    for (let r = 0; r < 9; r++) { const v = ((r + 0.5) / 9) * Math.PI, n = Math.max(5, Math.round(Math.sin(v) * 18)); around(n, (a, i) => s.group(0, 0.66, 0, () => s.box(c[(i * 3 + r * 2) % c.length], 0, Math.cos(v) * 0.61, Math.sin(v) * 0.61, 0.19, 0.19, 0.06, 0, v - Math.PI / 2), 0, a)); }
    s.tube('#6F7BA8', 0, 1.34, 0, 0.1, 0.14, 0.12).ring('#6F7BA8', 0, 1.46, 0, 0.08, 0.03);
  } },
  { tall: 1.7, bits: [RED, GOLD, '#2B8CFF', '#C98A4B'], draw: (s) => {
    s.brick('#D99346', 0, 0.42, 0, 1.3, 0.84, 0.9, 0.06);
    for (const y of [0.14, 0.7]) s.box('#A8662A', 0, y, 0.47, 1.3, 0.13, 0.04);
    for (const x of [-0.58, 0.58]) s.box('#A8662A', x, 0.42, 0.48, 0.13, 0.84, 0.04);
    around(5, (a) => s.cone(RED, Math.sin(a) * 0.12, 0.42 + Math.cos(a) * 0.12, 0.49, 0.07, 0.2, 0, -a)); s.ball(GOLD, 0, 0.42, 0.5, 0.1, 0.1, 0.04);
    for (const [x, c, h] of [[-0.42, RED, 0.4], [-0.14, '#2B8CFF', 0.6], [0.15, '#FF4FA0', 0.46], [0.42, '#23C98B', 0.55]] as const) s.tube(c, x, 0.84 + h / 2, 0, 0.12, 0.12, h).cone(GOLD, x, 0.96 + h, 0, 0.17, 0.26).ring('#FFFFFF', x, 0.84 + h * 0.5, 0, 0.12, 0.03, Math.PI / 2);
  } },
  { tall: 1.45, bits: ['#FF5E4D', '#FFD23D', '#2B8CFF', '#FFFFFF'], draw: (s) => {
    s.brick('#FF5E4D', 0, 0.66, 0, 1.26, 1.16, 0.56, 0.16).brick('#C93426', -0.44, 0.66, 0.02, 0.12, 1.18, 0.57, 0.03).brick('#C93426', 0.44, 0.66, 0.02, 0.12, 1.18, 0.57, 0.03);
    s.ring('#5A2E12', 0, 1.24, 0, 0.2, 0.05, 0, Math.PI).ball('#5A2E12', -0.45, 0.06, 0, 0.1).ball('#5A2E12', 0.45, 0.06, 0, 0.1);
    s.brick('#FFE14D', 0.02, 0.9, 0.3, 0.42, 0.28, 0.05, 0.05, 0.2).ball('#2B8CFF', -0.1, 0.5, 0.29, 0.17, 0.17, 0.05).brick('#FFFFFF', 0.12, 0.3, 0.3, 0.3, 0.14, 0.05, 0.03, -0.1);
  } },
  { tall: 1.55, bits: ['#FFD21A', '#FFD21A', '#FF8A1F', '#FFE98A'], draw: (s) => {
    s.ball('#FFD21A', 0, 0.48, -0.08, 0.66, 0.5, 0.74).ball('#FFD21A', 0, 0.74, -0.74, 0.22, 0.2, 0.24).ball('#FFD21A', 0, 1.12, 0.22, 0.46);
    s.ball('#FF8A1F', 0, 1.04, 0.68, 0.24, 0.08, 0.2).ball('#F26F0C', 0, 0.98, 0.64, 0.19, 0.06, 0.16);
    for (const x of [-0.19, 0.19]) s.ball(INK, x, 1.24, 0.61, 0.075, 0.1, 0.05).ball('#FFFFFF', x + 0.02, 1.28, 0.655, 0.028).ball('#F7BC00', x * 3.3, 0.54, -0.1, 0.14, 0.26, 0.4, x * 1.4);
  } },
  { tall: 1.75, bits: ['#F23A4F', '#FFFFFF', '#3FE0FF', GOLD], draw: (s) => {
    s.brick('#F2304A', 0, 0.86, 0, 1.24, 1.72, 0.78, 0.08).brick('#FFFFFF', 0, 1.56, 0.38, 1.06, 0.22, 0.08, 0.05).brick('#173B7A', -0.14, 0.9, 0.39, 0.82, 0.98, 0.06, 0.05);
    const c = ['#3FE0FF', GOLD, '#8CD94B', '#FF7FD1', '#FF8A1F', '#FFFFFF'];
    for (let r = 0; r < 4; r++) { for (let k = 0; k < 4; k++) s.tube(c[(r * 3 + k) % 6], -0.43 + k * 0.19, 0.56 + r * 0.24, 0.44, 0.065, 0.065, 0.17); s.box('#8FB7FF', -0.14, 0.455 + r * 0.24, 0.44, 0.78, 0.025, 0.08); }
    s.brick('#FFFFFF', 0.42, 1.05, 0.4, 0.22, 0.4, 0.05, 0.03).brick('#5B0F1E', 0, 0.24, 0.39, 0.8, 0.2, 0.05, 0.05);
    for (let i = 0; i < 4; i++) s.ball(i % 2 ? RED : '#2B8CFF', 0.38 + (i % 2) * 0.09, 1 + Math.floor(i / 2) * 0.12, 0.44, 0.032);
  } },
  { tall: 1.25, bits: ['#C9C6E8', '#8E89BD', '#C9C6E8', '#8E89BD'], draw: (s) => {
    s.ball('#D2CFF0', 0, 0.6, 0, 0.66, 0.58, 0.6).ball('#D2CFF0', 0.3, 0.8, -0.06, 0.42).ball('#D2CFF0', -0.34, 0.44, 0.08, 0.42);
    for (const [x, y, z, r] of [[0.06, 0.74, 0.55, 0.17], [-0.38, 0.62, 0.42, 0.13], [0.4, 0.48, 0.42, 0.12], [-0.1, 0.34, 0.55, 0.1], [0.42, 0.98, 0.3, 0.1]]) s.ball('#8E89BD', x, y, z, r, r, 0.06).ring('#F0EEFF', x, y, z + 0.01, r, 0.03);
  } },
  { tall: 1.45, bits: ['#FFFFFF', GOLD, '#8FA3C7', '#3FE0FF'], draw: (s) => {
    for (const x of [-0.62, 0.62]) for (const z of [-0.5, 0, 0.5]) s.tube('#5B6596', x, 0.23, z, 0.23, 0.23, 0.2, 0, Math.PI / 2).tube(GOLD, x * 1.17, 0.23, z, 0.1, 0.1, 0.04, 0, Math.PI / 2);
    s.brick('#FFFFFF', 0, 0.46, 0, 1.06, 0.24, 1.3, 0.06).box(GOLD, 0, 0.62, 0.1, 0.84, 0.1, 0.8).brick('#2B6BFF', 0, 0.84, -0.42, 0.84, 0.4, 0.14, 0.05).brick('#8FA3C7', 0, 0.74, 0.4, 0.5, 0.2, 0.2, 0.05);
    s.tube('#8FA3C7', 0.34, 1, 0.3, 0.03, 0.03, 0.7).group(0.34, 1.36, 0.3, () => s.add(dish(), '#EDF3FF', ID), -0.5, 0.3, 0, 0.36);
    s.tube('#8FA3C7', -0.34, 0.86, 0.42, 0.04, 0.04, 0.4).brick('#3C4468', -0.34, 1.1, 0.44, 0.3, 0.2, 0.22, 0.05).ball('#3FE0FF', -0.34, 1.1, 0.56, 0.07);
  } },
  { tall: 1.15, bits: ['#B9C6FF', '#7CFFB0', '#FF5FD0', '#B9C6FF'], draw: (s) => {
    s.pot('#B4C1F5', 0, 0.08, 0, [[0.02, 0], [0.34, 0.02], [0.9, 0.26], [0.92, 0.34], [0.5, 0.5], [0.3, 0.52]]).ring('#FF5FD0', 0, 0.37, 0, 0.9, 0.05, Math.PI / 2);
    s.ball('#7CFFB0', 0, 0.62, 0, 0.42).ball('#D6FFE6', -0.13, 0.84, 0.28, 0.09, 0.06, 0.04, 0.5);
    around(9, (a, i) => s.ball(i % 2 ? '#FFE14D' : '#3FE0FF', Math.sin(a) * 0.72, 0.28, Math.cos(a) * 0.72, 0.08));
    around(3, (a) => s.pipe('#8E9BCB', [[Math.sin(a) * 0.35, 0.12, Math.cos(a) * 0.35], [Math.sin(a) * 0.5, 0, Math.cos(a) * 0.5]], 0.04));
    s.tube('#8E9BCB', 0, 1.1, 0, 0.02, 0.02, 0.2).ball('#FF5FD0', 0, 1.22, 0, 0.07);
  } },
];

const cup: Draw = (s) => s.pot('#7DE3FF', 0, -0.42, 0, [[0.02, 0], [0.26, 0], [0.3, 0.1], [0.38, 0.75], [0.33, 0.74], [0.02, 0.62]]).tube('#FF8A1F', 0, 0.16, 0, 0.36, 0.34, 0.2).pipe('#FF4FA0', [[0.05, 0, 0], [0.16, 0.5, 0], [0.34, 0.62, 0]], 0.045);
const plate: Draw = (s) => s.group(0, 0, 0, () => s.pot('#FFFFFF', 0, 0, 0, [[0.02, 0.02], [0.3, 0], [0.55, 0.12], [0.53, 0.16], [0.3, 0.06], [0.02, 0.05]]).ring('#FF4F6D', 0, 0.13, 0, 0.46, 0.04, Math.PI / 2), 1.2);
const jar = (c: string, lid: string): Draw => (s) => s.pot(c, 0, -0.42, 0, [[0.02, 0], [0.34, 0.02], [0.4, 0.16], [0.4, 0.5], [0.3, 0.64]]).tube(lid, 0, 0.32, 0, 0.33, 0.33, 0.18).brick('#FFFFFF', 0, -0.12, 0.38, 0.4, 0.28, 0.06, 0.05);
const bottle = (c: string, cap: string): Draw => (s) => s.pot(c, 0, -0.52, 0, [[0.02, 0], [0.26, 0.01], [0.28, 0.1], [0.28, 0.56], [0.12, 0.8], [0.1, 0.98]]).tube(cap, 0, 0.5, 0, 0.12, 0.13, 0.14).tube('#FFFFFF', 0, -0.2, 0, 0.29, 0.29, 0.26);
const can = (c: string): Draw => (s) => s.tube(c, 0, 0, 0, 0.3, 0.3, 0.72).tube('#DDE6F7', 0, 0.38, 0, 0.25, 0.3, 0.07).tube('#DDE6F7', 0, -0.38, 0, 0.3, 0.25, 0.07).ball('#FFFFFF', 0, 0, 0.27, 0.18, 0.18, 0.06);
const pot: Draw = (s) => s.tube('#FF7A3D', 0, -0.2, 0, 0.36, 0.25, 0.46).tube('#FF9A5E', 0, 0.05, 0, 0.42, 0.4, 0.14).ball('#36C462', 0, 0.26, 0, 0.34, 0.28, 0.3).ball('#FF4FA0', -0.16, 0.44, 0.12, 0.12).ball('#FFE14D', 0.16, 0.42, 0.14, 0.12);
const lantern: Draw = (s) => s.ball('#FFD23D', 0, 0, 0, 0.4, 0.44, 0.4).tube('#F2304A', 0, 0.4, 0, 0.2, 0.24, 0.12).tube('#F2304A', 0, -0.4, 0, 0.24, 0.2, 0.12).ring('#FF9A1F', 0, 0, 0, 0.4, 0.03, Math.PI / 2).tube('#F2304A', 0, -0.56, 0, 0.03, 0.06, 0.22);
const pane = (c: string, frame: string): Draw => (s) => { s.box(c, 0, 0, 0, 0.8, 0.86, 0.06).box('#FFFFFF', -0.12, 0.1, 0.04, 0.09, 0.6, 0.02, -0.6).box('#FFFFFF', 0.04, 0.02, 0.04, 0.05, 0.5, 0.02, -0.6); for (const k of [-1, 1]) s.box(frame, k * 0.42, 0, 0, 0.1, 1, 0.14).box(frame, 0, k * 0.45, 0, 0.94, 0.1, 0.14); };
const tv: Draw = (s) => s.brick('#8B3DFF', 0, -0.06, 0, 0.92, 0.7, 0.44, 0.12).brick('#7DF0FF', -0.09, -0.06, 0.22, 0.6, 0.48, 0.06, 0.1).ball(GOLD, 0.33, 0.06, 0.24, 0.06).ball(GOLD, 0.33, -0.14, 0.24, 0.06).tube('#DDE6F7', -0.14, 0.45, 0, 0.02, 0.02, 0.4, 0, 0.5).tube('#DDE6F7', 0.14, 0.45, 0, 0.02, 0.02, 0.4, 0, -0.5);
const lamp: Draw = (s) => s.pot('#FFE14D', 0, -0.1, 0, [[0.02, -0.3], [0.26, -0.24], [0.36, 0.02], [0.2, 0.3], [0.16, 0.4]]).tube('#9DB4DC', 0, 0.38, 0, 0.17, 0.16, 0.24).ring('#6F83B5', 0, 0.36, 0, 0.17, 0.025, Math.PI / 2);
const cone: Draw = (s) => s.box('#FF6A1A', 0, -0.4, 0, 0.8, 0.1, 0.8).cone('#FF6A1A', 0, 0.06, 0, 0.32, 0.9).tube('#FFFFFF', 0, 0.02, 0, 0.135, 0.2, 0.18);
const toy = (c: string): Draw => (s) => s.ball(c, 0, 0.16, 0, 0.42, 0.5, 0.42).ball('#FFFFFF', -0.14, 0.34, 0.32, 0.08, 0.12, 0.05, 0.4).cone(c, 0, -0.36, 0, 0.09, 0.12).pipe('#FFFFFF', [[0, -0.4, 0], [0.07, -0.6, 0], [-0.04, -0.8, 0]], 0.02);
const kite: Draw = (s) => s.slab('#FF4F3A', [[0, 0.56], [0, 0.04], [0.42, 0.08]], 0, 0.05).slab(GOLD, [[0, 0.56], [-0.42, 0.08], [0, 0.04]], 0, 0.05).slab('#23C98B', [[0, 0.04], [0, -0.6], [0.42, 0.08]], 0, 0.05).slab('#2B8CFF', [[0, 0.04], [-0.42, 0.08], [0, -0.6]], 0, 0.05).ball('#FFFFFF', 0.04, -0.74, 0, 0.07).ball('#FF4FA0', -0.05, -0.88, 0, 0.07);
const drone: Draw = (s) => { s.brick('#FFFFFF', 0, 0, 0, 0.42, 0.24, 0.5, 0.08).ball('#FF3E5E', 0, -0.02, 0.27, 0.09); for (const x of [-1, 1]) for (const z of [-1, 1]) s.pipe('#3C4468', [[0, 0, 0], [x * 0.38, 0.05, z * 0.34]], 0.04, 3).tube('#7DF0FF', x * 0.38, 0.14, z * 0.34, 0.25, 0.25, 0.03); };
const parcel: Draw = (s) => s.box('#E8AE62', 0, -0.06, 0, 0.76, 0.6, 0.66).box('#FF4FA0', 0, -0.06, 0, 0.14, 0.62, 0.68).box('#FF4FA0', 0, -0.06, 0, 0.78, 0.62, 0.14).ball('#FF4FA0', -0.13, 0.32, 0, 0.14, 0.09, 0.08, 0.4).ball('#FF4FA0', 0.13, 0.32, 0, 0.14, 0.09, 0.08, -0.4);
const sat: Draw = (s) => { s.brick(GOLD, 0, 0, 0, 0.4, 0.5, 0.4, 0.05).group(0, 0.3, 0.1, () => s.add(dish(), '#FFFFFF', ID), -0.8, 0, 0, 0.28); for (const k of [-1, 1]) { s.box('#2B6BFF', k * 0.5, 0, 0, 0.5, 0.42, 0.04); for (const y of [-0.1, 0.1]) s.box('#BFD6FF', k * 0.5, y, 0.03, 0.5, 0.02, 0.02); } };
const gem: Draw = (s) => s.add(new THREE.OctahedronGeometry(0.5), '#5DF2E0', new THREE.Matrix4().makeScale(0.8, 1, 0.8)).add(new THREE.OctahedronGeometry(0.28), '#C9FFF8', new THREE.Matrix4().makeTranslation(0.36, -0.2, 0.16));
const rocket: Draw = (s) => { s.pot('#FFFFFF', 0, -0.4, 0, [[0.16, 0], [0.26, 0.2], [0.26, 0.5], [0.02, 0.98]]).cone(RED, 0, 0.42, 0, 0.17, 0.34).ball('#3FE0FF', 0, 0.02, 0.24, 0.1, 0.1, 0.05); around(3, (a) => s.box(RED, Math.sin(a) * 0.28, -0.32, Math.cos(a) * 0.28, 0.08, 0.32, 0.26, 0, 0, a)); };
const stool: Draw = (s) => { s.tube('#FF5E4D', 0, 0.36, 0, 0.82, 0.82, 0.2, 0, 0, 26).tube('#FFB3A8', 0, 0.48, 0, 0.7, 0.76, 0.08); for (const [x, z] of [[-0.5, -0.5], [0.5, -0.5], [-0.5, 0.5], [0.5, 0.5]]) s.tube(GOLD, x * 1.1, -0.3, z * 1.1, 0.08, 0.07, 1.3, z * -0.25, x * 0.25); s.ring(GOLD, 0, -0.42, 0, 0.72, 0.05, Math.PI / 2); };
/** Things to smash on the way, three looks per place around their own middle; the fourth is the stool that only the table has. */
export const BREAKS: Draw[][] = [
  [cup, plate, jar('#FF5FA8', '#FFE14D'), stool],
  [bottle('#F2304A', '#FFFFFF'), can('#2B8CFF'), jar('#8B3DFF', '#FFFFFF')],
  [pot, lantern, bottle('#23B567', GOLD)],
  [tv, pane('#7DE3FF', '#FF4FA0'), lantern],
  [cone, pane('#A8F0FF', '#FF3E9A'), lamp],
  [toy('#FF3E5E'), kite, toy('#2B8CFF')],
  [drone, parcel, toy('#FF8A1F')],
  [sat, gem, rocket],
];
export const BREAK_BITS: string[][] = [
  ['#7DE3FF', '#FFFFFF', '#FF5FA8', '#FF5E4D'], ['#F2304A', '#2B8CFF', '#B98BFF'], ['#FF7A3D', '#FFD23D', '#23B567'], ['#8B3DFF', '#7DE3FF', '#FFD23D'],
  ['#FF6A1A', '#A8F0FF', '#FFE14D'], ['#FF3E5E', '#FFD23D', '#2B8CFF'], ['#FFFFFF', '#FF4FA0', '#FF8A1F'], ['#FFD23D', '#5DF2E0', '#FFFFFF'],
];

const pillow = (c: string, d: string): Draw => (s) => { s.ball(c, 0, 0, 0, 0.62, 0.46, 0.26).ball(d, 0, 0, 0.24, 0.08, 0.08, 0.05); for (const x of [-1, 1]) for (const y of [-1, 1]) s.ball(c, x * 0.48, y * 0.34, 0, 0.16, 0.14, 0.1, x * y * 0.7).ball(d, x * 0.6, y * 0.44, 0, 0.07); };
export const cloud: Draw = (s) => s.ball('#FFFFFF', 0, 0, 0, 0.62, 0.42, 0.4).ball('#FFFFFF', -0.5, -0.08, 0.05, 0.4, 0.3, 0.32).ball('#FFFFFF', 0.52, -0.06, 0, 0.42, 0.32, 0.34).ball('#EAF4FF', 0.16, 0.26, 0, 0.36, 0.3, 0.3).ball('#D3E6FF', 0, -0.24, 0.02, 0.6, 0.2, 0.3);
const shirt = (c: string, d: string): Draw => (s) => { s.brick(c, 0, -0.1, 0, 0.7, 0.86, 0.12, 0.08).brick(c, -0.42, 0.18, 0, 0.36, 0.3, 0.11, 0.06, 0.45).brick(c, 0.42, 0.18, 0, 0.36, 0.3, 0.11, 0.06, -0.45).brick(d, 0, -0.14, 0.06, 0.7, 0.16, 0.04, 0.03).box('#FFFFFF', 0, 0.42, 0, 1.3, 0.04, 0.04); for (const x of [-0.25, 0.25]) s.box('#E0A050', x, 0.4, 0, 0.07, 0.2, 0.18); };
const roll: Draw = (s) => { s.tube('#FF8FC7', 0, 0, 0, 0.42, 0.42, 1.15, 0, Math.PI / 2, 22).tube('#FFD3EA', 0.58, 0, 0, 0.36, 0.36, 0.04, 0, Math.PI / 2, 22).tube('#FF8FC7', 0.6, 0, 0, 0.2, 0.2, 0.04, 0, Math.PI / 2); for (const x of [-0.25, 0.2]) s.tube('#FFFFFF', x, 0, 0, 0.435, 0.435, 0.12, 0, Math.PI / 2, 22); };
/** Drawers are one unit wide and get stretched to fit; everything else keeps its shape. */
const drawer: Draw = (s) => s.box('#D9FBFF', 0, 0, 0, 1, 0.5, 2.3).box('#FFFFFF', 0, 0.24, 0, 1.02, 0.08, 2.4).box('#00B7C6', 0, -0.1, 1.2, 1.02, 0.8, 0.14).box('#FFFFFF', 0, 0.02, 1.3, 0.3, 0.12, 0.1).box('#8CD94B', -0.22, 0.4, 0.2, 0.3, 0.3, 1.3).box('#FF8A1F', 0.24, 0.38, -0.1, 0.26, 0.26, 1.4);
export const SOFTS: Draw[][] = [
  [pillow('#FF7FB6', '#FFFFFF'), pillow('#FFD23D', '#FF7A1A'), pillow('#9C7BFF', '#FFFFFF')],
  [drawer],
  [shirt('#FFFFFF', '#2B8CFF'), shirt('#FFD23D', '#FF4F3A'), shirt('#7DE3FF', '#FFFFFF')],
  [pillow('#FFFFFF', '#FF5FA8'), pillow('#7DE3FF', '#FFFFFF'), pillow('#FFD23D', '#FFFFFF')],
  [roll], [cloud], [cloud], [cloud],
];
export const SOFT_BITS = ['#FFD0E6', '#D9FBFF', '#FFFFFF', '#FFFFFF', '#FFB3DA', '#FFFFFF', '#FFFFFF', '#FFFFFF'];
