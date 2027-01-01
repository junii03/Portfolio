import { useEffect, useMemo, useRef, useState } from 'react';
import { events, interview, markets, posts, teams } from '../constants/home';
import { wave } from '../constants/wave';

// Scroll plays each demo until the visitor takes over. Returns [progress, stop]: progress runs 0 to 1 while
// the project is pinned (or, unpinned, as the element climbs the screen), and is null once stopped or when motion is reduced.
function useScrub(ref) {
    const [progress, setProgress] = useState(null);
    const [active, setActive] = useState(() => !window.matchMedia('(prefers-reduced-motion: reduce)').matches);

    useEffect(() => {
        if (!active) return;
        let raf = 0;
        const measure = () => {
            raf = 0;
            const screen = window.innerHeight;
            const project = ref.current.closest('.proj').getBoundingClientRect();
            // Pinned projects are about three screens tall; the last screen is the next one sliding over.
            const pinned = project.height > screen * 2.5;
            const { top, height } = ref.current.getBoundingClientRect();
            const p = pinned
                ? -project.top / ((project.height - screen * 2) * 0.88)
                : (0.95 - (top + height / 2) / screen) / 0.5;
            setProgress(Math.round(Math.min(1, Math.max(0, p)) * 200) / 200);
        };
        const queue = () => { raf ||= requestAnimationFrame(measure); };
        queue();
        window.addEventListener('scroll', queue, { passive: true });
        window.addEventListener('resize', queue);
        return () => {
            cancelAnimationFrame(raf);
            window.removeEventListener('scroll', queue);
            window.removeEventListener('resize', queue);
        };
    }, [active, ref]);

    return [active ? progress : null, () => setActive(false)];
}

/* ---------- ScoreHub: call a match, then watch it settle under the real scoring rules ---------- */
const BONUS = { 2: 1.25, 3: 1.5 };
const SAMPLE = [{ minute: 11, side: 'home' }, { minute: 20, side: 'away' }, { minute: 67, side: 'home' }];
const playMatch = () =>
    Array.from({ length: [0, 1, 2, 2, 3, 3, 4, 5][Math.floor(Math.random() * 8)] }, () => ({
        minute: 3 + Math.floor(Math.random() * 86),
        side: Math.random() < 0.55 ? 'home' : 'away',
    })).sort((a, b) => a.minute - b.minute);

// true / false once a call can no longer change, null while it is still open
function settle(id, pick, { home, away }, over) {
    if (id === 'result') return over ? pick === (home > away ? 'home' : away > home ? 'away' : 'draw') : null;
    const happened = id === 'goals' ? home + away >= 3 : home > 0 && away > 0;
    const wanted = pick === 'over' || pick === 'yes';
    return happened || over ? happened === wanted : null;
}

export function PredictionDemo() {
    const [picks, setPicks] = useState({ result: 'home', goals: 'over', both: 'yes' });
    const [played, setGoals] = useState(null);
    const [clock, setMinute] = useState(0);
    const stage = useRef(null);
    const [scrub, stopScrub] = useScrub(stage);
    const scrubbing = scrub !== null;
    const minute = scrubbing ? Math.round(scrub * 90) : clock;
    const goals = scrubbing ? (minute ? SAMPLE : null) : played;
    const over = minute >= 90;
    const live = !scrubbing && goals !== null && !over;

    useEffect(() => {
        if (!live) return;
        const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        const t = setTimeout(() => setMinute((m) => (still ? 90 : m + 1)), 90);
        return () => clearTimeout(t);
    }, [live, minute]);

    const seen = (goals ?? []).filter((g) => g.minute <= minute);
    const score = { home: seen.filter((g) => g.side === 'home').length, away: seen.filter((g) => g.side === 'away').length };
    const legs = markets.filter((m) => picks[m.id]);
    const possible = Math.round(legs.reduce((s, m) => s + m.points, 0) * (BONUS[legs.length] ?? 1));
    const results = Object.fromEntries(legs.map((m) => [m.id, goals ? settle(m.id, picks[m.id], score, over) : null]));
    const perfect = legs.every((m) => results[m.id]);

    const reset = () => { stopScrub(); setGoals(null); setMinute(0); };
    const pick = (id, value) => {
        reset();
        setPicks((p) => ({ ...p, [id]: p[id] === value ? null : value }));
    };
    const kickOff = () => { stopScrub(); setMinute(0); setGoals(playMatch()); };

    let verdict = legs.length < 2 ? 'Make at least two calls to build a stack.' : `Get all ${legs.length === 2 ? 'two' : 'three'} right for ${possible} points.`;
    if (goals && !over) verdict = `${possible} points riding on this.`;
    if (over) verdict = perfect ? `Perfect stack. +${possible} points.` : `One miss sinks the stack. −${Math.round(possible / 2)} points.`;
    if (over && legs.filter((m) => !results[m.id]).length > 1) verdict = `The stack missed. −${Math.round(possible / 2)} points.`;

    return (
        <div className="pd">
            <div className="pd-picks">
                {markets.map((m) => {
                    const r = results[m.id];
                    return (
                        <fieldset key={m.id} disabled={live}>
                            <legend>{m.name}<span>{r === true ? 'Right' : r === false ? 'Wrong' : `${m.points} points`}</span></legend>
                            <div>
                                {m.options.map(([value, label]) => (
                                    <button key={value} type="button" aria-pressed={picks[m.id] === value} data-result={picks[m.id] === value && r !== null ? r : undefined} onClick={() => pick(m.id, value)}>{label}</button>
                                ))}
                            </div>
                        </fieldset>
                    );
                })}
            </div>
            <div className="pd-match" ref={stage}>
                <div className="pd-score">
                    <span>{teams.home}</span><b>{score.home}</b>
                    <b>{score.away}</b><span>{teams.away}</span>
                </div>
                <div className="pd-clock" style={{ '--t': minute / 90 }} aria-hidden="true">
                    {seen.map((g, i) => <i key={i} data-side={g.side} style={{ left: `${(g.minute / 90) * 100}%` }}><span>{g.minute}′</span></i>)}
                </div>
                <div className="pd-foot">
                    <p role={scrubbing ? undefined : 'status'}>{verdict}</p>
                    <button type="button" className="btn" disabled={live || legs.length < 2} onClick={kickOff}>{live ? `${minute}′` : over ? 'Play another' : 'Kick off'}</button>
                </div>
                <p className="note">An invented match scored with ScoreHub’s published rules. The real game has more markets and stacks of up to five.</p>
            </div>
        </div>
    );
}

/* ---------- Oner Education: speech in, graded answer out ---------- */
export function InterviewDemo() {
    const [position, setProgress] = useState(0.45);
    const stage = useRef(null);
    const [scrub, stopScrub] = useScrub(stage);
    const progress = scrub ?? position;
    const [playing, setPlaying] = useState(false);
    const words = interview.answer.split(' ');
    const bars = useMemo(() => wave(3.4, 180), []);
    const done = progress >= 1;

    useEffect(() => {
        if (!playing) return;
        let raf;
        let last = performance.now();
        const tick = (now) => {
            const step = (now - last) / 9000;
            last = now;
            setProgress((p) => Math.min(1, p + step));
            raf = requestAnimationFrame(tick);
        };
        raf = requestAnimationFrame(tick);
        return () => cancelAnimationFrame(raf);
    }, [playing]);

    const isPlaying = playing && !done;
    const toggle = () => {
        if (isPlaying) return setPlaying(false);
        stopScrub();
        setProgress(done ? 0 : progress);
        setPlaying(true);
    };

    return (
        <div className="iv" ref={stage}>
            <div className="iv-stage wrap">
                <div>
                    <p className="iv-q">{interview.question}</p>
                    <p className="iv-a">
                        {words.map((w, i) => (
                            <span key={i} className={i / words.length < progress ? 'heard' : undefined}>{w} </span>
                        ))}
                    </p>
                </div>
                <div className="iv-grade" data-done={done} aria-live={scrub === null ? 'polite' : 'off'}>
                    {done ? (
                        <>
                            <dl>
                                {interview.scores.map(([k, v]) => (
                                    <div key={k}><dt>{k}</dt><dd>{v}<span> / 10</span></dd></div>
                                ))}
                            </dl>
                            <p>{interview.advice}</p>
                        </>
                    ) : (
                        <p>The grade arrives when the answer ends.</p>
                    )}
                </div>
            </div>
            <div className="iv-wave">
                <div className="iv-bars" aria-hidden="true">
                    {bars.map((h, i) => (
                        <i key={i} className={i / bars.length < progress ? 'heard' : undefined} style={{ height: `${h * 100}%` }} />
                    ))}
                </div>
                <input
                    type="range" min="0" max="1000" value={Math.round(progress * 1000)}
                    aria-label="Position in the recorded answer"
                    aria-valuetext={`${Math.round(progress * 100)} percent heard`}
                    onChange={(e) => { stopScrub(); setPlaying(false); setProgress(e.target.value / 1000); }}
                />
            </div>
            <div className="wrap demo-foot">
                <button type="button" className="btn" onClick={toggle}>
                    {isPlaying ? 'Pause the answer' : done ? 'Play it again' : 'Play the answer'}
                </button>
                <p>Or drag across the recording. The answer and scores are samples written for this page.</p>
            </div>
        </div>
    );
}

/* ---------- Leklok: re-weight the feed ---------- */
const SIGNALS = [['fresh', 'Newest'], ['liked', 'Most liked'], ['close', 'People you follow']];

const FROM = { fresh: 70, liked: 40, close: 20 };
const TO = { fresh: 20, liked: 90, close: 45 };

export function RankingDemo() {
    const [chosen, setWeights] = useState(FROM);
    const stage = useRef(null);
    const [scrub, stopScrub] = useScrub(stage);
    const weights = scrub === null ? chosen : Object.fromEntries(SIGNALS.map(([k]) => [k, Math.round(FROM[k] + (TO[k] - FROM[k]) * scrub)]));
    const total = weights.fresh + weights.liked + weights.close || 1;
    const scored = posts
        .map((p) => ({ id: p.id, score: SIGNALS.reduce((s, [k]) => s + p[k] * weights[k], 0) / total }))
        .sort((a, b) => b.score - a.score);
    const rank = Object.fromEntries(scored.map((s, i) => [s.id, { place: i, score: s.score }]));
    const first = posts.find((p) => p.id === scored[0].id);

    return (
        <div className="rk">
            <fieldset className="rk-controls">
                <legend>What should the feed care about?</legend>
                {SIGNALS.map(([k, label]) => (
                    <label key={k}>
                        <span>{label}</span><output>{weights[k]}</output>
                        <input
                            type="range" min="0" max="100" value={weights[k]} style={{ '--v': `${weights[k]}%` }}
                            onChange={(e) => { stopScrub(); setWeights({ ...weights, [k]: +e.target.value }); }}
                        />
                    </label>
                ))}
                <p className="note">A simplified model with invented posts. The production weights stay with Leklok.</p>
            </fieldset>
            <ul className="rk-feed" ref={stage}>
                {posts.map((p, n) => {
                    const { place, score } = rank[p.id];
                    return (
                        <li key={p.id} style={{ '--place': place }} data-first={place === 0}>
                            <div className="rk-text">
                                <span className="sr">{`Position ${place + 1}: `}</span>
                                <strong>{p.title}</strong>
                                <span>{p.by}, {p.len}</span>
                            </div>
                            <div className="rk-bars" aria-hidden="true">
                                {wave(n * 1.7 + 1, 44).map((h, i) => <i key={i} style={{ height: `${h * 100}%` }} />)}
                            </div>
                            <b>{Math.round(score * 100)}</b>
                        </li>
                    );
                })}
            </ul>
            <p className="sr" aria-live={scrub === null ? 'polite' : 'off'}>{`First in the feed: ${first.title}`}</p>
        </div>
    );
}

/* ---------- Farm2Fork: a real hash chain ---------- */
const START_KG = 400;
const sha = async (text) => {
    const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
    return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('');
};
// Seals every event in order; each hash includes the one before it.
const seal = async (kgs) => {
    const out = [];
    for (let i = 0; i < kgs.length; i++) out.push(await sha(`${events[i].name}|${events[i].by}|${kgs[i]}|${out[i - 1] ?? 'start'}`));
    return out;
};

export function LedgerDemo() {
    const [recorded, setRecorded] = useState(3);
    const stage = useRef(null);
    const [scrub, stopScrub] = useScrub(stage);
    // Scrolling stops one short, so the visitor can record the delivery
    const count = scrub === null ? recorded : 1 + Math.floor(scrub * 3);
    const setCount = (n) => { stopScrub(); setRecorded(n); };
    const [kgs, setKgs] = useState(() => events.map(() => START_KG));
    const [sealed, setSealed] = useState([]);
    const [now, setNow] = useState([]);
    const job = useRef(0);

    useEffect(() => {
        const id = ++job.current;
        Promise.all([seal(events.map(() => START_KG)), seal(kgs)]).then(([s, n]) => {
            if (id === job.current) { setSealed(s); setNow(n); }
        });
    }, [kgs]);

    const broken = events.findIndex((_, i) => i < count && sealed[i] !== now[i]);
    const isBroken = broken !== -1;
    const reset = () => setKgs(events.map(() => START_KG));

    let status = `${count} of ${events.length} events recorded. Every seal matches.`;
    if (isBroken) {
        status = broken === count - 1
            ? `“${events[broken].name}” was changed, and its seal no longer matches.`
            : `“${events[broken].name}” was changed. Every seal from there on is broken.`;
    } else if (count === events.length) status = 'Delivered. All five seals match.';

    return (
        <div className="lg">
            <ol className="lg-chain" ref={stage}>
                {events.map((ev, i) => {
                    const on = i < count;
                    const bad = isBroken && on && i >= broken;
                    return (
                        <li key={ev.name} data-on={on} data-bad={bad} style={{ '--i': i - broken }}>
                            <h4>{ev.name}</h4>
                            <p>{ev.by}</p>
                            <label>
                                <span className="sr">{`Weight recorded at “${ev.name}”, in kilograms`}</span>
                                <input
                                    type="number" min="0" max="9999" value={kgs[i]} disabled={!on}
                                    onChange={(e) => { setCount(count); setKgs((k) => k.map((v, j) => (j === i ? e.target.value : v))); }}
                                />
                                <span aria-hidden="true">kg</span>
                            </label>
                            <code>{on ? (now[i] ?? '').slice(0, 12) : 'not recorded'}</code>
                        </li>
                    );
                })}
            </ol>
            <div className="lg-foot">
                <p className="lg-status" role={scrub === null ? 'status' : undefined}>{status}</p>
                <div className="actions">
                    {isBroken ? (
                        <button type="button" className="btn" onClick={reset}>Restore the original</button>
                    ) : count < events.length ? (
                        <button type="button" className="btn" onClick={() => setCount(count + 1)}>{`Record “${events[count].name}”`}</button>
                    ) : (
                        <button type="button" className="btn" onClick={() => setCount(1)}>Start again</button>
                    )}
                </div>
            </div>
            <p className="note">Change any weight above to tamper with it. The hashes are real SHA-256, computed in your browser. The project itself runs on Hyperledger Fabric.</p>
        </div>
    );
}
