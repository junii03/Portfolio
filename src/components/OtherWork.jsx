import { projects } from '../constants';
import { warp, weft } from '../constants/guilloche';
import More from './More';

const range = (n) => Array.from({ length: n }, (_, i) => i);
const Art = ({ children, align = 'xMidYMid slice' }) => (
    <svg className="cs-art" viewBox="0 0 1500 400" preserveAspectRatio={align} aria-hidden="true">{children}</svg>
);

/* Shippacks: a parcel crossing the city to its pin. Streets run between the blocks. */
const ROUTE = 'M-20 288H237.5V188H612.5V88H862.5V288H1237.5V188H1362.5';
const City = () => (
    <Art align="xMaxYMid slice">
        {range(12).map((x) => range(5).map((y) => (
            <rect key={`${x}-${y}`} className={(x * 7 + y * 5) % 11 === 0 ? 'park' : 'soft'} x={x * 125} y={y * 100 - 100} width="100" height="76" />
        )))}
        <path className="route" pathLength="1" d={ROUTE} />
        <path className="pin" d="M1362.5 190l-26-44a30 30 0 1 1 52 0z" />
        <circle className="hole" cx="1362.5" cy="130" r="11" />
        <g className="parcel"><rect x="-21" y="-21" width="42" height="42" /><path d="M0-21V21" /></g>
    </Art>
);

/* Connecting Seafarer: two ships in range of each other */
const swell = (y, amp) => `M-300 ${y}${range(14).map(() => `q37.5 ${-amp} 75 0t75 0`).join('')}V420H-300Z`;
const Ship = () => (
    <>
        <path className="hull" d="M0 0H150L128 46H20Z" />
        <path className="cargo" d="M34-24H62V-3H34ZM66-24H94V-3H66ZM66-48H94V-27H66Z" />
        <path className="hull" d="M102-3V-62H126V-3ZM112-62V-88H116V-62Z" />
    </>
);
const Sea = () => (
    <Art>
        <path className="wave far" d={swell(236, 16)} />
        <path className="signal" pathLength="1" d="M664 132Q800 20 944 132" />
        <g transform="translate(550 222)"><g className="ship arriving"><Ship /></g></g>
        <g transform="translate(830 222)"><g className="ship"><Ship /></g></g>
        <path className="wave mid" d={swell(262, 20)} />
        <path className="wave near" d={swell(312, 26)} />
    </Art>
);

/* HBL: the banknote pattern from its case study */
const Banknote = () => (
    <Art>
        <g className="weft">{weft.map((d) => <path key={d} className="thread" d={d} />)}</g>
        <g className="warp">{warp.map((d) => <path key={d} className="thread" d={d} />)}</g>
    </Art>
);

/* Zaki’s Essence: fragrance leaving the bottle */
const Fragrance = () => (
    <Art>
        {[640, 520, 410, 310, 220, 140].map((r, i) => <circle key={r} className="scent" cx="750" cy="150" r={r} style={{ '--i': i }} />)}
        <path className="cap" d="M722 132H778V176H722Z" />
        <path className="glass" d="M736 176H764V196H812L836 220V400H664V220L688 196H736Z" />
        <path className="liquid" d="M684 268H816V400H684Z" />
        <path className="label" d="M712 300H788V360H712Z" />
    </Art>
);

const panels = [
    { id: 7, slug: 'shippacks', name: 'Shippacks', art: <City />, link: 'Google Play' },
    { id: 8, slug: 'seafarer', name: 'Connecting Seafarer', art: <Sea /> },
    { id: 4, slug: 'banking-system', name: 'HBL Banking', art: <Banknote />, link: 'GitHub' },
    { id: 5, slug: 'zakis-essence', name: 'Zaki’s Essence', art: <Fragrance />, link: 'Visit the store' },
];

export default function OtherWork() {
    return (
        <section className="others">
            <div className="wrap others-head">
                <h2>Also shipped and built</h2>
            </div>
            <ul>
                {panels.map(({ id, slug, name, art, link }) => {
                    const p = projects.find((x) => x.id === id);
                    return (
                        <li id={slug} key={id} className="panel" data-project={slug}>
                            <div className="panel-pin">
                                <div className="wrap panel-text">
                                    <h3>{name}</h3>
                                    <div>
                                        <p>{p.description}</p>
                                        <p className="tech">{p.frameworks.join(', ')}</p>
                                        {(p.caseStudy || link) && (
                                            <p className="links">
                                                {p.caseStudy && <More href={`/projects/${p.caseStudy}/`}>Read the {p.name} case study</More>}
                                                {link && <More href={p.href}>{link}</More>}
                                            </p>
                                        )}
                                    </div>
                                </div>
                                {art}
                            </div>
                        </li>
                    );
                })}
            </ul>
        </section>
    );
}
