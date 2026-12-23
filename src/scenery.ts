import * as THREE from 'three';
import { PLACES, seeded } from './data';
import { build, glossy, matte, type Shape } from './shape';
import { cloud } from './things';

const TAU = Math.PI * 2, UP = Math.PI / 2;
/** Each place is a tall stack of the same tile, so a drop of any height costs one draw. */
type Plan = {
  sky: [string, string, string]; fog: string; near: number; far: number; key: string; fill: string;
  tall: number; tile: (s: Shape) => void; shelf: (s: Shape) => void; back: (s: Shape) => void; ground: (s: Shape) => void; soft?: boolean;
};
type S = Shape;
const flat = (s: S, color: string, x: number, z: number, w: number, d: number, y = 0, turn = 0) => s.box(color, x, y - 0.05, z, w, 0.1, d, 0, 0, turn);
const disc = (s: S, color: string, x: number, z: number, r: number, y = 0, sides = 40) => s.tube(color, x, y - 0.05, z, r, r, 0.1, 0, 0, sides);
const sides = (f: (k: number) => void) => { f(-1); f(1); };
const tree = (s: S, x: number, z: number, r: number, c = '#2FC45E', d = '#25A84E') => { s.tube('#8A4B22', x, r * 0.5, z, r * 0.14, r * 0.2, r).ball(c, x, r * 1.35, z, r * 0.8).ball(d, x + r * 0.45, r * 1.1, z + r * 0.2, r * 0.5).ball(c, x - r * 0.45, r * 1.15, z + r * 0.25, r * 0.5); };
const jarOn = (s: S, c: string, x: number, y: number, z: number, h = 1.1) => s.tube(c, x, y + h / 2, z, 0.42, 0.42, h, 0, 0, 14).tube('#FFFFFF', x, y + h + 0.09, z, 0.36, 0.36, 0.18, 0, 0, 14).box('#FFFFFF', x, y + h * 0.5, z + 0.4, 0.44, 0.34, 0.06);
const puff = (s: S, x: number, y: number, z: number, size: number) => s.group(x, y, z, () => cloud(s), 0, 0, 0, size);
const bag = (s: S, x: number, y: number, z: number, size: number, a: string, b: string) => s.group(x, y, z, () => {
  for (let i = 0; i < 10; i++) s.add(new THREE.SphereGeometry(1, 3, 12, (i / 10) * TAU, TAU / 10, 0, 2.5), i % 2 ? a : b, new THREE.Matrix4());
  s.tube('#FFFFFF', 0, -0.86, 0, 0.5, 0.42, 0.12).brick('#B9692E', 0, -1.55, 0, 0.42, 0.34, 0.42, 0.05); for (const x2 of [-1, 1]) for (const z2 of [-1, 1]) s.pipe('#FFFFFF', [[x2 * 0.34, -0.9, z2 * 0.34], [x2 * 0.18, -1.4, z2 * 0.18]], 0.015, 2);
}, 0, 0, 0, size);
const glass = (s: S, x: number, y: number, z: number, w: number, h: number, frame: string, pane: string) => s.brick(frame, x, y, z, w, h, 0.3, 0.12).box(pane, x, y, z + 0.16, w - 0.4, h - 0.4, 0.06).box(frame, x, y, z + 0.2, 0.12, h - 0.3, 0.06).box('#FFFFFF', x - w * 0.2, y + h * 0.1, z + 0.2, 0.12, h * 0.4, 0.03, -0.5);

const PLANS: Plan[] = [
  { // Table: a mint kitchen with far too many cupboards.
    sky: ['#D9FFF4', '#8DF3DA', '#5FE3C4'], fog: '#7DEBD0', near: 30, far: 95, key: '#FFFFFF', fill: '#7DEBD0', tall: 11,
    tile: (s) => {
      s.box('#10B997', 0, 0, -5.1, 44, 11, 0.6);
      for (let i = -3; i <= 3; i++) { const x = i * 4.1; s.brick(i % 2 ? '#5CF0D0' : '#3BE3C0', x, 2.7, -4.6, 3.8, 5, 0.4, 0.2).brick(i % 2 ? '#3BE3C0' : '#5CF0D0', x, 2.7, -4.4, 2.7, 3.8, 0.12, 0.2).ball('#FFC800', x + 1.5, 2.7, -4.2, 0.2); }
      s.box('#FF5E4D', 0, -0.35, -4.4, 44, 0.35, 1.5);
      ['#FFC800', '#FF4FA0', '#2B6BFF', '#FF7A1A', '#FFFFFF', '#8B3DFF', '#FF4F3A', '#FFC800', '#2B6BFF', '#FF4FA0'].forEach((c, i) => { const x = -10.6 + i * 2.35; jarOn(s, c, x, -0.18, -4.3, 0.9 + (i % 3) * 0.35); });
      s.box('#0A9E82', 0, -4.7, -4.7, 44, 0.9, 0.3);
      for (let i = -5; i <= 5; i++) s.tube('#FFFFFF', i * 2.2, -2.9, -4.5, 0.05, 0.05, 1.1).tube(['#FF4F3A', '#FFC800', '#2B6BFF'][(i + 6) % 3], i * 2.2, -3.7, -4.45, 0.55, 0.5, 0.35, UP);
      sides((k) => {
        s.tube('#FFFFFF', k * 5.2, 2, 2.2, 0.06, 0.06, 9).pot(k > 0 ? '#FF5E4D' : '#FFC800', k * 5.2, -3.4, 2.2, [[1.3, 0], [1.15, 0.4], [0.5, 1], [0.14, 1.2]]).ball('#FFF6C2', k * 5.2, -3.3, 2.2, 0.5);
        s.box('#FFFFFF', k * 8.4, 1.6, 0, 4, 0.3, 5).box('#0A9E82', k * 10.6, 0, 0, 0.5, 11, 9); jarOn(s, k > 0 ? '#2B6BFF' : '#FF4FA0', k * 7.2, 1.75, 1.2, 1.5); jarOn(s, '#FF7A1A', k * 7.4, 1.75, -1, 1.1); s.ball('#FF4F3A', k * 8.6, 2.4, 1.4, 0.7).ball('#FFC800', k * 9, 2.3, 0, 0.6);
      });
    },
    shelf: (s) => {
      s.brick('#FF5E4D', 0, -0.3, -3.7, 9.4, 0.6, 5, 0.2).box('#FFD23A', 0, -0.02, -3.7, 3.6, 0.06, 5.06).box('#FFD23A', 0, -0.55, -1.16, 3.6, 1.05, 0.06);
      for (const x of [-1.35, -0.45, 0.45, 1.35]) s.box('#FFF3B8', x, -0.014, -3.7, 0.45, 0.06, 5.07).box('#FFF3B8', x, -0.55, -1.155, 0.45, 1.05, 0.06);
      for (let i = 0; i < 9; i++) s.ball(i % 2 ? '#FFD23A' : '#FFF3B8', -1.6 + i * 0.4, -1.08, -1.16, 0.2, 0.2, 0.04).ball('#2B6BFF', -1.6 + i * 0.4, -0.85, -1.12, 0.08, 0.08, 0.03);
      sides((k) => s.tube('#D8402F', k * 4.2, -5.6, -1.8, 0.32, 0.22, 10.4));
    },
    back: (s) => {
      s.box('#2FDDB8', 0, 6, -7.6, 30, 13, 0.4);
      for (let r = 0; r < 5; r++) for (let c = -6; c <= 6; c++) s.brick((r + c) % 2 ? '#4BEBC9' : '#3FE3C0', c * 1.9 + (r % 2) * 0.95, 0.9 + r * 1.3, -7.35, 1.78, 1.18, 0.12, 0.1);
      glass(s, 0, 8.6, -7.2, 5.4, 4, '#FFFFFF', '#7DD8FF'); s.ball('#FFE14D', 1.3, 9.4, -7, 0.6, 0.6, 0.06).ball('#FFFFFF', -1.2, 8.4, -7, 0.8, 0.34, 0.06);
      sides((k) => { s.box('#FFC800', k * 5, 5.3, -6.8, 3.4, 0.25, 1.2); jarOn(s, k > 0 ? '#FF4FA0' : '#FF5E4D', k * 4.2, 5.4, -6.7, 1.1); jarOn(s, '#2B6BFF', k * 5.6, 5.4, -6.7, 0.8); });
    },
    ground: (s) => { flat(s, '#E9FFF8', 0, 0, 90, 90); for (let i = -9; i <= 9; i++) for (let j = -9; j <= 9; j++) if ((i + j) % 2) flat(s, '#35D6B2', i * 3.4, j * 3.4, 3.4, 3.4, 0.03); disc(s, '#FFC800', 0, 0.2, 5, 0.1); disc(s, '#FF5E4D', 0, 0.2, 4.5, 0.14); disc(s, '#FFE9C9', 0, 0.2, 3.9, 0.17); },
  },
  { // Fridge: between the shelves of a very well stocked one.
    sky: ['#FFF3B0', '#8BEFF2', '#22CBD6'], fog: '#5FE0E6', near: 34, far: 105, key: '#FFFBE8', fill: '#7DF0F2', tall: 10,
    tile: (s) => {
      s.box('#0DB6C2', 0, 0, -5.1, 40, 10, 0.6); for (let i = -9; i <= 9; i++) s.box(i % 2 ? '#2AD0DA' : '#18C3CE', i * 1.9, 0, -4.75, 1.1, 10, 0.2);
      s.brick('#FFFFFF', 0, 3.9, -4.5, 5, 1.2, 0.4, 0.3).ball('#FFF3A0', -1, 3.9, -4.3, 0.36, 0.36, 0.1).ball('#FFF3A0', 1, 3.9, -4.3, 0.36, 0.36, 0.1);
      sides((k) => {
        for (const [y, m] of [[2.4, 0], [-2.6, 1]] as const) {
          s.box('#E3FDFF', k * 7.4, y, -0.8, 6.4, 0.22, 7.6).box('#FFFFFF', k * 4.2, y, -0.8, 0.2, 0.5, 7.7);
          if (m === (k > 0 ? 1 : 0)) { s.slab('#FFC800', [[k * 4.8, y + 0.1], [k * 7.4, y + 0.1], [k * 7.4, y + 1.7]].sort((a, b) => a[0] - b[0]) as [number, number][], 0.6, 1.4); s.ball('#E8A400', k * 6.6, y + 0.6, 2.1, 0.22, 0.22, 0.06); s.ball('#FF4F3A', k * 5.2, y + 0.7, -1.4, 0.65).ball('#FF7A1A', k * 6.5, y + 0.7, -1.8, 0.6); }
          else { s.ball('#7ED957', k * 5.6, y + 0.9, 0.9, 1, 0.85, 0.95).ball('#A5EB6F', k * 5.4, y + 1.2, 1.5, 0.6); s.tube('#FF4F3A', k * 7.2, y + 1.1, 1.4, 0.45, 0.45, 2).tube('#FFFFFF', k * 7.2, y + 2.2, 1.4, 0.24, 0.24, 0.4); s.brick('#FFFFFF', k * 5, y + 1.1, -1.8, 1.1, 2, 1.1, 0.1).box('#FF4FA0', k * 5, y + 1, -1.2, 0.8, 0.9, 0.08); }
        }
        s.box('#FFC800', k * 11, 0, 0, 0.6, 10, 11);
      });
    },
    shelf: (s) => { s.brick('#FFC800', 0, -0.45, -3.7, 8.6, 0.9, 5, 0.35).brick('#FFD84A', 0, -6, -1.7, 8.2, 10, 1, 0.3).brick('#FFFFFF', 2.9, -3.2, -1, 0.3, 2.4, 0.3, 0.1); s.ball('#FF4F3A', -2.6, -1.7, -1.15, 0.34, 0.34, 0.1).ball('#2B6BFF', -1.7, -2.2, -1.15, 0.3, 0.3, 0.1).brick('#FFFFFF', -2.2, -2.7, -1.15, 1.3, 1, 0.08, 0.05, 0.1).ball('#FF4FA0', 1.4, -1.9, -1.15, 0.28, 0.28, 0.1); },
    back: (s) => {
      s.box('#12BECB', 0, 6, -7.6, 30, 13, 0.4); for (let i = -7; i <= 7; i++) s.box('#22CDD8', i * 2, 6, -7.35, 1, 13, 0.1);
      s.box('#FFFFFF', 0, 5.6, -6.8, 14, 0.25, 1.6); ['#FF4F3A', '#FFC800', '#FF4FA0', '#2B6BFF', '#FF7A1A', '#7ED957'].forEach((c, i) => { if (i % 2) s.brick(c, -5 + i * 2, 6.6, -6.8, 1.3, 1.8, 1, 0.12).box('#FFFFFF', -5 + i * 2, 6.6, -6.25, 0.9, 0.5, 0.06); else jarOn(s, c, -5 + i * 2, 5.7, -6.8, 1.4); });
      s.brick('#FFC800', -5.6, 2.2, -7, 2.6, 4, 0.6, 0.2).brick('#FF5E4D', 5.6, 2, -7, 2.4, 3.6, 0.6, 0.2);
    },
    ground: (s) => { flat(s, '#FFF6CC', 0, 0, 90, 90); for (let i = -8; i <= 8; i++) for (let j = -8; j <= 8; j++) if ((i + j) % 2) flat(s, '#FFC93A', i * 3.8, j * 3.8, 3.8, 3.8, 0.03); disc(s, '#0DB6C2', 0, 0.2, 5, 0.1); disc(s, '#FFFFFF', 0, 0.2, 4.4, 0.14); disc(s, '#9FF3F5', 0, 0.2, 3.9, 0.17); },
  },
  { // Balcony: a sunny coral house.
    sky: ['#1C8BFF', '#7CCBFF', '#BDEBFF'], fog: '#A9E2FF', near: 45, far: 130, key: '#FFF4D6', fill: '#9AD8FF', tall: 12,
    tile: (s) => {
      s.box('#FF6B57', 0, 0, -5.1, 27, 12, 0.6); s.box('#FFFFFF', 0, 5.6, -4.7, 27, 0.5, 0.4);
      for (const x of [-10, -5, 0, 5, 10]) {
        glass(s, x, 1.6, -4.7, 2.4, 3.6, '#FFFFFF', '#63D3F5'); sides((k) => { s.brick('#00B7B0', x + k * 1.75, 1.6, -4.6, 0.95, 3.6, 0.2, 0.06); for (let i = 0; i < 5; i++) s.box('#009A95', x + k * 1.75, 0.3 + i * 0.65, -4.45, 0.7, 0.12, 0.06); });
        s.box('#FFFFFF', x, -0.6, -4.3, 3, 0.55, 0.8); for (let i = 0; i < 6; i++) s.ball(i % 2 ? '#FF3E9A' : '#FFE14D', x - 1.25 + i * 0.5, -0.12, -4.1 + (i % 2) * 0.2, 0.32).ball('#34C45E', x - 1.2 + i * 0.5, -0.3, -4.2, 0.3);
        for (let i = 0; i < 6; i++) s.box(i % 2 ? '#FFFFFF' : '#FFC800', x - 1.5 + i * 0.6, 4, -4, 0.6, 0.12, 1.6, 0, 0.5);
      }
      sides((k) => {
        s.box('#FFB83D', k * 13.5, 0, 0, 0.8, 12, 9); for (const z of [-2.4, 2.4]) s.box('#FFFFFF', k * 13, 1.4, z, 0.3, 3.6, 2.2).box('#63D3F5', k * 12.85, 1.4, z, 0.2, 3, 1.6);
        s.box('#FFFFFF', k * 5.6, -3.2, -3.4, 3, 0.3, 2.2); for (let i = 0; i < 6; i++) s.tube('#FFFFFF', k * 5.6 - 1.35 + i * 0.54, -2.5, -2.4, 0.07, 0.07, 1.2, 0, 0, 6); s.box('#00B7B0', k * 5.6, -1.85, -2.4, 3.1, 0.16, 0.2); s.ball('#34C45E', k * 5.6, -2.4, -3.2, 0.8, 0.8, 0.6).ball('#FF3E9A', k * 5.3, -1.9, -2.9, 0.26);
      });
      s.box('#FFFFFF', 0, -4.6, 2.6, 27, 0.05, 0.05); ['#FFC800', '#FF3E9A', '#2B6BFF', '#FFFFFF', '#00B7B0', '#FF7A1A'].forEach((c, i) => { const x = i < 3 ? -11 + i * 2.7 : 5.4 + (i - 3) * 2.7; s.brick(c, x, -5.3, 2.6, 1.3, 1.4, 0.08, 0.05); });
    },
    shelf: (s) => { s.brick('#FFFFFF', 0, -0.3, -3.7, 10.4, 0.6, 5, 0.12).box('#00B7B0', 0, -0.72, -3.6, 10, 0.28, 4.6); for (let i = 0; i < 9; i++) s.brick(i % 2 ? '#FFFFFF' : '#FFC800', -4.6 + i * 1.15, -1.3, -1.45, 1.1, 0.9, 0.1, 0.1); sides((k) => { s.tube('#E8622C', k * 3.9, 0.45, -2.4, 0.55, 0.38, 0.9).ball('#34C45E', k * 3.9, 1.2, -2.4, 0.72, 0.6, 0.6); for (let i = 0; i < 4; i++) s.ball(k > 0 ? '#FF3E9A' : '#FFE14D', k * 3.9 - 0.4 + i * 0.27, 1.45 + (i % 2) * 0.24, -1.95, 0.17); }); },
    back: (s) => { s.box('#FF6B57', 0, 6, -7.6, 30, 13, 0.4); glass(s, 0, 4.2, -7.3, 5, 7.4, '#FFFFFF', '#4CC6EE'); sides((k) => { s.brick('#00B7B0', k * 3.4, 4.2, -7.2, 1.7, 7.4, 0.24, 0.08); for (let i = 0; i < 9; i++) s.box('#009A95', k * 3.4, 1.2 + i * 0.75, -7.05, 1.3, 0.16, 0.08); s.ball('#FFE14D', k * 5.6, 6, -7, 0.4).box('#FFFFFF', k * 5.6, 6.6, -7.2, 0.3, 0.8, 0.3); }); for (let i = 0; i < 9; i++) s.box(i % 2 ? '#FFFFFF' : '#FFC800', -4 + i, 8.7, -6.4, 1, 0.14, 2.2, 0, 0.45); },
    ground: (s) => {
      flat(s, '#4FD06A', 0, 0, 160, 160); for (let i = -8; i <= 8; i++) flat(s, '#5FDC78', i * 9, 0, 4.5, 160, 0.02);
      flat(s, '#FFE2B0', 0, 1, 18, 13, 0.06); for (let i = -4; i <= 4; i++) for (let j = -3; j <= 3; j++) if ((i + j) % 2) flat(s, '#FFD08A', i * 2, 1 + j * 1.85, 2, 1.85, 0.09);
      s.box('#FFFFFF', 0, 0.02, 14, 12.6, 0.3, 7.6); s.box('#27B7F5', 0, 0.12, 14, 11.6, 0.3, 6.6); for (let i = 0; i < 5; i++) s.box('#8FE3FF', -4 + i * 2, 0.29, 12.6 + (i % 3) * 1.4, 1.4, 0.02, 0.16);
      for (const [x, z, a] of [[-7.4, 2, '#FF3E9A'], [7.4, 3, '#2B6BFF'], [-9, 9, '#FFC800'], [9.4, 10, '#FF5E4D']] as const) { s.tube('#FFFFFF', x, 1.4, z, 0.1, 0.1, 2.8).cone(a, x, 3.1, z, 2.1, 1, 0, 0, 10).ball('#FFFFFF', x, 3.7, z, 0.2); }
      for (const [x, z, r] of [[-14, 0, 3], [15, 5, 3.4], [-17, 13, 4], [18, 17, 4], [-24, 5, 4], [26, -2, 4], [-10, 24, 3.4], [12, 26, 3.6]]) tree(s, x, z, r);
    },
  },
  { // Rooftop: a tower at sunset.
    sky: ['#7A2BC4', '#FF6A3D', '#FFB347'], fog: '#FF9A4A', near: 50, far: 170, key: '#FFD79A', fill: '#FF7FA0', tall: 14,
    tile: (s) => {
      s.box('#3C2A8C', 0, 0, -5.3, 22, 14, 1); for (let c = -4; c <= 4; c++) for (let r = 0; r < 4; r++) { const lit = (c * 7 + r * 5 + 40) % 3; s.brick(lit ? (lit > 1 ? '#FFD23D' : '#FF8F3A') : '#5B47C2', c * 2.35, -5 + r * 3.5, -4.75, 1.6, 2.4, 0.16, 0.1); }
      s.box('#FF4F8B', 0, 6.7, -4.7, 22.4, 0.6, 1.2);
      sides((k) => {
        s.box('#FF4F6D', k * 15, 0, -2, 7, 14, 9).box('#B92E86', k * 24, 0, 6, 8, 14, 12); for (let r = 0; r < 4; r++) for (let z = 0; z < 3; z++) s.box((r + z) % 3 ? '#FFE07A' : '#A52A66', k * 11.45, -5 + r * 3.5, -5 + z * 3, 0.1, 2, 1.7).box((r + z) % 2 ? '#FFE07A' : '#D93A6B', k * 12.6 + k * z * 2.2, -5 + r * 3.5, 2.55, 1.4, 2, 0.1);
        s.box('#FFC21A', k * 7.4, -3, -3.6, 5, 0.18, 2.2).box('#FFC21A', k * 7.4, -2, -2.5, 5, 0.1, 0.1); for (let i = 0; i < 6; i++) s.box('#FFC21A', k * 7.4 - 2.4 + i * 0.96, -2.5, -2.5, 0.1, 1, 0.1); s.box('#FFC21A', k * 7.4, 0.4, -3.2, 0.2, 8, 0.16, k * 0.7);
      });
      s.brick('#00C2C7', -7, 2.8, -2.6, 0.5, 5.4, 2.6, 0.2).brick('#FFFFFF', -6.7, 2.8, -2.6, 0.2, 4.6, 2, 0.1);
    },
    shelf: (s) => { s.box('#FF4F8B', 0, -0.25, -3.7, 12, 0.5, 5).box('#3C2A8C', 0, -1.4, -3.6, 11.6, 1.9, 4.6); for (let i = -5; i <= 5; i++) s.box(i % 2 ? '#FFD23D' : '#FF8F3A', i * 1.05, -1.35, -1.27, 0.7, 1, 0.06); sides((k) => s.brick('#8AA0D8', k * 4.4, 0.7, -3.6, 1.6, 1.4, 1.6, 0.1).tube('#3C4468', k * 4.4, 0.75, -2.78, 0.5, 0.5, 0.1, UP)); },
    back: (s) => {
      s.ball('#FFE27A', 2.6, 5.6, -22, 4.6, 4.6, 0.3); for (const [x, h, c, w] of [[-13, 9, '#C22F7E', 5], [-7.5, 5.5, '#E8457A', 5], [-2, 3.6, '#B92E86', 5], [5, 4.4, '#D93A6B', 5], [10, 8, '#A52A86', 5]] as const) { s.box(c, x, h / 2 - 3, -17, w, h + 6, 3); for (let r = 0; r < h - 1; r += 1.3) for (let i = 0; i < 3; i++) if ((r * 10 + i) % 4 > 1) s.box('#FFE07A', x - 1.4 + i * 1.4, r + 0.4, -15.45, 0.7, 0.8, 0.05); }
      s.tube('#B9692E', -4.4, 5, -9, 1.6, 1.7, 3).cone('#E8303A', -4.4, 7.3, -9, 2, 1.6).ring('#7A3B12', -4.4, 4.4, -9, 1.7, 0.08, UP); for (const x of [-5.5, -3.3]) s.tube('#7A3B12', x, 1.7, -8.4, 0.14, 0.14, 3.8);
    },
    ground: (s) => {
      flat(s, '#6B3FA8', 0, 0, 260, 260); flat(s, '#FF8F5A', 0, 1, 22, 15, 0.06); for (let i = -5; i <= 5; i++) for (let j = -3; j <= 3; j++) if ((i + j) % 2) flat(s, '#FFA873', i * 2, 1 + j * 2.1, 2, 2.1, 0.1);
      flat(s, '#4A2B86', 0, 15, 260, 10, 0.04); for (let i = -14; i <= 14; i++) flat(s, '#FFE07A', i * 5, 15, 2.4, 0.4, 0.08); for (let i = -4; i <= 4; i++) flat(s, '#FFFFFF', i * 1.5, 15, 0.8, 8, 0.1);
      sides((k) => { flat(s, '#4A2B86', k * 38, 0, 10, 260, 0.05); for (let i = 0; i < 4; i++) s.group(k * 9.4, 0, -2 + i * 3.6, () => tree(s, 0, 0, 1.5, '#FFC21A', '#FF8F3A')); });
      for (const [x, z, h, c] of [[-26, 30, 14, '#D93A6B'], [24, 32, 18, '#B92E86'], [0, 38, 10, '#FF5E6D'], [-52, 10, 20, '#C22F7E'], [54, 14, 16, '#E8457A'], [-50, 44, 14, '#FF6A5A'], [50, 50, 20, '#A52A86']] as const) { s.box(c, x, h / 2, z, 16, h, 14).box('#FFB347', x, h + 0.2, z, 14, 0.4, 12).box('#5B47C2', x + 3, h + 1.2, z, 4, 2, 4); }
    },
  },
  { // Crane: yellow steel over a half-built navy tower.
    sky: ['#1238D6', '#4F8BFF', '#A9D4FF'], fog: '#8FC0FF', near: 60, far: 190, key: '#FFFFFF', fill: '#7FB2FF', tall: 12,
    tile: (s) => {
      for (const x of [-2.2, 2.2]) for (const z of [-5, -8.6]) s.box('#FFC800', x, 0, z, 0.55, 12, 0.55);
      for (let i = 0; i < 3; i++) { const y = -4 + i * 4; s.box('#FFC800', 0, y - 2, -5, 4.6, 0.32, 0.32).box('#FFB000', 0, y, -5, 0.3, 5.8, 0.24, i % 2 ? 0.82 : -0.82).box('#FFB000', -2.2, y, -6.8, 0.24, 5, 0.3, 0, i % 2 ? 0.75 : -0.75).box('#FFB000', 2.2, y, -6.8, 0.24, 5, 0.3, 0, i % 2 ? -0.75 : 0.75); }
      sides((k) => {
        for (const y of [-5.6, 0.4]) {
          s.box('#1B2C8F', k * 11, y, -2, 12, 0.7, 11).box('#FF4F3A', k * 5.1, y, -2, 0.3, 0.72, 11.1); for (const x of [6, 11, 16]) s.box('#2B45C9', k * x, y + 3, 2.6, 0.7, 6, 0.7).box('#2B45C9', k * x, y + 3, -6, 0.7, 6, 0.7);
          s.box(y > 0 ? '#FF3E9A' : '#FFC800', k * 8.5, y + 1.6, 3, 4, 2.4, 0.12).box('#7DE3FF', k * 13.5, y + 3.1, -5.7, 4, 5, 0.1);
        }
        s.box('#FFC800', k * 7.4, 1.6, -1, 1.6, 1.6, 1.6).box('#FF7A1A', k * 7.6, -4.6, 0.6, 1.4, 1.2, 2.6).tube('#FF7A1A', k * 9.4, 1.6, 0.4, 0.6, 0.6, 1.7);
      });
    },
    shelf: (s) => {
      s.box('#FFC800', 0, -0.12, -3.6, 8.6, 0.24, 4.8).box('#FFB000', 0, -0.55, -3.6, 8.4, 0.66, 0.6).box('#FFC800', 0, -0.95, -3.6, 8.6, 0.24, 4.6); for (let i = 0; i < 9; i++) s.box(i % 2 ? '#1B1464' : '#FFC800', -4 + i, -0.12, -1.17, 0.7, 0.24, 0.04);
      sides((k) => s.pipe('#33406F', [[k * 4, 0, -3.6], [k * 2, 5, -4.6], [0, 9.6, -5.4]], 0.07, 8).ball('#FF4F3A', k * 4, 0.1, -3.6, 0.22)); s.brick('#FF4F3A', 0, 9.8, -5.4, 1.2, 1, 0.8, 0.15).tube('#33406F', 0, 16, -5.4, 0.1, 0.1, 12);
    },
    back: (s) => { for (const [x, h, c] of [[-12, 7, '#2B45C9'], [-6, 3, '#3A5BE8'], [7, 4.4, '#3A5BE8'], [13, 9, '#2B45C9']] as const) { s.box(c, x, h / 2 - 6, -20, 5.4, h + 12, 3); for (let r = -4; r < h - 1; r += 1.6) for (let i = 0; i < 3; i++) s.box((r + i) % 2 ? '#9CD0FF' : '#5E82FF', x - 1.6 + i * 1.6, r, -18.4, 0.9, 1, 0.06); } puff(s, -5, 6.6, -16, 2.2); puff(s, 5.4, 8.6, -17, 2.6); s.ball('#FFF2B0', 6.4, 5.4, -21, 1.6, 1.6, 0.2); },
    ground: (s) => {
      flat(s, '#5C86F5', 0, 0, 300, 300); disc(s, '#FFB347', 0, 2, 20, 0.05); disc(s, '#FFC56B', 0, 2, 15, 0.08); for (let i = -16; i <= 16; i++) flat(s, i % 2 ? '#1B1464' : '#FFC800', i * 0.62, 6.6, 0.62, 0.9, 0.12);
      s.cone('#F09A3A', -9, 1.6, 5, 3.6, 3.4).cone('#F09A3A', 9.6, 1.2, 8, 3, 2.6); for (const [x, z] of [[-5, 7.4], [5, 7.4], [-6.4, 2], [6.6, 1]]) s.cone('#FF5A1A', x, 0.7, z, 0.45, 1.4).box('#FF5A1A', x, 0.08, z, 1.1, 0.16, 1.1).tube('#FFFFFF', x, 0.7, z, 0.2, 0.28, 0.3);
      for (const [x, z, h, c] of [[-34, 22, 16, '#2B45C9'], [34, 26, 22, '#3A5BE8'], [-30, 56, 26, '#1F36B0'], [30, 60, 14, '#4F72FF'], [0, 58, 18, '#2B45C9'], [-66, 30, 20, '#3A5BE8'], [66, 34, 24, '#2B45C9']] as const) s.box(c, x, h / 2, z, 18, h, 16).box('#FFFFFF', x, h + 0.3, z, 16, 0.6, 14).box('#7DE3FF', x, h + 0.6, z, 8, 0.4, 8);
    },
  },
  { // Balloon: pink dawn over a patchwork of fields.
    sky: ['#8A6BFF', '#FF9FD6', '#FFD3E6'], fog: '#FFB6DC', near: 60, far: 210, key: '#FFF0DC', fill: '#D7A8FF', tall: 26, soft: true,
    tile: (s) => {
      bag(s, -8.4, 5, 3.6, 2.2, '#FF4F6D', '#FFE14D'); bag(s, 9.4, -5, -4.6, 2.6, '#2B6BFF', '#FFFFFF'); bag(s, -11.5, -8, -7, 2.1, '#00C2C7', '#FF7FD1');
      puff(s, 7.6, 7, 3, 2.6); puff(s, -7, -2.2, -5.5, 2.9); puff(s, 6.4, -11, 5, 2.4); puff(s, 0.4, 2, -12, 3.6); puff(s, -9, 11, -3, 2.8); puff(s, 12, 1, 6, 3);
      for (const [x, y, z, c] of [[5.4, 2, -2, '#FF3E9A'], [-5.4, -7, 1.4, '#8B3DFF'], [5.8, -9, -3, '#FFC800'], [-5.6, 8.6, 0, '#00C2C7']] as const) s.ball(c, x, y, z, 0.5, 0.62, 0.5).pipe('#FFFFFF', [[x, y - 0.6, z], [x + 0.1, y - 1.3, z], [x - 0.1, y - 2, z]], 0.03, 4);
    },
    shelf: (s) => { s.brick('#C97A3A', 0, -0.22, -3.7, 7.4, 0.44, 5, 0.12).brick('#A85C22', 0, -1.7, -3.7, 7, 2.6, 4.6, 0.2); for (let r = 0; r < 4; r++) for (let c = 0; c < 10; c++) s.box((r + c) % 2 ? '#C97A3A' : '#8F4A18', -3.1 + c * 0.69, -0.8 - r * 0.58, -1.37, 0.62, 0.5, 0.08); sides((k) => { s.pipe('#FFFFFF', [[k * 3.4, 0, -1.6], [k * 3.9, 4, -2.6], [k * 4.6, 8.6, -4]], 0.07, 8).pipe('#FFFFFF', [[k * 3.4, 0, -5.6], [k * 3.9, 4, -5.8], [k * 4.6, 8.6, -6]], 0.07, 8).ball('#FFC800', k * 2.4, -1, -1.2, 0.5, 0.8, 0.4); }); },
    back: (s) => {
      const c = ['#FF3E9A', '#FFC800', '#8B3DFF', '#FF7A1A', '#00C2C7', '#FFFFFF']; for (let i = 0; i < 12; i++) for (let r = 0; r < 3; r++) s.add(new THREE.SphereGeometry(8.4, 3, 6, (i / 12) * TAU, TAU / 12, 1.15 + r * 0.46, 0.46), c[(i + r) % 6], new THREE.Matrix4().makeTranslation(0, 12.4, -5));
      puff(s, -7, 2.4, -15, 3); puff(s, 7.6, 0.6, -14, 2.8); bag(s, 6.6, 5.4, -20, 1.5, '#2B6BFF', '#FFE14D'); bag(s, -6.8, 6.6, -24, 1.4, '#FF4F6D', '#FFFFFF');
    },
    ground: (s) => { const c = ['#7ED957', '#FFD84A', '#FF8FC7', '#4CC27A', '#B58BFF', '#FFA44A'], r = seeded(5); flat(s, '#6BCF63', 0, 0, 380, 380); for (let i = -8; i <= 8; i++) for (let j = -7; j <= 8; j++) { const k = Math.floor(r() * 6); flat(s, c[k], i * 13, j * 13, 12, 12, 0.04); if (k % 3 === 0) for (let n = -2; n <= 2; n++) flat(s, k ? '#38A765' : '#93E86C', i * 13 + n * 2.3, j * 13, 0.8, 11.4, 0.07); } disc(s, '#8CEB6C', 0, 1, 8, 0.12); flat(s, '#5AC8FF', 22, 0, 5, 380, 0.08, 0.3); for (let i = 0; i < 22; i++) { const a = r() * TAU, d = 11 + r() * 34; tree(s, Math.sin(a) * d, Math.abs(Math.cos(a) * d) - 4, 1.4 + r()); } s.box('#FFFFFF', -14, 2, 18, 6, 4, 5).cone('#FF4F3A', -14, 5.4, 18, 5, 3, 0, 0, 4); },
  },
  { // Plane: thin air, then an island.
    sky: ['#0B2FA8', '#2E8BFF', '#9ADBFF'], fog: '#7CC6FF', near: 70, far: 240, key: '#FFFFFF', fill: '#8FCBFF', tall: 30, soft: true,
    tile: (s) => {
      puff(s, 7.4, 9, 2, 3); puff(s, -7.6, 3, -4, 3.3); puff(s, 8, -4, -6, 3); puff(s, -7, -10, 4, 2.8); puff(s, 0, -7, -13, 4.4); puff(s, 13, 3, 6, 4); puff(s, -13, 12, 2, 4);
      s.group(-9, -3, 3, () => { for (let i = 0; i < 8; i++) s.add(new THREE.SphereGeometry(1.7, 3, 6, (i / 8) * TAU, TAU / 8, 0, UP), i % 2 ? '#FF4F3A' : '#FFFFFF', new THREE.Matrix4()); s.box('#FFC800', 0, -2.2, 0, 1, 1, 1); for (const x of [-1, 1]) s.pipe('#FFFFFF', [[x * 1.6, 0, 0], [x * 0.4, -1.7, 0]], 0.03, 2); });
      s.group(10, 11, -5, () => s.ball('#FFC800', 0, 0, 0, 1.2, 1.4, 1.2).ring('#FF3E9A', 0, 0, 0, 1.2, 0.1, UP).box('#FFFFFF', 0, -2.2, 0, 0.7, 0.6, 0.7).tube('#FFFFFF', 0, -1.6, 0, 0.04, 0.04, 0.8));
    },
    shelf: (s) => { s.brick('#FFFFFF', 0, -0.22, -3.7, 9, 0.44, 5, 0.2).brick('#D6E6FF', 0, -0.7, -3.8, 8.4, 0.6, 4.4, 0.15).box('#FF4F3A', 0, 0.01, -1.6, 9, 0.02, 0.4); for (let i = 0; i < 8; i++) s.box('#0B2FA8', -3.9 + i * 1.12, 0.02, -2.1, 0.6, 0.02, 0.14, 0, 0, 0.5); },
    back: (s) => {
      s.tube('#FFFFFF', 0, 3.8, -9.6, 5, 5, 44, 0, UP, 40).tube('#0E5BFF', 0, 1.2, -9.4, 5, 5, 44, 0, UP, 40);
      s.brick('#0B2FA8', 0, 3.4, -5.3, 4.6, 6.6, 1.4, 0.7).brick('#FFC800', 0, 3.4, -5, 4, 6, 1.3, 0.6); sides((k) => { for (let i = 0; i < 3; i++) s.brick('#0B2FA8', k * (4.2 + i * 2.1), 5.5, -5.05, 1.1, 1.5, 0.4, 0.4).brick('#9ADBFF', k * (4.2 + i * 2.1), 5.5, -4.95, 0.8, 1.2, 0.4, 0.3); }); puff(s, -7, -2, -3, 2); puff(s, 7, -3, -4, 2.4);
    },
    ground: (s) => {
      flat(s, '#0E8FF0', 0, 0, 420, 420); disc(s, '#3FC4FF', 0, 4, 34, 0.04); disc(s, '#8FF0FF', 0, 4, 25, 0.07); disc(s, '#FFE29A', 0, 4, 19, 0.1); disc(s, '#FFD271', 0, 2, 9, 0.13);
      for (const [x, z, r] of [[-12, 8, 6], [12, 10, 6.6], [0, 17, 7]]) disc(s, '#4FD06A', x, z, r, 0.16);
      for (const [x, z] of [[-9, 6], [-14, 10], [10, 8], [15, 12], [-4, 16], [5, 18], [-7.4, -4], [8, -4]]) { s.pipe('#A8662A', [[x, 0, z], [x + 0.3, 2.4, z], [x + 0.9, 4.6, z]], 0.24, 8); for (let i = 0; i < 6; i++) { const a = (i / 6) * TAU; s.ball('#23B567', x + 0.9 + Math.sin(a) * 1.1, 4.6, z + Math.cos(a) * 1.1, 1.2, 0.14, 0.4, 0, 0); } s.ball('#7A431D', x + 0.8, 4.2, z + 0.2, 0.26); }
      s.cone('#8A5A3A', 0, 4.4, 19, 5.4, 8).ball('#FF5E1A', 0, 8, 19, 1.4, 0.6, 1.4); for (const [x, z] of [[-60, 40], [70, 20], [40, 90], [-46, 96]]) { disc(s, '#FFE29A', x, z, 13, 0.08); disc(s, '#4FD06A', x, z, 9.6, 0.12); }
    },
  },
  { // Moon: purple rock, a long way down.
    sky: ['#12063A', '#3A1290', '#1A0850'], fog: '#2A0E70', near: 90, far: 300, key: '#FFF1FF', fill: '#8B5BFF', tall: 32,
    tile: (s) => {
      const r = seeded(9), c = ['#A77BFF', '#7A4BE0', '#C9A8FF', '#FF7FD1'];
      for (let i = 0; i < 9; i++) { const k = i % 2 ? 1 : -1, x = k * (5.6 + r() * 7), y = -15 + i * 3.6, z = -9 + r() * 15, q = 0.7 + r() * 1.3; s.add(new THREE.IcosahedronGeometry(q, 1), c[i % 4], new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(r() * 3, r() * 3, 0)).setPosition(x, y, z)); s.ball('#5A2FC0', x + q * 0.3, y + q * 0.7, z + q * 0.3, q * 0.3, q * 0.12, q * 0.3); }
      for (let i = 0; i < 46; i++) { const a = r() * TAU, d = 7 + r() * 26; s.ball(i % 5 ? '#FFFFFF' : '#FFE14D', Math.sin(a) * d, -16 + r() * 32, Math.cos(a) * d - 3, 0.1 + r() * 0.12); }
      s.group(-15, 4, -8, () => s.ball('#FF9A4A', 0, 0, 0, 3).ring('#FFE14D', 0, 0, 0, 4.4, 0.3, 1.2)).ball('#00C2C7', 17, -9, -2, 2.4);
    },
    shelf: (s) => { s.ball('#B79BFF', 0, -1.3, -4.2, 6.4, 1.32, 3.4).ball('#8E68F0', 0, -2.4, -4.2, 5.6, 1.6, 2.8).box('#B79BFF', 0, -0.2, -3.6, 5.4, 0.42, 4.7); for (const [x, z, r] of [[-2.6, -2.2, 0.5], [2.8, -3, 0.6], [2.2, -1.7, 0.28], [-3.8, -3.6, 0.5]]) s.ball('#8E68F0', x, 0.0, z, r, 0.06, r * 0.8).ring('#D9C8FF', x, 0.02, z, r, 0.06, UP); },
    back: (s) => {
      s.ball('#9B78F5', -8, -2, -12, 9, 4.4, 5).ball('#7A4BE0', 8, -2.6, -14, 10, 5.4, 5); s.tube('#FFFFFF', 3.7, 1.9, -5.4, 0.06, 0.06, 4).box('#FF3E9A', 4.6, 3.3, -5.4, 1.8, 1.1, 0.06).ball('#FFFFFF', 4.6, 3.2, -5.34, 0.26, 0.22, 0.03); for (const x of [-0.24, -0.08, 0.08, 0.24]) s.ball('#FFFFFF', 4.6 + x, 3.52 - Math.abs(x) * 0.4, -5.34, 0.08, 0.1, 0.03);
      const r = seeded(3); for (let i = 0; i < 70; i++) s.ball(i % 6 ? '#FFFFFF' : '#FFE14D', -16 + r() * 32, 1 + r() * 17, -24, 0.05 + r() * 0.1); s.group(-5.4, 7.6, -20, () => s.ball('#FF9A4A', 0, 0, 0, 1.6).ring('#FFE14D', 0, 0, 0, 2.4, 0.18, 1.2, TAU, 0, 0.3));
    },
    ground: (s) => { flat(s, '#4FD06A', 0, 0, 420, 420); const r = seeded(8), c = ['#6FE07F', '#8CEB6C', '#FFD84A', '#3DBB62']; for (let i = -7; i <= 7; i++) for (let j = -6; j <= 8; j++) flat(s, c[Math.floor(r() * 4)], i * 15, j * 15, 14, 14, 0.04); disc(s, '#FFFFFF', 0, 1, 9, 0.1); disc(s, '#FF3E9A', 0, 1, 8.4, 0.14); disc(s, '#FFFFFF', 0, 1, 7.4, 0.17); disc(s, '#8B3DFF', 0, 1, 5.4, 0.2); for (let i = 0; i < 26; i++) { const a = r() * TAU, d = 14 + r() * 40; tree(s, Math.sin(a) * d, Math.abs(Math.cos(a) * d) - 3, 1.6 + r() * 1.4); } },
  },
];
/** What the Moon trip falls through after it has gone through the clouds. */
const AIR = PLANS[6];

export function gradient(colors: [string, string, string]) {
  const g = new THREE.SphereGeometry(300, 24, 24), p = g.getAttribute('position'), out = new Float32Array(p.count * 3), a = new THREE.Color(colors[0]), b = new THREE.Color(colors[1]), c = new THREE.Color(colors[2]), v = new THREE.Color();
  for (let i = 0; i < p.count; i++) { const y = p.getY(i) / 300; v.copy(b); if (y > 0) v.lerp(a, Math.min(1, y * 1.5)); else v.lerp(c, Math.min(1, -y * 3)); v.toArray(out, i * 3); }
  g.setAttribute('color', new THREE.BufferAttribute(out, 3));
  return g;
}

export function makeScenery(place: number) {
  const plan = PLANS[place], deep = PLACES[place].deep, space = PLACES[place].rule === 'space', root = new THREE.Group(), stage = new THREE.Group(), mat = matte(), shiny = glossy(40), skyMat = new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide, fog: false, depthWrite: false });
  const sky = new THREE.Mesh(gradient(plan.sky), skyMat);
  sky.renderOrder = -10; sky.frustumCulled = false;
  const stack = (draw: (s: Shape) => void, tall: number, from: number, to: number) => {
    const n = Math.max(1, Math.ceil((to - from) / tall)), m = new THREE.InstancedMesh(build(draw), mat, n), o = new THREE.Object3D();
    for (let i = 0; i < n; i++) { o.position.set(0, -to + tall * (i + 0.5), 0); o.scale.set((plan.soft || space) && i % 2 ? -1 : 1, 1, 1); o.updateMatrix(); m.setMatrixAt(i, o.matrix); }
    m.frustumCulled = false; root.add(m); return m;
  };
  // Mirrored tiles turn inside out, so both faces have to be drawn there.
  if (plan.soft || space) mat.side = THREE.DoubleSide;
  const tiles = space ? stack(plan.tile, plan.tall, 6, deep * 0.55) : stack(plan.tile, plan.tall, plan.soft ? 14 : 1, deep);
  const air = space ? stack(AIR.tile, AIR.tall, deep * 0.58, deep) : null;
  const back = new THREE.Mesh(build(plan.back), mat), shelf = new THREE.Mesh(build(plan.shelf), shiny), ground = new THREE.Mesh(build(plan.ground), mat);
  ground.position.y = -deep; back.frustumCulled = ground.frustumCulled = false;
  stage.add(shelf); root.add(back, ground, stage);
  let earth: THREE.Mesh | null = null, day: THREE.Mesh | null = null;
  if (space) {
    earth = new THREE.Mesh(build((s) => { const r = seeded(4); s.ball('#1F8BFF', 0, 0, 0, 10); for (let i = 0; i < 16; i++) { const a = r() * TAU, y = 0.15 + r() * 0.85, q = Math.sqrt(1 - y * y); s.ball(i % 3 ? '#3FCF6A' : '#FFFFFF', Math.sin(a) * q * 9.7, y * 9.7, Math.cos(a) * q * 9.7, 1.4 + r() * 2.4, 0.9, 1.2 + r() * 2); } }), new THREE.MeshLambertMaterial({ vertexColors: true, fog: false }));
    earth.frustumCulled = false; root.add(earth);
    day = new THREE.Mesh(gradient(AIR.sky), skyMat); day.renderOrder = -10; day.frustumCulled = false; day.visible = false; root.add(day);
  }
  root.add(sky);
  return {
    root, stage, sky, day, back, ground, tiles, air, earth, plan, air2: AIR, deep, space,
    dispose() { root.traverse((o) => { const m = o as THREE.Mesh; if (m.isMesh) { m.geometry.dispose(); (m.material as THREE.Material).dispose(); (m as THREE.InstancedMesh).dispose?.(); } }); },
  };
}
export type Scenery = ReturnType<typeof makeScenery>;
