"use client"

import { useEffect, useRef } from "react"
import { FACTS, PROJECTS, SECTIONS } from "@/lib/content"
import { dismissFact, getState, openPanel, setState, toast, useGame, walkTo } from "@/lib/game/store"
import { roomDef } from "@/lib/game/rooms"
import { sfx } from "@/lib/game/audio"

const TOTAL = SECTIONS.length + FACTS.length

/** "Get to know Dedeo" checklist: the four houses plus the fact crystals. */
export function QuestTracker() {
  const phase = useGame((s) => s.phase)
  const room = useGame((s) => s.room)
  const visited = useGame((s) => s.visited)
  const seen = useGame((s) => s.seen)
  const facts = useGame((s) => s.facts)
  const open = useGame((s) => s.quest)
  const nVisited = SECTIONS.filter((s) => visited[s.id]).length
  const nFacts = FACTS.filter((_, i) => facts[i]).length
  const done = nVisited + nFacts
  const pct = Math.round((done / TOTAL) * 100)
  const complete = done === TOTAL
  const celebrated = useRef(complete)

  useEffect(() => {
    if (complete && !celebrated.current) {
      celebrated.current = true
      sfx.strike()
      toast("You know Dedeo now! 🎉 Say hi at the Post Office")
    }
  }, [complete])

  if (phase === "select") return null

  if (phase === "room" && room) {
    const stations = roomDef(room, PROJECTS.map((p) => p.title)).stations
    const n = stations.filter((s) => seen[s.id]).length
    const name = SECTIONS.find((s) => s.id === room)?.building
    return (
      <div className="quest glass compact" role="status">
        <div className="quest-head static">
          <strong>{name}</strong>
          <span className="quest-count">
            {n}/{stations.length}
          </span>
        </div>
        <div className="bar" aria-hidden>
          <i style={{ width: `${(n / stations.length) * 100}%` }} />
        </div>
        <p className="quest-tip">{n < stations.length ? "Walk into the glowing rings and press E" : "All explored here ✓"}</p>
      </div>
    )
  }

  const next = SECTIONS.find((s) => !visited[s.id])

  return (
    <div className={`quest glass ${open ? "" : "closed"}`}>
      <button className="quest-head" aria-expanded={open} onClick={() => setState({ quest: !open })}>
        <strong>Get to know Dedeo</strong>
        <span className="quest-count">{pct}%</span>
        <span className="chev" aria-hidden>
          {open ? "▾" : "▸"}
        </span>
      </button>
      <div className="bar" aria-hidden>
        <i style={{ width: `${pct}%` }} />
      </div>
      {open && (
        <>
          <ul className="quest-list">
            {SECTIONS.map((s) => (
              <li key={s.id}>
                <button
                  className={visited[s.id] ? "done" : ""}
                  onClick={() => {
                    sfx.click()
                    walkTo(s.id)
                  }}
                >
                  <span className="tick" aria-hidden>
                    {visited[s.id] ? "✓" : ""}
                  </span>
                  <span>
                    {s.building} <em>· {s.blurb}</em>
                  </span>
                </button>
              </li>
            ))}
            <li>
              <div className={`crystals ${nFacts === FACTS.length ? "done" : ""}`}>
                <span className="tick" aria-hidden>
                  {nFacts === FACTS.length ? "✓" : "✦"}
                </span>
                <span>
                  Fact crystals <em>· {nFacts}/{FACTS.length} found</em>
                </span>
              </div>
            </li>
          </ul>
          {complete ? (
            <button className="btn btn-primary quest-cta" onClick={() => openPanel("section:contact")}>
              Let&apos;s connect →
            </button>
          ) : next ? (
            <button
              className="btn quest-cta"
              onClick={() => {
                sfx.click()
                walkTo(next.id)
              }}
            >
              Next: {next.building} →
            </button>
          ) : (
            <p className="quest-tip">Look for glowing crystals around the island</p>
          )}
        </>
      )}
    </div>
  )
}

/** Pops up when a fact crystal is collected. */
export function FactCard() {
  const fact = useGame((s) => s.fact)
  const facts = useGame((s) => s.facts)
  if (!fact) return null
  const f = FACTS[fact.index]
  const n = FACTS.filter((_, i) => facts[i]).length
  return (
    <div key={fact.id} className="fact glass" role="status">
      <div className="fact-head">
        <span className="fact-gem" aria-hidden>
          ✦
        </span>
        <span className="kicker">
          Fact {n}/{FACTS.length} · {f.where}
        </span>
        <button className="icon-btn fact-close" onClick={dismissFact} aria-label="Dismiss fact">
          ✕
        </button>
      </div>
      <p>{f.text}</p>
      {f.cta && (
        <button
          className="btn btn-primary"
          onClick={() => {
            sfx.click()
            dismissFact()
            const c = f.cta!
            if (c.panel) openPanel(c.panel)
            else if (c.walk && getState().phase === "city") walkTo(c.walk)
          }}
        >
          {f.cta.label}
        </button>
      )}
    </div>
  )
}
