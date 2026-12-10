"use client"

import { useEffect, useRef } from "react"
import { Download, ExternalLink, Github, X } from "lucide-react"
import { CVS, PRIMARY_CV, type EnrichedProject } from "@/lib/content"

export type DrawerPayload =
  | { kind: "cv" }
  | { kind: "project"; project: EnrichedProject; index: number }
  | null

type DetailDrawerProps = {
  payload: DrawerPayload
  triggerRef: React.MutableRefObject<HTMLElement | null>
  onClose: () => void
}

export default function DetailDrawer({ payload, triggerRef, onClose }: DetailDrawerProps) {
  const open = payload !== null
  const drawerRef = useRef<HTMLElement>(null)
  const closeBtnRef = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    const el = drawerRef.current
    if (!el) return

    if (open) {
      el.removeAttribute("inert")
      closeBtnRef.current?.focus()
    } else {
      el.setAttribute("inert", "")
    }
  }, [open])

  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault()
        handleClose()
      }
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open])

  const handleClose = () => {
    const el = drawerRef.current
    if (el && document.activeElement && el.contains(document.activeElement)) {
      ;(document.activeElement as HTMLElement).blur()
    }
    const prev = triggerRef.current
    if (prev && document.contains(prev)) {
      prev.focus()
    }
    triggerRef.current = null
    onClose()
  }

  const otherCvs = CVS.filter((cv) => cv.file !== PRIMARY_CV.file)

  const kicker =
    payload?.kind === "cv"
      ? "CV · ROLE-TAILORED PDFS"
      : payload?.kind === "project"
        ? `CASE STUDY ${String(payload.index + 1).padStart(2, "0")} · ${payload.project.badge}`
        : "DETAIL"

  const title =
    payload?.kind === "cv"
      ? "Download CV"
      : payload?.kind === "project"
        ? payload.project.title
        : ""

  return (
    <>
      <div
        className={`backdrop ${open ? "open" : ""}`}
        id="backdrop"
        aria-hidden={!open}
        onClick={handleClose}
      />
      <aside
        ref={drawerRef}
        className={`drawer ${open ? "open" : ""}`}
        id="drawer"
        data-native-scroll
        role="dialog"
        aria-modal="true"
        aria-hidden={!open}
        aria-labelledby="drawer-title"
      >
        <div className="drawer-head">
          <div>
            <span className="drawer-kicker" id="drawer-kicker">
              {kicker}
            </span>
            <h3 className="drawer-title" id="drawer-title">
              {title}
            </h3>
          </div>
          <button
            ref={closeBtnRef}
            className="drawer-close"
            id="drawer-close"
            aria-label="Close panel"
            type="button"
            onClick={handleClose}
          >
            <X size={18} aria-hidden="true" />
          </button>
        </div>

        <div className="drawer-body" id="drawer-content">
          {payload?.kind === "cv" && (
            <>
              <div className="drawer-card drawer-card-featured">
                <h4>Recommended primary CV</h4>
                <strong className="cv-featured-title">{PRIMARY_CV.label} Developer</strong>
                <p>
                  Complete summary covering native Android (Kotlin &amp; Compose), Flutter, Node.js
                  APIs, AI, and Web3 work.
                </p>
                <div className="drawer-links" style={{ marginTop: 14 }}>
                  <a className="btn-pill-light" href={PRIMARY_CV.file} download>
                    <Download size={15} aria-hidden="true" />
                    <span>Download primary PDF</span>
                  </a>
                  <a
                    className="btn-pill-outline-light"
                    href={PRIMARY_CV.file}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <span>Preview</span>
                    <ExternalLink size={14} aria-hidden="true" />
                  </a>
                </div>
              </div>

              <div className="cv-secondary-heading">Other role-specific versions</div>
              <div className="cv-list">
                {otherCvs.map((cv) => (
                  <div key={cv.file} className="cv-row">
                    <div>
                      <strong className="cv-row-title">{cv.label}</strong>
                      <span className="cv-row-sub">PDF · Yoannes De Deo Haryo Wibisono</span>
                    </div>
                    <div className="cv-row-actions">
                      <a className="cv-dl-btn" href={cv.file} download>
                        <Download size={14} aria-hidden="true" />
                        <span>PDF</span>
                      </a>
                      <a
                        className="cv-open-btn"
                        href={cv.file}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={`Open ${cv.label} CV in new tab`}
                      >
                        <ExternalLink size={14} aria-hidden="true" />
                      </a>
                    </div>
                  </div>
                ))}
              </div>
            </>
          )}

          {payload?.kind === "project" && (
            <>
              <div
                className="drawer-accent-bar"
                style={{ background: payload.project.color }}
                aria-hidden="true"
              />
              <div className="drawer-card">
                <h4>Overview</h4>
                <p>{payload.project.description}</p>
              </div>
              <div className="drawer-card">
                <h4>Problem</h4>
                <p>{payload.project.problem}</p>
              </div>
              <div className="drawer-card">
                <h4>Technical Decision</h4>
                <p>{payload.project.decision}</p>
              </div>
              <div className="drawer-card">
                <h4>Verified Result</h4>
                <p>{payload.project.result}</p>
              </div>
              <div className="drawer-card">
                <h4>Complete Tech Stack</h4>
                <div className="glass-tags" style={{ marginTop: 10 }}>
                  {payload.project.tech.map((t) => (
                    <span key={t} className="glass-tag">
                      {t}
                    </span>
                  ))}
                </div>
              </div>
              <div className="drawer-links">
                {payload.project.live && (
                  <a
                    className="btn-pill-light"
                    href={payload.project.live}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <span>{payload.project.liveLabel ?? "Open live app"}</span>
                    <ExternalLink size={15} aria-hidden="true" />
                  </a>
                )}
                {payload.project.repo && (
                  <a
                    className="btn-pill-outline-light"
                    href={payload.project.repo}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <Github size={15} aria-hidden="true" />
                    <span>GitHub repository</span>
                  </a>
                )}
              </div>
            </>
          )}
        </div>
      </aside>
    </>
  )
}
