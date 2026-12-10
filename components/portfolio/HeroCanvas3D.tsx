"use client"

import { useEffect, useRef, useState } from "react"
import * as THREE from "three"
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js"
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js"
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js"

declare global {
  interface Window {
    __PORTFOLIO_3D_READY__?: boolean
    __PORTFOLIO_3D_STATS__?: {
      glbLoaded: boolean
      vertexParticles: number
    }
  }
}

export type CharacterCue = "idle" | "projects" | "contact" | "cv" | "beat0" | "beat1" | "beat2"

type HeroCanvas3DProps = {
  heroProgressRef: React.MutableRefObject<number>
  scrollVelocityRef: React.MutableRefObject<number>
  characterCueRef: React.MutableRefObject<CharacterCue>
  prefersReduced: boolean
  onCharacterInteract?: (kind: "tap" | "drag" | "idle-wave") => void
}

function makeDotTexture(): THREE.CanvasTexture {
  const c = document.createElement("canvas")
  c.width = 64
  c.height = 64
  const ctx = c.getContext("2d")
  if (ctx) {
    const g = ctx.createRadialGradient(32, 32, 4, 32, 32, 30)
    g.addColorStop(0, "rgba(255,255,255,1)")
    g.addColorStop(0.68, "rgba(255,255,255,0.95)")
    g.addColorStop(0.92, "rgba(255,245,235,0.35)")
    g.addColorStop(1, "rgba(255,240,225,0)")
    ctx.fillStyle = g
    ctx.fillRect(0, 0, 64, 64)
  }
  const tex = new THREE.CanvasTexture(c)
  tex.flipY = false
  tex.premultiplyAlpha = false
  return tex
}

export default function HeroCanvas3D({
  heroProgressRef,
  scrollVelocityRef,
  characterCueRef,
  prefersReduced,
  onCharacterInteract,
}: HeroCanvas3DProps) {
  const stageRef = useRef<HTMLDivElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const interactCbRef = useRef(onCharacterInteract)
  interactCbRef.current = onCharacterInteract
  const [glbReady, setGlbReady] = useState(false)

  useEffect(() => {
    const stage = stageRef.current
    const canvas = canvasRef.current
    if (!stage || !canvas) return

    let disposed = false
    let rafId = 0

    let renderer: THREE.WebGLRenderer
    try {
      renderer = new THREE.WebGLRenderer({
        canvas,
        antialias: true,
        alpha: true,
        powerPreference: "high-performance",
      })
    } catch {
      window.__PORTFOLIO_3D_READY__ = true
      window.__PORTFOLIO_3D_STATS__ = { glbLoaded: false, vertexParticles: 0 }
      return
    }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2))
    renderer.outputColorSpace = THREE.SRGBColorSpace
    renderer.toneMapping = THREE.ACESFilmicToneMapping
    renderer.toneMappingExposure = 1.05
    renderer.shadowMap.enabled = true
    renderer.shadowMap.type = THREE.PCFShadowMap

    const scene = new THREE.Scene()
    const pmrem = new THREE.PMREMGenerator(renderer)
    const roomEnv = new RoomEnvironment()
    const envTarget = pmrem.fromScene(roomEnv, 0.04)
    scene.environment = envTarget.texture
    scene.environmentIntensity = 0.62
    roomEnv.dispose()
    pmrem.dispose()

    const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 100)
    const controls = new OrbitControls(camera, canvas)
    controls.enableDamping = true
    controls.dampingFactor = 0.06
    controls.enablePan = false
    controls.enableZoom = false
    controls.minPolarAngle = Math.PI * 0.3
    controls.maxPolarAngle = Math.PI * 0.56

    const getStagePose = (morphAmount: number, progress: number) => {
      const isDesktop = window.innerWidth > 960
      if (!isDesktop) {
        return {
          cam: new THREE.Vector3(0.24, 0.1, 4.15),
          target: new THREE.Vector3(0, -0.02, 0),
        }
      }
      // Cinematic dex-style scroll Zoom-OUT (Phase A pull-back) -> Zoom-IN (Phase B hero focus) -> Zoom-OUT (exit handoff)
      const easeOutCubic = (v: number) => 1 - Math.pow(1 - Math.max(0, Math.min(1, v)), 3)
      const span = (v: number, a: number, b: number) => Math.max(0, Math.min(1, (v - a) / (b - a)))

      const pullOut = easeOutCubic(span(progress, 0.02, 0.24))
      const zoomIn = easeOutCubic(span(progress, 0.26, 0.62))
      const exitOut = easeOutCubic(span(progress, 0.78, 1.0))

      const cz = 4.82 + pullOut * 1.02 - zoomIn * 1.68 + exitOut * 1.18
      const arcAngle = morphAmount * 0.22 + Math.max(0, progress - 0.22) * 0.26
      const tx = -0.82 + morphAmount * 0.26
      const ty = 0.06 + zoomIn * 0.14 - exitOut * 0.08
      const cx = 0.42 + Math.sin(arcAngle) * 0.36
      const cy = 0.15 + zoomIn * 0.12 - pullOut * 0.04
      return {
        cam: new THREE.Vector3(cx, cy, cz),
        target: new THREE.Vector3(tx, ty, 0),
      }
    }

    const p0 = getStagePose(0, 0)
    camera.position.copy(p0.cam)
    controls.target.copy(p0.target)

    scene.add(new THREE.HemisphereLight(0xfff9f1, 0xd8cfc1, 0.96))

    const keyLight = new THREE.DirectionalLight(0xfff2e2, 1.62)
    keyLight.position.set(2.5, 4.0, 3.0)
    keyLight.castShadow = true
    keyLight.shadow.mapSize.set(1024, 1024)
    keyLight.shadow.bias = -0.0005
    keyLight.shadow.radius = 4
    scene.add(keyLight)

    const fillLight = new THREE.DirectionalLight(0xdce8f4, 0.54)
    fillLight.position.set(-2.6, 1.6, 2.0)
    scene.add(fillLight)

    const rimLight = new THREE.DirectionalLight(0xffac86, 1.15)
    rimLight.position.set(-1.3, 2.5, -2.9)
    scene.add(rimLight)

    const shadowGeo = new THREE.CircleGeometry(1.15, 48)
    const shadowMat = new THREE.ShadowMaterial({ opacity: 0.18 })
    const shadowPlane = new THREE.Mesh(shadowGeo, shadowMat)
    shadowPlane.rotation.x = -Math.PI / 2
    shadowPlane.position.y = -0.92
    shadowPlane.receiveShadow = true
    scene.add(shadowPlane)

    const pivot = new THREE.Group()
    scene.add(pivot)

    let solidModel: THREE.Group | null = null
    let particleSystem: THREE.Points | null = null
    let particleMat: THREE.PointsMaterial | null = null
    let particleGeo: THREE.BufferGeometry | null = null
    let dotTexture: THREE.CanvasTexture | null = null
    let baseParticlePos: Float32Array | null = null

    let pointerX = 0
    let pointerY = 0
    let userInteracting = false
    let bouncePhase = 0
    let spinBonus = 0
    let introPop = 0
    let lastCue: CharacterCue = "idle"
    let downPt: { x: number; y: number } | null = null

    // Proactive autonomous idle personality state
    let idleTimer = 0
    let idleGestureKind: "none" | "peek" | "wave" | "hop" = "none"
    let idleGesturePhase = 0
    let idleCycleIdx = 0
    let hasNotifiedIdleWave = false

    const triggerHop = (strength = 0.85) => {
      if (prefersReduced) return
      bouncePhase = Math.max(bouncePhase, strength)
    }

    const onPointerMove = (e: PointerEvent) => {
      pointerX = (e.clientX / window.innerWidth) * 2 - 1
      pointerY = (e.clientY / window.innerHeight) * 2 - 1
    }
    const onPointerDown = (e: PointerEvent) => {
      downPt = { x: e.clientX, y: e.clientY }
      userInteracting = true
      idleTimer = 0
      idleGestureKind = "none"
    }
    const onPointerUp = (e: PointerEvent) => {
      userInteracting = false
      if (!downPt) return
      const dist = Math.hypot(e.clientX - downPt.x, e.clientY - downPt.y)
      if (dist < 8) {
        if (!prefersReduced) {
          bouncePhase = 1.0
          spinBonus += Math.PI * 2
        }
        interactCbRef.current?.("tap")
      } else if (dist >= 16) {
        triggerHop(0.55)
        interactCbRef.current?.("drag")
      }
      downPt = null
    }

    window.addEventListener("pointermove", onPointerMove, { passive: true })
    canvas.addEventListener("pointerdown", onPointerDown)
    canvas.addEventListener("pointerup", onPointerUp)

    const loader = new GLTFLoader()
    loader.load(
      "/models/character-3d.glb",
      (gltf) => {
        if (disposed) return
        const model = gltf.scene
        solidModel = model

        model.traverse((obj) => {
          if (obj instanceof THREE.Mesh) {
            obj.castShadow = true
            obj.receiveShadow = true
            const mats = Array.isArray(obj.material) ? obj.material : [obj.material]
            mats.forEach((m) => {
              if (!m) return
              const std = m as THREE.MeshStandardMaterial
              if (typeof std.roughness === "number") std.roughness = Math.max(std.roughness, 0.78)
              if (typeof std.metalness === "number") std.metalness = Math.min(std.metalness, 0.05)
              std.envMapIntensity = 0.6
              std.transparent = false
              std.opacity = 1
            })
          }
        })

        const box = new THREE.Box3().setFromObject(model)
        const size = new THREE.Vector3()
        box.getSize(size)
        const scale = 1.78 / (size.y || 1)
        model.scale.setScalar(scale)

        const sBox = new THREE.Box3().setFromObject(model)
        const sCenter = new THREE.Vector3()
        sBox.getCenter(sCenter)
        model.position.x -= sCenter.x
        model.position.z -= sCenter.z
        model.position.y -= sBox.min.y + 0.92
        model.updateMatrixWorld(true)

        // Extract rim-edge silhouette vertices only (keep face & glasses clean in Phase B)
        const sampled: number[] = []
        const colors: number[] = []
        const vTmp = new THREE.Vector3()
        const nTmp = new THREE.Vector3()
        const normalMat = new THREE.Matrix3()
        const rimDir = new THREE.Vector3(-0.65, 0.35, -0.68).normalize()

        model.traverse((obj) => {
          if (obj instanceof THREE.Mesh && obj.geometry?.attributes?.position) {
            const pos = obj.geometry.attributes.position
            const norm = obj.geometry.attributes.normal
            normalMat.getNormalMatrix(obj.matrixWorld)

            const step = Math.max(1, Math.floor(pos.count / 16000))
            for (let i = 0; i < pos.count; i += step) {
              vTmp.fromBufferAttribute(pos, i).applyMatrix4(obj.matrixWorld)

              let rimFactor = 0.4
              if (norm) {
                nTmp.fromBufferAttribute(norm, i).applyMatrix3(normalMat).normalize()
                const isFrontFace = vTmp.y > 0.08 && nTmp.z > 0.34
                const isFrontInterior = nTmp.z > 0.62
                if (isFrontFace || isFrontInterior) continue

                rimFactor =
                  Math.pow(Math.max(0, 1 - Math.abs(nTmp.z)), 1.35) * 0.78 +
                  Math.max(0, nTmp.dot(rimDir)) * 0.35
                if (rimFactor < 0.32) continue

                vTmp.addScaledVector(nTmp, 0.026)
              }
              sampled.push(vTmp.x, vTmp.y, vTmp.z)

              const hNorm = Math.max(0, Math.min(1, (vTmp.y + 0.92) / 1.78))
              const cr = Math.min(1, 0.88 + rimFactor * 0.16)
              const cg = Math.min(1, 0.45 + hNorm * 0.3 + rimFactor * 0.12)
              const cb = Math.min(1, 0.28 + hNorm * 0.32)
              colors.push(cr, cg, cb)
            }
          }
        })

        particleGeo = new THREE.BufferGeometry()
        baseParticlePos = new Float32Array(sampled)
        particleGeo.setAttribute("position", new THREE.BufferAttribute(new Float32Array(sampled), 3))
        particleGeo.setAttribute("color", new THREE.BufferAttribute(new Float32Array(colors), 3))

        dotTexture = makeDotTexture()
        particleMat = new THREE.PointsMaterial({
          size: 0.02,
          map: dotTexture,
          vertexColors: true,
          transparent: true,
          opacity: 0,
          depthWrite: false,
          depthTest: true,
          blending: THREE.AdditiveBlending,
        })

        particleSystem = new THREE.Points(particleGeo, particleMat)
        particleSystem.visible = false

        pivot.add(model)
        pivot.add(particleSystem)
        introPop = prefersReduced ? 0 : 1.0
        setGlbReady(true)

        window.__PORTFOLIO_3D_STATS__ = {
          glbLoaded: true,
          vertexParticles: Math.round(sampled.length / 3),
        }
        window.__PORTFOLIO_3D_READY__ = true
      },
      undefined,
      () => {
        if (disposed) return
        window.__PORTFOLIO_3D_STATS__ = { glbLoaded: false, vertexParticles: 0 }
        window.__PORTFOLIO_3D_READY__ = true
      }
    )

    const resize = () => {
      if (disposed || !stage) return
      const w = stage.clientWidth || 640
      const h = stage.clientHeight || 480
      camera.aspect = w / h
      camera.updateProjectionMatrix()
      renderer.setSize(w, h, false)
      const pose = getStagePose(0, 0)
      controls.target.copy(pose.target)
    }

    const ro = new ResizeObserver(resize)
    ro.observe(stage)
    resize()

    const startMs = performance.now()
    let prevMs = startMs
    let smoothMorph = 0
    let smoothSpin = 0

    const animate = () => {
      if (disposed) return
      rafId = requestAnimationFrame(animate)

      const nowMs = performance.now()
      const dt = Math.min((nowMs - prevMs) / 1000, 0.05)
      prevMs = nowMs
      const t = (nowMs - startMs) / 1000
      const progress = heroProgressRef.current
      const scrollVel = scrollVelocityRef.current
      const cue = characterCueRef.current

      // Trigger responsive micro-hop whenever CTA hover or Phase B pillar changes
      if (cue !== lastCue) {
        if (cue !== "idle" && !prefersReduced) {
          triggerHop(cue.startsWith("beat") ? 0.58 : 0.68)
        }
        lastCue = cue
      }

      const targetMorph =
        window.innerWidth > 960 ? Math.max(0, Math.min(1, (progress - 0.16) / 0.24)) : 0
      smoothMorph = prefersReduced ? targetMorph : smoothMorph + (targetMorph - smoothMorph) * 0.09

      // Studio light sweep reacts dynamically to scroll & CTA cues
      const cueWarmth = cue === "contact" || cue === "projects" || cue === "cv" ? 0.45 : 0
      if (solidModel) solidModel.visible = true
      keyLight.intensity = 1.62 - smoothMorph * 0.56 + cueWarmth * 0.18
      fillLight.intensity = 0.54 - smoothMorph * 0.16
      rimLight.intensity = 1.15 + smoothMorph * 2.05 + cueWarmth * 0.65
      rimLight.position.x = -1.3 + Math.sin(progress * Math.PI) * 1.1
      scene.environmentIntensity = 0.62 - smoothMorph * 0.24
      shadowMat.opacity = 0.18 * (1 - smoothMorph * 0.85)

      if (particleSystem && particleMat) {
        const pOp = prefersReduced ? 0 : Math.max(0, (smoothMorph - 0.1) / 0.9) * 0.46
        particleMat.opacity = pOp
        particleSystem.visible = pOp > 0.01

        if (particleSystem.visible && baseParticlePos && !prefersReduced) {
          const posAttr = particleSystem.geometry.attributes.position as THREE.BufferAttribute
          const arr = posAttr.array as Float32Array
          const drift = (0.008 + Math.min(0.012, Math.abs(scrollVel) * 0.0004)) * smoothMorph

          for (let i = 0; i < arr.length; i += 3) {
            const bx = baseParticlePos[i]
            const by = baseParticlePos[i + 1]
            const bz = baseParticlePos[i + 2]
            const wave = Math.sin(t * 1.35 + by * 3.8 + bz * 2.0)
            arr[i] = bx + wave * drift
            arr[i + 1] = by + Math.cos(t * 1.15 + bx * 3.4) * drift
            arr[i + 2] = bz + Math.sin(t * 1.0 + bx * 2.9) * (drift * 0.5)
          }
          posAttr.needsUpdate = true
        }
      }

      if (!userInteracting) {
        const pose = getStagePose(smoothMorph, progress)
        if (prefersReduced) {
          camera.position.copy(pose.cam)
          controls.target.copy(pose.target)
        } else {
          camera.position.lerp(pose.cam, 0.055)
          controls.target.lerp(pose.target, 0.065)
        }
      }

      if (!prefersReduced) {
        // Proactive autonomous idle personality (when standing calmly in view)
        if (!userInteracting && Math.abs(scrollVel) < 2 && cue === "idle" && progress < 0.2) {
          idleTimer += dt
          if (idleTimer > 4.2 && idleGestureKind === "none") {
            const cycle: Array<"wave" | "peek" | "hop"> = ["wave", "peek", "hop"]
            idleGestureKind = cycle[idleCycleIdx % cycle.length]
            idleCycleIdx += 1
            idleGesturePhase = 0
            idleTimer = 0
            if (idleGestureKind === "hop") {
              triggerHop(0.75)
            } else if (idleGestureKind === "wave" && !hasNotifiedIdleWave) {
              hasNotifiedIdleWave = true
              interactCbRef.current?.("idle-wave")
            }
          }
        } else {
          idleTimer = Math.max(0, idleTimer - dt * 1.5)
        }

        let idleRY = 0
        let idleRZ = 0
        let idleY = 0
        if (idleGestureKind !== "none") {
          idleGesturePhase += dt
          if (idleGestureKind === "wave") {
            const p = Math.min(1, idleGesturePhase / 1.35)
            const env = Math.sin(p * Math.PI)
            idleRZ = Math.sin(p * Math.PI * 4) * 0.085 * env
            idleRY = -0.14 * env
            idleY = Math.abs(Math.sin(p * Math.PI * 2)) * 0.03 * env
            if (p >= 1) idleGestureKind = "none"
          } else if (idleGestureKind === "peek") {
            const p = Math.min(1, idleGesturePhase / 1.8)
            idleRY = Math.sin(p * Math.PI * 2) * 0.24
            idleRZ = -Math.sin(p * Math.PI * 2) * 0.035
            if (p >= 1) idleGestureKind = "none"
          } else if (idleGestureKind === "hop") {
            if (idleGesturePhase >= 0.9) idleGestureKind = "none"
          }
        }

        // Expressive pose targets for CTA hovers & Phase B beats
        let cueRY = 0
        let cueRX = 0
        let cueRZ = 0
        let cueY = 0
        if (cue === "projects") {
          cueRY = -0.32
          cueRX = 0.05
          cueRZ = 0.04
        } else if (cue === "contact") {
          cueRY = -0.22
          cueRZ = -0.055
          cueY = 0.025
        } else if (cue === "cv") {
          cueRY = 0.16
          cueRX = -0.07
        } else if (cue === "beat0") {
          cueRY = -0.26
          cueRZ = 0.035
        } else if (cue === "beat1") {
          cueRY = 0.04
          cueY = 0.045
        } else if (cue === "beat2") {
          cueRY = 0.28
          cueRZ = -0.035
        }

        // Smooth scroll-momentum tilt + playful flourish spin decay
        const clampedVel = Math.max(-28, Math.min(28, scrollVel))
        const velTiltX = clampedVel * 0.0032
        const velLift = Math.min(0.055, Math.abs(clampedVel) * 0.0018)

        smoothSpin += (spinBonus - smoothSpin) * 0.1

        const scrollTurn =
          smoothMorph * (-0.22 + Math.min(1, Math.max(0, (progress - 0.2) / 0.72)) * 0.48)
        const targetRY = pointerX * 0.24 + scrollTurn + cueRY + idleRY + smoothSpin
        const targetRX = pointerY * 0.07 + cueRX + velTiltX
        const targetRZ = -pointerX * 0.045 + cueRZ + idleRZ

        pivot.rotation.y += (targetRY - pivot.rotation.y) * 0.085
        pivot.rotation.x += (targetRX - pivot.rotation.x) * 0.085
        pivot.rotation.z += (targetRZ - pivot.rotation.z) * 0.085

        // Breathing + entrance pop + interactive squash-and-stretch bounce
        let yOff = Math.sin(t * 1.65) * 0.022 + cueY + idleY + velLift
        let sx = 1
        let sy = 1
        let sz = 1

        if (introPop > 0.001) {
          introPop = Math.max(0, introPop - dt * 1.9)
          const inv = 1 - introPop
          const overshoot = Math.sin(inv * Math.PI * 1.5) * introPop * 0.08
          sx *= 1 - introPop * 0.07 + overshoot
          sy *= 1 + introPop * 0.05 + overshoot
          sz *= 1 - introPop * 0.07 + overshoot
          yOff += introPop * 0.14
        }

        if (bouncePhase > 0.001) {
          bouncePhase = Math.max(0, bouncePhase - dt * 2.1)
          const wave = Math.sin((1 - bouncePhase) * Math.PI * 2.5) * bouncePhase
          sy *= 1 + wave * 0.1
          sx *= 1 - wave * 0.05
          sz *= 1 - wave * 0.05
          yOff += Math.max(0, wave) * 0.095
        }

        pivot.position.y = yOff
        pivot.scale.set(sx, sy, sz)
      } else {
        pivot.rotation.set(0, 0, 0)
        pivot.position.set(0, 0, 0)
        pivot.scale.set(1, 1, 1)
      }

      controls.update()
      renderer.render(scene, camera)
    }

    animate()

    return () => {
      disposed = true
      cancelAnimationFrame(rafId)
      ro.disconnect()
      window.removeEventListener("pointermove", onPointerMove)
      canvas.removeEventListener("pointerdown", onPointerDown)
      canvas.removeEventListener("pointerup", onPointerUp)
      controls.dispose()
      shadowGeo.dispose()
      shadowMat.dispose()
      particleGeo?.dispose()
      particleMat?.dispose()
      dotTexture?.dispose()
      envTarget.dispose()
      renderer.dispose()
    }
  }, [heroProgressRef, scrollVelocityRef, characterCueRef, prefersReduced])

  return (
    <div
      className="hero-canvas-stage"
      id="hero-canvas-stage"
      ref={stageRef}
      role="region"
      aria-label="Interactive 3D Soft Clay character"
    >
      <div className={`hero-poster ${glbReady ? "hidden" : ""}`}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/models/character-3d-hero-transparent.webp"
          alt="Full-body 3D Soft Clay character of Dedeo"
        />
      </div>
      <canvas
        ref={canvasRef}
        id="hero-webgl"
        className={glbReady ? "ready" : ""}
        aria-label="Interactive 3D Soft Clay character canvas"
      />
    </div>
  )
}
