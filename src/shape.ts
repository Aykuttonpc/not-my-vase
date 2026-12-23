import * as THREE from 'three';

type Pt = [number, number];
/** Builds one mesh out of many coloured parts, so a whole kitchen costs the phone a single draw. */
export class Shape {
  private at: number[] = [];
  private facing: number[] = [];
  private paint: number[] = [];
  private m = new THREE.Matrix4();
  private base = new THREE.Matrix4();

  /** Everything added inside `draw` is moved, turned and scaled together. */
  group(x: number, y: number, z: number, draw: () => void, rx = 0, ry = 0, rz = 0, size = 1) {
    const before = this.base.clone();
    this.base.multiply(place(x, y, z, rx, ry, rz, size));
    draw();
    this.base.copy(before);
    return this;
  }
  add(g: THREE.BufferGeometry, color: string, m: THREE.Matrix4) {
    const flat = g.index ? g.toNonIndexed() : g, p = flat.getAttribute('position'), n = flat.getAttribute('normal');
    this.m.multiplyMatrices(this.base, m);
    const c = new THREE.Color(color), v = new THREE.Vector3(), turn = new THREE.Matrix3().getNormalMatrix(this.m);
    for (let i = 0; i < p.count; i++) {
      v.fromBufferAttribute(p, i).applyMatrix4(this.m); this.at.push(v.x, v.y, v.z);
      v.fromBufferAttribute(n, i).applyMatrix3(turn).normalize(); this.facing.push(v.x, v.y, v.z);
      this.paint.push(c.r, c.g, c.b);
    }
    return this;
  }
  ball(color: string, x: number, y: number, z: number, rx: number, ry = rx, rz = rx, turn = 0, tip = 0) {
    const r = Math.max(rx, ry, rz);
    return this.add(r > 0.5 ? GLOBE : r > 0.16 ? BALL : BEAD, color, place(x, y, z, tip, 0, turn, rx, ry, rz));
  }
  tube(color: string, x: number, y: number, z: number, top: number, low: number, h: number, rx = 0, rz = 0, sides = 18) {
    return this.add(new THREE.CylinderGeometry(top, low, h, sides), color, place(x, y, z, rx, 0, rz));
  }
  cone(color: string, x: number, y: number, z: number, r: number, h: number, rx = 0, rz = 0, sides = 18) {
    return this.add(new THREE.ConeGeometry(r, h, sides), color, place(x, y, z, rx, 0, rz));
  }
  box(color: string, x: number, y: number, z: number, w: number, h: number, d: number, rz = 0, rx = 0, ry = 0) {
    return this.add(new THREE.BoxGeometry(w, h, d), color, place(x, y, z, rx, ry, rz));
  }
  /** A box with round corners, seen from the front. */
  brick(color: string, x: number, y: number, z: number, w: number, h: number, d: number, r = 0.08, rz = 0, rx = 0) {
    const b = Math.min(r * 0.6, d * 0.3), a = w / 2 - b, c = h / 2 - b, k = Math.min(r, a, c), s = new THREE.Shape();
    s.moveTo(-a + k, -c); s.lineTo(a - k, -c); s.quadraticCurveTo(a, -c, a, -c + k); s.lineTo(a, c - k); s.quadraticCurveTo(a, c, a - k, c);
    s.lineTo(-a + k, c); s.quadraticCurveTo(-a, c, -a, c - k); s.lineTo(-a, -c + k); s.quadraticCurveTo(-a, -c, -a + k, -c);
    const g = new THREE.ExtrudeGeometry(s, { depth: d - b * 2, bevelEnabled: true, bevelSize: b, bevelThickness: b, bevelSegments: 2, curveSegments: 4 });
    g.translate(0, 0, -d / 2 + b);
    return this.add(g, color, place(x, y, z, rx, 0, rz));
  }
  ring(color: string, x: number, y: number, z: number, r: number, thick: number, rx = 0, arc = Math.PI * 2, rz = 0, ry = 0) {
    return this.add(new THREE.TorusGeometry(r, thick, 8, 22, arc), color, place(x, y, z, rx, ry, rz));
  }
  /** A turned pot: the outline from the bottom up, spun around the middle. */
  pot(color: string, x: number, y: number, z: number, outline: Pt[], rx = 0, rz = 0) {
    const curve = new THREE.SplineCurve(outline.map(([a, b]) => new THREE.Vector2(a, b))).getPoints(outline.length * 4);
    return this.add(new THREE.LatheGeometry(curve, 26), color, place(x, y, z, rx, 0, rz));
  }
  slab(color: string, outline: Pt[], z: number, depth: number, bevel = 0.03) {
    const s = new THREE.Shape(outline.map(([x, y]) => new THREE.Vector2(x, y)));
    return this.add(new THREE.ExtrudeGeometry(s, { depth, bevelEnabled: bevel > 0, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 2 }), color, place(0, 0, z));
  }
  /** A bent pipe through the given points. */
  pipe(color: string, points: [number, number, number][], r: number, steps = 14) {
    return this.add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points.map((p) => new THREE.Vector3(...p))), steps, r, 8), color, place(0, 0, 0));
  }
  done() {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(this.at, 3));
    g.setAttribute('normal', new THREE.Float32BufferAttribute(this.facing, 3));
    g.setAttribute('color', new THREE.Float32BufferAttribute(this.paint, 3));
    return g;
  }
}
const GLOBE = new THREE.SphereGeometry(1, 32, 22), BALL = new THREE.SphereGeometry(1, 18, 13), BEAD = new THREE.SphereGeometry(1, 10, 7);
const e = new THREE.Euler(), q = new THREE.Quaternion();
const place = (x: number, y: number, z: number, rx = 0, ry = 0, rz = 0, sx = 1, sy = sx, sz = sx) =>
  new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), q.setFromEuler(e.set(rx, ry, rz)), new THREE.Vector3(sx, sy, sz));

export const glossy = (shine = 50) => new THREE.MeshPhongMaterial({ vertexColors: true, shininess: shine, specular: '#666666' });
export const matte = () => new THREE.MeshLambertMaterial({ vertexColors: true });
export function crowd(g: THREE.BufferGeometry, most: number, mat: THREE.Material) {
  const m = new THREE.InstancedMesh(g, mat, most);
  m.frustumCulled = false;
  m.count = 0;
  return m;
}
export const build = (draw: (s: Shape) => void) => { const s = new Shape(); draw(s); return s.done(); };
