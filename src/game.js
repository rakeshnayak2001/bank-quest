// Game layer. Everything is derived from the saved log, so XP and badges
// are the same on every device and never need saving separately.
import { PLAN, SUBJECTS, FIRST_DAY, totalH, todayISO, addDays, parsePlan } from './store'

export const XP_RULES = [
  ['Each hour studied', 10],
  ['Day target met', 25],
  ['Plan task ticked', 5],
  ['Current affairs read', 5],
  ['Topic done (revised: +20 more)', 40],
  ['Mock or sectional logged', 60],
  ['Mistake redone', 3],
  ['Each day of your best streak', 5],
]

// Bank-career ranks. Following the plan all year lands you around Branch Head.
export const LEVELS = [
  [0, 'Aspirant'],
  [300, 'Form Filler'],
  [800, 'Calculation Ninja'],
  [1600, 'Puzzle Breaker'],
  [2800, 'Prelims Fighter'],
  [4500, 'Mains Warrior'],
  [7000, 'Interview Ready'],
  [10000, 'Probationary Officer'],
  [14000, 'Assistant Manager'],
  [19000, 'Branch Head'],
]

// 30 districts, a route from Cuttack around the state to Bhubaneswar,
// where Odisha Grameen Bank has its head office.
export const JOURNEY = [
  ['Cuttack', 'Silver Tarakasi, Barabati Fort'],
  ['Jagatsinghpur', 'Paradip Port'],
  ['Kendrapara', 'Bhitarkanika mangroves'],
  ['Jajpur', 'Kalinganagar steel hub'],
  ['Bhadrak', 'Aradi Akhandalamani temple'],
  ['Balasore', 'Chandipur beach, missile test range'],
  ['Mayurbhanj', 'Similipal tiger reserve'],
  ['Kendujhar', 'Iron ore belt'],
  ['Sundargarh', 'Rourkela Steel Plant, hockey'],
  ['Jharsuguda', 'Veer Surendra Sai airport'],
  ['Sambalpur', 'Hirakud Dam, Sambalpuri saree'],
  ['Deogarh', 'Pradhanpat waterfall'],
  ['Angul', 'NALCO smelter, Talcher coal'],
  ['Dhenkanal', 'Kapilash temple'],
  ['Bargarh', 'Dhanu Jatra'],
  ['Nuapada', 'Sunabeda sanctuary'],
  ['Balangir', 'Ranipur-Jharial temples'],
  ['Subarnapur', 'Sonepur, temple town'],
  ['Boudh', 'Buddhist heritage on the Mahanadi'],
  ['Kalahandi', 'Bhawanipatna, Phurlijharan falls'],
  ['Nabarangpur', 'Maize country'],
  ['Koraput', 'Deomali peak, coffee'],
  ['Malkangiri', 'Balimela reservoir'],
  ['Rayagada', 'Maa Majhighariani temple'],
  ['Gajapati', 'Mahendragiri hills'],
  ['Ganjam', 'Taratarini temple, Gopalpur'],
  ['Kandhamal', 'Daringbadi, turmeric'],
  ['Nayagarh', 'Kuanria dam'],
  ['Puri', 'Jagannath Temple, Konark'],
  ['Khordha', 'Bhubaneswar: Odisha Grameen Bank head office'],
]
const XP_PER_STOP = 650

function bestStreak(days) {
  let best = 0, cur = 0, d = FIRST_DAY
  const t = todayISO()
  while (d <= t) {
    if (totalH(days[d]) > 0) { cur++; best = Math.max(best, cur) } else cur = 0
    d = addDays(d, 1)
  }
  return best
}

function planTasks(date) {
  return parsePlan(PLAN.days[date]?.plan || '').length
}

export function dayXP(store, date) {
  const d = store.state.days[date]
  if (!d) return 0
  const h = totalH(d), tgt = store.target(date)
  const ticks = Object.values(d.done || {}).filter(Boolean).length
  return Math.round(h * 10 + (tgt > 0 && h >= tgt ? 25 : 0) + ticks * 5 + (d.rc ? 5 : 0))
}

export function stats(store) {
  const s = store.state
  const days = s.days || {}
  let hours = 0, met = 0, ticks = 0, ca = 0, dayPts = 0
  const bySub = Object.fromEntries(SUBJECTS.map((x) => [x.key, 0]))
  for (const [date, d] of Object.entries(days)) {
    const h = totalH(d)
    hours += h
    for (const x of SUBJECTS) bySub[x.key] += Number(d?.h?.[x.key]) || 0
    const tgt = store.target(date)
    if (tgt > 0 && h >= tgt) met++
    ticks += Object.values(d.done || {}).filter(Boolean).length
    if (d.rc) ca++
    dayPts += dayXP(store, date)
  }
  const topics = Object.values(s.topics || {})
  const done = topics.filter((t) => t.status === 'Done' || t.status === 'Revised').length
  const revised = topics.filter((t) => t.status === 'Revised').length
  const mocks = Object.values(s.mocks || {}).filter((m) => !m.del)
  const pre = mocks.filter((m) => m.exam === 'RRB PO prelims' && Number(m.score) > 0)
    .map((m) => (Number(m.max) > 0 ? (Number(m.score) / Number(m.max)) * 80 : Number(m.score)))
  const errs = Object.values(s.errors || {}).filter((e) => !e.del)
  const redone = errs.filter((e) => e.redone).length
  const streakBest = bestStreak(days)
  const xp = Math.round(dayPts + done * 40 + revised * 20 + mocks.length * 60 + redone * 3 + streakBest * 5)
  const sectionDone = (prefix) => {
    const all = PLAN.topics.filter((t) => t.section.startsWith(prefix))
    return all.length > 0 && all.every((t) => ['Done', 'Revised'].includes(s.topics?.[t.id]?.status))
  }
  return { xp, hours, met, ticks, ca, done, revised, mocks: mocks.length, pre, bestPre: pre.length ? Math.max(...pre) : 0, errs: errs.length, redone, streakBest, bySub, sectionDone }
}

export function level(xp) {
  let i = 0
  while (i + 1 < LEVELS.length && xp >= LEVELS[i + 1][0]) i++
  const [from, name] = LEVELS[i]
  const next = LEVELS[i + 1]
  return { n: i + 1, name, from, to: next ? next[0] : from, nextName: next ? next[1] : null, pct: next ? (xp - from) / (next[0] - from) : 1 }
}

export function journey(xp) {
  const at = Math.min(JOURNEY.length - 1, Math.floor(xp / XP_PER_STOP))
  return { at, pct: at >= JOURNEY.length - 1 ? 1 : (xp - at * XP_PER_STOP) / XP_PER_STOP, perStop: XP_PER_STOP }
}

// Badges: [id, name, what it takes, test]
export const BADGES = [
  ['first', 'First step', 'Log your first study hour', (x) => x.hours > 0],
  ['h50', 'Half century', '50 hours studied', (x) => x.hours >= 50],
  ['h200', 'Double century', '200 hours studied', (x) => x.hours >= 200],
  ['h500', 'Iron seat', '500 hours studied', (x) => x.hours >= 500],
  ['h1000', 'Thousand-hour club', '1,000 hours studied', (x) => x.hours >= 1000],
  ['s7', 'Week warrior', '7-day streak', (x) => x.streakBest >= 7],
  ['s30', 'Unbreakable', '30-day streak', (x) => x.streakBest >= 30],
  ['s100', 'Tapasya', '100-day streak', (x) => x.streakBest >= 100],
  ['m1', 'Boss spotted', 'Log your first mock', (x) => x.mocks >= 1],
  ['m25', 'Mock machine', '25 mocks logged', (x) => x.mocks >= 25],
  ['p45', 'Cutoff touched', '45+/80 in an RRB PO prelims mock', (x) => x.bestPre >= 45],
  ['p55', 'Most states cleared', '55+/80 in an RRB PO prelims mock', (x) => x.bestPre >= 55],
  ['p60', 'Safe zone', '60+/80 in an RRB PO prelims mock', (x) => x.bestPre >= 60],
  ['ca30', 'Newshound', 'Current affairs on 30 days', (x) => x.ca >= 30],
  ['ca150', 'Walking newspaper', 'Current affairs on 150 days', (x) => x.ca >= 150],
  ['arith', 'Arithmetic master', 'Every arithmetic topic done', (x) => x.sectionDone('Quant – Arithmetic')],
  ['puzzle', 'Puzzle king', 'Every puzzle topic done', (x) => x.sectionDone('Reasoning – Puzzles')],
  ['odisha', 'Odisha expert', 'Every GA & Odisha topic done', (x) => x.sectionDone('GA')],
  ['err50', 'Mistake slayer', '50 mistakes redone', (x) => x.redone >= 50],
  ['t25', 'Syllabus climber', '25 topics done', (x) => x.done >= 25],
]

export function quests(store, date) {
  const d = store.day(date)
  const tgt = store.target(date)
  const n = planTasks(date)
  const ticks = Object.values(d.done || {}).filter(Boolean).length
  const plan = PLAN.days[date]?.plan || ''
  const q = []
  if (tgt > 0) q.push({ id: 'hours', label: `Study ${tgt} h`, xp: Math.round(tgt * 10 + 25), done: totalH(d) >= tgt, prog: Math.min(1, totalH(d) / tgt) })
  if (n > 0) q.push({ id: 'tasks', label: `Tick all ${n} plan tasks`, xp: n * 5, done: ticks >= n, prog: Math.min(1, ticks / n) })
  q.push({ id: 'ca', label: 'Read current affairs', xp: 5, done: !!d.rc, prog: d.rc ? 1 : 0 })
  if (/MOCK/.test(plan)) {
    const logged = Object.values(store.state.mocks || {}).some((m) => !m.del && m.date === date)
    q.push({ id: 'boss', label: 'Fight today\'s mock boss and log it', xp: 60, done: logged, prog: logged ? 1 : 0, boss: true })
  }
  return q
}

// Weekly hours for the last n weeks (Mon-start), with the plan's target.
export function weeks(store, n = 12) {
  const t = todayISO()
  const day = (new Date(t + 'T12:00:00').getDay() + 6) % 7
  let start = addDays(t, -day - 7 * (n - 1))
  const out = []
  for (let w = 0; w < n; w++) {
    let h = 0, tgt = 0
    for (let k = 0; k < 7; k++) {
      const d = addDays(start, k)
      h += totalH(store.state.days[d])
      tgt += d <= t ? store.target(d) : 0
    }
    out.push({ start, h, tgt })
    start = addDays(start, 7)
  }
  return out.filter((x) => x.start >= addDays(FIRST_DAY, -6))
}
