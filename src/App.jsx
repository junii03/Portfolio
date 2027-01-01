import { lazy, Suspense, useEffect, useLayoutEffect, useRef, useState } from 'react';
import ReactLenis from 'lenis/react';
import { SpeedInsights } from '@vercel/speed-insights/react';
import SceneBoundary from './components/SceneBoundary';
import More from './components/More';
import OtherWork from './components/OtherWork';
import { InterviewDemo, LedgerDemo, PredictionDemo, RankingDemo } from './components/Demos';
import { about, certifications, education, experience, hero, projects, SITE, socials } from './constants';
import { areas } from './constants/home';
import { parts, toPath } from './constants/monogram';

const Monogram = lazy(() => import('./components/Monogram'));
// The HTML shell is already drawing the mark when React takes over; carry on from the same moment.
const drawnSince = document.querySelector('.shell .hero-flat path')?.getAnimations()[0]?.startTime ?? null;
const hasWebGL = () => {
    const gl = document.createElement('canvas').getContext('webgl2');
    gl?.getExtension('WEBGL_lose_context')?.loseContext();
    return Boolean(gl);
};
const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const byId = (id) => projects.find((p) => p.id === id);

const FlatMark = ({ className }) => (
    <svg className={className} viewBox="-3 -2.05 6.45 4.1" aria-hidden="true">
        {parts.map((p) => <path key={p.id} d={toPath(p.outline)} pathLength="1" className={p.gold ? 'gold' : undefined} />)}
    </svg>
);

function Nav() {
    const [hidden, setHidden] = useState(false);
    const [solid, setSolid] = useState(false);
    useEffect(() => {
        let last = window.scrollY;
        const onScroll = () => {
            const y = window.scrollY;
            setSolid(y > 40);
            if (Math.abs(y - last) < 6) return;
            setHidden(y > last && y > 120);
            last = y;
        };
        window.addEventListener('scroll', onScroll, { passive: true });
        return () => window.removeEventListener('scroll', onScroll);
    }, []);
    return (
        <header className="nav" data-hidden={hidden} data-solid={solid}>
            <a href="#top" aria-label="Junaid Afzal, back to top"><FlatMark /></a>
            <nav aria-label="Primary">
                <a href="#work">Work</a>
                <a href="#skills">Skills</a>
                <a href="#about">About</a>
                <a href="#contact">Contact</a>
            </nav>
        </header>
    );
}

// On a fast connection the 3D is ready before the outline is: let the drawing finish first.
const drawingDone = () =>
    Promise.allSettled([...document.querySelectorAll('.hero-first .hero-flat path')].flatMap((el) => el.getAnimations()).map((a) => a.finished));

/** One fixed canvas behind the page. Opaque sections cover it; hero, skills and contact reveal it. */
function Stage({ activeRef }) {
    const [mounted, setMounted] = useState(false);
    const [state, setState] = useState('loading'); // 'loading' (drawing) | 'ready' (metal) | 'flat' (no 3D)
    const [running, setRunning] = useState(true);
    const [dark, setDark] = useState(false);

    useEffect(() => {
        // Heavy (three.js), but the page is already painted and usable from HTML, so fetch it at once.
        const t = setTimeout(() => {
            const n = navigator;
            if (n.connection?.saveData || (n.deviceMemory && n.deviceMemory <= 2) || !hasWebGL()) setState('flat');
            else setMounted(true);
        });
        return () => clearTimeout(t);
    }, []);

    useEffect(() => {
        const seen = new Set();
        const update = () => {
            setRunning(seen.size > 0 && !document.hidden);
            if (seen.size) setDark(!seen.has('top'));
        };
        const io = new IntersectionObserver((entries) => {
            entries.forEach((e) => (e.isIntersecting ? seen.add(e.target.id) : seen.delete(e.target.id)));
            update();
        });
        ['top', 'skills', 'contact'].forEach((id) => io.observe(document.getElementById(id)));
        document.addEventListener('visibilitychange', update);
        return () => { io.disconnect(); document.removeEventListener('visibilitychange', update); };
    }, []);

    return (
        <div className="stage" data-dark={dark} data-state={state} aria-hidden="true">
            {mounted && (
                <SceneBoundary onFail={() => setState('flat')}>
                    <Suspense fallback={null}>
                        <Monogram activeRef={activeRef} running={running} still={still} revealed={state === 'ready'} onReady={() => drawingDone().then(() => setState('ready'))} />
                    </Suspense>
                </SceneBoundary>
            )}
        </div>
    );
}

/** One screen per area. While it is centred, its part of the monogram breaks out behind it (Monogram.jsx). */
function Skills({ activeRef }) {
    const list = useRef(null);
    useEffect(() => {
        const io = new IntersectionObserver((entries) => {
            entries.forEach(({ isIntersecting, target }) => {
                if (isIntersecting) activeRef.current = target.dataset.part;
                else if (activeRef.current === target.dataset.part) activeRef.current = null;
            });
        }, { rootMargin: '-50% 0px -50% 0px' });
        [...list.current.children].forEach((el) => io.observe(el));
        return () => io.disconnect();
    }, [activeRef]);

    return (
        <section id="skills" className="skills">
            <header className="wrap">
                <h2>What I work with</h2>
                <p className="links">{areas.map((a) => <a key={a.id} className="more" href={`#area-${a.id}`}>{a.name}</a>)}</p>
            </header>
            <ul ref={list}>
                {areas.map((a) => (
                    <li key={a.id} id={`area-${a.id}`} className="area" data-part={a.id}>
                        <div className="wrap area-in">
                            <h3>{a.name}</h3>
                            <ul className="tools">{a.tools.map((t, i) => <li key={t} style={{ '--n': i }}>{t}</li>)}</ul>
                            <p className="used">
                                <span>Used in</span>
                                {a.used.map((u) => <a key={u.slug} href={u.href} data-project={u.slug}>{u.name}</a>)}
                            </p>
                        </div>
                    </li>
                ))}
            </ul>
        </section>
    );
}

export default function App() {
    const activeRef = useRef(null);

    useLayoutEffect(() => {
        if (drawnSince === null) return;
        document.querySelectorAll('.hero-first .hero-flat path').forEach((el) => {
            el.getAnimations().forEach((a) => { a.startTime = drawnSince; });
        });
    }, []);

    // Arriving on /#work from a case study: the section exists only after React mounts.
    useEffect(() => {
        const id = window.location.hash.slice(1);
        if (!id) return;
        document.fonts.ready.then(() => document.getElementById(id)?.scrollIntoView());
    }, []);

    return (
        <ReactLenis root options={{ smoothWheel: !still, anchors: { duration: still ? 0 : 1.2 } }}>
            <a href="#main" className="skip">Skip to content</a>
            <SpeedInsights />
            <Nav />
            <Stage activeRef={activeRef} />
            <main id="main">
                <section id="top" className="hero">
                    <div className="hero-first wrap">
                        <FlatMark className="hero-flat" />
                        <h1>{hero.title}</h1>
                        <div className="hero-row">
                            <p>{hero.text}</p>
                            <div className="actions">
                                <a href="#work" className="btn">See the work</a>
                                <a href="#contact" className="more">Get in touch</a>
                            </div>
                        </div>
                    </div>
                    <div className="hero-second wrap">
                        <p>Four projects, made small enough to try right here.</p>
                    </div>
                </section>

                <article id="work" className="proj score" data-project="scorehub">
                    <div className="hold">
                        <div className="wrap">
                            <header className="proj-head">
                                <h2>ScoreHub</h2>
                                <div>
                                    <p>A free football prediction game with more than 50,000 players. I lead its React Native app and build its Next.js site, from live scores to leaderboards, in ten languages.</p>
                                    <p className="links">
                                        <More href="/projects/scorehub/">Read the ScoreHub case study</More>
                                        {byId(9).links.map((l) => <More key={l.href} href={l.href}>{l.label}</More>)}
                                    </p>
                                </div>
                            </header>
                            <PredictionDemo />
                        </div>
                    </div>
                </article>

                <article className="proj oner" data-project="oner-education">
                    <div className="hold">
                        <header className="wrap proj-head">
                            <h2>Oner Education</h2>
                            <div>
                                <p>A student-placement app used in 60+ countries. I brought its Flutter codebase up to date, then built an interview coach on my own: it records a student’s answer, transcribes it with Whisper and grades it with GPT-4o.</p>
                                <p className="links">
                                    <More href="/projects/oner-education/">Read the Oner Education case study</More>
                                    <More href={byId(1).href}>Google Play</More>
                                </p>
                            </div>
                        </header>
                        <InterviewDemo />
                    </div>
                </article>

                <article className="proj leklok" data-project="leklok-backend">
                    <div className="hold">
                        <div className="wrap leklok-grid">
                            <header>
                                <h2>Leklok</h2>
                                <p>An audio-first social platform. I owned the second version of its backend: three NestJS services, an ads pipeline, and the weighted ranking that decides what each listener hears next.</p>
                                <p className="links"><More href="/projects/leklok-backend/">Read the Leklok case study</More></p>
                            </header>
                            <RankingDemo />
                        </div>
                    </div>
                </article>

                <article className="proj farm" data-project="farm2fork">
                    <div className="hold">
                        <div className="wrap">
                            <header className="proj-head">
                                <h2>Farm2Fork</h2>
                                <div>
                                    <p>A marketplace that connects farmers directly with buyers. I lead development across web, mobile, backend, blockchain and AI. Every handover goes on a ledger, so nobody can quietly rewrite a crop’s history.</p>
                                    <p className="links">
                                        <More href="/projects/farm2fork/">Read the Farm2Fork case study</More>
                                        {byId(3).links.map((l) => <More key={l.href} href={l.href}>{l.label}</More>)}
                                    </p>
                                </div>
                            </header>
                            <LedgerDemo />
                        </div>
                    </div>
                </article>

                <OtherWork />

                <Skills activeRef={activeRef} />

                <section id="about" className="about">
                    <div className="wrap about-grid">
                        <img src={SITE.portrait} alt={about.portraitAlt} width="460" height="460" loading="lazy" />
                        <div className="about-text">
                            <h2>{about.headline}</h2>
                            {about.paragraphs.map((p) => <p key={p}>{p}</p>)}
                        </div>
                    </div>
                    <div className="wrap jobs">
                        {experience.map((job, i) => (
                            <details key={job.role} open={i === 0}>
                                <summary>
                                    <span className="role">{job.role}</span>
                                    <span>{job.company}</span>
                                    <span>{job.period}</span>
                                </summary>
                                <ul>{job.points.map((p) => <li key={p}>{p}</li>)}</ul>
                            </details>
                        ))}
                        <details>
                            <summary>
                                <span className="role">{education.degree}</span>
                                <span>{education.school}</span>
                                <span>{education.period}</span>
                            </summary>
                            <ul>
                                <li>CGPA {education.cgpa}</li>
                                {education.highlights.map((h) => <li key={h}>{h}</li>)}
                                <li>{`${education.earlier.degree}, ${education.earlier.school}, ${education.earlier.city} (${education.earlier.period}): ${education.earlier.result}`}</li>
                                {certifications.map((c) => <li key={c}>{c}</li>)}
                            </ul>
                        </details>
                    </div>
                </section>

                <section id="contact" className="contact">
                    <div className="wrap">
                        <FlatMark className="hero-flat" />
                        <h2>Let’s build something.</h2>
                        <div className="contact-row">
                            <a className="mail" href={`mailto:${SITE.email}`}>{SITE.email}</a>
                            <p className="links">
                                {socials.map((s) => <More key={s.name} href={s.href}>{s.name}</More>)}
                                {SITE.resume && <More href={SITE.resume}>Résumé</More>}
                            </p>
                        </div>
                    </div>
                </section>
            </main>
        </ReactLenis>
    );
}
