"use client"

import { ArrowRight } from "lucide-react"
import type { EnrichedProject } from "@/lib/content"

type DevicePreviewProps = {
  project: EnrichedProject
  switching: boolean
}

export default function DevicePreview({ project, switching }: DevicePreviewProps) {
  const { media } = project

  return (
    <div className={`work-visual-wrap ${switching ? "switching" : ""}`} id="work-visual">
      <div className="work-stage-header">
        <h3 className="work-stage-title" id="work-stage-title">
          {project.title}
        </h3>
        <span className="work-stage-badge" style={{ borderColor: `${project.color}66` }}>
          <span
            className="work-stage-dot"
            style={{ backgroundColor: project.color }}
            aria-hidden="true"
          />
          {project.badge}
        </span>
      </div>

      {media.kind === "desktop-screenshot" && (
        <figure className="stage-figure">
          <div className="browser-frame" style={{ borderColor: `${project.color}48` }}>
            <div className="browser-chrome" aria-hidden="true">
              <span className="chrome-dot" style={{ backgroundColor: project.color }} />
              <span className="chrome-dot" />
              <span className="chrome-dot" />
              <span className="browser-url">
                {project.live ? project.live.replace(/^https?:\/\//, "").replace(/\/$/, "") : project.title}
              </span>
            </div>
            <div className="browser-viewport wipe-frame">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={media.src} alt={media.alt} loading="eager" />
            </div>
          </div>
          <figcaption className="stage-caption">{media.caption}</figcaption>
        </figure>
      )}

      {media.kind === "mobile-screenshots" && (
        <figure className="stage-figure">
          <div className="mobile-showcase-stage wipe-frame">
            <div className="phone-real-frame is-primary" style={{ borderColor: `${project.color}66` }}>
              <div className="phone-real-screen">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={media.primarySrc} alt={media.primaryAlt} loading="eager" />
              </div>
            </div>
            <div className="phone-real-frame is-secondary" style={{ borderColor: `${project.color}40` }}>
              <div className="phone-real-screen">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={media.secondarySrc} alt={media.secondaryAlt} loading="eager" />
              </div>
            </div>
          </div>
          <figcaption className="stage-caption">{media.caption}</figcaption>
        </figure>
      )}

      {media.kind === "architecture" && (
        <figure className="stage-figure">
          <div className="arch-blueprint" style={{ borderColor: `${project.color}44` }}>
            <div className="arch-head">
              <span className="arch-kicker">{media.label}</span>
              <p className="arch-headline">{media.headline}</p>
            </div>

            <ol className="arch-flow" aria-label={`${project.title} system architecture flow`}>
              {media.steps.map((step, index) => (
                <li key={step.stage} className="arch-node">
                  <div className="arch-node-top">
                    <span className="arch-stage" style={{ color: project.color }}>
                      {step.stage}
                    </span>
                    {index < media.steps.length - 1 && (
                      <ArrowRight size={14} className="arch-arrow" aria-hidden="true" />
                    )}
                  </div>
                  <strong className="arch-node-title">{step.title}</strong>
                  <p className="arch-node-detail">{step.detail}</p>
                </li>
              ))}
            </ol>
          </div>
          <figcaption className="stage-caption">{media.caption}</figcaption>
        </figure>
      )}
    </div>
  )
}
