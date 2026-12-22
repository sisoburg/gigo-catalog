import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import * as THREE from 'three'
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js'
import { toCreasedNormals } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js'
import { useLanguage } from '../../i18n/LanguageContext'
import styles from './ModelViewer.module.css'

const METALS = { silver: 0xdcdad5, gold: 0xe9bf66 }
type Metal = keyof typeof METALS
const SWAY = 0.6 // radians
// How near and far the enlarged view can go.
const NEAR = 1.6
const FAR = 6

/** How the model is turned when it first appears, so its decorated face is forward. */
type Pose = [x: number, y: number, z: number, order: THREE.EulerOrder]

interface Props {
  url: string
  pose: Pose
  label: string
  /** Which metal it starts in. */
  startMetal?: Metal
}

/** A single piece the visitor can turn around and switch between metals.
 *  Clicking it (without dragging) opens a full-screen view that also zooms. */
export default function ModelViewer(props: Props) {
  const { locale } = useLanguage()
  const he = locale === 'he'
  const [metal, setMetal] = useState<Metal>(props.startMetal ?? 'silver')
  const [open, setOpen] = useState(false)
  const openRef = useRef<HTMLButtonElement>(null)
  const closeRef = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    if (!open) return
    closeRef.current?.focus()
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false)
    const previous = document.documentElement.style.overflow
    document.documentElement.style.overflow = 'hidden'
    window.addEventListener('keydown', onKey)
    return () => {
      document.documentElement.style.overflow = previous
      window.removeEventListener('keydown', onKey)
      openRef.current?.focus({ preventScroll: true })
    }
  }, [open])

  const metals = (
    <div className={styles.metals} role="group" aria-label={he ? 'מתכת' : 'Metal'}>
      {(Object.keys(METALS) as Metal[]).map((m) => (
        <button key={m} type="button" className={styles.metal} aria-pressed={metal === m} onClick={() => setMetal(m)}>
          <span className={`${styles.swatch} ${styles[m]}`} />
          {m === 'gold' ? (he ? 'זהב' : 'Gold') : he ? 'כסף' : 'Silver'}
        </button>
      ))}
    </div>
  )

  return (
    <div className={styles.viewer}>
      <div className={styles.frame}>
        <Stage {...props} metal={metal} onTap={() => setOpen(true)} />
        <button ref={openRef} type="button" className={styles.round} onClick={() => setOpen(true)} aria-label={he ? 'הגדלה' : 'Enlarge'} aria-haspopup="dialog">
          ⤢
        </button>
      </div>
      {metals}
      {open &&
        createPortal(
          <div className={styles.backdrop} onClick={(e) => e.target === e.currentTarget && setOpen(false)} data-lenis-prevent>
            <div className={styles.modal} role="dialog" aria-modal="true" aria-label={props.label}>
              <Stage {...props} metal={metal} zoomable />
              <button ref={closeRef} type="button" className={styles.round} onClick={() => setOpen(false)} aria-label={he ? 'סגירה' : 'Close'}>
                ✕
              </button>
              {metals}
            </div>
          </div>,
          document.body,
        )}
    </div>
  )
}

function Stage({ url, pose, label, metal, zoomable = false, onTap }: Props & { metal: Metal; zoomable?: boolean; onTap?: () => void }) {
  const { locale } = useLanguage()
  const he = locale === 'he'
  const zoomRef = useRef<(factor: number) => void>(() => {})
  const pressRef = useRef<[number, number] | null>(null)
  const metalRef = useRef(metal)
  metalRef.current = metal
  const hostRef = useRef<HTMLDivElement | null>(null)
  const materialRef = useRef<THREE.MeshStandardMaterial | null>(null)
  const redrawRef = useRef<() => void>(() => {})
  const [status, setStatus] = useState<'loading' | 'ready' | 'failed'>('loading')

  useEffect(() => {
    materialRef.current?.color.setHex(METALS[metal])
    redrawRef.current()
  }, [metal])

  useEffect(() => {
    const host = hostRef.current
    if (!host) return
    let renderer: THREE.WebGLRenderer
    try {
      renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true })
    } catch {
      setStatus('failed')
      return
    }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
    renderer.toneMapping = THREE.ACESFilmicToneMapping
    renderer.toneMappingExposure = 0.85
    const canvas = renderer.domElement
    host.appendChild(canvas)

    const scene = new THREE.Scene()
    const pmrem = new THREE.PMREMGenerator(renderer)
    const environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture
    scene.environment = environment
    const key = new THREE.DirectionalLight(0xffffff, 2.2)
    key.position.set(-3, 2, 1.5) // grazing, so reliefs cast readable shade
    scene.add(key)

    const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 20)
    camera.position.set(0, 1.3, 4.7)
    const material = new THREE.MeshStandardMaterial({ color: METALS[metalRef.current], metalness: 1, roughness: 0.32, envMapIntensity: 0.9 })
    materialRef.current = material

    const controls = new OrbitControls(camera, canvas)
    // Inline, the wheel and pinch stay with the page; only the full view zooms.
    controls.enableZoom = zoomable
    controls.enablePan = zoomable
    controls.zoomToCursor = zoomable
    controls.minDistance = NEAR
    controls.maxDistance = FAR
    zoomRef.current = (factor) => {
      const offset = camera.position.clone().sub(controls.target)
      offset.setLength(THREE.MathUtils.clamp(offset.length() * factor, NEAR, FAR))
      camera.position.copy(controls.target).add(offset)
    }
    controls.enableDamping = true
    controls.autoRotate = !zoomable && !window.matchMedia('(prefers-reduced-motion: reduce)').matches
    controls.autoRotateSpeed = 1.4
    // A vertical swipe still scrolls the page; a sideways one turns the piece.
    canvas.style.cssText = 'width:100%;height:100%;display:block;touch-action:' + (zoomable ? 'none' : 'pan-y')
    const stopSpin = () => (controls.autoRotate = false)
    controls.addEventListener('start', stopSpin)

    let geometry: THREE.BufferGeometry | null = null
    let disposed = false
    let raf = 0
    let visible = false
    const draw = () => renderer.render(scene, camera)
    redrawRef.current = draw
    const loop = () => {
      // Sway either side of the front, so the decorated face stays in view.
      const angle = controls.getAzimuthalAngle()
      if (Math.abs(angle) > SWAY) controls.autoRotateSpeed = Math.sign(angle) * Math.abs(controls.autoRotateSpeed)
      controls.update()
      draw()
      raf = visible ? requestAnimationFrame(loop) : 0
    }

    const resize = () => {
      const { clientWidth: w, clientHeight: h } = host
      renderer.setSize(w, h, false)
      camera.aspect = w / h
      camera.updateProjectionMatrix()
      draw()
    }
    const resizeObserver = new ResizeObserver(resize)
    resizeObserver.observe(host)
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting
      if (visible && !raf) raf = requestAnimationFrame(loop)
    })
    observer.observe(host)

    const onKey = (e: KeyboardEvent) => {
      if (zoomable && (e.key === '+' || e.key === '=')) return zoomRef.current(0.8)
      if (zoomable && e.key === '-') return zoomRef.current(1.25)
      const turn = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key]
      if (!turn) return
      e.preventDefault()
      stopSpin()
      const orbit = new THREE.Spherical().setFromVector3(camera.position)
      orbit.theta += turn[0] * 0.2
      orbit.phi = Math.min(Math.PI - 0.1, Math.max(0.1, orbit.phi + turn[1] * 0.2))
      camera.position.setFromSpherical(orbit)
    }
    host.addEventListener('keydown', onKey)

    // Model files are big: fetch one only as the visitor gets near it.
    let requested = false
    const load = () => new GLTFLoader().load(
      url,
      (gltf) => {
        if (disposed) return
        let found: THREE.BufferGeometry | undefined
        gltf.scene.traverse((o) => {
          if ((o as THREE.Mesh).isMesh && !found) found = (o as THREE.Mesh).geometry
        })
        if (!found) return setStatus('failed')
        geometry = toCreasedNormals(found, 0.75)
        const mesh = new THREE.Mesh(geometry, material)
        mesh.rotation.set(...pose)
        scene.add(mesh)
        setStatus('ready')
      },
      undefined,
      () => !disposed && setStatus('failed'),
    )
    const nearby = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting || requested) return
        requested = true
        load()
      },
      { rootMargin: '400px' },
    )
    nearby.observe(host)

    return () => {
      disposed = true
      visible = false
      if (raf) cancelAnimationFrame(raf)
      observer.disconnect()
      nearby.disconnect()
      resizeObserver.disconnect()
      host.removeEventListener('keydown', onKey)
      controls.dispose()
      geometry?.dispose()
      material.dispose()
      environment.dispose()
      pmrem.dispose()
      renderer.dispose()
      canvas.remove()
    }
  }, [url, pose, zoomable])

  return (
    <>
      <div
        ref={hostRef}
        className={zoomable ? `${styles.stage} ${styles.full}` : styles.stage}
        tabIndex={0}
        role="img"
        aria-label={label}
        onPointerDown={(e) => (pressRef.current = [e.clientX, e.clientY])}
        onPointerUp={(e) => {
          // A press that barely moved is a click; anything more was a turn.
          const from = pressRef.current
          if (from && Math.hypot(e.clientX - from[0], e.clientY - from[1]) < 6) onTap?.()
          pressRef.current = null
        }}
      >
        {status !== 'ready' && (
          <p className={styles.status}>
            {status === 'loading' ? (he ? 'טוען מודל…' : 'Loading model…') : he ? 'לא ניתן להציג את המודל' : "The 3D model can't be shown here"}
          </p>
        )}
      </div>
      {zoomable && (
        <div className={styles.zoom}>
          <button type="button" className={styles.round} onClick={() => zoomRef.current(0.8)} aria-label={he ? 'התקרבות' : 'Zoom in'}>
            +
          </button>
          <button type="button" className={styles.round} onClick={() => zoomRef.current(1.25)} aria-label={he ? 'התרחקות' : 'Zoom out'}>
            −
          </button>
        </div>
      )}
    </>
  )
}
