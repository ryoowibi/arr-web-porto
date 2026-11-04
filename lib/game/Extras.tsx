"use client"

import { useEffect, useMemo, useRef } from "react"
import { useFrame } from "@react-three/fiber"
import {
  AdditiveBlending,
  BufferGeometry,
  CanvasTexture,
  Color,
  DoubleSide,
  Float32BufferAttribute,
  Group,
  InstancedMesh,
  Mesh,
  MeshBasicMaterial,
  MeshLambertMaterial,
  Object3D,
  OctahedronGeometry,
  SRGBColorSpace,
  ShaderMaterial,
  UniformsLib,
  UniformsUtils,
} from "three"
import { FACTS, PROFILE, QUICK } from "../content"
import { env, player } from "./env"
import { collectFact, getState } from "./store"
import { sfx } from "./audio"
import { BENCHES, BOARD, BUILDINGS, SEA, groundY, heightAt, islandRadius, mulberry32 } from "./world"
import { geo, mat, unitCyl } from "./character"
import { B } from "./Buildings"

// ---------- wind: shared uniforms for foliage that sways ----------
export const wind = { uTime: { value: 0 }, uGust: { value: 1 } }

/** Lambert material whose vertices sway with the wind. Works with instanced meshes (uses the instance origin as phase). */
export function swayMat(key: string, amp: number) {
  return mat("#ffffff", {
    key: "sway" + key,
    make: (m) => {
      m.onBeforeCompile = (sh) => {
        sh.uniforms.uTime = wind.uTime
        sh.uniforms.uGust = wind.uGust
        sh.vertexShader = sh.vertexShader
          .replace("#include <common>", "#include <common>\nuniform float uTime;\nuniform float uGust;")
          .replace(
            "#include <begin_vertex>",
            /* glsl */ `#include <begin_vertex>
            #ifdef USE_INSTANCING
              vec3 wo = (instanceMatrix * vec4(0.0, 0.0, 0.0, 1.0)).xyz;
            #else
              vec3 wo = vec3(0.0);
            #endif
            float hgt = max(position.y + 0.5, 0.0);
            float ph = uTime * 1.7 + wo.x * 0.21 + wo.z * 0.17;
            float sw = (sin(ph) + 0.35 * sin(ph * 2.3 + 1.3)) * ${amp.toFixed(3)} * uGust * hgt * hgt;
            transformed.x += sw;
            transformed.z += sw * 0.6 * cos(ph * 0.7);`,
          )
      }
      m.customProgramCacheKey = () => "sway" + key
    },
  })
}

export function WindDriver() {
  useFrame((s) => {
    wind.uTime.value = env.reduced ? 0 : s.clock.elapsedTime
    wind.uGust.value = 1 + env.rain * 1.3
  })
  return null
}

// ---------- shore foam ----------
const foamVert = /* glsl */ `
#include <fog_pars_vertex>
attribute float aEdge;
attribute float aAng;
varying float vEdge;
varying float vAng;
void main() {
  vEdge = aEdge;
  vAng = aAng;
  vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
  gl_Position = projectionMatrix * mvPosition;
  #include <fog_vertex>
}
`
const foamFrag = /* glsl */ `
#include <fog_pars_fragment>
uniform float uTime;
uniform float uNight;
varying float vEdge;
varying float vAng;
void main() {
  float wave = sin(vEdge * 9.0 - uTime * 1.8 + sin(vAng * 23.0) * 1.5);
  float band = smoothstep(0.35, 0.95, wave);
  float a = (1.0 - vEdge) * (0.35 + 0.65 * band);
  a *= smoothstep(0.0, 0.15, vEdge) * 0.5 + 0.5;
  vec3 col = mix(vec3(1.0), vec3(0.55, 0.65, 0.9), uNight);
  gl_FragColor = vec4(col, a * (0.85 - uNight * 0.45));
  #include <colorspace_fragment>
  #include <fog_fragment>
}
`

export function ShoreFoam() {
  const material = useMemo(
    () =>
      new ShaderMaterial({
        uniforms: UniformsUtils.merge([UniformsLib.fog, { uTime: { value: 0 }, uNight: { value: 0 } }]),
        vertexShader: foamVert,
        fragmentShader: foamFrag,
        transparent: true,
        depthWrite: false,
        side: DoubleSide,
        fog: true,
        polygonOffset: true,
        polygonOffsetFactor: -1,
      }),
    [],
  )
  const geometry = useMemo(() => {
    const N = 360
    const pos: number[] = []
    const edge: number[] = []
    const ang: number[] = []
    const idx: number[] = []
    for (let i = 0; i <= N; i++) {
      const a = (i / N) * Math.PI * 2
      const cx = Math.cos(a)
      const cz = Math.sin(a)
      // walk outward from inland until the ground drops below the waterline
      let r = islandRadius(a) - 26
      while (r < ISLAND_MAX && heightAt(cx * r, cz * r) > SEA + 0.05) r += 0.25
      // sits just above the highest sea wave (~0.27) so the animated water never covers it
      const inner = r - 0.4
      const outer = r + 2.6
      pos.push(cx * inner, SEA + 0.3, cz * inner, cx * outer, SEA + 0.29, cz * outer)
      edge.push(0, 1)
      ang.push(a, a)
      if (i < N) {
        const k = i * 2
        idx.push(k, k + 1, k + 2, k + 1, k + 3, k + 2)
      }
    }
    const g = new BufferGeometry()
    g.setAttribute("position", new Float32BufferAttribute(pos, 3))
    g.setAttribute("aEdge", new Float32BufferAttribute(edge, 1))
    g.setAttribute("aAng", new Float32BufferAttribute(ang, 1))
    g.setIndex(idx)
    return g
  }, [])
  useFrame((s) => {
    material.uniforms.uTime.value = env.reduced ? 0 : s.clock.elapsedTime
    material.uniforms.uNight.value = env.night
  })
  return <mesh geometry={geometry} material={material} renderOrder={2} frustumCulled={false} />
}
const ISLAND_MAX = 130

// ---------- fact crystals ----------
const gemGeo = () => geo("gem", () => new OctahedronGeometry(1, 0))
const gemMat = new MeshLambertMaterial({ color: "#a5f3fc", emissive: new Color("#38bdf8"), emissiveIntensity: 0.9, flatShading: true })
const gemBeamMat = new MeshBasicMaterial({ color: "#7dd3fc", transparent: true, opacity: 0.22, blending: AdditiveBlending, depthWrite: false, side: DoubleSide })
const gemRingMat = new MeshBasicMaterial({ color: "#bae6fd", transparent: true, opacity: 0.7, depthWrite: false })
const burstMat = new MeshBasicMaterial({ color: "#e0f2fe", transparent: true, opacity: 0, blending: AdditiveBlending, depthWrite: false })

export function FactCrystals() {
  const groups = useRef<Array<Group | null>>([])
  const burst = useRef<Mesh>(null)
  const burstT = useRef(1)
  const spots = useMemo(() => FACTS.map((f) => ({ x: f.x, z: f.z, y: groundY(f.x, f.z) })), [])
  useFrame((s, rawDt) => {
    const dt = Math.min(rawDt, 0.05)
    const t = s.clock.elapsedTime
    const gs = getState()
    const frozen = gs.panel !== null || gs.cover || gs.profile
    for (let i = 0; i < spots.length; i++) {
      const g = groups.current[i]
      if (!g) continue
      const got = !!gs.facts[i]
      g.visible = !got
      if (got) continue
      const sp = spots[i]
      const gem = g.children[0]
      gem.position.y = 1.5 + Math.sin(t * 2 + i) * 0.18
      gem.rotation.y = t * 1.4 + i
      // the beam is easy to spot from afar and fades as you get close
      const d = Math.hypot(player.x - sp.x, player.z - sp.z)
      const beam = g.children[1]
      ;(beam as Mesh).visible = d > 6
      if (!frozen && d < 1.7 && Math.abs(player.y - sp.y) < 2.5) {
        collectFact(i)
        sfx.star()
        if (burst.current) {
          burst.current.position.set(sp.x, sp.y + 1.5, sp.z)
          burstT.current = 0
        }
      }
    }
    gemMat.emissiveIntensity = 0.7 + env.night * 0.8 + Math.sin(t * 3) * 0.15
    gemBeamMat.opacity = 0.16 + env.night * 0.16
    const b = burst.current
    if (b) {
      burstT.current = Math.min(1, burstT.current + dt * 1.8)
      const k = burstT.current
      b.visible = k < 1
      b.scale.setScalar(0.4 + k * 3.2)
      burstMat.opacity = (1 - k) * 0.9
    }
  })
  return (
    <group>
      {spots.map((sp, i) => (
        <group key={i} ref={(el) => void (groups.current[i] = el)} position={[sp.x, sp.y, sp.z]}>
          <mesh geometry={gemGeo()} material={gemMat} scale={[0.42, 0.62, 0.42]} castShadow />
          <mesh geometry={unitCyl(10)} material={gemBeamMat} position={[0, 9, 0]} scale={[0.32, 18, 0.32]} />
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.08, 0]} material={gemRingMat}>
            <ringGeometry args={[0.75, 0.95, 24]} />
          </mesh>
        </group>
      ))}
      <mesh ref={burst} visible={false} geometry={gemGeo()} material={burstMat} />
    </group>
  )
}

// ---------- building quest beacons ----------
const beaconMat = new MeshLambertMaterial({ color: "#fde047", emissive: new Color("#f59e0b"), emissiveIntensity: 0.8, flatShading: true })
const BEACON_Y: Record<string, number> = { about: 13.4, projects: 12.4, skills: 13.6, contact: 15.6 }

export function QuestBeacons() {
  const refs = useRef<Array<Group | null>>([])
  useFrame((s) => {
    const t = s.clock.elapsedTime
    const visited = getState().visited
    for (let i = 0; i < BUILDINGS.length; i++) {
      const g = refs.current[i]
      if (!g) continue
      const b = BUILDINGS[i]
      g.visible = !visited[b.id]
      g.position.y = groundY(b.x, b.z) + BEACON_Y[b.id] + Math.sin(t * 2.2 + i) * 0.25
      g.rotation.y = t * 1.6
    }
    beaconMat.emissiveIntensity = 0.6 + env.night * 0.9
  })
  return (
    <group>
      {BUILDINGS.map((b, i) => (
        <group key={b.id} ref={(el) => void (refs.current[i] = el)} position={[b.x, 0, b.z]}>
          {/* a chunky "!" */}
          <mesh geometry={gemGeo()} material={beaconMat} position={[0, 0.7, 0]} scale={[0.32, 0.95, 0.32]} />
          <mesh geometry={gemGeo()} material={beaconMat} position={[0, -0.75, 0]} scale={[0.26, 0.26, 0.26]} />
        </group>
      ))}
    </group>
  )
}

// ---------- profile billboard ----------
function drawBoard(g: CanvasRenderingContext2D, img: HTMLImageElement | null) {
  const W = 768
  const H = 512
  const grad = g.createLinearGradient(0, 0, W, H)
  grad.addColorStop(0, "#1b2350")
  grad.addColorStop(1, "#2b1b46")
  g.fillStyle = grad
  g.fillRect(0, 0, W, H)
  // confetti dots
  const r = mulberry32(9)
  for (let i = 0; i < 40; i++) {
    g.fillStyle = ["#fbbf24", "#fb7185", "#818cf8", "#34d399"][i % 4]
    g.globalAlpha = 0.25
    g.beginPath()
    g.arc(r() * W, r() * H, 3 + r() * 6, 0, Math.PI * 2)
    g.fill()
  }
  g.globalAlpha = 1
  // portrait card
  g.fillStyle = "#f8f1e4"
  g.beginPath()
  g.roundRect(34, 40, 280, 432, 28)
  g.fill()
  if (img) {
    const s = Math.min(260 / img.width, 410 / img.height)
    const w = img.width * s
    const h = img.height * s
    g.drawImage(img, 34 + (280 - w) / 2, 52 + (410 - h) / 2, w, h)
  }
  g.textAlign = "left"
  g.fillStyle = "#fbbf24"
  g.font = "600 30px Inter, system-ui, sans-serif"
  g.fillText("HELLO, I'M", 350, 108)
  g.fillStyle = "#ffffff"
  g.font = "700 92px Fredoka, Inter, system-ui, sans-serif"
  g.fillText(PROFILE.nick, 346, 196)
  g.fillStyle = "#c7d2fe"
  g.font = "500 34px Inter, system-ui, sans-serif"
  g.fillText("Mobile & Backend", 350, 252)
  g.fillText("Developer", 350, 294)
  g.fillStyle = "rgba(255,255,255,0.12)"
  g.beginPath()
  g.roundRect(350, 330, 380, 56, 28)
  g.fill()
  g.fillStyle = "#86efac"
  g.font = "600 26px Inter, system-ui, sans-serif"
  g.fillText("● Open to new roles", 372, 367)
  g.fillStyle = "#fde68a"
  g.font = "600 28px Fredoka, Inter, system-ui, sans-serif"
  g.fillText("Press E to read my profile", 350, 448)
}

export function ProfileBoard() {
  const tex = useMemo(() => {
    const cv = document.createElement("canvas")
    cv.width = 768
    cv.height = 512
    const t = new CanvasTexture(cv)
    t.colorSpace = SRGBColorSpace
    t.anisotropy = 4
    drawBoard(cv.getContext("2d")!, null)
    return t
  }, [])
  const face = useMemo(() => new MeshBasicMaterial({ map: tex, toneMapped: false }), [tex])
  useEffect(() => {
    const img = new Image()
    img.onload = () => {
      drawBoard((tex.image as HTMLCanvasElement).getContext("2d")!, img)
      tex.needsUpdate = true
    }
    img.src = QUICK.avatar
    return () => {
      img.onload = null
      tex.dispose()
      face.dispose()
    }
  }, [tex, face])
  const glow = useRef<Mesh>(null)
  useFrame((s) => {
    if (glow.current) (glow.current.material as MeshBasicMaterial).opacity = 0.25 + Math.sin(s.clock.elapsedTime * 2.4) * 0.12 + env.night * 0.2
  })
  const y = groundY(BOARD.x, BOARD.z)
  return (
    <group position={[BOARD.x, y, BOARD.z]} rotation={[0, BOARD.yaw, 0]}>
      <B p={[-1.45, 1.4, -0.05]} s={[0.18, 2.8, 0.18]} c="#6b4a2c" />
      <B p={[1.45, 1.4, -0.05]} s={[0.18, 2.8, 0.18]} c="#6b4a2c" />
      <B p={[0, 1.95, -0.05]} s={[3.3, 2.3, 0.12]} c="#8a5a32" />
      <B p={[0, 3.18, -0.02]} s={[3.5, 0.18, 0.3]} c="#c2573a" />
      <mesh position={[0, 1.95, 0.02]} material={face}>
        <planeGeometry args={[3.0, 2.0]} />
      </mesh>
      <mesh ref={glow} position={[0, 0.06, 0.9]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[0.55, 0.8, 24]} />
        <meshBasicMaterial color="#fde047" transparent opacity={0.3} depthWrite={false} />
      </mesh>
    </group>
  )
}

// ---------- benches ----------
export function Benches() {
  return (
    <group>
      {BENCHES.map((b, i) => (
        <group key={i} position={[b.x, groundY(b.x, b.z), b.z]} rotation={[0, b.yaw, 0]}>
          <B p={[0, 0.45, 0]} s={[1.8, 0.1, 0.55]} c="#b07a45" />
          <B p={[0, 0.85, -0.26]} s={[1.8, 0.45, 0.08]} c="#b07a45" r={[-0.12, 0, 0]} />
          {[-0.75, 0.75].map((x) => (
            <group key={x}>
              <B p={[x, 0.22, 0.15]} s={[0.1, 0.44, 0.1]} c="#3b4350" />
              <B p={[x, 0.45, -0.22]} s={[0.1, 0.9, 0.1]} c="#3b4350" />
            </group>
          ))}
        </group>
      ))}
    </group>
  )
}

// ---------- butterflies (daytime, around the player) ----------
const FLIERS = 14
const WING = ["#fde047", "#f472b6", "#ffffff", "#fb923c", "#a78bfa", "#7dd3fc"]

export function Butterflies() {
  const ref = useRef<InstancedMesh>(null)
  const d = useMemo(() => new Object3D(), [])
  const geometry = useMemo(() => {
    const g = new BufferGeometry()
    // two wings hinged on the body (z axis)
    g.setAttribute("position", new Float32BufferAttribute([0, 0, 0.12, -0.3, 0.02, 0.18, -0.26, 0, -0.14, 0, 0, -0.1, 0, 0, 0.12, 0.26, 0, -0.14, 0.3, 0.02, 0.18, 0, 0, -0.1], 3))
    g.setIndex([0, 1, 2, 0, 2, 3, 4, 7, 5, 4, 5, 6])
    g.computeVertexNormals()
    return g
  }, [])
  const material = useMemo(() => new MeshLambertMaterial({ color: "#ffffff", side: DoubleSide, flatShading: true }), [])
  const seeds = useMemo(() => {
    const r = mulberry32(42)
    return Array.from({ length: FLIERS }, () => ({ x: (r() - 0.5) * 36, z: (r() - 0.5) * 36, p: r() * 6.28, v: 0.3 + r() * 0.4, h: 0.6 + r() * 1.4 }))
  }, [])
  useEffect(() => {
    const m = ref.current
    if (!m) return
    const c = new Color()
    for (let i = 0; i < FLIERS; i++) m.setColorAt(i, c.set(WING[i % WING.length]))
    if (m.instanceColor) m.instanceColor.needsUpdate = true
  }, [])
  useFrame((s) => {
    const m = ref.current
    if (!m) return
    const vis = 1 - env.night * 1.5 - env.rain
    m.visible = vis > 0.02
    if (!m.visible) return
    const t = s.clock.elapsedTime
    for (let i = 0; i < FLIERS; i++) {
      const b = seeds[i]
      const ox = ((((b.x + Math.sin(t * b.v + b.p) * 3 - player.x) % 36) + 54) % 36) - 18
      const oz = ((((b.z + Math.cos(t * b.v * 0.8 + b.p) * 3 - player.z) % 36) + 54) % 36) - 18
      const x = player.x + ox
      const z = player.z + oz
      const gy = heightAt(x, z)
      const under = gy < SEA + 0.3
      const flap = env.reduced ? 0.5 : Math.abs(Math.sin(t * 14 + b.p))
      d.position.set(x, Math.max(gy, 0) + b.h + Math.sin(t * 2 + b.p) * 0.3, z)
      d.rotation.set(0, Math.atan2(Math.cos(t * b.v + b.p), -Math.sin(t * b.v + b.p)), 0)
      const k = under ? 0 : Math.max(0, vis) * 1.1
      d.scale.set(k * (0.25 + flap * 0.75), k, k)
      d.updateMatrix()
      m.setMatrixAt(i, d.matrix)
    }
    m.instanceMatrix.needsUpdate = true
  })
  return <instancedMesh ref={ref} args={[geometry, material, FLIERS]} frustumCulled={false} />
}
