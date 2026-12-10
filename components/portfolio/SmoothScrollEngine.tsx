"use client"

import { useEffect, useRef } from "react"

type SmoothScrollEngineProps = {
  prefersReduced: boolean
  locked: boolean
}

function isScrollableAncestor(target: EventTarget | null, deltaY: number): boolean {
  let el = target instanceof HTMLElement ? target : null
  const docEl = document.documentElement
  while (el && el !== document.body && el !== docEl) {
    if (el.hasAttribute("data-native-scroll")) return true
    const style = getComputedStyle(el)
    if (/(auto|scroll)/.test(style.overflowY) && el.scrollHeight > el.clientHeight + 1) {
      const canDown = deltaY > 0 && el.scrollTop + el.clientHeight < el.scrollHeight - 1
      const canUp = deltaY < 0 && el.scrollTop > 0
      if (canDown || canUp) return true
    }
    el = el.parentElement
  }
  return false
}

export default function SmoothScrollEngine({ prefersReduced, locked }: SmoothScrollEngineProps) {
  const lockedRef = useRef(locked)
  lockedRef.current = locked
  const ringRef = useRef<HTMLDivElement>(null)

  // 1. Frame-rate-independent exponential inertia wheel smoothing + cinematic nav-veil anchor transitions
  useEffect(() => {
    if (prefersReduced) return
    const isFinePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches
    if (!isFinePointer) return

    const html = document.documentElement
    let targetY = window.scrollY
    let currentY = window.scrollY
    let rafId = 0
    let prevTime = 0
    let lastProgrammaticY = -1
    let veilTimer = 0

    const tick = (now: number) => {
      const dt = Math.min(0.05, prevTime ? (now - prevTime) / 1000 : 1 / 60)
      prevTime = now

      // Exact frame-rate-independent exponential damping (consistent across 60Hz & 120Hz displays)
      const factor = 1 - Math.exp(-9 * dt)
      currentY += (targetY - currentY) * factor

      if (Math.abs(targetY - currentY) < 0.5) {
        currentY = targetY
      }

      const nextY = Math.round(currentY)
      if (nextY !== Math.round(window.scrollY)) {
        lastProgrammaticY = nextY
        window.scrollTo(0, nextY)
      }

      if (currentY !== targetY) {
        rafId = requestAnimationFrame(tick)
      } else {
        rafId = 0
        prevTime = 0
      }
    }

    const animateTo = (destY: number) => {
      const maxScroll = Math.max(0, html.scrollHeight - window.innerHeight)
      targetY = Math.max(0, Math.min(maxScroll, destY))
      if (!rafId) {
        currentY = window.scrollY
        prevTime = 0
        rafId = requestAnimationFrame(tick)
      }
    }

    const onWheel = (e: WheelEvent) => {
      if (e.ctrlKey || e.defaultPrevented || lockedRef.current) return
      let dy = e.deltaY
      if (e.deltaMode === 1) dy *= 16
      else if (e.deltaMode === 2) dy *= window.innerHeight

      // Preserve horizontal trackpad swipes and nested scroll panels (e.g. Case Study / CV drawer)
      if (Math.abs(e.deltaX) > Math.abs(dy)) return
      if (isScrollableAncestor(e.target, dy)) return

      e.preventDefault()
      const base = rafId ? targetY : window.scrollY
      animateTo(base + dy)
    }

    const onNativeScroll = () => {
      if (lastProgrammaticY !== -1 && Math.abs(window.scrollY - lastProgrammaticY) <= 2) {
        lastProgrammaticY = -1
        return
      }
      lastProgrammaticY = -1
      // External scroll (scrollbar drag, keyboard Home/End, or programmatic scrollTo): yield immediately
      if (rafId) {
        cancelAnimationFrame(rafId)
        rafId = 0
        prevTime = 0
      }
      targetY = currentY = window.scrollY
    }

    const onAnchorClick = (e: MouseEvent) => {
      const target = e.target instanceof Element ? e.target.closest('a[href*="#"]') : null
      if (!target || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey) {
        return
      }
      const href = target.getAttribute("href")
      if (!href) return
      const url = new URL(href, window.location.href)
      if (url.pathname !== window.location.pathname || !url.hash) return

      const destEl =
        url.hash === "#top" || url.hash === "#summary"
          ? html
          : document.querySelector<HTMLElement>(url.hash)
      if (!destEl) return

      e.preventDefault()
      window.history.replaceState(null, "", url.hash)

      const scrollMargin =
        destEl === html ? 0 : parseFloat(getComputedStyle(destEl).scrollMarginTop) || 0
      const rawDest =
        destEl === html
          ? 0
          : Math.max(0, destEl.getBoundingClientRect().top + window.scrollY - scrollMargin)
      const dist = Math.abs(rawDest - window.scrollY)

      // Nearby section (< 1.25x viewport): silky exponential inertia glide
      if (dist < window.innerHeight * 1.25) {
        animateTo(rawDest)
        return
      }

      // Distant jump across multiple sections: clean editorial cross-fade veil transition (zero scroll sickness)
      html.classList.add("is-veil")
      if (veilTimer) window.clearTimeout(veilTimer)
      veilTimer = window.setTimeout(() => {
        if (rafId) {
          cancelAnimationFrame(rafId)
          rafId = 0
          prevTime = 0
        }
        const maxScroll = Math.max(0, html.scrollHeight - window.innerHeight)
        const dest = Math.round(Math.max(0, Math.min(maxScroll, rawDest)))
        targetY = currentY = dest
        lastProgrammaticY = dest
        window.scrollTo(0, dest)
        window.dispatchEvent(new Event("scroll"))
        requestAnimationFrame(() => {
          requestAnimationFrame(() => {
            html.classList.remove("is-veil")
          })
        })
      }, 280)
    }

    html.classList.add("is-smooth")
    window.addEventListener("wheel", onWheel, { passive: false })
    window.addEventListener("scroll", onNativeScroll, { passive: true })
    document.addEventListener("click", onAnchorClick)

    return () => {
      if (rafId) cancelAnimationFrame(rafId)
      if (veilTimer) window.clearTimeout(veilTimer)
      window.removeEventListener("wheel", onWheel)
      window.removeEventListener("scroll", onNativeScroll)
      document.removeEventListener("click", onAnchorClick)
      html.classList.remove("is-smooth", "is-veil")
    }
  }, [prefersReduced])

  // 2. Whisper-quiet exponentially damped desktop cursor halo (never hides native cursor)
  useEffect(() => {
    if (prefersReduced) return
    const isFinePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches
    if (!isFinePointer) return
    const ring = ringRef.current
    if (!ring) return

    let tx = -100
    let ty = -100
    let cx = -100
    let cy = -100
    let visible = false
    let rafId = 0

    const loop = () => {
      cx += (tx - cx) * 0.16
      cy += (ty - cy) * 0.16
      ring.style.transform = `translate3d(${cx.toFixed(1)}px, ${cy.toFixed(1)}px, 0)`
      rafId = requestAnimationFrame(loop)
    }

    const onMove = (e: PointerEvent) => {
      tx = e.clientX
      ty = e.clientY
      if (!visible) {
        cx = tx
        cy = ty
        visible = true
        ring.classList.add("is-on")
      }
      const interactive =
        e.target instanceof Element &&
        !!e.target.closest("a, button, [role='tab'], [role='radio'], canvas")
      ring.classList.toggle("is-hover", interactive)
    }

    const onDown = () => ring.classList.add("is-down")
    const onUp = () => ring.classList.remove("is-down")
    const onLeave = () => {
      visible = false
      ring.classList.remove("is-on")
    }

    rafId = requestAnimationFrame(loop)
    window.addEventListener("pointermove", onMove, { passive: true })
    window.addEventListener("pointerdown", onDown, { passive: true })
    window.addEventListener("pointerup", onUp, { passive: true })
    document.addEventListener("pointerleave", onLeave)

    return () => {
      cancelAnimationFrame(rafId)
      window.removeEventListener("pointermove", onMove)
      window.removeEventListener("pointerdown", onDown)
      window.removeEventListener("pointerup", onUp)
      document.removeEventListener("pointerleave", onLeave)
    }
  }, [prefersReduced])

  return (
    <>
      <div className="nav-veil" aria-hidden="true" />
      <div className="studio-cursor-ring" ref={ringRef} aria-hidden="true" />
    </>
  )
}
