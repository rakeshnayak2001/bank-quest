import { useState } from 'react'
import { Jelly, JellyCard, Sheet, ThemeToggle } from '../ui'
import { MISTAKES, todayISO, fmt } from '../store'

// What a paid bank-exam course gives you, and the free replacement this app points to.
const COMPARE = [
  ['Concept classes', 'Live + recorded batches', 'Free YouTube teachers (below), linked on every topic in Syllabus', 'ok'],
  ['Topic practice', 'Topic tests, question banks', 'Practice + PYQ links on every topic (Smartkeeda, memory-based papers)', 'ok'],
  ['Study plan', 'Fixed batch timetable', 'Day-by-day plan here, built around your job (≈24 h a week, light Wednesdays)', 'ok'],
  ['Revision', '"Revision batches"', 'Automatic spaced revision at day 3, 10 and 30 for every topic you finish', 'ok'],
  ['Current affairs', 'Monthly PDFs, capsules', 'AffairsCloud / GKToday daily + monthly capsules, 30 min a day in the plan', 'ok'],
  ['Mock analysis', 'Rank, analysis, error tracker', 'Marks lost by reason (Mocks tab) + error log with redo (below)', 'ok'],
  ['Full mocks with all-India rank', '50–100+ mocks', 'Free mocks to start, then ONE cheap test series from April', 'meh'],
  ['Interview', 'Mock interview panels', 'P5 plan here; pay for 1–2 mock interviews only after mains (Jan 2028)', 'meh'],
]

const FREE_MOCKS = [
  ['Oliveboard free mocks', 'Free RRB PO / IBPS PO tests with all-India rank', 'https://www.oliveboard.in/', 'Free'],
  ['Adda247 free mocks', 'Free mock tests and daily quizzes', 'https://www.adda247.com/', 'Free'],
  ['Testbook free tests', 'Free tests for each bank exam', 'https://testbook.com/', 'Free'],
  ['PracticeMock free mocks', 'Free full-length bank mocks', 'https://www.practicemock.com/', 'Free'],
]
const PYQS = [
  ['RRB PO memory-based papers', 'Search: past RRB PO prelims + mains papers with solutions', 'https://www.google.com/search?q=IBPS+RRB+PO+memory+based+paper+pdf+with+solutions', 'Free'],
  ['Official cutoffs and notices', 'ibps.in · cutoffs, notifications, calendar', 'https://www.ibps.in/', 'Free'],
]
const LEARN = [
  ['Career Definer · Quant + Reasoning', 'Full playlists for bank exams', 'https://www.youtube.com/results?search_query=Career+Definer+RRB+PO+reasoning+quant', 'Free'],
  ['Adda247 / Bankers Adda', 'Topic classes, mock analysis, current affairs', 'https://www.youtube.com/results?search_query=Adda247+RRB+PO+2027', 'Free'],
  ['Ankush Lamba · English', 'RC, cloze, error detection for bank exams', 'https://www.youtube.com/results?search_query=Ankush+Lamba+English+bank+exams', 'Free'],
  ['Smartkeeda', 'Free topic-wise practice sets with solutions', 'https://www.smartkeeda.com/', 'Free'],
  ['AffairsCloud', 'Daily and monthly current affairs + banking awareness', 'https://www.affairscloud.com/current-affairs/', 'Free'],
  ['GKToday', 'Second source for current affairs', 'https://www.gktoday.in/current-affairs/', 'Free'],
]
const BUY = [
  ['Oliveboard', 'Strong RRB PO mocks and analysis', 'https://www.oliveboard.in/', 'Check price'],
  ['Testbook Pass', 'One pass covers all bank exams', 'https://testbook.com/', 'Check price'],
  ['Adda247 test series', 'Large mock base, Hindi + English', 'https://www.adda247.com/', 'Check price'],
]

function ResList({ items }) {
  return (
    <div className="res-list">
      {items.map(([t, d, url, price]) => (
        <a key={t} className="res press" href={url} target="_blank" rel="noopener noreferrer">
          <div><b>{t}</b><span>{d}</span></div><em>{price}</em>
        </a>
      ))}
    </div>
  )
}

const blank = () => ({ date: todayISO(), section: 'Quant', topic: '', why: 'concept', note: '', redone: false })

export default function Kit({ store, theme, toggleTheme }) {
  const [form, setForm] = useState(null)
  const errs = Object.values(store.state.errors || {}).filter((e) => !e.del).sort((a, b) => (a.redone === b.redone ? (a.date < b.date ? 1 : -1) : a.redone ? 1 : -1))
  const open = errs.filter((e) => !e.redone).length
  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }))

  return (
    <div className="screen">
      <div className="page-head"><h1 className="page-title">Kit</h1><ThemeToggle theme={theme} toggle={toggleTheme} /></div>
      <div className="kit-grid">
        <JellyCard className="block wide odisha-card">
          <h3>Your Odisha edge</h3>
          <div className="od-grid">
            <div>
              <b>Odisha Grameen Bank (OGB)</b>
              <ul className="small">
                <li>Formed 1 May 2025 by merging Odisha Gramya Bank and Utkal Grameen Bank ("One State, One RRB").</li>
                <li>Head office Bhubaneswar · sponsor bank Indian Overseas Bank.</li>
                <li>Capital split 50 : 15 : 35 (Government of India : Government of Odisha : IOB) · about 979 branches.</li>
              </ul>
              <a className="pill" href="https://odishabank.bank.in/" target="_blank" rel="noreferrer">odishabank.bank.in ↗</a>
            </div>
            <div>
              <b>Odia is your advantage</b>
              <ul className="small">
                <li>Local-language proficiency is an essential qualification for Officer Scale I. For Odisha, that language is Odia.</li>
                <li>Having studied Odia up to Class VIII or above counts as proof, so keep your school certificates ready.</li>
                <li>Exam medium is a separate choice in the form. Pick whichever you read fastest.</li>
              </ul>
            </div>
            <div>
              <b>Odisha GK for mains and interview</b>
              <ul className="small">
                <li>State budget, flagship schemes (farmers, women, health), Odisha's economy and agriculture.</li>
                <li>Rural banking in Odisha: priority-sector lending, SHGs, Kisan Credit Card, SLBC Odisha.</li>
                <li>In the plan: Odisha GK slots most weeks, and OGB facts in interview month.</li>
              </ul>
              <a className="pill" href="https://www.youtube.com/results?search_query=Odisha+current+affairs+monthly+for+OSSC+OPSC+bank+exams" target="_blank" rel="noreferrer">Odisha current affairs ↗</a>
            </div>
          </div>
        </JellyCard>

        <JellyCard className="block wide">
          <h3>Free kit vs paid courses</h3>
          <p className="muted small">Bank-exam courses and offline coaching mostly sell five things: classes, question banks, a schedule, current-affairs PDFs and mocks. Here's what replaces each one for free.</p>
          <table className="kit-table">
            <thead><tr><th>What</th><th>Paid course</th><th>Your free replacement</th><th></th></tr></thead>
            <tbody>
              {COMPARE.map(([w, p, f, ok]) => <tr key={w}><td>{w}</td><td className="muted">{p}</td><td>{f}</td><td className={ok}>{ok === 'ok' ? '✓' : '≈'}</td></tr>)}
            </tbody>
          </table>
          <p className="small"><b>The only thing worth paying for is one test series.</b> Mocks are the one thing you can't copy for free, because you need thousands of other test-takers to get a real rank.</p>
        </JellyCard>

        <JellyCard className="block">
          <h3>Free full mocks</h3>
          <ResList items={FREE_MOCKS} />
          <p className="muted small">Use these for the every-other-Sunday mocks until March. Take each one under real conditions: 45 minutes, one sitting, no pausing.</p>
        </JellyCard>

        <JellyCard className="block">
          <h3>Buy one test series (from April 2027)</h3>
          <ResList items={BUY} />
          <p className="muted small">Pick one, not all three, and buy the plan that covers the 2027 RRB PO cycle. Prices change often, so compare before paying.</p>
        </JellyCard>

        <JellyCard className="block">
          <h3>Past papers (PYQs)</h3>
          <ResList items={PYQS} />
          <p className="muted small">Bank exams don't publish papers; students rebuild them from memory. Do at least the last 3 years of RRB PO prelims and mains.</p>
        </JellyCard>

        <JellyCard className="block">
          <h3>Learn + read</h3>
          <ResList items={LEARN} />
        </JellyCard>

        <JellyCard className="block">
          <h3>Mock analysis routine (1.5 h)</h3>
          <ol className="steps">
            <li>Log the score, section scores and rank/percentile in Mocks.</li>
            <li>Retry every wrong and skipped question <b>untimed</b>.</li>
            <li>Tag each one: {MISTAKES.map((m) => m.label).join(' · ')}.</li>
            <li>Enter the marks lost per reason, then add the ones worth redoing to the error log below.</li>
            <li>Read the solution for every question you got right but slowly: there's often a 20-second method.</li>
            <li>Check your attempt order: puzzles you started and dropped cost the most time.</li>
            <li>Write one action for the week, e.g. “20 approximation Qs daily” or “leave any puzzle over 8 min”.</li>
          </ol>
        </JellyCard>

        <JellyCard className="block wide">
          <div className="title-row" style={{ margin: 0 }}>
            <h3 style={{ margin: 0 }}>Error log <span className="muted small">{open} to redo</span></h3>
            <Jelly className="add-btn" onClick={() => setForm(blank())}>＋ Add mistake</Jelly>
          </div>
          <p className="muted small">Every question you got wrong for a fixable reason goes here. Redo them on Wednesdays and after mocks. Mark “Redone” only once you solve it cold, without looking.</p>
          {errs.length === 0 && <p className="muted small">No mistakes logged yet.</p>}
          {errs.map((e) => (
            <div key={e.id} className={'err-row' + (e.redone ? ' redone' : '')}>
              <div onClick={() => setForm(e)} style={{ cursor: 'pointer' }}>
                <b>{e.section} · {e.topic || 'Untitled'}</b>
                <div className="muted small">{fmt(e.date)} · {MISTAKES.find((m) => m.k === e.why)?.label}{e.note ? ' · ' + e.note : ''}</div>
              </div>
              <Jelly className={'pill ' + (e.redone ? 'active' : '')} onClick={() => store.saveError({ ...e, redone: !e.redone })}>{e.redone ? 'Redone ✓' : 'Redo'}</Jelly>
            </div>
          ))}
        </JellyCard>
      </div>

      <Sheet open={!!form} onClose={() => setForm(null)} title={form?.id ? 'Edit mistake' : 'Add mistake'}>
        {form && (
          <div className="form">
            <label>Section</label>
            <div className="quick-row">{['Quant', 'Reasoning', 'English', 'GA'].map((x) => <Jelly key={x} className={'pill ' + (form.section === x ? 'active' : '')} onClick={() => setForm({ ...form, section: x })}>{x}</Jelly>)}</div>
            <div className="two">
              <div><label>Date</label><input type="date" className="input" value={form.date} onChange={set('date')} /></div>
              <div><label>Topic / source</label><input className="input" placeholder="e.g. Floor puzzle · Oliveboard mock 4 Q12" value={form.topic} onChange={set('topic')} /></div>
            </div>
            <label>Why it went wrong</label>
            <div className="quick-row wrap">{MISTAKES.map((m) => <Jelly key={m.k} className={'pill ' + (form.why === m.k ? 'active' : '')} onClick={() => setForm({ ...form, why: m.k })}>{m.label}</Jelly>)}</div>
            <p className="muted small">Fix: {MISTAKES.find((m) => m.k === form.why)?.fix}</p>
            <label>What to remember</label>
            <textarea className="notes" rows={2} value={form.note} onChange={set('note')} />
            <div className="quick-row">
              <Jelly className="primary" onClick={() => { store.saveError(form); setForm(null) }}>Save</Jelly>
              {form.id && <Jelly className="danger" onClick={() => { store.deleteError(form.id); setForm(null) }}>Delete</Jelly>}
            </div>
          </div>
        )}
      </Sheet>
    </div>
  )
}
