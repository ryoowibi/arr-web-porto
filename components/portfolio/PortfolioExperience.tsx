"use client"

import { useCallback, useEffect, useMemo, useRef, useState } from "react"
import dynamic from "next/dynamic"
import {
  ArrowDown,
  ArrowRight,
  ArrowUp,
  ArrowUpRight,
  Check,
  Copy,
  Download,
  ExternalLink,
  Github,
  Menu,
  X,
} from "lucide-react"
import {
  ABOUT_STATEMENT,
  CERTIFICATES,
  CONTACT,
  CORE_STACK_GROUPS,
  EDUCATION,
  ENRICHED_PROJECTS,
  EXPERIENCES,
  HERO_PILLARS,
  HERO_SUMMARY_COPY,
  PRIMARY_CV,
  PROFILE,
  QUICK,
  WHAT_I_DO,
  type ProjectCategory,
} from "@/lib/content"
import type { CharacterCue } from "./HeroCanvas3D"
import DevicePreview from "./DevicePreview"
import DetailDrawer, { type DrawerPayload } from "./DetailDrawer"
import SmoothScrollEngine from "./SmoothScrollEngine"

const HeroCanvas3D = dynamic(() => import("./HeroCanvas3D"), {
  ssr: false,
  loading: () => (
    <div className="hero-canvas-stage" id="hero-canvas-stage">
      <div className="hero-poster">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/models/character-3d-hero-transparent.webp"
          alt="Full-body 3D Soft Clay character of Dedeo"
        />
      </div>
    </div>
  ),
})

type SectionId = "summary" | "experience" | "projects" | "about" | "contact"
type AboutTabKey = "craft" | "background" | "stack"
type IntentKey = "hire" | "build" | "hi"
type CharacterMood = "cool" | "relaxed" | "typing"

const CHARACTER_VARIANTS: Record<
  CharacterMood,
  { label: string; src: string; alt: string; caption: string }
> = {
  cool: {
    label: "Cool",
    src: "/models/character-cool.webp",
    alt: "Cool confident 3D Soft Clay character of Dedeo adjusting his glasses",
    caption: "Focused on clean architecture & fast shipping",
  },
  relaxed: {
    label: "Santai",
    src: "/models/character-relaxed.webp",
    alt: "Relaxed 3D Soft Clay character of Dedeo sitting casually with a coffee mug",
    caption: "Coffee break between Mobile & Backend sprints",
  },
  typing: {
    label: "Typing",
    src: "/models/character-typing.webp",
    alt: "3D Soft Clay character of Dedeo actively typing on a laptop",
    caption: "Coding & replying live at the keyboard",
  },
}

const CHARACTER_MOODS: CharacterMood[] = ["cool", "relaxed", "typing"]

const COLORS = {
  daylight: [239, 236, 229],
  espresso: [25, 22, 20],
  slate: [20, 21, 24],
  moss: [18, 32, 28],
  obsidian: [15, 15, 16],
} as const

function mixRGB(a: readonly number[], b: readonly number[], t: number): [number, number, number] {
  const k = Math.max(0, Math.min(1, t))
  return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]
}

const CATEGORIES: ProjectCategory[] = ["Featured", "Mobile & AI", "Web3 & Web", "Backend & Tools"]

const INTENTS: Record<IntentKey, { label: string; subject: string; body: string }> = {
  hire: {
    label: "Hire me",
    subject: `Role opportunity for ${PROFILE.fullName}`,
    body: `Hi ${PROFILE.nick},\n\nI saw your portfolio and would love to discuss a role on our team.\n\nRole:\nCompany / team:\nLocation / remote:\n\nAre you available for a quick chat this week?`,
  },
  build: {
    label: "Build a project",
    subject: `Project collaboration with ${PROFILE.nick}`,
    body: `Hi ${PROFILE.nick},\n\nI'm planning a mobile/backend product and looking for an engineer to help build it.\n\nProject overview:\nTarget timeline:\n\nWould love to discuss scope and availability.`,
  },
  hi: {
    label: "Just say hi",
    subject: `Hello ${PROFILE.nick}!`,
    body: `Hi ${PROFILE.nick},\n\nJust came across your portfolio and wanted to say hello and connect!`,
  },
}

const ABOUT_TABS: { key: AboutTabKey; label: string }[] = [
  { key: "craft", label: "What I Build" },
  { key: "background", label: "Education & Certs" },
  { key: "stack", label: "Core Stack" },
]

const NAV_ITEMS: [Exclude<SectionId, "summary">, string][] = [
  ["experience", "Experience"],
  ["projects", "Projects"],
  ["about", "About"],
  ["contact", "Contact"],
]

const CHAPTERS: [SectionId, string][] = [
  ["summary", "Summary"],
  ["experience", "Experience"],
  ["projects", "Projects"],
  ["about", "About"],
  ["contact", "Contact"],
]

const TAP_QUIPS = [
  "Kotlin, Flutter & Node.js — my daily stack.",
  "11 shipped projects across Mobile, AI & Web3.",
  "From Yogyakarta — open for remote or on-site.",
]

const BEAT_QUIPS = [
  "01 · Native Kotlin & cross-platform Flutter UIs",
  "02 · Node.js, PostgreSQL & Docker backends",
  "03 · ML Kit, LLMs & Web3 shipped to users",
]

const EXP_QUIPS: Record<string, string> = {
  mayora: "Mayora: Jetpack Compose reward app & CSV export.",
  morket: "Morket-AI: Flutter + Together AI shopping MVP.",
  "game-freelance": "Classroom Phaser JS game — shipped 2 weeks early.",
  "ukdw-intern": "UKDW: Led PresentDW as Scrum Master, 30% faster.",
  bangkit: "Bangkit cohort: Kotlin MVVM & Bee Scrape capstone.",
}

const PROJECT_QUIPS: Record<string, string> = {
  clarylisk: "Clarylisk is live — click Open live app to try it.",
  "bee-scrape": "Real Android screens from our Bangkit capstone.",
  presentdw: "PresentDW: 95% face accuracy & 99% API uptime.",
  "morket-ai": "Watch the Morket-ai walkthrough via Demo post.",
  "educational-puzzle-game": "Playable live on Vercel — click Open live app.",
}

export default function PortfolioExperience() {
  const [prefersReduced, setPrefersReduced] = useState(false)
  const [mounted, setMounted] = useState(false)
  const [motionReady, setMotionReady] = useState(false)

  // Scroll-driven UI state (updates only on threshold crossings)
  const [isDarkNav, setIsDarkNav] = useState(false)
  const [isScrolled, setIsScrolled] = useState(false)
  const [activeNav, setActiveNav] = useState<SectionId>("summary")
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [inBeats, setInBeats] = useState(false)
  const [hideHeroCue, setHideHeroCue] = useState(false)
  const [beatIdx, setBeatIdx] = useState(0)

  // Proactive character speech & companion state
  const [heroBubble, setHeroBubble] = useState("Hi! I'm Dedeo — click me or scroll down.")
  const [heroBubblePulse, setHeroBubblePulse] = useState(false)
  const [companionOpen, setCompanionOpen] = useState(false)
  const [companionPinned, setCompanionPinned] = useState(false)
  const [companionReact, setCompanionReact] = useState(false)
  const [aboutHopping, setAboutHopping] = useState(false)
  const companionHideTimerRef = useRef<number | null>(null)
  const companionHoverRef = useRef(false)

  // Interactive section state
  const [expIdx, setExpIdx] = useState(0)
  const [expSwitching, setExpSwitching] = useState(false)

  const [projCat, setProjCat] = useState<ProjectCategory>("Featured")
  const [showAllProjects, setShowAllProjects] = useState(false)
  const [projId, setProjId] = useState<string>(ENRICHED_PROJECTS[0].id)
  const [projSwitching, setProjSwitching] = useState(false)

  const [aboutTab, setAboutTab] = useState<AboutTabKey>("craft")
  const [aboutSwitching, setAboutSwitching] = useState(false)
  const [aboutPose, setAboutPose] = useState<CharacterMood>("relaxed")
  const [aboutPoseSwitching, setAboutPoseSwitching] = useState(false)

  const [intent, setIntent] = useState<IntentKey>("hire")
  const [senderEmail, setSenderEmail] = useState("")
  const [emailSubject, setEmailSubject] = useState(INTENTS.hire.subject)
  const [emailBody, setEmailBody] = useState(INTENTS.hire.body)
  const [contactFocused, setContactFocused] = useState(false)
  const [isTypingActive, setIsTypingActive] = useState(false)
  const [hasTypedEmail, setHasTypedEmail] = useState(false)
  const [keyBeat, setKeyBeat] = useState(0)
  const typingTimerRef = useRef<number | null>(null)
  const [copied, setCopied] = useState(false)

  const [drawerPayload, setDrawerPayload] = useState<DrawerPayload>(null)

  // Mutable refs for zero-re-render 60fps RAF loops
  const heroProgressRef = useRef(0)
  const scrollVelocityRef = useRef(0)
  const characterCueRef = useRef<CharacterCue>("idle")
  const hoverCueRef = useRef<CharacterCue>("idle")
  const lastScrollYRef = useRef(0)
  const tapCountRef = useRef(0)

  const targetRgbRef = useRef<[number, number, number]>([...COLORS.daylight])
  const currentRgbRef = useRef<[number, number, number]>([...COLORS.daylight])
  const backdropRef = useRef<HTMLDivElement>(null)
  const glowRef = useRef<HTMLDivElement>(null)
  const progressBarRef = useRef<HTMLDivElement>(null)
  const monogramRef = useRef<HTMLDivElement>(null)
  const aboutPortraitRef = useRef<HTMLDivElement>(null)
  const heroTrackRef = useRef<HTMLElement>(null)
  const expRef = useRef<HTMLElement>(null)
  const projRef = useRef<HTMLElement>(null)
  const aboutRef = useRef<HTMLElement>(null)
  const contactRef = useRef<HTMLElement>(null)
  const drawerTriggerRef = useRef<HTMLElement | null>(null)

  const visibleProjects = useMemo(() => {
    if (projCat === "Featured") {
      return showAllProjects ? ENRICHED_PROJECTS : ENRICHED_PROJECTS.filter((p) => p.featured)
    }
    return ENRICHED_PROJECTS.filter((p) => p.category === projCat)
  }, [projCat, showAllProjects])

  const activeProject = useMemo(() => {
    return visibleProjects.find((p) => p.id === projId) || visibleProjects[0] || ENRICHED_PROJECTS[0]
  }, [visibleProjects, projId])

  const activeProjectGlobalIndex = useMemo(() => {
    return Math.max(
      0,
      ENRICHED_PROJECTS.findIndex((p) => p.id === activeProject.id)
    )
  }, [activeProject.id])

  const pulseCompanion = useCallback(
    (openBubble = false) => {
      if (!prefersReduced) {
        setCompanionReact(false)
        requestAnimationFrame(() => setCompanionReact(true))
        window.setTimeout(() => setCompanionReact(false), 520)
      }
      // Keep the floating dock tucked as a clean 54px avatar on scroll so it never overlaps card borders;
      // opens cleanly on hover, click, or explicit user request.
      if (openBubble && typeof window !== "undefined" && window.innerWidth > 960 && !companionPinned) {
        setCompanionOpen(true)
        if (companionHideTimerRef.current) {
          window.clearTimeout(companionHideTimerRef.current)
        }
        companionHideTimerRef.current = window.setTimeout(() => {
          if (!companionHoverRef.current) {
            setCompanionOpen(false)
          }
        }, 2400)
      }
    },
    [prefersReduced, companionPinned]
  )

  const pulseHeroBubble = useCallback(
    (msg: string) => {
      setHeroBubble(msg)
      if (prefersReduced) return
      setHeroBubblePulse(false)
      requestAnimationFrame(() => setHeroBubblePulse(true))
      window.setTimeout(() => setHeroBubblePulse(false), 420)
    },
    [prefersReduced]
  )

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)")
    setPrefersReduced(mq.matches)
    setMotionReady(!mq.matches)
    if (window.innerWidth <= 960) {
      setCompanionOpen(false)
    }
    const onChange = (e: MediaQueryListEvent) => {
      setPrefersReduced(e.matches)
      setMotionReady(!e.matches)
    }
    const onResizeCompanion = () => {
      if (window.innerWidth <= 960) setCompanionOpen(false)
    }
    mq.addEventListener("change", onChange)
    window.addEventListener("resize", onResizeCompanion, { passive: true })
    const id = requestAnimationFrame(() => setMounted(true))
    return () => {
      cancelAnimationFrame(id)
      mq.removeEventListener("change", onChange)
      window.removeEventListener("resize", onResizeCompanion)
    }
  }, [])

  // Sync character 3D cue & hero speech pill with Phase B scroll beats when not hovering a CTA
  useEffect(() => {
    if (hoverCueRef.current !== "idle") {
      characterCueRef.current = hoverCueRef.current
      return
    }
    if (inBeats) {
      const beatCues: CharacterCue[] = ["beat0", "beat1", "beat2"]
      characterCueRef.current = beatCues[beatIdx] ?? "beat0"
      pulseHeroBubble(BEAT_QUIPS[beatIdx] ?? BEAT_QUIPS[0])
    } else {
      characterCueRef.current = "idle"
      setHeroBubble("Hi! I'm Dedeo — click me or scroll down.")
    }
  }, [inBeats, beatIdx, pulseHeroBubble])

  // Pulse companion whenever user transitions to a new section
  useEffect(() => {
    if (activeNav !== "summary") {
      pulseCompanion()
    }
  }, [activeNav, pulseCompanion])

  // Close mobile nav on Escape or resize to desktop
  useEffect(() => {
    if (!mobileMenuOpen) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMobileMenuOpen(false)
    }
    const onResize = () => {
      if (window.innerWidth > 768) setMobileMenuOpen(false)
    }
    window.addEventListener("keydown", onKey)
    window.addEventListener("resize", onResize)
    return () => {
      window.removeEventListener("keydown", onKey)
      window.removeEventListener("resize", onResize)
    }
  }, [mobileMenuOpen])

  // Continuous 60fps scroll choreography: backdrop blend, velocity, parallax & scrollspy
  useEffect(() => {
    let rafId = 0
    let lastInnerW = window.innerWidth
    lastScrollYRef.current = window.scrollY

    const computeScroll = () => {
      const y = window.scrollY
      const ih = window.innerHeight
      const docH = Math.max(1, document.documentElement.scrollHeight - ih)
      const isDesktop = window.innerWidth > 960
      const scrollRatio = Math.max(0, Math.min(1, y / docH))

      const rawDelta = y - lastScrollYRef.current
      lastScrollYRef.current = y
      if (!prefersReduced) {
        scrollVelocityRef.current = scrollVelocityRef.current * 0.65 + rawDelta * 0.35
      } else {
        scrollVelocityRef.current = 0
      }

      if (progressBarRef.current) {
        progressBarRef.current.style.transform = `scaleX(${scrollRatio})`
      }

      if (glowRef.current && !prefersReduced) {
        const gx = 68 - scrollRatio * 24
        const gy = 42 + Math.sin(scrollRatio * Math.PI * 2) * 16
        glowRef.current.style.setProperty("--glow-x", `${gx.toFixed(1)}%`)
        glowRef.current.style.setProperty("--glow-y", `${gy.toFixed(1)}%`)
      }

      const heroH = heroTrackRef.current?.offsetHeight ?? ih * 1.95
      const trackSpan = Math.max(1, heroH - ih)
      const hp = isDesktop ? Math.max(0, Math.min(1, y / trackSpan)) : 0
      heroProgressRef.current = hp

      const span = (v: number, a: number, b: number) => Math.max(0, Math.min(1, (v - a) / (b - a)))
      const smoothstep = (t: number) => t * t * (3 - 2 * t)

      // Continuous scroll-scrubbed Hero variables (--intro-p, --beats-p, --hero-exit-s)
      // Clean non-overlapping handoff at hp = 0.34 so Phase B never blocks Phase A CTAs.
      // Hero exit zoom-out spans across the visible unsticking zone (615px -> 1545px on 900px viewport)
      // so the viewer sees the Hero stage visibly pull back & round off as Experience zooms in beneath.
      if (heroTrackRef.current) {
        if (isDesktop && !prefersReduced) {
          const introP = Math.max(0, Math.min(1, 1 - (hp - 0.12) / 0.22))
          const beatsP = Math.max(0, Math.min(1, (hp - 0.34) / 0.16))
          const exitOut = smoothstep(span(y, trackSpan * 0.72, heroH * 0.88))
          const heroExitScale = 1 - exitOut * 0.16
          heroTrackRef.current.style.setProperty("--intro-p", introP.toFixed(3))
          heroTrackRef.current.style.setProperty("--beats-p", beatsP.toFixed(3))
          heroTrackRef.current.style.setProperty("--hero-exit-s", heroExitScale.toFixed(4))
          heroTrackRef.current.style.setProperty("--hero-exit-r", `${(exitOut * 32).toFixed(1)}px`)
        } else {
          heroTrackRef.current.style.setProperty("--intro-p", isDesktop && hp >= 0.34 ? "0" : "1")
          heroTrackRef.current.style.setProperty("--beats-p", isDesktop && hp >= 0.34 ? "1" : "0")
          heroTrackRef.current.style.setProperty("--hero-exit-s", "1")
          heroTrackRef.current.style.setProperty("--hero-exit-r", "0px")
        }
      }

      if (monogramRef.current && isDesktop) {
        monogramRef.current.style.opacity = String(Math.max(0, 1 - hp * 3.2))
        if (!prefersReduced) {
          const monoScale = 1 - smoothstep(span(hp, 0, 0.36)) * 0.24
          monogramRef.current.style.transform = `translate3d(0, calc(-50% - ${(hp * 90).toFixed(1)}px), 0) scale(${monoScale.toFixed(3)})`
        }
      }

      // Dex-inspired scroll Zoom-IN (on entry across viewport) -> crisp 1.000 reading zone -> Zoom-OUT (on exit)
      const applySectionZoom = (
        el: HTMLElement | null,
        varName: string,
        enterMin: number,
        exitMin: number
      ) => {
        if (!el) return
        if (!isDesktop || prefersReduced) {
          el.style.setProperty(varName, "1")
          return
        }
        const r = el.getBoundingClientRect()
        const enterP = smoothstep(span(ih * 0.98 - r.top, 0, ih * 0.84))
        const exitP = smoothstep(span(ih * 0.44 - r.bottom, 0, ih * 0.56))
        const z = (enterMin + (1 - enterMin) * enterP) * (1 - (1 - exitMin) * exitP)
        el.style.setProperty(varName, z.toFixed(4))
      }

      applySectionZoom(expRef.current, "--exp-z", 0.84, 0.88)
      applySectionZoom(projRef.current, "--work-z", 0.8, 0.86)
      applySectionZoom(aboutRef.current, "--about-z", 0.84, 0.88)

      // Gentle vertical parallax for About 3D studio portrait
      if (aboutPortraitRef.current && aboutRef.current && isDesktop && !prefersReduced) {
        const rect = aboutRef.current.getBoundingClientRect()
        const centerNorm = (rect.top + rect.height * 0.5 - ih * 0.5) / ih
        const clamped = Math.max(-1, Math.min(1, centerNorm))
        aboutPortraitRef.current.style.setProperty("--portrait-py", `${(clamped * 24).toFixed(1)}px`)
      } else if (aboutPortraitRef.current) {
        aboutPortraitRef.current.style.setProperty("--portrait-py", "0px")
      }

      // Continuous dex-style framed Zoom-IN Contact stage expansion (--contact-g: 0 -> 1)
      if (contactRef.current) {
        if (isDesktop && !prefersReduced) {
          const cr = contactRef.current.getBoundingClientRect()
          const nearBottom = ih + y >= document.documentElement.scrollHeight - 48
          const g = nearBottom ? 1 : smoothstep(span(ih * 0.98 - cr.top, 0, ih * 0.84))
          contactRef.current.style.setProperty("--contact-g", g.toFixed(4))
        } else {
          contactRef.current.style.setProperty("--contact-g", "1")
        }
      }

      const expTop = expRef.current?.offsetTop ?? 1600
      const projTop = projRef.current?.offsetTop ?? 2400
      const aboutTop = aboutRef.current?.offsetTop ?? 3300
      const contactTop = contactRef.current?.offsetTop ?? 4100

      if (!isDesktop) {
        if (y < expTop - 220) targetRgbRef.current = [...COLORS.daylight]
        else if (y < projTop - 220) targetRgbRef.current = [...COLORS.slate]
        else if (y < aboutTop - 220) targetRgbRef.current = [...COLORS.moss]
        else targetRgbRef.current = [...COLORS.obsidian]
      } else if (y < expTop) {
        const t = (hp - 0.14) / 0.2
        targetRgbRef.current = mixRGB(COLORS.daylight, COLORS.espresso, t)
      } else if (y < projTop) {
        const t = (y - expTop) / Math.max(1, projTop - expTop)
        targetRgbRef.current = mixRGB(COLORS.slate, COLORS.moss, Math.max(0, (t - 0.55) / 0.45))
      } else if (y < aboutTop) {
        const t = (y - projTop) / Math.max(1, aboutTop - projTop)
        targetRgbRef.current = mixRGB(COLORS.moss, COLORS.obsidian, Math.max(0, (t - 0.65) / 0.35))
      } else {
        targetRgbRef.current = [...COLORS.obsidian]
      }

      const dark = isDesktop ? hp > 0.28 || y >= expTop - 80 : y >= expTop - 220
      setIsDarkNav(dark)
      setIsScrolled(y > 24)

      if (isDesktop) {
        setInBeats(hp >= 0.34)
        setHideHeroCue(hp >= 0.9 || y >= expTop - 120)
        const nextBeat = hp < 0.56 ? 0 : hp < 0.78 ? 1 : 2
        setBeatIdx(nextBeat)
      } else {
        setInBeats(false)
        setHideHeroCue(false)
      }

      const probe = y + Math.round(ih * 0.44)
      let nextActive: SectionId = "summary"
      const ordered: [SectionId, number][] = [
        ["summary", 0],
        ["experience", expTop],
        ["projects", projTop],
        ["about", aboutTop],
        ["contact", contactTop],
      ]
      for (const [id, top] of ordered) {
        if (top <= probe) nextActive = id
      }
      const contactRect = contactRef.current?.getBoundingClientRect()
      if (
        ih + y >= document.documentElement.scrollHeight - 96 ||
        (contactRect && contactRect.top <= ih * 0.52)
      ) {
        nextActive = "contact"
      }
      setActiveNav(nextActive)

      // Guarantee every reveal block entering or above the viewport becomes visible even after fast jumps
      document.querySelectorAll<HTMLElement>("[data-reveal]:not(.is-visible)").forEach((el) => {
        const r = el.getBoundingClientRect()
        if (r.top < ih * 0.98) {
          el.classList.add("is-visible")
        }
      })
    }

    const tickBg = () => {
      rafId = requestAnimationFrame(tickBg)
      // Always stay in sync even if a scroll or viewport resize happens during re-attach
      if (
        Math.abs(window.scrollY - lastScrollYRef.current) > 0.5 ||
        window.innerWidth !== lastInnerW
      ) {
        lastInnerW = window.innerWidth
        computeScroll()
      }
      // Decay scroll velocity smoothly back to 0 when scroll pauses
      scrollVelocityRef.current *= 0.88
      if (Math.abs(scrollVelocityRef.current) < 0.05) scrollVelocityRef.current = 0

      const c = currentRgbRef.current
      const t = targetRgbRef.current
      const factor = prefersReduced ? 1 : 0.22
      c[0] += (t[0] - c[0]) * factor
      c[1] += (t[1] - c[1]) * factor
      c[2] += (t[2] - c[2]) * factor
      if (backdropRef.current) {
        backdropRef.current.style.backgroundColor = `rgb(${Math.round(c[0])}, ${Math.round(c[1])}, ${Math.round(c[2])})`
      }
    }

    computeScroll()
    tickBg()

    window.addEventListener("scroll", computeScroll, { passive: true })
    window.addEventListener("resize", computeScroll, { passive: true })
    return () => {
      cancelAnimationFrame(rafId)
      window.removeEventListener("scroll", computeScroll)
      window.removeEventListener("resize", computeScroll)
    }
  }, [prefersReduced])

  // Staggered editorial scroll-reveal choreography
  useEffect(() => {
    const nodes = Array.from(document.querySelectorAll<HTMLElement>("[data-reveal]"))
    if (prefersReduced || typeof IntersectionObserver === "undefined") {
      nodes.forEach((n) => n.classList.add("is-visible"))
      return
    }
    const vh = window.innerHeight
    nodes.forEach((n) => {
      const r = n.getBoundingClientRect()
      if (r.top < vh * 0.92) n.classList.add("is-visible")
    })
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible")
            io.unobserve(entry.target)
          }
        })
      },
      { threshold: 0.08, rootMargin: "0px 0px -24px 0px" }
    )
    nodes.forEach((n) => {
      if (!n.classList.contains("is-visible")) io.observe(n)
    })
    return () => io.disconnect()
  }, [prefersReduced])

  const handleCtaHover = (cue: CharacterCue, msg?: string) => {
    hoverCueRef.current = cue
    if (cue !== "idle") {
      characterCueRef.current = cue
      if (msg) pulseHeroBubble(msg)
    } else if (inBeats) {
      const beatCues: CharacterCue[] = ["beat0", "beat1", "beat2"]
      characterCueRef.current = beatCues[beatIdx] ?? "beat0"
      pulseHeroBubble(BEAT_QUIPS[beatIdx] ?? BEAT_QUIPS[0])
    } else {
      characterCueRef.current = "idle"
    }
  }

  const handleCharacterInteract = useCallback(
    (kind: "tap" | "drag" | "idle-wave") => {
      if (kind === "tap") {
        const msg = TAP_QUIPS[tapCountRef.current % TAP_QUIPS.length]
        tapCountRef.current += 1
        pulseHeroBubble(msg)
      } else if (kind === "drag") {
        pulseHeroBubble("Nice spin! Scroll down to explore my work.")
      } else if (kind === "idle-wave") {
        pulseHeroBubble("Psst — drag me 360° or scroll to explore!")
      }
    },
    [pulseHeroBubble]
  )

  const openCvDrawer = (e: React.MouseEvent<HTMLElement>) => {
    setMobileMenuOpen(false)
    drawerTriggerRef.current = e.currentTarget
    setDrawerPayload({ kind: "cv" })
    pulseCompanion()
  }

  const openProjectDrawer = (e: React.MouseEvent<HTMLElement>) => {
    drawerTriggerRef.current = e.currentTarget
    setDrawerPayload({ kind: "project", project: activeProject, index: activeProjectGlobalIndex })
    pulseCompanion()
  }

  const jumpToBeat = (idx: number) => {
    const heroH = heroTrackRef.current?.offsetHeight ?? window.innerHeight * 1.95
    const span = Math.max(1, heroH - window.innerHeight)
    const targetP = [0.4, 0.64, 0.86][idx] ?? 0.4
    window.scrollTo({ top: targetP * span, behavior: prefersReduced ? "auto" : "smooth" })
  }

  const selectExperience = (idx: number) => {
    const next = (idx + EXPERIENCES.length) % EXPERIENCES.length
    if (next === expIdx) return
    pulseCompanion()
    if (prefersReduced) {
      setExpIdx(next)
      return
    }
    setExpSwitching(true)
    window.setTimeout(() => {
      setExpIdx(next)
      setExpSwitching(false)
    }, 140)
  }

  const selectProject = (id: string) => {
    if (id === activeProject.id) return
    pulseCompanion()
    if (prefersReduced) {
      setProjId(id)
      return
    }
    setProjSwitching(true)
    window.setTimeout(() => {
      setProjId(id)
      setProjSwitching(false)
    }, 150)
  }

  const selectCategory = (cat: ProjectCategory) => {
    if (cat === projCat && !showAllProjects) return
    const nextList =
      cat === "Featured"
        ? ENRICHED_PROJECTS.filter((p) => p.featured)
        : ENRICHED_PROJECTS.filter((p) => p.category === cat)
    const nextFirst = nextList[0]?.id ?? ENRICHED_PROJECTS[0].id
    pulseCompanion()
    if (prefersReduced) {
      setProjCat(cat)
      setShowAllProjects(false)
      setProjId(nextFirst)
      return
    }
    setProjSwitching(true)
    window.setTimeout(() => {
      setProjCat(cat)
      setShowAllProjects(false)
      setProjId(nextFirst)
      setProjSwitching(false)
    }, 150)
  }

  const toggleAllProjects = () => {
    const nextShowAll = !showAllProjects
    setShowAllProjects(nextShowAll)
    pulseCompanion()
    if (!nextShowAll) {
      const featured = ENRICHED_PROJECTS.filter((p) => p.featured)
      if (!featured.some((p) => p.id === projId)) {
        setProjId(featured[0].id)
      }
    }
  }

  const selectAboutTab = (tab: AboutTabKey) => {
    if (tab === aboutTab) return
    pulseCompanion()
    if (prefersReduced) {
      setAboutTab(tab)
      return
    }
    setAboutSwitching(true)
    window.setTimeout(() => {
      setAboutTab(tab)
      setAboutSwitching(false)
    }, 130)
  }

  const selectAboutPose = (mood: CharacterMood) => {
    if (mood === aboutPose) {
      triggerAboutHop()
      return
    }
    if (prefersReduced) {
      setAboutPose(mood)
      return
    }
    setAboutPoseSwitching(true)
    window.setTimeout(() => {
      setAboutPose(mood)
      setAboutPoseSwitching(false)
      triggerAboutHop()
    }, 120)
  }

  const triggerAboutHop = () => {
    if (prefersReduced) return
    setAboutHopping(false)
    requestAnimationFrame(() => setAboutHopping(true))
    window.setTimeout(() => setAboutHopping(false), 620)
  }

  const selectIntent = (key: IntentKey) => {
    setIntent(key)
    setEmailSubject(INTENTS[key].subject)
    setEmailBody(INTENTS[key].body)
    pulseCompanion()
  }

  const triggerTypingBeat = useCallback(() => {
    setHasTypedEmail(true)
    setIsTypingActive(true)
    setKeyBeat((b) => (b + 1) % 2)
    if (typingTimerRef.current) {
      window.clearTimeout(typingTimerRef.current)
    }
    typingTimerRef.current = window.setTimeout(() => {
      setIsTypingActive(false)
    }, 1150)
  }, [])

  useEffect(() => {
    return () => {
      if (typingTimerRef.current) window.clearTimeout(typingTimerRef.current)
    }
  }, [])

  const copyEmail = () => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(CONTACT.email).catch(() => {})
    }
    setCopied(true)
    pulseCompanion()
    window.setTimeout(() => setCopied(false), 1800)
  }

  const currentExp = EXPERIENCES[expIdx]
  const composedBody = senderEmail.trim()
    ? `${emailBody.trimEnd()}\n\nFrom: ${senderEmail.trim()}`
    : emailBody
  const mailtoHref = `mailto:${CONTACT.email}?subject=${encodeURIComponent(emailSubject)}&body=${encodeURIComponent(composedBody)}`
  const aboutTabIndex = ABOUT_TABS.findIndex((t) => t.key === aboutTab)
  const aboutVariant = CHARACTER_VARIANTS[aboutPose]
  const contactCharMood: CharacterMood =
    isTypingActive || contactFocused || hasTypedEmail ? "typing" : "relaxed"
  const contactVariant = CHARACTER_VARIANTS[contactCharMood]

  const companionAvatarSrc =
    activeNav === "experience" || activeNav === "projects"
      ? CHARACTER_VARIANTS.cool.src
      : activeNav === "about"
        ? CHARACTER_VARIANTS[aboutPose].src
        : contactVariant.src

  const projectCountLabel =
    projCat === "Featured" && !showAllProjects
      ? `${String(visibleProjects.length).padStart(2, "0")} FEATURED OF ${ENRICHED_PROJECTS.length} SHIPPED`
      : `${String(visibleProjects.length).padStart(2, "0")} OF ${ENRICHED_PROJECTS.length} SHIPPED`

  // Live contextual line for the proactive floating mini-companion
  const companionMessage = useMemo(() => {
    if (activeNav === "experience") {
      return EXP_QUIPS[currentExp.id] ?? `${currentExp.company} · ${currentExp.role}`
    }
    if (activeNav === "projects") {
      return (
        PROJECT_QUIPS[activeProject.id] ??
        `${activeProject.title}: click Read case study for full breakdown.`
      )
    }
    if (activeNav === "about") {
      if (aboutTab === "background") return "UKDW Informatics (GPA 3.54) + 5 certifications."
      if (aboutTab === "stack") return "Kotlin, Flutter, Next.js, Node.js, Postgres & Docker."
      return "Android, Flutter, Node.js, AI & Web3 — end to end."
    }
    if (activeNav === "contact") {
      if (isTypingActive) return "Typing your draft along with you!"
      if (copied) return "Email copied! Looking forward to chatting."
      if (intent === "build") return "Have a product idea? Let's scope it together."
      if (intent === "hi") return "Always happy to connect with fellow builders!"
      return "Edit the email fields & watch me type along."
    }
    return "Scroll down to see my experience & shipped apps."
  }, [activeNav, currentExp.id, currentExp.company, currentExp.role, activeProject.id, activeProject.title, aboutTab, copied, intent, isTypingActive])

  const nextSectionMap: Record<Exclude<SectionId, "summary">, { href: string; label: string }> = {
    experience: { href: "#projects", label: "Projects" },
    projects: { href: "#about", label: "About" },
    about: { href: "#contact", label: "Contact" },
    contact: { href: "#summary", label: "Top" },
  }

  return (
    <div className={motionReady ? "motion-ready" : ""}>
      <SmoothScrollEngine prefersReduced={prefersReduced} locked={drawerPayload !== null} />
      <div className="scroll-progress-bar" ref={progressBarRef} aria-hidden="true" />
      <div className="ambient-backdrop" ref={backdropRef} id="ambient-backdrop" aria-hidden="true" />
      <div className="ambient-glow" ref={glowRef} aria-hidden="true" />
      <div className="paper-grain" aria-hidden="true" />

      {/* Single-Row Adaptive Minimalist Navigation */}
      <header
        className={`nav-bar ${isDarkNav ? "theme-dark" : "theme-light"} ${isScrolled ? "scrolled" : ""} ${mounted ? "is-mounted" : ""}`}
        id="nav-bar"
      >
        <a
          className="brand-serif"
          href="#summary"
          onClick={() => setMobileMenuOpen(false)}
          aria-label={`${PROFILE.nick} — back to top`}
        >
          <span className="brand-badge" aria-hidden="true">
            D
          </span>
          <span>{PROFILE.nick}</span>
        </a>

        <nav className="nav-links" aria-label="Main navigation">
          {NAV_ITEMS.map(([id, label]) => (
            <a
              key={id}
              className={`nav-link ${activeNav === id ? "active" : ""}`}
              href={`#${id}`}
            >
              {label}
            </a>
          ))}
        </nav>

        <div className="nav-right">
          <a
            className="nav-cv-btn"
            href={PRIMARY_CV.file}
            download
            title={`Download ${PRIMARY_CV.label} CV (PDF)`}
            onMouseEnter={() => handleCtaHover("cv", "1 click for my Mobile & Backend CV.")}
            onMouseLeave={() => handleCtaHover("idle")}
            onFocus={() => handleCtaHover("cv", "1 click for my Mobile & Backend CV.")}
            onBlur={() => handleCtaHover("idle")}
          >
            <Download size={14} aria-hidden="true" />
            <span>Download CV</span>
          </a>

          <button
            className="nav-menu-toggle"
            type="button"
            aria-expanded={mobileMenuOpen}
            aria-controls="mobile-nav-panel"
            aria-label={mobileMenuOpen ? "Close navigation menu" : "Open navigation menu"}
            onClick={() => setMobileMenuOpen((v) => !v)}
          >
            {mobileMenuOpen ? <X size={20} aria-hidden="true" /> : <Menu size={20} aria-hidden="true" />}
          </button>
        </div>
      </header>

      {/* Desktop Right-Edge Spatial Scroll Chapter Rail */}
      <nav className={`scroll-chapter-rail ${isDarkNav ? "on-dark" : ""}`} aria-label="Page progress">
        {CHAPTERS.map(([id, label]) => (
          <a
            key={id}
            href={`#${id}`}
            className={`chapter-dot ${activeNav === id ? "is-active" : ""}`}
            aria-label={`Jump to ${label}`}
            aria-current={activeNav === id ? "location" : undefined}
            title={label}
          />
        ))}
      </nav>

      {/* Mobile Compact Navigation Dropdown */}
      {mobileMenuOpen && (
        <div
          className={`mobile-nav-panel ${isDarkNav ? "theme-dark" : "theme-light"}`}
          id="mobile-nav-panel"
          role="navigation"
          aria-label="Mobile navigation"
        >
          {NAV_ITEMS.map(([id, label]) => (
            <a
              key={id}
              className={`mobile-nav-link ${activeNav === id ? "active" : ""}`}
              href={`#${id}`}
              onClick={() => setMobileMenuOpen(false)}
            >
              <span>{label}</span>
              <ArrowRight size={15} aria-hidden="true" />
            </a>
          ))}
          <button className="mobile-nav-link mobile-nav-cv" type="button" onClick={openCvDrawer}>
            <span>All 4 role-tailored CVs</span>
            <ArrowDown size={15} aria-hidden="true" />
          </button>
        </div>
      )}

      <main>
        {/* =================================================================
            01. STICKY SCROLL-DRIVEN HERO: SUMMARY + PROACTIVE 3D CHARACTER
        ================================================================= */}
        <section
          className="hero-track"
          id="summary"
          ref={heroTrackRef}
          aria-label="Summary and interactive 3D character"
        >
          <div className="hero-sticky">
            <div className="hero-monogram" ref={monogramRef} aria-hidden="true">
              D.
            </div>

            <HeroCanvas3D
              heroProgressRef={heroProgressRef}
              scrollVelocityRef={scrollVelocityRef}
              characterCueRef={characterCueRef}
              prefersReduced={prefersReduced}
              onCharacterInteract={handleCharacterInteract}
            />

            {/* Proactive Character Speech Pill (Clear of Face, Headline & CTAs) */}
            <div
              className={`hero-speech-pill ${isDarkNav ? "on-dark" : ""} ${heroBubblePulse ? "is-pop" : ""} ${hideHeroCue ? "is-hidden" : ""}`}
              id="hero-speech-pill"
              aria-live="polite"
            >
              <span className="speech-dot" aria-hidden="true" />
              <span>{heroBubble}</span>
            </div>

            {/* Phase A: Warm Daylight First-Fold Summary */}
            <div
              className={`hero-intro-layer ${inBeats ? "faded" : ""} ${mounted ? "is-mounted" : ""}`}
              id="hero-intro"
            >
              <div className="container">
                <div className="intro-inner">
                  <span className="serif-eyebrow reveal-line d1">
                    {PROFILE.role} · {CONTACT.location}
                  </span>
                  <h1 className="hero-name reveal-line d2">
                    Yoannes De Deo
                    <br />
                    <span className="hero-name-soft">Haryo Wibisono</span>
                  </h1>
                  <p className="hero-summary reveal-line d3">{HERO_SUMMARY_COPY}</p>

                  <div className="hero-cta-row reveal-line d4">
                    <a
                      className="btn-pill-dark"
                      href="#projects"
                      onMouseEnter={() =>
                        handleCtaHover("projects", "Start with Clarylisk or Bee Scrape!")
                      }
                      onMouseLeave={() => handleCtaHover("idle")}
                      onFocus={() =>
                        handleCtaHover("projects", "Start with Clarylisk or Bee Scrape!")
                      }
                      onBlur={() => handleCtaHover("idle")}
                    >
                      <span>Explore projects</span>
                      <ArrowRight size={15} className="btn-arrow" aria-hidden="true" />
                    </a>
                    <a
                      className="btn-pill-outline-dark"
                      href="#contact"
                      onMouseEnter={() =>
                        handleCtaHover("contact", "Open to Mobile & Backend roles!")
                      }
                      onMouseLeave={() => handleCtaHover("idle")}
                      onFocus={() =>
                        handleCtaHover("contact", "Open to Mobile & Backend roles!")
                      }
                      onBlur={() => handleCtaHover("idle")}
                    >
                      <span>Get in touch</span>
                    </a>
                  </div>

                  <div className="hero-micro-foot reveal-line d5">
                    <span>
                      <span className="dot-live" aria-hidden="true" />
                      {QUICK.status} · {QUICK.highlights[0].value} yrs experience
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Phase B: 3 Scroll-Illuminated Core Pillars */}
            <div
              className={`hero-beats-layer ${inBeats ? "active" : ""}`}
              id="hero-beats"
              aria-label="Core engineering pillars"
            >
              <div className="container">
                <div className="beats-stack">
                  {HERO_PILLARS.map((pillar, i) => (
                    <button
                      key={pillar.num}
                      className={`beat-item ${beatIdx === i ? "is-current" : ""}`}
                      data-beat={i}
                      type="button"
                      onClick={() => jumpToBeat(i)}
                    >
                      <span className="beat-num">{pillar.num}</span>
                      <p className="beat-heading">{pillar.heading}</p>
                      <p className="beat-sub">{pillar.sub}</p>
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Quiet Desktop-Only Stage Cue */}
            <div
              className={`hero-bottom-cue ${isDarkNav ? "on-dark" : ""} ${hideHeroCue ? "is-hidden" : ""}`}
              id="hero-cue"
            >
              <span id="stage-cue-text">
                {inBeats
                  ? `0${beatIdx + 1} / 03 · Scroll to continue`
                  : "Click or drag character · Scroll to explore"}
              </span>
              <a className="skip-cue" href="#experience">
                Skip to Experience ↓
              </a>
            </div>
          </div>
        </section>

        {/* =================================================================
            02. WORK EXPERIENCE — INTERACTIVE CAREER SHELF (5 REAL ROLES)
        ================================================================= */}
        <section
          className="exp-section"
          id="experience"
          ref={expRef}
          aria-labelledby="exp-heading"
        >
          <div className="exp-zoom-stage">
            <div className="container">
              <div className="chapter-head draw-rule" data-reveal>
                <div>
                  <h2 className="chapter-title" id="exp-heading">
                    Work experience
                  </h2>
                  <p className="chapter-italic">
                    Select a role to inspect deliverables, architecture choices, and outcomes.
                  </p>
                </div>
                <div className="exp-head-right">
                  <div className="exp-cool-badge" aria-hidden="true">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={CHARACTER_VARIANTS.cool.src} alt="" />
                  </div>
                  <span className="section-counter" aria-live="polite">
                    {currentExp.num} / {String(EXPERIENCES.length).padStart(2, "0")}
                  </span>
                </div>
              </div>

            <div className="exp-layout" data-reveal data-delay="1">
              <div className="exp-rail" role="tablist" aria-label="Work experience history">
                {EXPERIENCES.map((item, i) => (
                  <button
                    key={item.id}
                    className="exp-rail-btn"
                    role="tab"
                    aria-selected={expIdx === i}
                    data-exp={i}
                    style={{ ["--stagger-i" as string]: i }}
                    type="button"
                    onClick={() => selectExperience(i)}
                  >
                    <span className="exp-rail-num">{item.num}</span>
                    <span>
                      <span className="exp-rail-co">{item.company}</span>
                      <span className="exp-rail-yr">
                        {item.period} · {item.mode}
                      </span>
                    </span>
                  </button>
                ))}
              </div>

              <article
                className={`exp-detail-card ${expSwitching ? "switching" : ""}`}
                id="exp-card"
                aria-live="polite"
              >
                <span className="exp-period-pill" id="exp-period">
                  {currentExp.num} · {currentExp.period} · {currentExp.mode}
                </span>
                <h3 className="exp-role-name" id="exp-role">
                  {currentExp.role}
                </h3>
                <p className="exp-role-sub" id="exp-company">
                  {currentExp.subtitle}
                </p>
                <ul className="exp-points" id="exp-bullets">
                  {currentExp.bullets.map((b, i) => (
                    <li key={i}>{b}</li>
                  ))}
                </ul>
                <div className="exp-card-foot">
                  <div className="glass-tags" id="exp-tags">
                    {currentExp.tags.map((t) => (
                      <span key={t} className="glass-tag">
                        {t}
                      </span>
                    ))}
                  </div>
                  <button
                    className="action-chip-btn"
                    id="exp-next"
                    type="button"
                    onClick={() => selectExperience(expIdx + 1)}
                  >
                    <span>Next role</span>
                    <ArrowRight size={14} className="btn-arrow" aria-hidden="true" />
                  </button>
                </div>
              </article>
            </div>
            </div>
          </div>
        </section>

        {/* =================================================================
            03. SELECTED PROJECTS — CURATED 5 + PROGRESSIVE DISCLOSURE TO ALL 11
        ================================================================= */}
        <section
          className="work-section"
          id="projects"
          ref={projRef}
          aria-labelledby="work-heading"
        >
          <div className="work-zoom-stage">
            <div className="container">
            <div className="work-top-row draw-rule" data-reveal>
              <div>
                <h2 className="chapter-title" id="work-heading">
                  Selected projects
                </h2>
                <p className="work-kicker">{projectCountLabel}</p>
              </div>

              <div className="work-filters" role="group" aria-label="Filter projects by category">
                {CATEGORIES.map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    className={`filter-pill ${projCat === cat ? "active" : ""}`}
                    aria-pressed={projCat === cat}
                    onClick={() => selectCategory(cat)}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </div>

            <div className="work-stage-grid" data-reveal data-delay="1">
              <DevicePreview project={activeProject} switching={projSwitching} />

              <div className="work-index-col">
                <div className="work-index-list" role="group" aria-label="Project selector">
                  {visibleProjects.map((p, idx) => {
                    const active = p.id === activeProject.id
                    return (
                      <button
                        key={p.id}
                        className="work-idx-btn"
                        data-proj={p.id}
                        aria-pressed={active}
                        style={{ ["--stagger-i" as string]: idx }}
                        type="button"
                        onClick={() => selectProject(p.id)}
                      >
                        <span className="work-idx-num">{String(idx + 1).padStart(2, "0")}</span>
                        <span className="work-idx-name">{p.title}</span>
                      </button>
                    )
                  })}
                </div>

                {projCat === "Featured" && (
                  <button
                    type="button"
                    className="work-expand-btn"
                    id="work-toggle-all"
                    onClick={toggleAllProjects}
                  >
                    <span>
                      {showAllProjects
                        ? "Show featured 5 only"
                        : `View all ${ENRICHED_PROJECTS.length} projects`}
                    </span>
                    <ArrowRight size={14} className="btn-arrow" aria-hidden="true" />
                  </button>
                )}
              </div>
            </div>

            {/* Clean 2-Column Scannable Summary (Deep Dive Lives in Case Study Drawer) */}
            <div data-reveal data-delay="2">
              <div
                className={`work-summary-bar ${projSwitching ? "switching" : ""}`}
                id="work-meta"
              >
              <div className="work-summary-lead">
                <p className="work-highlight-sub" id="work-badge-sub">
                  {activeProject.subtitle}
                </p>
                <div className="glass-tags work-tech-preview">
                  {activeProject.tech.slice(0, 4).map((t) => (
                    <span key={t} className="glass-tag">
                      {t}
                    </span>
                  ))}
                  {activeProject.tech.length > 4 && (
                    <span className="glass-tag">+{activeProject.tech.length - 4} more</span>
                  )}
                </div>

                <div className="work-action-row">
                  <button
                    className="btn-pill-light btn-compact"
                    id="work-open-story"
                    type="button"
                    onClick={openProjectDrawer}
                  >
                    <span>Read case study</span>
                    <ArrowRight size={14} className="btn-arrow" aria-hidden="true" />
                  </button>

                  {activeProject.live && (
                    <a
                      className="action-chip-btn"
                      href={activeProject.live}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      <span>{activeProject.liveLabel ?? "Open live app"}</span>
                      <ExternalLink size={13} aria-hidden="true" />
                    </a>
                  )}

                  {activeProject.repo && (
                    <a
                      className="action-chip-btn"
                      href={activeProject.repo}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      <Github size={14} aria-hidden="true" />
                      <span>GitHub</span>
                    </a>
                  )}
                </div>
              </div>

              <div className="work-summary-highlights">
                <div className="work-highlight-block">
                  <span className="work-col-label">Outcome</span>
                  <p className="work-col-copy" id="work-result">
                    {activeProject.outcomeHighlight}
                  </p>
                </div>
                  <div className="work-highlight-block">
                    <span className="work-col-label">My role</span>
                    <p className="work-col-copy" id="work-part">
                      {activeProject.roleHighlight}
                    </p>
                  </div>
                </div>
              </div>
            </div>
            </div>
          </div>
        </section>

        {/* =================================================================
            04. ABOUT — MULTI-POSE SOFT CLAY PORTRAIT + FRESH DETAILS
        ================================================================= */}
        <section
          className="about-section"
          id="about"
          ref={aboutRef}
          aria-labelledby="about-heading"
        >
          <div className="about-zoom-stage">
            <div className="container">
              <div className="about-grid">
                <div className="about-portrait-col" data-reveal>
                  <div className="about-portrait" ref={aboutPortraitRef}>
                    <button
                      type="button"
                      className={`about-portrait-trigger ${aboutHopping ? "is-hopping" : ""} ${aboutPoseSwitching ? "is-switching" : ""}`}
                      onClick={triggerAboutHop}
                      aria-label={`Playful bounce animation on Dedeo ${aboutVariant.label} portrait`}
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={aboutVariant.src}
                        alt={aboutVariant.alt}
                        data-character-pose={aboutPose}
                      />
                    </button>
                  </div>

                  <div className="pose-switcher" role="tablist" aria-label="Character mood">
                    {CHARACTER_MOODS.map((mood) => (
                      <button
                        key={mood}
                        type="button"
                        role="tab"
                        aria-selected={aboutPose === mood}
                        data-pose={mood}
                        className={`pose-pill ${aboutPose === mood ? "is-active" : ""}`}
                        onClick={() => selectAboutPose(mood)}
                      >
                        {CHARACTER_VARIANTS[mood].label}
                      </button>
                    ))}
                  </div>
                  <p className="pose-caption" id="about-pose-caption">
                    {aboutVariant.caption}
                  </p>
                </div>

              <div data-reveal data-delay="1">
                <span className="section-eyebrow">About</span>
                <h2 className="about-statement" id="about-heading">
                  {ABOUT_STATEMENT}
                </h2>

                <div className="about-card">
                  <div className="tab-pill-row" role="tablist" aria-label="About Dedeo">
                    <div
                      className="tab-pill-slider"
                      style={{ transform: `translateX(${aboutTabIndex * 100}%)` }}
                      aria-hidden="true"
                    />
                    {ABOUT_TABS.map((t) => (
                      <button
                        key={t.key}
                        className={`about-tab-btn ${aboutTab === t.key ? "is-active" : ""}`}
                        role="tab"
                        aria-selected={aboutTab === t.key}
                        data-about-tab={t.key}
                        type="button"
                        onClick={() => selectAboutTab(t.key)}
                      >
                        {t.label}
                      </button>
                    ))}
                  </div>

                  <div
                    className={`about-tab-body ${aboutSwitching ? "switching" : ""}`}
                    id="about-tab-body"
                    aria-live="polite"
                  >
                    {aboutTab === "craft" &&
                      WHAT_I_DO.map((item) => (
                        <div key={item.title} className="about-kv-row">
                          <span className="about-kv-key">{item.title}</span>
                          <p className="about-kv-val">{item.text}</p>
                        </div>
                      ))}

                    {aboutTab === "background" && (
                      <>
                        <div className="about-kv-row">
                          <span className="about-kv-key">Degree</span>
                          <p className="about-kv-val">
                            {EDUCATION.degree} — {EDUCATION.school}
                            <span className="about-kv-note">
                              {EDUCATION.period} · {EDUCATION.gpa}
                            </span>
                          </p>
                        </div>
                        <div className="about-kv-row">
                          <span className="about-kv-key">Certificates</span>
                          <ul className="cert-list">
                            {CERTIFICATES.map((cert) => (
                              <li key={cert.name}>
                                <strong>{cert.name}</strong>
                                <span> — {cert.issuer}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      </>
                    )}

                    {aboutTab === "stack" &&
                      CORE_STACK_GROUPS.map((group) => (
                        <div key={group.id} className="about-kv-row">
                          <span className="about-kv-key">{group.title}</span>
                          <p className="about-kv-val">{group.items.join(" · ")}</p>
                        </div>
                      ))}
                  </div>
                </div>
              </div>
              </div>
            </div>
          </div>
        </section>

        {/* =================================================================
            05. INTERACTIVE CONTACT COMPOSER + LIVE TYPING CHARACTER + FOOTER
        ================================================================= */}
        <section
          className="contact-section"
          id="contact"
          ref={contactRef}
          aria-labelledby="contact-heading"
        >
          <div className="container">
            <div className="contact-stage-shell">
              <div className="contact-grid">
                <div className="contact-left-col" data-reveal>
                  <h2 className="contact-title" id="contact-heading">
                    Let&apos;s build something reliable.
                  </h2>
                  <p className="contact-sub">
                    Pick a topic or write directly in the email box — copy my address, message on
                    WhatsApp, or send from your mail app.
                  </p>

                  <div className="email-copy-row">
                    <span className="email-display" id="email-text">
                      {CONTACT.email}
                    </span>
                    <button
                      className="copy-pill"
                      id="copy-email-btn"
                      type="button"
                      onClick={copyEmail}
                    >
                      {copied ? (
                        <>
                          <Check size={14} aria-hidden="true" />
                          <span>Copied</span>
                        </>
                      ) : (
                        <>
                          <Copy size={14} aria-hidden="true" />
                          <span>Copy email</span>
                        </>
                      )}
                    </button>
                  </div>

                  <div className="contact-cta-row">
                    <a
                      className="btn-pill-outline-light"
                      href={CONTACT.whatsapp}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      <span>Message on WhatsApp</span>
                      <ArrowUpRight size={15} aria-hidden="true" />
                    </a>
                    <button
                      className="action-chip-btn"
                      type="button"
                      onClick={openCvDrawer}
                    >
                      <Download size={14} aria-hidden="true" />
                      <span>All 4 CV versions</span>
                    </button>
                  </div>

                  {/* Live Typing Studio Character — reacts dynamically when filling email inputs */}
                  <div
                    className={`contact-character-stage ${contactCharMood === "typing" ? "is-typing-pose" : ""} ${isTypingActive ? "is-typing-active" : ""}`}
                    id="contact-character-stage"
                    data-mood={contactCharMood}
                    data-key-beat={keyBeat}
                  >
                    <div className="contact-char-visual" aria-hidden="true">
                      <span className="contact-char-glow" />
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={contactVariant.src}
                        alt={contactVariant.alt}
                        className="contact-char-img"
                      />
                    </div>
                    <div className="contact-char-meta">
                      <span className="contact-char-badge" id="contact-typing-status" role="status" aria-live="polite">
                        <span className="typing-dots" aria-hidden="true">
                          <i />
                          <i />
                          <i />
                        </span>
                        <span>
                          {isTypingActive
                            ? "Dedeo is typing along..."
                            : contactFocused
                              ? "Ready at the keyboard"
                              : hasTypedEmail
                                ? "Draft ready — open your email app"
                                : "Start typing to wake Dedeo up"}
                        </span>
                      </span>
                      <p className="contact-char-note">
                        {contactCharMood === "typing"
                          ? "Live keyboard mode — every field syncs straight into your email draft."
                          : "Relaxing between builds — click any input field to draft together."}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="composer-card" data-reveal data-delay="1">
                  <div className="intent-pills" role="radiogroup" aria-label="Message topic">
                    {(["hire", "build", "hi"] as IntentKey[]).map((key) => (
                      <button
                        key={key}
                        className="intent-btn"
                        role="radio"
                        aria-checked={intent === key}
                        data-intent={key}
                        type="button"
                        onClick={() => selectIntent(key)}
                      >
                        {INTENTS[key].label}
                      </button>
                    ))}
                  </div>

                  <div className="composer-form">
                    <div className="composer-to-row">
                      <span>
                        To: <strong>{CONTACT.email}</strong>
                      </span>
                      <span className="composer-sync-hint">Live synced</span>
                    </div>

                    <label className="composer-field" htmlFor="contact-sender-email">
                      <span className="composer-label">Your email</span>
                      <input
                        id="contact-sender-email"
                        className="composer-input"
                        type="email"
                        autoComplete="email"
                        placeholder="you@company.com (optional)"
                        value={senderEmail}
                        onFocus={() => setContactFocused(true)}
                        onBlur={() => setContactFocused(false)}
                        onChange={(e) => {
                          setSenderEmail(e.target.value)
                          triggerTypingBeat()
                        }}
                      />
                    </label>

                    <label className="composer-field" htmlFor="contact-subject">
                      <span className="composer-label">Subject</span>
                      <input
                        id="contact-subject"
                        className="composer-input"
                        type="text"
                        value={emailSubject}
                        onFocus={() => setContactFocused(true)}
                        onBlur={() => setContactFocused(false)}
                        onChange={(e) => {
                          setEmailSubject(e.target.value)
                          triggerTypingBeat()
                        }}
                      />
                    </label>

                    <label className="composer-field" htmlFor="contact-body">
                      <span className="composer-label">Message</span>
                      <textarea
                        id="contact-body"
                        className="composer-textarea"
                        rows={5}
                        value={emailBody}
                        onFocus={() => setContactFocused(true)}
                        onBlur={() => setContactFocused(false)}
                        onChange={(e) => {
                          setEmailBody(e.target.value)
                          triggerTypingBeat()
                        }}
                      />
                    </label>
                  </div>

                  <div className="composer-foot">
                    <a className="btn-pill-light" id="mailto-link" href={mailtoHref}>
                      <span>Open in email app</span>
                      <ArrowUpRight size={15} className="btn-arrow" aria-hidden="true" />
                    </a>
                    <span className="phone-note">{CONTACT.phone}</span>
                  </div>
                </div>
              </div>
            </div>

            <footer className="footer-bar">
              <span>
                © {new Date().getFullYear()} {PROFILE.fullName} · {CONTACT.location}
              </span>
              <div className="footer-socials">
                <a href={CONTACT.github} target="_blank" rel="noopener noreferrer">
                  GitHub
                </a>
                <a href={CONTACT.linkedin} target="_blank" rel="noopener noreferrer">
                  LinkedIn
                </a>
                <a href={CONTACT.instagram} target="_blank" rel="noopener noreferrer">
                  Instagram
                </a>
                <a id="back-top" href="#summary" className="back-top-btn">
                  <span>Back to top</span>
                  <ArrowUp size={13} aria-hidden="true" />
                </a>
              </div>
            </footer>
          </div>
        </section>
      </main>

      {/* Proactive Floating Mini-Companion (Mounted Cleanly Once Scrolled Past Hero) */}
      {activeNav !== "summary" && drawerPayload === null && (
        <aside
          className={`companion-dock is-visible ${companionOpen ? "is-open" : ""}`}
          id="companion-dock"
          aria-label="Dedeo interactive guide"
          onMouseEnter={() => {
            companionHoverRef.current = true
            if (companionHideTimerRef.current) window.clearTimeout(companionHideTimerRef.current)
            if (window.innerWidth > 960) setCompanionOpen(true)
          }}
          onMouseLeave={() => {
            companionHoverRef.current = false
            if (window.innerWidth > 960 && !companionPinned) {
              companionHideTimerRef.current = window.setTimeout(() => {
                if (!companionHoverRef.current) setCompanionOpen(false)
              }, 900)
            }
          }}
        >
          {companionOpen && (
            <div className="companion-bubble" role="status" aria-live="polite">
              <span className="companion-text">{companionMessage}</span>
              <div className="companion-bubble-actions">
                <a
                  className="companion-jump"
                  href={nextSectionMap[activeNav].href}
                  onClick={() => pulseCompanion(true)}
                >
                  <span>{nextSectionMap[activeNav].label}</span>
                  <ArrowRight size={13} aria-hidden="true" />
                </a>
                <button
                  type="button"
                  className="companion-close"
                  aria-label="Hide character tip"
                  onClick={() => {
                    setCompanionPinned(false)
                    setCompanionOpen(false)
                  }}
                >
                  <X size={14} aria-hidden="true" />
                </button>
              </div>
            </div>
          )}

          <button
            type="button"
            className={`companion-avatar-btn ${companionReact ? "is-reacting" : ""}`}
            id="companion-toggle"
            aria-expanded={companionOpen}
            aria-label={companionOpen ? "Bounce Dedeo or hide tip" : "Show Dedeo guide tip"}
            onClick={() => {
              const next = !companionOpen
              setCompanionOpen(next)
              setCompanionPinned(next)
              pulseCompanion(false)
            }}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={companionAvatarSrc}
              alt=""
              aria-hidden="true"
            />
            <span className="companion-status-dot" aria-hidden="true" />
          </button>
        </aside>
      )}

      <DetailDrawer
        payload={drawerPayload}
        triggerRef={drawerTriggerRef}
        onClose={() => setDrawerPayload(null)}
      />
    </div>
  )
}
