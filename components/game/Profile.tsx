"use client"

import { useEffect, useRef } from "react"
import { CONTACT, CVS, PROFILE, PROJECTS, QUICK } from "@/lib/content"
import { closeProfile, getState, openPanel, setState, startExplore, useGame } from "@/lib/game/store"
import { sfx } from "@/lib/game/audio"

/** The 30-second version: photo, role, highlights, CV and contacts in one card. */
export function ProfileCard() {
  const open = useGame((s) => s.profile)
  const phase = useGame((s) => s.phase)
  const closeRef = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    if (!open) return
    const prev = document.activeElement as HTMLElement | null
    closeRef.current?.focus()
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault()
        closeProfile()
      }
    }
    window.addEventListener("keydown", onKey)
    return () => {
      window.removeEventListener("keydown", onKey)
      prev?.focus?.()
    }
  }, [open])

  if (!open) return null

  const explore = () => {
    sfx.click()
    closeProfile()
    if (getState().phase === "select") startExplore()
  }

  return (
    <div className="panel-backdrop" onPointerDown={(e) => e.target === e.currentTarget && closeProfile()}>
      <div className="panel profile glass" role="dialog" aria-modal="true" aria-labelledby="profile-name">
        <button ref={closeRef} className="icon-btn profile-close" onClick={closeProfile} aria-label="Close profile">
          ✕
        </button>
        <div className="panel-body">
          <div className="profile-hero">
            <div className="profile-photo">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={QUICK.photo} alt={`Photo of ${PROFILE.fullName}`} width={132} height={132} />
            </div>
            <div className="profile-id">
              <p className="kicker">Hi, I&apos;m {PROFILE.nick} 👋</p>
              <h2 id="profile-name">{PROFILE.fullName}</h2>
              <p className="lead">{PROFILE.role}</p>
              <div className="row">
                <span className="badge live">
                  <i aria-hidden /> {QUICK.status}
                </span>
                <span className="badge">📍 {CONTACT.location}</span>
              </div>
            </div>
          </div>

          <p className="profile-tagline">{PROFILE.tagline}</p>

          <div className="stats">
            {QUICK.highlights.map((h) => (
              <div key={h.label} className="stat">
                <strong>{h.value}</strong>
                <span>{h.label}</span>
              </div>
            ))}
          </div>

          <h3 className="sub">Main stack</h3>
          <div className="row">
            {QUICK.stack.map((t) => (
              <span key={t} className="chip">
                {t}
              </span>
            ))}
          </div>

          <h3 className="sub">Featured projects</h3>
          <div className="featured">
            {QUICK.featured.map((i) => {
              const p = PROJECTS[i]
              return (
                <button
                  key={p.title}
                  className="feat"
                  style={{ ["--accent" as string]: p.color }}
                  onClick={() => {
                    sfx.click()
                    openPanel(`project:${i}`)
                  }}
                >
                  <strong>{p.title}</strong>
                  <span>{p.tech.slice(0, 3).join(" · ")}</span>
                </button>
              )
            })}
          </div>

          <h3 className="sub">Download my CV</h3>
          <div className="row">
            {CVS.map((c) => (
              <a key={c.file} className="btn" href={c.file} download>
                ⬇ {c.label}
              </a>
            ))}
          </div>

          <h3 className="sub">Let&apos;s talk</h3>
          <div className="row">
            <a className="btn btn-primary" href={`mailto:${CONTACT.email}`}>
              ✉ Email me
            </a>
            <a className="btn" href={CONTACT.linkedin} target="_blank" rel="noopener noreferrer">
              LinkedIn
            </a>
            <a className="btn" href={CONTACT.github} target="_blank" rel="noopener noreferrer">
              GitHub
            </a>
            <a className="btn" href={CONTACT.whatsapp} target="_blank" rel="noopener noreferrer">
              WhatsApp
            </a>
          </div>

          <div className="profile-foot">
            <button className="btn" onClick={explore}>
              {phase === "select" ? "🏝 Explore the island" : "Back to the island"}
            </button>
            {phase !== "select" && (
              <button
                className="btn"
                onClick={() => {
                  sfx.click()
                  setState({ profile: false })
                  openPanel("section:about")
                }}
              >
                Full story →
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
