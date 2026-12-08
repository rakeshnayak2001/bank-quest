import { useEffect, useRef, useState, useCallback } from 'react'
import planData from './data/plan.json'

export const SUBJECTS = [
  { key: 'quant', label: 'Quant', short: 'QA', color: '#7f8fd0', deep: '#7f8fd0' },
  { key: 'reasoning', label: 'Reasoning', short: 'RE', color: '#a99fcb', deep: '#a99fcb' },
  { key: 'english', label: 'English', short: 'EN', color: '#d08f86', deep: '#d08f86' },
  { key: 'ga', label: 'GA / Computer', short: 'GA', color: '#83b9bf', deep: '#83b9bf' },
  { key: 'mock', label: 'Mock / analysis', short: 'MK', color: '#a9c27f', deep: '#a9c27f' },
]
export const EXAMS = ['RRB PO prelims', 'RRB PO mains', 'IBPS / SBI PO', 'Clerk', 'Sectional']
export const EXAM_CAL = planData.exams || []
export const STATUSES = ['Not started', 'In progress', 'Done', 'Revised']

const LS_STATE = 'bq_state_v1'
const SECTIONS = ['days', 'topics', 'mocks', 'targets', 'errors']
const LS_KEY = 'bq_sync_key'

function newKey() {
  const a = new Uint8Array(12)
  crypto.getRandomValues(a)
  return Array.from(a, (x) => x.toString(36).padStart(2, '0')).join('').slice(0, 20)
}
export function prettyKey(k) { return (k || '').replace(/(.{5})/g, '$1-').replace(/-$/, '') }

// ---------- dates ----------
export const iso = (d) => {
  const z = new Date(d.getTime() - d.getTimezoneOffset() * 60000)
  return z.toISOString().slice(0, 10)
}
export const todayISO = () => iso(new Date())
export const parseISO = (s) => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d) }
export const addDays = (s, n) => { const d = parseISO(s); d.setDate(d.getDate() + n); return iso(d) }
export const isWeekend = (s) => { const w = parseISO(s).getDay(); return w === 0 || w === 6 }
export const fmt = (s, opts) => parseISO(s).toLocaleDateString('en-IN', opts || { weekday: 'short', day: 'numeric', month: 'short' })

export const PLAN = planData
export const FIRST_DAY = Object.keys(planData.days).sort()[0]
export const LAST_DAY = Object.keys(planData.days).sort().slice(-1)[0]

export function phaseFor(date) {
  let cur = null
  for (const p of planData.phases) if (date >= p.start) cur = p
  return cur
}

// ---------- state ----------
const seed = () => ({ v: 1, days: {}, topics: {}, mocks: {}, targets: {}, errors: {} })

const VALID_IDS = new Set(planData.topics.map((t) => t.id))
export function migrate(st) {
  if (!st || !st.topics) return st
  const topics = {}
  for (const [k, v] of Object.entries(st.topics)) if (VALID_IDS.has(k)) topics[k] = v
  return { ...st, topics }
}

export function mergeState(a, b) {
  if (!a) return b
  if (!b) return a
  const out = { v: 1 }
  for (const k of SECTIONS) {
    const A = a[k] || {}, B = b[k] || {}
    const m = { ...A }
    for (const id of Object.keys(B)) {
      if (!m[id] || (B[id].u || 0) > (m[id].u || 0)) m[id] = B[id]
    }
    out[k] = m
  }
  return out
}

const blankDay = () => ({ h: { quant: 0, reasoning: 0, english: 0, ga: 0, mock: 0 }, rc: false, notes: '', covered: '', done: {} })

// Two ways to sync across devices:
// - as a Claude artifact: the viewer's private space on their Claude account (db capability)
// - on Vercel: /api/sync with a sync code (Upstash Redis), like Prep Quest
// Either way the log is also kept in this browser.
export function useStore() {
  const [state, setState] = useState(() => {
    try { const s = JSON.parse(localStorage.getItem(LS_STATE)); if (s && s.v) return mergeState(seed(), migrate(s)) } catch {}
    return seed()
  })
  const [sync, setSync] = useState({ status: 'idle', at: null })
  const [modeS, setMode] = useState('claude')
  const stateRef = useRef(state)
  stateRef.current = state
  const col = useRef(null)
  const loaded = useRef(false)
  const saved = useRef({})
  const saving = useRef(false)
  const again = useRef(false)
  const timer = useRef(null)
  const mode = useRef('claude')
  const [syncKey, setSyncKeyRaw] = useState(() => {
    try { let k = localStorage.getItem(LS_KEY); if (!k) { k = newKey(); localStorage.setItem(LS_KEY, k) } return k } catch { return newKey() }
  })
  const keyRef = useRef(syncKey)
  keyRef.current = syncKey

  const pull = useCallback(async (key) => {
    try {
      setSync((x) => ({ ...x, status: 'syncing' }))
      const r = await fetch(`/api/sync?key=${encodeURIComponent(key || keyRef.current)}`)
      if (r.status === 501 || r.status === 404) return setSync({ status: 'local', at: null })
      if (!r.ok) throw new Error('pull ' + r.status)
      const j = await r.json()
      if (j.state) setState((cur) => { const m = mergeState(cur, migrate(j.state)); stateRef.current = m; return m })
      setSync({ status: 'ok', at: Date.now() })
    } catch { setSync((x) => ({ ...x, status: 'offline' })) }
  }, [])

  const push = useCallback(async () => {
    try {
      setSync((x) => ({ ...x, status: 'syncing' }))
      const r = await fetch('/api/sync', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ key: keyRef.current, state: stateRef.current }) })
      if (r.status === 501 || r.status === 404) return setSync({ status: 'local', at: null })
      if (!r.ok) throw new Error('push ' + r.status)
      const j = await r.json()
      if (j.state) setState((cur) => mergeState(cur, migrate(j.state)))
      setSync({ status: 'ok', at: Date.now() })
    } catch { setSync((x) => ({ ...x, status: 'offline' })) }
  }, [])

  useEffect(() => { try { localStorage.setItem(LS_STATE, JSON.stringify(state)) } catch {} }, [state])

  const save = useCallback(async () => {
    if (mode.current === 'code') return push()
    if (!col.current || !loaded.current) return
    if (saving.current) { again.current = true; return }
    saving.current = true
    try {
      for (const k of SECTIONS) {
        const json = JSON.stringify(stateRef.current[k] || {})
        if (json === saved.current[k]) continue
        setSync((x) => ({ ...x, status: 'syncing' }))
        await col.current.doc(k).set({ data: JSON.parse(json), u: Date.now() })
        saved.current[k] = json
      }
      setSync({ status: 'ok', at: Date.now() })
    } catch (e) {
      setSync((x) => ({ ...x, status: e && e.code === 'quota_exceeded' ? 'full' : 'offline' }))
    } finally {
      saving.current = false
      if (again.current) { again.current = false; setTimeout(save, 300) }
    }
  }, [push])

  const scheduleSave = useCallback(() => { clearTimeout(timer.current); timer.current = setTimeout(save, 1500) }, [save])

  useEffect(() => {
    let unsub = null, dead = false
    const slow = setTimeout(() => setSync((x) => (x.status === 'idle' ? { ...x, status: 'slow' } : x)), 10000)
    ;(async () => {
      try {
        const c = window.claude
        if (!c || !c.use) {
          clearTimeout(slow)
          mode.current = 'code'
          setMode('code')
          pull()
          const onFocus = () => pull()
          window.addEventListener('focus', onFocus)
          unsub = () => window.removeEventListener('focus', onFocus)
          return
        }
        const db = await c.use('db')
        const user = await c.use('user')
        const id = user ? await user.id() : null
        if (dead) return
        if (!db || !id) { clearTimeout(slow); return setSync({ status: 'local', at: null }) }
        col.current = db.collection('data/users/' + id)
        unsub = col.current.onSnapshot((snap) => {
          const remote = { v: 1 }
          for (const d of snap.docs) {
            if (!SECTIONS.includes(d.id)) continue
            const body = d.data()
            remote[d.id] = body && body.data ? body.data : {}
            saved.current[d.id] = JSON.stringify(remote[d.id])
          }
          setState((cur) => { const m = mergeState(cur, migrate(remote)); stateRef.current = m; return m })
          if (!snap.metadata.fromCache) {
            clearTimeout(slow)
            const first = !loaded.current
            loaded.current = true
            setSync((x) => ({ status: x.status === 'syncing' ? 'syncing' : 'ok', at: Date.now() }))
            if (first) scheduleSave()
          }
        }, () => { clearTimeout(slow); setSync({ status: 'offline', at: null }) })
      } catch { clearTimeout(slow); setSync({ status: 'local', at: null }) }
    })()
    return () => { dead = true; clearTimeout(slow); if (unsub) unsub() }
  }, [scheduleSave, pull])

  const schedulePush = scheduleSave
  const mutate = (fn) => {
    setState((cur) => { const next = fn(structuredClone(cur)); return next })
    schedulePush()
  }

  const api = {
    state, sync, mode: modeS, syncKey,
    setSyncKey: (k) => { const c = k.replace(/[^a-z0-9]/gi, '').toLowerCase(); try { localStorage.setItem(LS_KEY, c) } catch {} setSyncKeyRaw(c); keyRef.current = c; setTimeout(() => pull(c), 50) },
    syncNow: async () => { if (mode.current === 'code') { await pull(); await push() } else save() },
    day: (date) => state.days[date] || blankDay(),
    target: (date) => state.targets[date]?.t ?? planData.days[date]?.target ?? (isWeekend(date) ? 6 : 4),
    setDay: (date, patch) => mutate((s) => {
      const d = s.days[date] || blankDay()
      s.days[date] = { ...d, ...patch, h: { ...d.h, ...(patch.h || {}) }, u: Date.now() }
      return s
    }),
    setTarget: (date, t) => mutate((s) => { s.targets[date] = { t, u: Date.now() }; return s }),
    topic: (id) => state.topics[id] || { status: 'Not started', conf: 0, qs: 0, acc: '' },
    setTopic: (id, patch) => mutate((s) => {
      const cur = s.topics[id] || { status: 'Not started', conf: 0, qs: 0, acc: '' }
      const next = { ...cur, ...patch, u: Date.now() }
      // Finishing a topic starts its spaced-revision clock (+3, +10, +30 days)
      if (['Done', 'Revised'].includes(next.status) && !next.doneAt) { next.doneAt = todayISO(); next.rev = next.rev || 0 }
      if (next.status === 'Not started' || next.status === 'In progress') { delete next.doneAt; next.rev = 0 }
      s.topics[id] = next; return s
    }),
    markRevised: (id) => mutate((s) => { const t = s.topics[id]; if (t) s.topics[id] = { ...t, rev: (t.rev || 0) + 1, status: 'Revised', lastRev: todayISO(), u: Date.now() }; return s }),
    saveError: (e) => mutate((s) => { const id = e.id || 'e' + Date.now().toString(36); s.errors[id] = { ...e, id, u: Date.now() }; return s }),
    deleteError: (id) => mutate((s) => { s.errors[id] = { ...s.errors[id], del: true, u: Date.now() }; return s }),
    saveMock: (m) => mutate((s) => { const id = m.id || 'm' + Date.now().toString(36); s.mocks[id] = { ...m, id, u: Date.now() }; return s }),
    deleteMock: (id) => mutate((s) => { s.mocks[id] = { ...s.mocks[id], del: true, u: Date.now() }; return s }),
    importState: (obj) => mutate((s) => mergeState(s, migrate(obj))),
  }
  return api
}

// ---------- derived ----------
export const totalH = (day) => SUBJECTS.reduce((a, s) => a + (Number(day?.h?.[s.key]) || 0), 0)

export function dayStatus(store, date, today = todayISO()) {
  const t = totalH(store.day(date)), tgt = store.target(date)
  if (tgt === 0 && t === 0) return 'future'
  if (t === 0) return date < today ? 'missed' : date === today ? 'today' : 'future'
  return t >= tgt ? 'met' : 'short'
}

export function streak(store, today = todayISO()) {
  let n = 0, d = today
  if (totalH(store.day(d)) === 0) d = addDays(d, -1)
  while (d >= FIRST_DAY && totalH(store.day(d)) > 0) { n++; d = addDays(d, -1) }
  return n
}

export function planNote(text = '') {
  const m = text.match(/^(Short day \([^)]*\)):\s*/)
  return m ? m[1] : null
}

export function parsePlan(text = '') {
  text = text.replace(/^Short day \([^)]*\):\s*/, '')
  return text.split(' | ').map((seg, i) => {
    const t = seg.trim()
    const l = t.toLowerCase()
    let subject = 'extra'
    if (t.startsWith('★') || l.includes('mock') || l.includes('sectional') || l.startsWith('cat:')) subject = 'mock'
    else if (l.startsWith('qa') || l.startsWith('quant')) subject = 'quant'
    else if (l.startsWith('reasoning')) subject = 'reasoning'
    else if (l.startsWith('english') || /\brcs?\b/.test(l)) subject = 'english'
    else if (l.startsWith('ga') || l.startsWith('computer') || l.startsWith('interview')) subject = 'ga'
        const m = t.match(/^([^:]{2,30}):\s*(.*)$/)
    const label = m ? m[1].replace('★', '').trim() : (subject === 'mock' ? 'Mock' : 'Task')
    let body = m ? m[2] : t.replace('★', '').trim()
    const prog = body.match(/\((\d+)\/(\d+)\)/)
    return { i, subject, label, body: body.replace(/\s*\(\d+\/\d+\)/, ''), prog: prog ? [Number(prog[1]), Number(prog[2])] : null, star: t.startsWith('★') }
  })
}

// Find the syllabus topics a plan line refers to
const TOPICS_BY_LEN = [...planData.topics].sort((a, b) => b.topic.length - a.topic.length)
const ALIASES = [
  [/\bRCs?\b|reading/i, 'Reading Comprehension (daily)'],
  [/PRELIMS MOCK/, 'RRB PO Prelims mocks'],
  [/MAINS MOCK/, 'RRB PO Mains mocks'],
  [/mock/i, 'Mock analysis routine'],
  [/calculation drill|Simplification/i, 'Simplification & Approximation'],
  [/DI sets|Mixed Quant/i, 'Table & Bar DI'],
]
export function topicsFor(text = '') {
  const found = []
  let rest = text
  for (const t of TOPICS_BY_LEN) if (rest.includes(t.topic)) { found.push(t); rest = rest.replace(t.topic, '') }
  for (const [re, name] of ALIASES) {
    if (re.test(rest)) { const t = planData.topics.find((x) => x.topic === name); if (t && !found.includes(t)) found.push(t) }
  }
  return found.slice(0, 2)
}
export const topicFor = (text) => topicsFor(text)[0] || null

export const EXAM = planData.exam
export const EXAM2 = planData.exam2 || null

// ---------- spaced revision ----------
export const REV_GAPS = [3, 10, 30]
export function revisionDue(store, today = todayISO()) {
  return planData.topics.map((t) => {
    const s = store.topic(t.id)
    if (!s.doneAt || (s.rev || 0) >= REV_GAPS.length) return null
    const due = addDays(s.lastRev || s.doneAt, REV_GAPS[s.rev || 0])
    return due <= today ? { topic: t, n: (s.rev || 0) + 1, due, late: daysTo(today, due) } : null
  }).filter(Boolean).sort((a, b) => (a.due < b.due ? -1 : 1))
}

// ---------- mistakes ----------
export const MISTAKES = [
  { k: 'concept', label: 'Concept gap', fix: 'Re-watch the concept, then 15 easy + 10 medium questions' },
  { k: 'silly', label: 'Silly / calculation', fix: 'Write steps, re-check units and signs, practise mental maths 10 min a day' },
  { k: 'time', label: 'Ran out of time', fix: 'Two-pass method: solve sure-shots first, skip anything over 3 min' },
  { k: 'read', label: 'Misread question / RC', fix: 'Underline what is asked; for RC, re-read the line the option paraphrases' },
  { k: 'guess', label: 'Wrong guess (−1)', fix: 'Only guess MCQs when you can eliminate 2 options' },
  { k: 'skip', label: 'Skipped a doable one', fix: 'In analysis, retry every skip untimed; if solved under 3 min, it was a miss' },
]
export const daysTo = (iso, from = todayISO()) => Math.round((parseISO(iso) - parseISO(from)) / 86400000)
