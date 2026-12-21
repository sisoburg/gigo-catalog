import { useEffect, useRef } from 'react'
import * as THREE from 'three'
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'
import { toCreasedNormals } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js'

// Transparent-background 3D models converted from the STL files (scripts/convert-stl.mjs).
const modelUrls = import.meta.glob('../../assets/custom-dial/models/*.glb', { eager: true, query: '?url', import: 'default' }) as Record<string, string>
export const MODEL_URLS = Object.entries(modelUrls)
  .sort(([a], [b]) => a.localeCompare(b))
  .map(([, url]) => url)

const ORBIT_SECONDS = 90

/** Size of a piece by where it is on the circle, measured as degrees away from
 *  the 9 o'clock point (the middle of the visible arc): full size around the
 *  middle, 60% near the top and bottom of the frame, 30% just outside it, and
 *  gone by the time it is behind the crop edge. Pieces never pop: they only
 *  shrink while still on the way out of the frame. */
const SIZE_STOPS: [number, number][] = [
  [0, 1],
  [26, 1],
  [48, 0.6],
  [75, 0.3],
  [107, 0],
  [180, 0],
]
function sizeAt(phi: number, centerDeg: number): number {
  // phi is clockwise from 12 o'clock. centerDeg is the middle of the visible arc:
  // 270 (9 o'clock) beside the text on desktop, 0 (12 o'clock) under the text on phones.
  const deg = Math.abs((((phi * 180) / Math.PI - centerDeg) % 360 + 540) % 360 - 180)
  for (let i = 1; i < SIZE_STOPS.length; i++) {
    const [d1, v1] = SIZE_STOPS[i]
    const [d0, v0] = SIZE_STOPS[i - 1]
    if (deg <= d1) return v0 + ((v1 - v0) * (deg - d0)) / (d1 - d0)
  }
  return 0
}

/** What rides the rim, in order: model number (1-based, as converted), metal and size.
 *  Bracelets (6 and 8) are drawn 1.5x bigger and the fox bracelet appears twice. */
const SLOTS: { model: number; gold: boolean; scale?: number }[] = [
  { model: 1, gold: false },
  { model: 6, gold: true, scale: 1.5 },
  { model: 3, gold: false },
  { model: 9, gold: true },
  { model: 4, gold: true },
  { model: 8, gold: false, scale: 1.5 },
  { model: 7, gold: false },
  { model: 2, gold: true },
  { model: 5, gold: true },
  { model: 6, gold: false, scale: 1.5 },
  { model: 1, gold: true },
  { model: 9, gold: false },
  { model: 3, gold: true },
]
const PIECE_SIZE = 0.19 // of the dial's diameter
const PAD = 0.3 // the canvas extends this far past the dial on every side so big pieces on the rim are never cut off

/** One shared WebGL canvas over the dial: every piece is a metal model that
 *  rides the rim and turns on its own axis. Loaded lazily; only draws while on screen. */
export default function JewelDial3D() {
  const hostRef = useRef<HTMLDivElement | null>(null)

  useEffect(() => {
    const host = hostRef.current
    if (!host) return
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const phone = window.matchMedia('(max-width: 859px)') // same breakpoint as the CSS: the dial sits under the text

    let renderer: THREE.WebGLRenderer
    try {
      renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true })
    } catch {
      return // No WebGL: the dial keeps its ring and the text.
    }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5))
    renderer.outputColorSpace = THREE.SRGBColorSpace
    renderer.toneMapping = THREE.ACESFilmicToneMapping
    host.appendChild(renderer.domElement)
    renderer.domElement.style.cssText = 'width:100%;height:100%;display:block'

    const scene = new THREE.Scene()
    const pmrem = new THREE.PMREMGenerator(renderer)
    scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture
    const key = new THREE.DirectionalLight(0xffffff, 1.4)
    key.position.set(-1, 2, 3)
    scene.add(key)

    const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, -2000, 2000)
    const silver = new THREE.MeshStandardMaterial({ color: 0xdcdad5, metalness: 1, roughness: 0.28, envMapIntensity: 1.15 })
    const gold = new THREE.MeshStandardMaterial({ color: 0xe9bf66, metalness: 1, roughness: 0.26, envMapIntensity: 1.2 })

    let size = 0
    const pieces: THREE.Mesh[] = []
    const sizes = new Map<THREE.Mesh, number>()
    let disposed = false
    let visible = false
    let raf = 0

    const dial = () => size / (1 + 2 * PAD)

    const resize = () => {
      size = host.clientWidth
      renderer.setSize(size, size, false)
      camera.left = -size / 2
      camera.right = size / 2
      camera.top = size / 2
      camera.bottom = -size / 2
      camera.updateProjectionMatrix()
      for (const p of pieces) p.scale.setScalar(((dial() * PIECE_SIZE) / 2) * (sizes.get(p) ?? 1))
    }

    const draw = (t: number) => {
      const orbit = reduced ? 0 : (t / ORBIT_SECONDS) * Math.PI * 2
      const radius = dial() / 2
      pieces.forEach((mesh, i) => {
        const phi = (i / pieces.length) * Math.PI * 2 + orbit // clockwise from the top, like the CSS dial
        const y = Math.cos(phi) * radius + (reduced ? 0 : Math.sin(t * 1.3 + i) * 4)
        const x = Math.sin(phi) * radius
        const fade = sizeAt(phi, phone.matches ? 0 : 270)
        mesh.scale.setScalar(((dial() * PIECE_SIZE) / 2) * (sizes.get(mesh) ?? 1) * fade)
        mesh.visible = fade > 0.01
        mesh.position.set(x, y, 0)
        mesh.rotation.set(0.45, reduced ? 0.6 : t * 0.7 + i * 1.1, 0.12)
      })
      renderer.render(scene, camera)
    }

    const loop = (ms: number) => {
      raf = 0
      if (disposed || !visible) return
      draw(ms / 1000)
      if (!reduced) raf = requestAnimationFrame(loop)
    }

    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting
      if (visible && !raf) raf = requestAnimationFrame(loop)
    })
    observer.observe(host)
    const resizeObserver = new ResizeObserver(() => {
      resize()
      if (visible && reduced) draw(0)
    })
    resizeObserver.observe(host)

    // Each model file loads once; slots that use the same model share its geometry.
    const loader = new GLTFLoader()
    const geometries: (THREE.BufferGeometry | null)[] = []
    const loaded = MODEL_URLS.map(
      (url) =>
        new Promise<THREE.BufferGeometry | null>((resolve) =>
          loader.load(
            url,
            (gltf) => {
              let found: THREE.BufferGeometry | null = null
              gltf.scene.traverse((o) => {
                if ((o as THREE.Mesh).isMesh && !found) found = (o as THREE.Mesh).geometry
              })
              // Smooth curves, keep crisp edges: avoids both facets and smeared corners.
              resolve(found ? toCreasedNormals(found, 0.75) : null)
            },
            undefined,
            () => resolve(null),
          ),
        ),
    )
    Promise.all(loaded).then((all) => {
      if (disposed) return
      all.forEach((g, i) => (geometries[i] = g))
      SLOTS.forEach((slot, i) => {
        const g = geometries[(slot.model - 1) % geometries.length] ?? geometries.find(Boolean)
        if (!g) return
        const mesh = new THREE.Mesh(g, slot.gold ? gold : silver)
        sizes.set(mesh, slot.scale ?? 1)
        mesh.scale.setScalar(((dial() * PIECE_SIZE) / 2) * (slot.scale ?? 1))
        mesh.userData.slot = i
        pieces.push(mesh)
        scene.add(mesh)
      })
      if (visible && reduced) draw(0)
    })

    return () => {
      disposed = true
      observer.disconnect()
      resizeObserver.disconnect()
      if (raf) cancelAnimationFrame(raf)
      geometries.forEach((g) => g?.dispose())
      silver.dispose()
      gold.dispose()
      pmrem.dispose()
      renderer.dispose()
      renderer.domElement.remove()
    }
  }, [])

  return <div ref={hostRef} style={{ position: 'absolute', inset: `${-PAD * 100}%` }} />
}
