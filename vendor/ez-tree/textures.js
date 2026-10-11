/* Vendored from @dgreenheck/ez-tree 1.1.0 (MIT, see LICENSE). Fechner changes: explicit .js import paths, textures replaced: no bundled images, leaves use a canvas-drawn foliage clump. */
import * as THREE from 'three';

let leaf = null;
function leafClump() {
  const c = document.createElement('canvas'); c.width = c.height = 128;
  const g = c.getContext('2d'); g.fillStyle = '#fff';
  [[64, 70, 40], [40, 56, 26], [88, 54, 28], [52, 92, 24], [82, 92, 26], [64, 34, 24]].forEach(([x, y, r]) => { g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill(); });
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
export function getBarkTexture() { return null; }
export function getLeafTexture() { return leaf || (leaf = leafClump()); }
