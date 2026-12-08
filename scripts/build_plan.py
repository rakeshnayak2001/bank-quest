"""Build the day-by-day RRB PO 2027 plan in src/data/plan.json.

Run:  python3 scripts/build_plan.py

Main target: IBPS RRB PO (Officer Scale I), Odisha Grameen Bank.
Backups on the same syllabus: IBPS PO, SBI PO, IBPS Clerk, SBI Clerk, RRB Clerk.

Week (about 24.5 h, around a full-time job):
- Mon/Tue/Thu/Fri 3 h: Quant 1 h, Reasoning 1 h, English 0.5 h, GA/Computer 0.5 h
- Wed light 1.5 h: spaced revision, error log, current affairs (a prelims mock from Aug)
- Sat 6 h, Sun 5 h: long topic blocks, sectionals and mocks
Phases: P1 prelims core (to Mar), P2 mains build (Apr-Jul), P3 exam season
(Aug-prelims), P4 mains (to ~19 Dec), P5 interview (to Jan 2028).
Dates for 2027 are expected from the 2026 IBPS calendar; confirm on ibps.in.
"""
import json, datetime as dt
from pathlib import Path
from urllib.parse import quote_plus

P = Path(__file__).resolve().parent.parent / 'src' / 'data' / 'plan.json'

START = dt.date(2026, 12, 8)
END = dt.date(2028, 1, 31)
PRE = dt.date(2027, 11, 20)     # RRB PO prelims (expected; 2026 was 21-22 Nov)
MAINS = dt.date(2027, 12, 19)   # RRB PO mains (expected; 2026 was 20 Dec)
BASELINE = dt.date(2026, 12, 13)
P1_END, P2_END = dt.date(2027, 3, 31), dt.date(2027, 7, 31)
QA_DONE = dt.date(2027, 6, 20)
LR_DONE = dt.date(2027, 6, 20)

# (section, topic, hours, phase)
T = [
    ('Quant – Prelims core', 'Simplification & Approximation', 8, 'P1'),
    ('Quant – Prelims core', 'Number Series (missing & wrong)', 8, 'P1'),
    ('Quant – Prelims core', 'Quadratic Equations', 4, 'P1'),
    ('Quant – Arithmetic', 'Percentage', 6, 'P1'),
    ('Quant – Arithmetic', 'Ratio & Proportion', 4, 'P1'),
    ('Quant – Arithmetic', 'Averages & Ages', 4, 'P1'),
    ('Quant – Arithmetic', 'Profit, Loss & Discount', 6, 'P1'),
    ('Quant – Arithmetic', 'Simple & Compound Interest', 5, 'P1'),
    ('Quant – Arithmetic', 'Partnership', 3, 'P1'),
    ('Quant – Arithmetic', 'Mixtures & Alligation', 4, 'P1'),
    ('Quant – Arithmetic', 'Time & Work, Pipes', 6, 'P1'),
    ('Quant – Arithmetic', 'Time, Speed & Distance, Boats & Trains', 8, 'P1'),
    ('Quant – Arithmetic', 'Mensuration', 4, 'P1'),
    ('Quant – Arithmetic', 'Permutation, Combination & Probability', 6, 'P1'),
    ('Quant – DI & Mains', 'Table & Bar DI', 6, 'P2'),
    ('Quant – DI & Mains', 'Line & Pie DI', 6, 'P2'),
    ('Quant – DI & Mains', 'Caselet DI', 6, 'P2'),
    ('Quant – DI & Mains', 'Missing & Arithmetic DI', 6, 'P2'),
    ('Quant – DI & Mains', 'Quantity Comparison', 4, 'P2'),
    ('Quant – DI & Mains', 'Data Sufficiency (quant)', 4, 'P2'),
    ('Reasoning – Prelims core', 'Inequalities (direct & coded)', 4, 'P1'),
    ('Reasoning – Prelims core', 'Syllogism', 5, 'P1'),
    ('Reasoning – Prelims core', 'Coding-Decoding', 4, 'P1'),
    ('Reasoning – Prelims core', 'Blood Relations', 3, 'P1'),
    ('Reasoning – Prelims core', 'Direction Sense', 3, 'P1'),
    ('Reasoning – Prelims core', 'Order & Ranking', 2, 'P1'),
    ('Reasoning – Prelims core', 'Alphanumeric Series', 3, 'P1'),
    ('Reasoning – Puzzles', 'Linear Seating Arrangement', 6, 'P1'),
    ('Reasoning – Puzzles', 'Circular & Square Seating', 6, 'P1'),
    ('Reasoning – Puzzles', 'Floor & Box Puzzles', 6, 'P1'),
    ('Reasoning – Puzzles', 'Scheduling Puzzles (months, days)', 5, 'P1'),
    ('Reasoning – Puzzles', 'Comparison & Designation Puzzles', 4, 'P1'),
    ('Reasoning – Mains', 'Input-Output', 4, 'P2'),
    ('Reasoning – Mains', 'Data Sufficiency (reasoning)', 3, 'P2'),
    ('Reasoning – Mains', 'Logical Reasoning (assumption, conclusion, action)', 6, 'P2'),
    ('Reasoning – Mains', 'High-level Puzzles (mains)', 8, 'P2'),
    ('English', 'Reading Comprehension (daily)', 20, 'P1'),
    ('English', 'Grammar & Error Detection', 8, 'P1'),
    ('English', 'Cloze Test', 4, 'P1'),
    ('English', 'Para Jumbles', 4, 'P1'),
    ('English', 'Fillers & Word Usage', 4, 'P1'),
    ('English', 'Vocabulary', 6, 'P1'),
    ('English', 'Descriptive Writing (essay & letter)', 4, 'P3'),
    ('GA & Computer', 'Current Affairs (last 6 months)', 25, 'P1'),
    ('GA & Computer', 'Banking Awareness', 10, 'P1'),
    ('GA & Computer', 'Economy, Budget & Schemes', 6, 'P2'),
    ('GA & Computer', 'Static GK for banks', 5, 'P1'),
    ('GA & Computer', 'RRBs, NABARD & Rural Credit', 4, 'P2'),
    ('GA & Computer', 'Computer Knowledge', 8, 'P2'),
    ('GA & Computer', 'Odisha GK & Current Affairs', 10, 'P1'),
    ('GA & Computer', 'Odisha Grameen Bank facts', 2, 'P1'),
    ('Mocks & PYQs', 'RRB PO Prelims mocks', 10, 'P2'),
    ('Mocks & PYQs', 'RRB PO Mains mocks', 10, 'P3'),
    ('Mocks & PYQs', 'Memory-based PYQs', 8, 'P2'),
    ('Mocks & PYQs', 'Mock analysis routine', 6, 'P1'),
    ('Interview', 'Introduce yourself & IT-to-banking story', 3, 'P5'),
    ('Interview', 'Odisha economy, agriculture & rural banking', 4, 'P5'),
    ('Interview', 'Banking topics for the interview', 4, 'P5'),
]
PHASE_NAMES = {'P1': 'P1 Prelims core', 'P2': 'P2 Mains build', 'P3': 'P3 Exam season', 'P4': 'P4 Mains', 'P5': 'P5 Interview'}


def slug(x):
    import re
    return re.sub(r'[^a-z0-9]+', '-', x.lower()).strip('-')


def links(sec, name):
    short = name.split(' (')[0]
    yt = 'https://www.youtube.com/results?search_query=' + quote_plus(f'{short} RRB PO bank exam')
    pr = 'https://www.google.com/search?q=' + quote_plus(f'{short} questions for RRB PO smartkeeda')
    py = 'https://www.google.com/search?q=' + quote_plus(f'{short} RRB PO previous year memory based questions')
    if sec.startswith('GA'):
        if 'Odisha Grameen' in name:
            pr = 'https://odishabank.bank.in/'
            yt = 'https://www.youtube.com/results?search_query=' + quote_plus('Odisha Grameen Bank RRB PO interview')
        elif 'Odisha' in name:
            yt = 'https://www.youtube.com/results?search_query=' + quote_plus('Odisha current affairs monthly for OSSC OPSC bank exams')
            pr = 'https://www.google.com/search?q=' + quote_plus('Odisha current affairs this month')
        elif 'Current' in name:
            pr = 'https://www.affairscloud.com/current-affairs/'
        elif 'Computer' in name:
            pr = 'https://www.indiabix.com/computer-science/questions-and-answers/'
    if sec == 'Interview':
        pr = 'https://www.google.com/search?q=' + quote_plus(f'RRB PO interview questions {short}')
        py = 'https://www.google.com/search?q=' + quote_plus('RRB PO interview experience Odisha Grameen Bank')
    return {'video': {'label': 'YouTube · ' + short, 'url': yt},
            'practice': {'label': 'Practice · ' + short, 'url': pr},
            'pyq': {'label': 'PYQs · ' + short, 'url': py}}


topics = [{'id': slug(n), 'section': s, 'topic': n, 'phase': PHASE_NAMES[p], 'hours': h, **links(s, n)} for s, n, h, p in T]
qa = [t for t in topics if t['section'].startswith('Quant')]
lr = [t for t in topics if t['section'].startswith('Reasoning')]
ENG = ['Grammar & Error Detection', 'Cloze Test', 'Para Jumbles', 'Fillers & Word Usage', 'Vocabulary']
GA_TUE = ['Banking Awareness', 'Odisha GK & Current Affairs', 'Static GK for banks', 'Economy, Budget & Schemes', 'RRBs, NABARD & Rural Credit']


def ndays(t, f):
    return max(3, min(10, round(t['hours'] * f)))


class Queue:
    def __init__(self, items, filler, f):
        self.seq = []
        for t in items:
            n = ndays(t, f)
            self.seq += [(t['topic'], k + 1, n) for k in range(n)]
        self.i, self.filler = 0, filler

    def next(self):
        if self.i < len(self.seq):
            name, k, n = self.seq[self.i]
            self.i += 1
            return f'{name} ({k}/{n})'
        return self.filler


def phase(d):
    if d <= P1_END: return 'P1'
    if d <= P2_END: return 'P2'
    if d <= PRE: return 'P3'
    if d <= MAINS: return 'P4'
    return 'P5'


def last_dow(d, wd):
    nxt = (d.replace(day=28) + dt.timedelta(days=4)).replace(day=1)
    x = nxt - dt.timedelta(days=1)
    while x.weekday() != wd:
        x -= dt.timedelta(days=1)
    return x


PRE_MOCK = '★ RRB PO PRELIMS MOCK (45 min · 80 Qs: 40 Reasoning + 40 Quant)'
MAINS_MOCK = '★ RRB PO MAINS MOCK (2 h · 200 marks: Reasoning, Quant, English, GA, Computer)'
ANALYSIS = 'Mock analysis routine (1.5 h): log it in Mocks, tag every wrong + skipped question'


def build(fq, fl):
    qaQ = Queue(qa, 'Mixed Quant set — DI + arithmetic, timed (mains level)', fq)
    lrQ = Queue(lr, 'High-level Puzzles (mains) — 2 sets, timed', fl)
    days, ei, gi, sun_i, sect_i = {}, 0, 0, 0, 0
    d = START
    while d <= END:
        wd, ph = d.weekday(), phase(d)
        eng = ENG[ei % len(ENG)]
        to_pre, to_mains = (PRE - d).days, (MAINS - d).days
        out, tgt = [], 3

        if d == PRE:
            out, tgt = ['★ RRB PO PRELIMS 2027 (expected date — confirm on your admit card). Sleep well, reach early'], 0
        elif d == MAINS:
            out, tgt = ['★ RRB PO MAINS 2027 (expected date — confirm on your admit card)'], 0
        elif d == PRE + dt.timedelta(days=1):
            out, tgt = ['Short day (recover): Write down the questions you remember from prelims, then rest (1 h)'], 1
        elif 0 < to_pre <= 3 or 0 < to_mains <= 3:
            mains = 0 < to_mains <= 3
            out, tgt = [f'Short day (taper): {"GA: Current Affairs (last 6 months) — final capsule" if mains else "QA: Simplification & Approximation — 1 drill, no new topics"} (1 h)',
                        'Error log: skim the mistakes you redid (0.5 h)'], 1.5
            if to_pre == 1 or to_mains == 1:
                out, tgt = ['Short day (rest): Admit card, ID, centre route. Light revision only'], 0.5
        elif ph == 'P5':
            rot = ['Interview: Introduce yourself & IT-to-banking story', 'Interview: Odisha economy, agriculture & rural banking',
                   'Interview: Banking topics for the interview', 'GA: Odisha Grameen Bank facts — sponsor, HQ, branches, products']
            if wd >= 5:
                out, tgt = [f'{rot[(d.toordinal()) % 4]} (1 h)', f'{rot[(d.toordinal() + 1) % 4]} (1 h)', 'GA: Current Affairs (last 6 months) — this week (1 h)'], 3
            else:
                out, tgt = [f'{rot[d.toordinal() % 4]} (0.5 h)', 'GA: Current Affairs (last 6 months) — today (0.5 h)'], 1
        elif d == BASELINE:
            out, tgt = ['★ BASELINE RRB PO PRELIMS MOCK (45 min) — any free mock from the Kit tab. Score does not matter, it shows the gap',
                        ANALYSIS, 'Reasoning: Inequalities (direct & coded) — basics video (1 h)', 'GA: Current Affairs (last 6 months) — this week (1 h)'], 5
        elif ph == 'P4':  # mains month
            if wd == 2:
                out, tgt = ['Short day (light Wednesday): GA: Banking Awareness — RBI, rates, schemes (1 h)', 'Error log: redo 10 mains mistakes (0.5 h)'], 1.5
            elif wd < 5:
                out = ['Reasoning: High-level Puzzles (mains) — 2 sets, timed (1 h)', 'QA: Mixed Quant set — DI + arithmetic, timed (mains level) (1 h)',
                       'English: 2 RCs + Cloze Test (0.5 h)', 'GA: Current Affairs (last 6 months) — month-wise capsule (0.5 h)']
            elif wd == 6:
                out, tgt = [MAINS_MOCK, ANALYSIS, 'GA: Computer Knowledge — 50 questions (1 h)'], 5
            else:
                out, tgt = ['GA: Current Affairs (last 6 months) — 2 months revised (2 h)', 'GA: Banking Awareness (1 h)', 'Reasoning: Logical Reasoning (assumption, conclusion, action) (1 h)',
                            'English: Descriptive Writing (essay & letter) — 1 letter (1 h)', 'QA: Missing & Arithmetic DI — 2 sets (1 h)'], 6
        elif wd == 2:  # light Wednesday
            if ph == 'P3':
                out, tgt = [PRE_MOCK, 'Mock analysis routine (0.5 h): note the 3 biggest mistakes', 'GA: Current Affairs (last 6 months) — this week (0.25 h)'], 1.5
            else:
                out, tgt = ['Short day (light Wednesday): Revise: topics due in the Revision card (0.75 h)', 'Error log: redo 8 wrong questions (0.25 h)',
                            'GA: Current Affairs (last 6 months) — this week (0.5 h)'], 1.5
        elif wd < 5:  # Mon Tue Thu Fri
            if ph == 'P3':
                rot = {0: 'Reasoning: Puzzles — 3 prelims-level sets, 20 min each (1 h)', 1: 'Reasoning: Inequality + Syllogism + Coding mixed, 35 Qs timed (1 h)',
                       3: 'Reasoning: High-level Puzzles (mains) — 2 sets (1 h)', 4: 'Reasoning: Mixed prelims section, 40 Qs in 25 min (1 h)'}
                qrot = {0: 'QA: Simplification & Approximation + Number Series, 30 Qs timed (1 h)', 1: 'QA: DI sets — 3 sets timed (1 h)',
                        3: 'QA: Arithmetic word problems — 20 Qs timed (1 h)', 4: 'QA: Mixed prelims section, 40 Qs in 25 min (1 h)'}
                out = [qrot[wd], rot[wd], f'English: 1 RC + {eng} (0.5 h)',
                       'GA: Current Affairs (last 6 months) — this week (0.5 h)' if wd in (0, 3) else 'GA: Computer Knowledge — 25 questions (0.5 h)' if wd == 4 else f'GA: {GA_TUE[gi % len(GA_TUE)]} (0.5 h)']
                ei += 1
                if wd == 1: gi += 1
            else:
                q = qaQ.next()
                ga = ('GA: Current Affairs (last 6 months) — this week (0.5 h)' if wd in (0, 4) else
                      f'GA: {GA_TUE[gi % len(GA_TUE)]} (0.5 h)' if wd == 1 else
                      ('GA: Computer Knowledge (0.5 h)' if ph == 'P2' else ('GA: Odisha GK & Current Affairs — state news, schemes, budget (0.5 h)' if d.isocalendar()[1] % 2 else 'GA: Static GK for banks (0.5 h)')))
                if wd == 1: gi += 1
                out = [f'QA: {q} (1 h, incl. 10-min calculation drill)', f'Reasoning: {lrQ.next()} (1 h)', f'English: 1 RC + {eng} (0.5 h)', ga]
                ei += 1
        else:  # weekend
            sat = wd == 5
            mock = False
            if not sat:
                if ph == 'P1': sun_i += 1; mock = sun_i % 2 == 0
                elif ph in ('P2', 'P3'): mock = True
            if sat and ph == 'P3': mock = True
            mains_mock = sat and ((ph == 'P2' and d.month >= 5 and d == last_dow(d, 5)) or (ph == 'P3' and d.month >= 9 and d.day <= 14))
            if mains_mock:
                out, tgt = [MAINS_MOCK, ANALYSIS, 'GA: Current Affairs (last 6 months) — weekly revision (1 h)', 'Error log: weekly review (0.5 h)'], 5
            elif mock:
                out, tgt = [PRE_MOCK, ANALYSIS, 'QA: Weak topic from this mock — 20 questions (1.25 h)', 'Reasoning: Weak topic from this mock — 2 sets (1 h)',
                            'GA: Current Affairs (last 6 months) — weekly revision (0.5 h)'], 5
                if sat: tgt = 6; out.append('English: 2 RCs + Cloze Test (1 h)')
            else:
                q1, q2 = qaQ.next(), qaQ.next()
                l1, l2 = lrQ.next(), lrQ.next()
                qtxt = q2 if q1.split(' (')[0] == q2.split(' (')[0] else f'{q1.split(" (")[0]} + {q2}'
                ltxt = l2 if l1.split(' (')[0] == l2.split(' (')[0] else f'{l1.split(" (")[0]} + {l2}'
                if sat:
                    sect = ''
                    if ph == 'P2':
                        sect = ['★ Reasoning sectional (20 min) + analysis (0.5 h)', '★ Quant sectional (20 min) + analysis (0.5 h)'][sect_i % 2]; sect_i += 1
                    out = [x for x in [sect, f'QA: {qtxt} (2 h)', f'Reasoning: {ltxt} (2 h)', f'English: 2 RCs + {eng} (1 h)',
                                       'GA: Current Affairs (last 6 months) — weekly revision (0.5 h)', 'Error log: weekly review (0.5 h)' if not sect else ''] if x]
                    tgt = 6
                else:
                    out = [f'QA: {qtxt} (2 h)', f'Reasoning: {ltxt} (2 h)', f'GA: {GA_TUE[gi % len(GA_TUE)]} (1 h)']
                    tgt = 5
                ei += 1
        days[d.isoformat()] = {'plan': ' | '.join(out), 'target': tgt}
        d += dt.timedelta(days=1)
    return days


def ends(days):
    qa_end = next((k for k, v in days.items() if 'Mixed Quant set' in v['plan']), '9999')
    lr_end = next((k for k, v in days.items() if 'High-level Puzzles (mains) — 2 sets, timed' in v['plan'] and k < '2027-08-01'), '9999')
    return qa_end, lr_end


def fit(which, goal):
    lo, hi = 0.2, 3.0
    for _ in range(30):
        m = (lo + hi) / 2
        if ends(build(m, m))[which] <= goal.isoformat(): lo = m
        else: hi = m
    return lo


fq, fl = fit(0, QA_DONE), fit(1, LR_DONE)
days = build(fq, fl)

plan = {
    'exam': {'name': 'RRB PO prelims', 'date': PRE.isoformat(), 'note': 'Expected date: the 2026 prelims were on 21–22 Nov. Confirm on ibps.in'},
    'exams': [
        {'name': 'SBI PO / SBI Clerk', 'when': 'Notifications expected mid-2027 (SBI Clerk around Jul–Aug)', 'role': 'Backup', 'date': '2027-07-15'},
        {'name': 'IBPS PO prelims', 'when': '~Aug 2027 (2026: 22–23 Aug)', 'role': 'Backup', 'date': '2027-08-21'},
        {'name': 'RRB PO application', 'when': '~Sep 2027 (2026: 1–21 Sep). Choose Odisha Grameen Bank', 'role': 'Do not miss', 'date': '2027-09-01'},
        {'name': 'IBPS Clerk prelims', 'when': '~Oct 2027 (2026: 10–11 Oct)', 'role': 'Backup', 'date': '2027-10-09'},
        {'name': 'RRB PO prelims', 'when': '~20 Nov 2027 (2026: 21–22 Nov)', 'role': 'Main target', 'date': PRE.isoformat()},
        {'name': 'RRB Clerk prelims', 'when': '~Dec 2027 (2026: 6, 12, 13 Dec)', 'role': 'Backup', 'date': '2027-12-05'},
        {'name': 'RRB PO mains', 'when': '~19 Dec 2027 (2026: 20 Dec)', 'role': 'Main target', 'date': MAINS.isoformat()},
        {'name': 'RRB PO interview', 'when': '~Jan–Feb 2028', 'role': 'Main target', 'date': '2028-01-20'},
    ],
    'phases': [
        {'name': 'P1 Prelims core', 'start': START.isoformat(), 'end': P1_END.isoformat(),
         'focus': 'Calculation speed, arithmetic, inequality, syllogism, seating and puzzles; English and GA 30 min a day',
         'milestone': 'Baseline mock Sun 13 Dec · prelims mock every other Sunday · aim 45+/80 by March'},
        {'name': 'P2 Mains build', 'start': '2027-04-01', 'end': P2_END.isoformat(),
         'focus': 'DI, mains reasoning, computer, full English, banking awareness',
         'milestone': 'Prelims mock every Sunday, sectionals on Saturdays, a mains mock monthly from May · aim 55+/80 · buy one test series'},
        {'name': 'P3 Exam season', 'start': '2027-08-01', 'end': PRE.isoformat(),
         'focus': 'Three prelims mocks a week, mains mocks, six-month current affairs',
         'milestone': 'Apply for RRB PO when IBPS notifies (Sept in 2026) · sit IBPS PO and IBPS Clerk as practice-with-a-prize · RRB PO prelims ~20 Nov'},
        {'name': 'P4 Mains', 'start': (PRE + dt.timedelta(days=1)).isoformat(), 'end': MAINS.isoformat(),
         'focus': 'GA (40 marks) and computer daily, high-level puzzles, DI, a mains mock every Sunday',
         'milestone': 'RRB PO mains ~19 Dec · RRB Clerk prelims also falls around here'},
        {'name': 'P5 Interview', 'start': (MAINS + dt.timedelta(days=1)).isoformat(), 'end': END.isoformat(),
         'focus': 'Your story, Odisha and rural banking, banking current topics',
         'milestone': 'Interview carries 20% of the final score (mains 80%)'},
    ],
    'topics': topics,
    'schedule': [
        {'day': 'Mon/Tue/Thu/Fri', 'hours': 3, 'what': 'Quant 1 h · Reasoning 1 h · English 0.5 h · GA/Computer 0.5 h'},
        {'day': 'Wed', 'hours': 1.5, 'what': 'Revision + error log + current affairs (a prelims mock from Aug)'},
        {'day': 'Sat / Sun', 'hours': 11, 'what': '6 h Sat, 5 h Sun; mocks and sectionals land here'},
    ],
    'days': days,
}
P.parent.mkdir(parents=True, exist_ok=True)
P.write_text(json.dumps(plan, indent=0, ensure_ascii=False))

qa_end, lr_end = ends(days)
pm = [k for k, v in days.items() if 'PRELIMS MOCK' in v['plan']]
mm = [k for k, v in days.items() if 'MAINS MOCK' in v['plan']]
print('Quant concepts done by', qa_end, '| Reasoning concepts done by', lr_end)
print('prelims mocks:', len(pm), '| mains mocks:', len(mm))
wk = {}
for k, v in days.items():
    if k < '2027-11-14':
        w = dt.date.fromisoformat(k).isocalendar()[:2]; wk[w] = wk.get(w, 0) + v['target']
print('typical week hours:', sorted(wk.values())[len(wk) // 2])
