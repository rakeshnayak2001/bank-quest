import { useState } from 'react'
import { JellyCard, Ring, ThemeToggle } from '../ui'
import { Icon } from '../icons'
import { todayISO } from '../store'
import { stats, level, journey, JOURNEY, BADGES, LEVELS, XP_RULES, quests, dayXP } from '../game'

const COLS = 5
const W = 360, ROW = 84, PADX = 36, PADY = 34

function nodePos(i) {
  const r = Math.floor(i / COLS), c = i % COLS
  const col = r % 2 === 0 ? c : COLS - 1 - c
  return { x: PADX + col * ((W - 2 * PADX) / (COLS - 1)), y: PADY + r * ROW }
}

function JourneyMap({ xp, sel, setSel }) {
  const j = journey(xp)
  const rows = Math.ceil(JOURNEY.length / COLS)
  const H = PADY * 2 + (rows - 1) * ROW + 10
  const pts = JOURNEY.map((_, i) => nodePos(i))
  let d = `M${pts[0].x},${pts[0].y}`
  for (let i = 1; i < pts.length; i++) {
    const a = pts[i - 1], b = pts[i]
    if (a.y === b.y) d += ` L${b.x},${b.y}`
    else { const bend = a.x > W / 2 ? 34 : -34; d += ` C${a.x + bend},${a.y} ${b.x + bend},${b.y} ${b.x},${b.y}` }
  }
  const doneLen = j.at + j.pct
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="journey-svg" role="img" aria-label={`Odisha journey: at ${JOURNEY[j.at][0]}, stop ${j.at + 1} of 30`}>
      <path d={d} className="jr-road" />
      <path d={d} className="jr-road-done" pathLength={JOURNEY.length - 1} strokeDasharray={`${doneLen} ${JOURNEY.length}`} />
      {pts.map((p, i) => {
        const state = i < j.at ? 'done' : i === j.at ? 'here' : 'locked'
        const last = i === JOURNEY.length - 1
        return (
          <g key={i} className={'jr-node ' + state + (sel === i ? ' sel' : '')} onClick={() => setSel(i)} tabIndex={0}
            onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && setSel(i)} role="button" aria-label={JOURNEY[i][0]}>
            {state === 'here' && <circle cx={p.x} cy={p.y} r={20} className="jr-pulse" />}
            <circle cx={p.x} cy={p.y} r={last ? 16 : 12} />
            <text x={p.x} y={p.y + 4} className="jr-num">{last ? '₹' : i + 1}</text>
            <text x={p.x} y={p.y + (last ? 32 : 28)} className="jr-label">{JOURNEY[i][0]}</text>
          </g>
        )
      })}
    </svg>
  )
}

export default function Quest({ store, theme, toggleTheme }) {
  const today = todayISO()
  const x = stats(store)
  const lv = level(x.xp)
  const j = journey(x.xp)
  const [sel, setSel] = useState(j.at)
  const qs = quests(store, today)
  const todayXP = dayXP(store, today)
  const earned = BADGES.filter((b) => b[3](x))

  return (
    <div className="screen">
      <div className="page-head"><h1 className="page-title">Quest</h1><ThemeToggle theme={theme} toggle={toggleTheme} /></div>
      <p className="muted" style={{ marginTop: -10 }}>Every hour you study earns XP. XP moves you up the ranks and across Odisha.</p>

      <JellyCard className="block level-card">
        <Ring value={lv.pct} max={1} size={124} stroke={11}>
          <div className="lv-num">Lv {lv.n}</div>
        </Ring>
        <div className="lv-body">
          <div className="lv-rank">{lv.name}</div>
          <div className="lv-xp"><b>{x.xp.toLocaleString('en-IN')}</b> XP{lv.nextName ? <> · {(lv.to - x.xp).toLocaleString('en-IN')} to <b>{lv.nextName}</b></> : ' · top rank'}</div>
          <div className="xp-bar"><span style={{ width: `${Math.round(lv.pct * 100)}%` }} /></div>
          <div className="lv-today">Today <b>+{todayXP} XP</b> · best streak {x.streakBest} day{x.streakBest === 1 ? '' : 's'}</div>
        </div>
      </JellyCard>

      <h2 className="sec-title">Today's quests</h2>
      <div className="quest-list">
        {qs.map((q) => (
          <div key={q.id} className={'quest' + (q.done ? ' done' : '') + (q.boss ? ' boss' : '')}>
            <span className="q-check">{q.done ? <Icon name="check" size={14} stroke={3} /> : q.boss ? '⚔' : ''}</span>
            <span className="q-label">{q.label}</span>
            <span className="q-xp">+{q.xp} XP</span>
            <span className="q-bar"><span style={{ width: `${Math.round(q.prog * 100)}%` }} /></span>
          </div>
        ))}
      </div>

      <JellyCard className="block">
        <div className="jr-head">
          <h3>Odisha Yatra</h3>
          <span className="muted small">Stop {j.at + 1} of 30 · {j.perStop} XP per district</span>
        </div>
        <p className="muted small">Start in Cuttack, cross all 30 districts and finish at the Odisha Grameen Bank head office in Bhubaneswar. Tap a district.</p>
        <JourneyMap xp={x.xp} sel={sel} setSel={setSel} />
        <div className="jr-caption">
          <b>{sel + 1}. {JOURNEY[sel][0]}</b> · {JOURNEY[sel][1]}
          <span className="muted small"> · {sel < j.at ? 'visited' : sel === j.at ? `you are here, ${Math.round(j.pct * 100)}% to the next district` : `unlocks at ${(sel * j.perStop).toLocaleString('en-IN')} XP`}</span>
        </div>
      </JellyCard>

      <h2 className="sec-title">Badges <span className="muted small">{earned.length} of {BADGES.length}</span></h2>
      <div className="badge-grid">
        {BADGES.map(([id, name, how, test]) => {
          const got = test(x)
          return (
            <div key={id} className={'badge' + (got ? ' got' : '')}>
              <span className="b-medal">{got ? '★' : '☆'}</span>
              <b>{name}</b>
              <span className="muted small">{how}</span>
            </div>
          )
        })}
      </div>

      <JellyCard className="block">
        <h3>How XP works</h3>
        <div className="targets">
          {XP_RULES.map(([k, v]) => (<div key={k} className="target-row"><b>+{v}</b><span>{k}</span></div>))}
        </div>
        <h3 style={{ marginTop: 18 }}>Ranks</h3>
        <div className="rank-row">
          {LEVELS.map(([at, name], i) => (
            <span key={name} className={'rank-chip' + (i + 1 <= lv.n ? ' got' : '')}>Lv {i + 1} {name}<small>{at.toLocaleString('en-IN')}</small></span>
          ))}
        </div>
        <p className="muted small">XP is worked out from your log, so it's the same on every device. Studying the full plan all year lands you around Branch Head.</p>
      </JellyCard>
    </div>
  )
}
