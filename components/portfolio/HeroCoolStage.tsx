"use client"

import { useEffect, useRef, useState } from "react"

declare global {
  interface Window {
    __PORTFOLIO_HERO_VARIANT__?: string
  }
}

export type CharacterCue = "idle" | "projects" | "contact" | "cv" | "beat0" | "beat1" | "beat2"

type HeroCoolStageProps = {
  heroProgressRef: React.MutableRefObject<number>
  scrollVelocityRef: React.MutableRefObject<number>
  characterCueRef: React.MutableRefObject<CharacterCue>
  prefersReduced: boolean
  onCharacterInteract?: (kind: "tap" | "idle-wave") => void
}

export default function HeroCoolStage({
  heroProgressRef,
  scrollVelocityRef,
  characterCueRef,
  prefersReduced,
  onCharacterInteract,
}: HeroCoolStageProps) {
  const rigRef = useRef<HTMLDivElement>(null)
  const auraRef = useRef<HTMLSpanElement>(null)
  const shadowRef = useRef<HTMLSpanElement>(null)
  const interactCbRef = useRef(onCharacterInteract)
  interactCbRef.current = onCharacterInteract

  const bounceRef = useRef(0)
  const idleTimerRef = useRef(0)
  const [tapPulse, setTapPulse] = useState(false)

  useEffect(() => {
    window.__PORTFOLIO_HERO_VARIANT__ = "cool"

    const rig = rigRef.current
    const aura = auraRef.current
    const shadow = shadowRef.current
    if (!rig) return

    if (prefersReduced) {
      rig.style.transform = "none"
      if (aura) aura.style.opacity = "0.42"
      if (shadow) shadow.style.transform = "scaleX(1)"
      return
    }

    let disposed = false
    let rafId = 0
    let pointerX = 0
    let pointerY = 0
    let smoothRY = 0
    let smoothRX = 0
    let smoothTX = 0
    let smoothTY = 0
    let smoothScale = 1
    let introPop = 1
    let lastCue: CharacterCue = "idle"
    let idleGestureKind: "none" | "wave" | "peek" | "hop" = "none"
    let idleGesturePhase = 0
    let idleCycleIdx = 0
    let hasNotifiedIdleWave = false

    const onPointerMove = (e: PointerEvent) => {
      pointerX = (e.clientX / Math.max(1, window.innerWidth)) * 2 - 1
      pointerY = (e.clientY / Math.max(1, window.innerHeight)) * 2 - 1
    }

    window.addEventListener("pointermove", onPointerMove, { passive: true })

    const startMs = performance.now()
    let prevMs = startMs
    const span = (v: number, a: number, b: number) => Math.max(0, Math.min(1, (v - a) / (b - a)))
    const smoothstep = (t: number) => t * t * (3 - 2 * t)

    const animate = () => {
      if (disposed) return
      rafId = requestAnimationFrame(animate)

      const nowMs = performance.now()
      const dt = Math.min((nowMs - prevMs) / 1000, 0.05)
      prevMs = nowMs
      const t = (nowMs - startMs) / 1000

      const isDesktop = window.innerWidth > 960
      const progress = isDesktop ? heroProgressRef.current : 0
      const scrollVel = isDesktop ? scrollVelocityRef.current : 0
      const cue = characterCueRef.current

      if (cue !== lastCue) {
        if (cue !== "idle") {
          bounceRef.current = Math.max(bounceRef.current, cue.startsWith("beat") ? 0.56 : 0.72)
          idleTimerRef.current = 0
          idleGestureKind = "none"
        }
        lastCue = cue
      }

      // Autonomous calm personality when visitor pauses at the top
      if (isDesktop && Math.abs(scrollVel) < 2 && cue === "idle" && progress < 0.2) {
        idleTimerRef.current += dt
        if (idleTimerRef.current > 4.4 && idleGestureKind === "none") {
          const cycle: Array<"wave" | "peek" | "hop"> = ["wave", "peek", "hop"]
          idleGestureKind = cycle[idleCycleIdx % cycle.length]
          idleCycleIdx += 1
          idleGesturePhase = 0
          idleTimerRef.current = 0
          if (idleGestureKind === "hop") {
            bounceRef.current = Math.max(bounceRef.current, 0.7)
          } else if (idleGestureKind === "wave" && !hasNotifiedIdleWave) {
            hasNotifiedIdleWave = true
            interactCbRef.current?.("idle-wave")
          }
        }
      } else {
        idleTimerRef.current = Math.max(0, idleTimerRef.current - dt * 1.5)
      }

      let idleRY = 0
      let idleRZ = 0
      let idleY = 0
      if (idleGestureKind !== "none") {
        idleGesturePhase += dt
        if (idleGestureKind === "wave") {
          const p = Math.min(1, idleGesturePhase / 1.35)
          const env = Math.sin(p * Math.PI)
          idleRZ = Math.sin(p * Math.PI * 3) * 2.8 * env
          idleRY = -5.5 * env
          idleY = -Math.abs(Math.sin(p * Math.PI * 2)) * 6 * env
          if (p >= 1) idleGestureKind = "none"
        } else if (idleGestureKind === "peek") {
          const p = Math.min(1, idleGesturePhase / 1.7)
          idleRY = Math.sin(p * Math.PI * 2) * 7.5
          idleRZ = -Math.sin(p * Math.PI * 2) * 1.8
          if (p >= 1) idleGestureKind = "none"
        } else if (idleGestureKind === "hop") {
          if (idleGesturePhase >= 0.85) idleGestureKind = "none"
        }
      }

      // Expressive pose cue targets when hovering CTAs or stepping through Phase B pillars
      let cueRY = 0
      let cueRX = 0
      let cueTX = 0
      let cueTY = 0
      if (cue === "projects") {
        cueRY = -8.5
        cueTX = -12
      } else if (cue === "contact") {
        cueRY = -6.5
        cueTY = -6
      } else if (cue === "cv") {
        cueRY = 5.5
        cueRX = -3.2
      } else if (cue === "beat0") {
        cueRY = -7
        cueTX = -8
      } else if (cue === "beat1") {
        cueTY = -10
      } else if (cue === "beat2") {
        cueRY = 7.5
        cueTX = 6
      }

      // Dex-inspired Hero camera zoom arc: Pull-Out -> Phase B Zoom-In -> Exit Pull-Out
      const pullOut = smoothstep(span(progress, 0.02, 0.24))
      const zoomIn = smoothstep(span(progress, 0.26, 0.62))
      const exitOut = smoothstep(span(progress, 0.78, 1.0))

      const targetScale = isDesktop
        ? 1 - pullOut * 0.09 + zoomIn * 0.16 - exitOut * 0.12
        : 1

      const clampedVel = Math.max(-28, Math.min(28, scrollVel))
      const breathY = Math.sin(t * 1.7) * 5
      const phaseShiftX = isDesktop ? -smoothstep(span(progress, 0.18, 0.45)) * 18 : 0

      let bounceY = 0
      let bounceScaleX = 1
      let bounceScaleY = 1
      if (introPop > 0.001) {
        introPop = Math.max(0, introPop - dt * 2.1)
        const inv = 1 - introPop
        const overshoot = Math.sin(inv * Math.PI * 1.4) * introPop * 0.06
        bounceScaleX *= 1 - introPop * 0.05 + overshoot
        bounceScaleY *= 1 + introPop * 0.04 + overshoot
        bounceY -= introPop * 20
      }
      if (bounceRef.current > 0.001) {
        bounceRef.current = Math.max(0, bounceRef.current - dt * 2.2)
        const wave = Math.sin((1 - bounceRef.current) * Math.PI * 2.3) * bounceRef.current
        bounceScaleY *= 1 + wave * 0.065
        bounceScaleX *= 1 - wave * 0.035
        bounceY -= Math.max(0, wave) * 18
      }

      const targetRY = (isDesktop ? pointerX * 8.5 : 0) + cueRY + idleRY
      const targetRX = (isDesktop ? -pointerY * 3.8 : 0) + cueRX + clampedVel * 0.12
      const targetTX = (isDesktop ? pointerX * 10 : 0) + cueTX + phaseShiftX
      const targetTY = (isDesktop ? pointerY * 5 : 0) + cueTY + breathY + idleY + bounceY

      smoothRY += (targetRY - smoothRY) * 0.1
      smoothRX += (targetRX - smoothRX) * 0.1
      smoothTX += (targetTX - smoothTX) * 0.1
      smoothTY += (targetTY - smoothTY) * 0.12
      smoothScale += (targetScale - smoothScale) * 0.1

      rig.style.transform = `perspective(1000px) translate3d(${smoothTX.toFixed(1)}px, ${smoothTY.toFixed(1)}px, 0) rotateX(${smoothRX.toFixed(2)}deg) rotateY(${smoothRY.toFixed(2)}deg) rotateZ(${idleRZ.toFixed(2)}deg) scale3d(${(smoothScale * bounceScaleX).toFixed(4)}, ${(smoothScale * bounceScaleY).toFixed(4)}, 1)`

      if (aura) {
        const darkPhase = smoothstep(span(progress, 0.18, 0.42))
        const cueBoost = cue !== "idle" ? 0.16 : 0
        aura.style.opacity = String(Math.min(0.9, 0.34 + darkPhase * 0.34 + cueBoost).toFixed(3))
      }

      if (shadow) {
        const liftFactor = Math.max(0.76, Math.min(1.08, 1 + smoothTY * 0.004))
        shadow.style.transform = `scaleX(${liftFactor.toFixed(3)})`
      }
    }

    animate()

    return () => {
      disposed = true
      cancelAnimationFrame(rafId)
      window.removeEventListener("pointermove", onPointerMove)
    }
  }, [heroProgressRef, scrollVelocityRef, characterCueRef, prefersReduced])

  const handleTap = () => {
    idleTimerRef.current = 0
    if (!prefersReduced) {
      bounceRef.current = 1.0
      setTapPulse(false)
      requestAnimationFrame(() => setTapPulse(true))
      window.setTimeout(() => setTapPulse(false), 360)
    }
    interactCbRef.current?.("tap")
  }

  return (
    <div
      className="hero-cool-stage"
      id="hero-canvas-stage"
      role="region"
      aria-label="Interactive Cool Soft Clay character of Dedeo"
    >
      <div className="hero-cool-anchor">
        <span className="hero-cool-aura" ref={auraRef} aria-hidden="true" />
        <div className="hero-cool-rig" ref={rigRef}>
          <button
            type="button"
            className={`hero-cool-trigger ${tapPulse ? "is-tapped" : ""}`}
            id="hero-cool-character"
            data-character-pose="cool"
            onClick={handleTap}
            aria-label="Interact with Dedeo Cool character"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/models/character-cool.webp"
              alt="Cool confident 3D Soft Clay character of Dedeo adjusting his glasses"
              className="hero-cool-img"
              loading="eager"
              decoding="async"
            />
          </button>
        </div>
        <span className="hero-cool-shadow" ref={shadowRef} aria-hidden="true" />
      </div>
    </div>
  )
}
