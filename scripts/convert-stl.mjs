// Turns the jewelry STL files into small, centred, upright GLB models for the
// home page dial.   node scripts/convert-stl.mjs "<folder with .stl files>"
// Pass an output folder (and triangle budget) to convert single pieces for
// another page; those keep their own file name instead of piece-NN.
import fs from 'node:fs'
import path from 'node:path'
import { Document, NodeIO } from '@gltf-transform/core'
import { MeshoptSimplifier } from 'meshoptimizer'

const TARGET_TRIANGLES = Number(process.argv[4]) || 40000
const srcDir = process.argv[2]
const customOut = process.argv[3]
const outDir = path.resolve(customOut || 'src/assets/custom-dial/models')
if (!srcDir) throw new Error('Pass the folder that holds the .stl files')
fs.mkdirSync(outDir, { recursive: true })
await MeshoptSimplifier.ready

function readBinaryStl(file) {
  const buf = fs.readFileSync(file)
  const count = buf.readUInt32LE(80)
  if (84 + count * 50 !== buf.length) throw new Error(`${file}: not a binary STL`)
  const map = new Map()
  const positions = []
  const indices = new Uint32Array(count * 3)
  for (let t = 0; t < count; t++) {
    const base = 84 + t * 50 + 12
    for (let v = 0; v < 3; v++) {
      const x = buf.readFloatLE(base + v * 12)
      const y = buf.readFloatLE(base + v * 12 + 4)
      const z = buf.readFloatLE(base + v * 12 + 8)
      const key = `${Math.round(x * 1000)},${Math.round(y * 1000)},${Math.round(z * 1000)}`
      let id = map.get(key)
      if (id === undefined) {
        id = positions.length / 3
        map.set(key, id)
        positions.push(x, y, z)
      }
      indices[t * 3 + v] = id
    }
  }
  return { positions: new Float32Array(positions), indices }
}

const files = fs.readdirSync(srcDir).filter((f) => f.toLowerCase().endsWith('.stl')).sort()
const io = new NodeIO()
let n = 0
for (const f of files) {
  n++
  let { positions, indices } = readBinaryStl(path.join(srcDir, f))
  const inTris = indices.length / 3
  const target = Math.min(indices.length, TARGET_TRIANGLES * 3)
  const [simplified] = MeshoptSimplifier.simplify(indices, positions, 3, target, 0.004, [])
  indices = simplified

  // Drop vertices no triangle uses any more.
  const remap = new Map()
  const kept = []
  const idx = new Uint32Array(indices.length)
  for (let i = 0; i < indices.length; i++) {
    let id = remap.get(indices[i])
    if (id === undefined) {
      id = kept.length / 3
      remap.set(indices[i], id)
      kept.push(positions[indices[i] * 3], positions[indices[i] * 3 + 1], positions[indices[i] * 3 + 2])
    }
    idx[i] = id
  }
  positions = new Float32Array(kept)

  // Centre, then make the thinnest direction point at the viewer (a ring's hole,
  // a coin's face) by a cyclic axis shuffle, which never mirrors the model.
  const min = [Infinity, Infinity, Infinity]
  const max = [-Infinity, -Infinity, -Infinity]
  for (let i = 0; i < positions.length; i += 3) for (let a = 0; a < 3; a++) {
    min[a] = Math.min(min[a], positions[i + a])
    max[a] = Math.max(max[a], positions[i + a])
  }
  const mid = min.map((m, a) => (m + max[a]) / 2)
  const size = max.map((m, a) => m - min[a])
  const thin = size.indexOf(Math.min(...size))
  const shift = (2 - thin + 3) % 3 // rotate axes so `thin` lands on z
  let radius = 0
  const out = new Float32Array(positions.length)
  for (let i = 0; i < positions.length; i += 3) {
    const p = [positions[i] - mid[0], positions[i + 1] - mid[1], positions[i + 2] - mid[2]]
    for (let a = 0; a < 3; a++) out[i + ((a + shift) % 3)] = p[a]
    radius = Math.max(radius, Math.hypot(out[i], out[i + 1], out[i + 2]))
  }
  for (let i = 0; i < out.length; i++) out[i] /= radius

  const doc = new Document()
  const buffer = doc.createBuffer()
  const pos = doc.createAccessor().setType('VEC3').setArray(out).setBuffer(buffer)
  const ind = doc.createAccessor().setType('SCALAR').setArray(out.length / 3 < 65536 ? new Uint16Array(idx) : idx).setBuffer(buffer)
  const prim = doc.createPrimitive().setAttribute('POSITION', pos).setIndices(ind)
  const mesh = doc.createMesh('piece').addPrimitive(prim)
  const node = doc.createNode('piece').setMesh(mesh)
  doc.createScene().addChild(node)
  const name = customOut ? `${path.parse(f).name}.glb` : `piece-${String(n).padStart(2, '0')}.glb`
  await io.write(path.join(outDir, name), doc)
  console.log(name, `${inTris} -> ${idx.length / 3} tris`, `${(fs.statSync(path.join(outDir, name)).size / 1024) | 0} KB`, 'size', size.map((s) => s.toFixed(1)).join('x'))
}
