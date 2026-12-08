import { motion } from '../motion'
import { useState } from 'react'
import { Jelly, JellyCard, Sheet, jellySpring, ThemeToggle } from '../ui'
import { EXAMS, MISTAKES, todayISO, fmt } from '../store'
import { Icon } from '../icons'

const EXAM_C = { 'RRB PO prelims': '#d9c06a', 'RRB PO mains': '#d08f86', 'IBPS / SBI PO': '#7f8fd0', Clerk: '#a99fcb', Sectional: '#83b9bf' }
const blank = () => ({ date: todayISO(), exam: 'RRB PO prelims', name: '', score: '', max: '', pct: '', s1: '', s2: '', s3: '', weak: '', action: '', lost: {} })

function Spark({ pts, color }) {
  if (pts.length < 2) return null
  const w = 260, h = 70
  const max = 100, min = Math.max(0, Math.min(...pts) - 10)
  const xy = pts.map((p, i) => [(i / (pts.length - 1)) * (w - 10) + 5, h - 5 - ((p - min) / (max - min || 1)) * (h - 10)])
  const d = xy.map((p, i) => (i ? 'L' : 'M') + p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join(' ')
  return (
    <svg viewBox={`0 0 ${w} ${h}`} className="spark">
      <motion.path d={d} fill="none" stroke={color} strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round"
        initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 1.1, ease: 'easeOut' }} />
      {xy.map((p, i) => <motion.circle key={i} cx={p[0]} cy={p[1]} r="4.5" fill={color} initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ ...jellySpring, delay: 0.1 * i }} />)}
    </svg>
  )
}

export default function Mocks({ store, theme, toggleTheme }) {
  const [form, setForm] = useState(null)
  const list = Object.values(store.state.mocks).filter((m) => !m.del).sort((a, b) => (a.date < b.date ? 1 : -1))
  const byExam = EXAMS.map((e) => {
    const ms = list.filter((m) => m.exam === e)
    const pc = ms.map((m) => Number(m.pct)).filter((x) => !isNaN(x) && x > 0)
    const sc = ms.map((m) => Number(m.score)).filter((x) => !isNaN(x) && x > 0)
    return { e, n: ms.length, avgS: sc.length ? sc.reduce((a, b) => a + b, 0) / sc.length : null, bestS: sc.length ? Math.max(...sc) : null, series: ms.slice().reverse().map((m) => (Number(m.max) > 0 ? (Number(m.score) / Number(m.max)) * 100 : Number(m.pct))).filter((x) => x > 0) }
  }).filter((x) => x.n)
  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }))

  return (
    <div className="screen">
      <div className="title-row">
        <h1 className="page-title">Mocks</h1>
        <div className="head-actions"><Jelly className="add-btn" onClick={() => setForm(blank())}>＋ Add mock</Jelly><ThemeToggle theme={theme} toggle={toggleTheme} /></div>
      </div>

      {byExam.length === 0 && (
        <JellyCard className="empty">
          <motion.span className="empty-tile" animate={{ rotate: [-6, 4, -6], y: [0, -4, 0] }} transition={{ duration: 3, repeat: Infinity }}><Icon name="plus" size={26} stroke={2.6} /></motion.span>
          <p>No mocks yet. Your baseline RRB PO prelims mock is planned for Sunday 13 Dec: take any free mock from the Kit tab (45 minutes, 80 questions). Log every mock and sectional here to track your score trend.</p>
        </JellyCard>
      )}

      <div className="exam-grid">
        {byExam.map((x, i) => (
          <JellyCard key={x.e} i={i} className="exam-card" style={{ '--c': EXAM_C[x.e] }}>
            <div className="exam-name">{x.e}</div>
            <div className="exam-stats"><b>{x.avgS != null ? x.avgS.toFixed(1) : '–'}</b><span>avg score</span><b>{x.bestS ?? '–'}</b><span>best</span><b>{x.n}</b><span>taken</span></div>
            <Spark pts={x.series} color={EXAM_C[x.e]} />
          </JellyCard>
        ))}
      </div>

      <LossCard list={list} />

      <h2 className="sec-title">All mocks</h2>
      {list.map((m, i) => (
        <JellyCard key={m.id} i={i} className="mock-row" onClick={() => setForm(m)} style={{ '--c': EXAM_C[m.exam] }}>
          <div>
            <div className="mock-title">{m.name || m.exam}</div>
            <div className="muted small">{fmt(m.date)} · {m.exam}{m.weak ? ' · weak: ' + m.weak : ''}</div>
            {m.exam === 'RRB PO prelims' && Number(m.score) > 0 && (() => {
              const sc = Number(m.max) > 0 ? (Number(m.score) / Number(m.max)) * 80 : Number(m.score)
              const hp = 55, left = Math.max(0, hp - sc)
              return (
                <div className={'boss' + (left === 0 ? ' won' : '')}>
                  <span className="boss-name">{left === 0 ? 'Boss defeated' : `Cutoff boss · ${left.toFixed(1)} HP left`}</span>
                  <span className="boss-hp"><span style={{ width: `${Math.round((left / hp) * 100)}%` }} /></span>
                </div>
              )
            })()}
          </div>
          <div className="mock-score">
            {m.score ? <b>{m.score}<small>{m.max ? '/' + m.max : ''}</small></b> : null}
            {m.pct ? <span className="muted small">{m.pct} %ile</span> : null}
          </div>
        </JellyCard>
      ))}

      <Sheet open={!!form} onClose={() => setForm(null)} title={form?.id ? 'Edit mock' : 'Add mock'}>
        {form && (
          <div className="form">
            <label>Exam</label>
            <div className="quick-row wrap">
              {EXAMS.map((e) => <Jelly key={e} className={'pill ' + (form.exam === e ? 'active' : '')} onClick={() => setForm({ ...form, exam: e })}>{e}</Jelly>)}
            </div>
            <div className="two">
              <div><label>Date</label><input type="date" className="input" value={form.date} onChange={set('date')} /></div>
              <div><label>Mock name</label><input className="input" placeholder="e.g. Oliveboard RRB PO 3" value={form.name} onChange={set('name')} /></div>
            </div>
            <div className="three">
              <div><label>Score</label><input className="input" inputMode="decimal" value={form.score} onChange={set('score')} /></div>
              <div><label>Max</label><input className="input" inputMode="decimal" value={form.max} onChange={set('max')} /></div>
              <div><label>Percentile</label><input className="input" inputMode="decimal" value={form.pct} onChange={set('pct')} /></div>
            </div>
            <div className="three">
              <div><label>Reasoning</label><input className="input" value={form.s1} onChange={set('s1')} /></div>
              <div><label>Quant</label><input className="input" value={form.s2} onChange={set('s2')} /></div>
              <div><label>English / GA</label><input className="input" value={form.s3} onChange={set('s3')} /></div>
            </div>
            <label>Marks lost, by reason (bank exams: +1 right, −0.25 wrong; count 1 per missed question)</label>
            <div className="three">
              {MISTAKES.map((mk) => (
                <div key={mk.k}><label className="small">{mk.label}</label>
                  <input className="input" inputMode="decimal" value={form.lost?.[mk.k] ?? ''} onChange={(e) => setForm({ ...form, lost: { ...(form.lost || {}), [mk.k]: e.target.value } })} /></div>
              ))}
            </div>
            <label>Weak areas</label><input className="input" value={form.weak} onChange={set('weak')} />
            <label>Action for next week</label><textarea className="notes" rows={2} value={form.action} onChange={set('action')} />
            <div className="quick-row">
              <Jelly className="primary" onClick={() => { store.saveMock(form); setForm(null) }}>Save</Jelly>
              {form.id && <Jelly className="danger" onClick={() => { store.deleteMock(form.id); setForm(null) }}>Delete</Jelly>}
            </div>
          </div>
        )}
      </Sheet>
    </div>
  )
}

function LossCard({ list }) {
  const recent = list.filter((m) => m.lost && Object.values(m.lost).some((v) => Number(v) > 0)).slice(0, 5)
  if (!recent.length) return (
    <JellyCard className="block">
      <h3>Where your marks go</h3>
      <p className="muted small">After each mock, enter the marks you lost for each reason. This card then shows your biggest leak across the last 5 mocks and what to do about it. This is the part of mock analysis paid courses charge for.</p>
    </JellyCard>
  )
  const tot = Object.fromEntries(MISTAKES.map((m) => [m.k, recent.reduce((a, x) => a + (Number(x.lost?.[m.k]) || 0), 0)]))
  const max = Math.max(1, ...Object.values(tot))
  const top = MISTAKES.slice().sort((a, b) => tot[b.k] - tot[a.k])[0]
  return (
    <JellyCard className="block">
      <h3>Where your marks go <span className="muted small">last {recent.length} mock{recent.length > 1 ? 's' : ''}</span></h3>
      {MISTAKES.map((m) => (
        <div key={m.k}>
          <div className="loss-row"><span>{m.label}</span><div className="hbar-track"><div className="hbar-fill" style={{ width: `${(tot[m.k] / max) * 100}%`, background: m.k === top.k ? '#d08f86' : '#a99fcb' }} /></div><b>{tot[m.k]}</b></div>
        </div>
      ))}
      <p className="small"><b>Biggest leak: {top.label}.</b> {top.fix}.</p>
    </JellyCard>
  )
}
