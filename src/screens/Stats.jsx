import { motion } from '../motion'
import { useRef, useState } from 'react'
import { Jelly, JellyCard, BounceNum, jellySpring, ThemeToggle } from '../ui'
import { PLAN, SUBJECTS, EXAM, EXAM_CAL, daysTo, todayISO, totalH, streak, dayStatus, phaseFor, prettyKey, fmt } from '../store'

// RRB PO prelims is 80 marks (40 Reasoning + 40 Quant, 45 min). 2025 cutoffs by state
// (General) ranged from about 39 to 57: Gujarat 39.25, Chhattisgarh 48.75, Assam 52, Bihar 56.75.
const TARGETS = [
  ['45', 'Clears the lower state cutoffs (2025: Gujarat 39.25, Chhattisgarh 48.75)'],
  ['55', 'Clears most states (2025: Assam 52, Bihar 56.75)'],
  ['60', 'Safety margin for a hard year. Be here by October'],
]

export default function Stats({ store, theme, toggleTheme }) {
  const today = todayISO()
  const days = Object.keys(PLAN.days).filter((d) => d <= today)
  let target = 0, actual = 0, met = 0, missed = 0, rc = 0
  const bySub = Object.fromEntries(SUBJECTS.map((s) => [s.key, 0]))
  days.forEach((d) => {
    const day = store.day(d)
    target += store.target(d); actual += totalH(day)
    const st = dayStatus(store, d); if (st === 'met') met++; if (st === 'missed') missed++
    if (day.rc) rc++
    SUBJECTS.forEach((s) => (bySub[s.key] += Number(day.h?.[s.key] || 0)))
  })
  const maxSub = Math.max(1, ...Object.values(bySub))
  const secs = {}
  PLAN.topics.forEach((t) => { const s = (secs[t.section] = secs[t.section] || { n: 0, d: 0 }); s.n++; if (['Done', 'Revised'].includes(store.topic(t.id).status)) s.d++ })
  const pre = Object.values(store.state.mocks).filter((m) => !m.del && m.exam === 'RRB PO prelims' && Number(m.score) > 0)
    .map((m) => (Number(m.max) > 0 ? (Number(m.score) / Number(m.max)) * 80 : Number(m.score)))
  const recent = pre.slice(-5)
  const avg = recent.length ? (recent.reduce((a, b) => a + b, 0) / recent.length).toFixed(1) : '–'
  const best = pre.length ? Math.max(...pre).toFixed(1) : '–'
  const cur = phaseFor(today)

  const tiles = [
    { l: 'Adherence', v: target ? (actual / target) * 100 : 0, d: 0, s: '%', c: '#d9c06a' },
    { l: 'Hours studied', v: actual, d: 1, s: '', c: '#7f8fd0' },
    { l: 'Day streak', v: streak(store), d: 0, s: '', c: '#cfa074' },
    { l: 'Days missed', v: missed, d: 0, s: '', c: '#d08f86' },
    { l: 'Targets met', v: met, d: 0, s: '', c: '#86bfa1' },
    { l: 'Current-affairs days', v: rc, d: 0, s: '', c: '#83b9bf' },
  ]

  return (
    <div className="screen">
      <div className="page-head"><h1 className="page-title">Stats</h1><ThemeToggle theme={theme} toggle={toggleTheme} /></div>
      <div className="tile-grid">
        {tiles.map((t, i) => (
          <JellyCard key={t.l} i={i} className="tile" style={{ '--c': t.c }}>
            <div className="tile-v"><BounceNum value={t.v} decimals={t.d} suffix={t.s} /></div>
            <div className="tile-l"><span style={{ background: t.c }} />{t.l}</div>
          </JellyCard>
        ))}
      </div>

      <div className="stats-grid">
      <JellyCard className="block">
        <h3>Hours by subject</h3>
        {SUBJECTS.map((s, i) => (
          <div key={s.key} className="hbar">
            <span>{s.label}</span>
            <div className="hbar-track"><motion.div className="hbar-fill" style={{ background: s.color }} initial={{ width: 0 }} animate={{ width: `${(bySub[s.key] / maxSub) * 100}%` }} transition={{ ...jellySpring, delay: i * 0.06 }} /></div>
            <b>{bySub[s.key].toFixed(1)}</b>
          </div>
        ))}
      </JellyCard>

      <JellyCard className="block">
        <h3>Syllabus by section</h3>
        {Object.entries(secs).map(([k, v], i) => (
          <div key={k} className="hbar">
            <span>{k}</span>
            <div className="hbar-track"><motion.div className="hbar-fill grad" initial={{ width: 0 }} animate={{ width: `${(v.d / v.n) * 100}%` }} transition={{ ...jellySpring, delay: i * 0.04 }} /></div>
            <b>{v.d}/{v.n}</b>
          </div>
        ))}
      </JellyCard>

      <JellyCard className="block">
        <h3>Road map</h3>
        <div className="timeline">
          {PLAN.phases.map((p, i) => {
            const active = cur && cur.name === p.name
            return (
              <motion.div key={p.name} className={'tl-item ' + (active ? 'active' : '') + (p.end < today ? ' past' : '')}
                initial={{ x: -20, opacity: 0 }} animate={{ x: 0, opacity: 1 }} transition={{ ...jellySpring, delay: i * 0.07 }}>
                <motion.span className="tl-dot" animate={active ? { scale: [1, 1.4, 1] } : {}} transition={{ repeat: Infinity, duration: 1.6 }} />
                <div>
                  <div className="tl-name">{p.name} <span className="muted small">{fmt(p.start, { day: 'numeric', month: 'short' })} – {fmt(p.end, { day: 'numeric', month: 'short', year: '2-digit' })}</span></div>
                  <div className="muted small">{p.milestone}</div>
                </div>
              </motion.div>
            )
          })}
        </div>
      </JellyCard>

      <JellyCard className="block">
        <h3>RRB PO prelims score targets</h3>
        <div className="mock-avgs">
          <div><b>{avg}</b><span>Avg of last 5 (out of 80)</span></div>
          <div><b>{best}</b><span>Best (out of 80)</span></div>
          <div><b>{Math.max(0, daysTo(EXAM.date))}</b><span>Days to prelims</span></div>
        </div>
        <div className="targets">
          {TARGETS.map(([p, who]) => {
            const hit = (Number(avg) || 0) >= Number(p)
            return (
              <div key={p} className={'target-row ' + (hit ? 'hit' : '')}>
                <b>{p}+</b><span>{who}</span>{hit && <em>✓</em>}
              </div>
            )
          })}
        </div>
        <p className="muted small">General-category prelims cutoffs from the 2025 cycle, as reported by coaching sites; Odisha's own figure is in the official cutoff notice on ibps.in. Judge yourself by your average over recent mocks, not one good score. Then mains (80%) and interview (20%) decide the final list.</p>
      </JellyCard>

      <JellyCard className="block">
        <h3>Exam calendar 2027</h3>
        <div className="targets">
          {EXAM_CAL.map((e) => (
            <div key={e.name} className={'target-row ' + (e.date < today ? 'hit' : '')}>
              <b style={{ minWidth: 0 }}>{e.role === 'Main target' ? '★' : e.role === 'Do not miss' ? '!' : '·'}</b>
              <span><b>{e.name}</b> · {e.when}</span>
            </div>
          ))}
        </div>
        <p className="muted small">Expected dates, based on the 2026 calendar. IBPS publishes the 2027–28 calendar early in the year: check ibps.in and sbi.co.in/careers each month. RRB PO lets you apply for only one officer scale; apply for Officer Scale I.</p>
      </JellyCard>

      <SyncCard store={store} />
      </div>
    </div>
  )
}

function SyncCard({ store }) {
  const [msg, setMsg] = useState('')
  const [code, setCode] = useState('')
  const fileRef = useRef()
  const st = store.sync.status
  const codeMode = store.mode === 'code'
  const label = codeMode ? {
    ok: 'Synced with your sync code', syncing: 'Syncing…', idle: 'Connecting…', slow: 'Connecting…',
    local: 'Sync not set up on the server yet: saved on this device', offline: 'Offline: saved on this device', full: 'Storage full',
  }[st] : {
    ok: 'Saved to your Claude account: the same log opens on your phone and laptop',
    syncing: 'Saving…', idle: 'Connecting to your account…', slow: "Still connecting. Your changes are kept in this browser meanwhile",
    local: 'Saved in this browser only. Open Bank Quest from claude.ai while signed in to keep it on your account',
    offline: "Can't reach your account right now. Changes are kept in this browser and saved when it's back",
    full: 'Account storage for this page is full. Copy a backup',
  }[st]
  const copy = async () => {
    try { await navigator.clipboard.writeText(JSON.stringify(store.state)); setMsg('Backup copied. Paste it into a note to keep it.') } catch { setMsg("Couldn't copy here. Try again from the page itself.") }
  }
  const importJSON = (e) => {
    const f = e.target.files?.[0]; if (!f) return
    f.text().then((t) => { try { store.importState(JSON.parse(t)); setMsg('Backup imported and merged.') } catch { setMsg('That file is not a Bank Quest backup.') } })
  }
  return (
    <JellyCard className="block">
      <h3>Saving & backup</h3>
      <div className="sync-status"><motion.span className={'sync-dot ' + (st === 'local' || st === 'slow' ? 'off' : st === 'full' ? 'offline' : st)} animate={st === 'syncing' ? { scale: [1, 1.5, 1] } : {}} transition={{ repeat: Infinity, duration: 0.8 }} />{label}{store.sync.at && st === 'ok' ? ` · ${new Date(store.sync.at).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}` : ''}</div>
      {codeMode ? (
        <>
          <label>Your sync code</label>
          <div className="code-row"><code>{prettyKey(store.syncKey)}</code>
            <Jelly className="pill" onClick={async () => { try { await navigator.clipboard.writeText(store.syncKey); setMsg('Sync code copied.') } catch { setMsg('Copy failed: select the code by hand.') } }}>Copy</Jelly></div>
          <p className="muted small">On your other device, paste this code below to link it. Keep it private: anyone with the code can see your log.</p>
          <div className="code-row">
            <input className="input" placeholder="Paste code from other device" value={code} onChange={(e) => setCode(e.target.value)} />
            <Jelly className="primary" disabled={code.replace(/[^a-z0-9]/gi, '').length < 16} onClick={() => { store.setSyncKey(code); setCode('') }}>Link</Jelly>
          </div>
        </>
      ) : <p className="muted small">Your log is private to you: it sits in your own space on your account, not in anything shared.</p>}
      <div className="quick-row wrap">
        <Jelly className="pill" onClick={store.syncNow}>{codeMode ? 'Sync now' : 'Save now'}</Jelly>
        <Jelly className="pill" onClick={copy}>Copy backup</Jelly>
        <Jelly className="pill" onClick={() => fileRef.current.click()}>Import backup file</Jelly>
        <input ref={fileRef} type="file" accept="application/json,.json,.txt" hidden onChange={importJSON} />
      </div>
      {msg && <p className="small">{msg}</p>}
    </JellyCard>
  )
}
