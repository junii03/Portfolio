// Artwork and figures for the static case-study pages. Everything is drawn here as SVG or HTML and
// takes its colours from [data-project] in src/index.css.
//   heroArt(slug)   one full-width drawing per project, used in its hero and in the "next project" band
//   figures[name]   explanatory figures, chosen per project by `figures` in src/constants/caseStudies.js
import { wave } from '../src/constants/wave.js';
import { interview, posts, teams } from '../src/constants/home.js';

const range = (n) => Array.from({ length: n }, (_, i) => i);
const r = Math.round;
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const svg = (viewBox, body, align = 'xMidYMid slice') =>
    `<svg class="cs-art" viewBox="${viewBox}" preserveAspectRatio="${align}" aria-hidden="true">${body}</svg>`;

/* ---------- Hero art ---------- */

// A pitch to scale (10 units to the metre), with one passing move that ends in the goal.
function pitch() {
    const box = (x, w, h) => `<rect x="${x}" y="${170 - h / 2}" width="${w}" height="${h}"/>`;
    const lines = `<g class="line"><path d="M525-20V360M0-20V360M1050-20V360"/><circle cx="525" cy="170" r="91.5"/>${box(0, 165, 403)}${box(885, 165, 403)}${box(0, 55, 183)}${box(995, 55, 183)}${box(1050, 22, 73)}${box(-22, 22, 73)}<path d="M165 97a91.5 91.5 0 0 1 0 146M885 97a91.5 91.5 0 0 0 0 146"/></g>`;
    const home = [[300, 236], [472, 92], [676, 262], [812, 84], [930, 196]];
    const away = [[566, 150], [700, 120], [846, 240], [868, 150], [1030, 158]];
    const dots = `<g class="solid">${[[525, 170], [110, 170], [940, 170]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="3"/>`).join('')}${home.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="11"/>`).join('')}</g><g class="ring">${away.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="10"/>`).join('')}</g>`;
    const move = `<path class="move" pathLength="1" d="M300 236 472 92Q580 220 676 262T812 84Q890 110 930 196L1068 186"/>`;
    return svg('-20 0 1110 340', `${lines}${move}${dots}<circle class="ball" r="7"/>`, 'xMaxYMid slice');
}

// A recorded answer: the part already heard is darker.
function recording() {
    const d = wave(3.4, 150).map((h, i) => `M${i * 10 + 1} ${r(200 - h * 190)}h7v${r(h * 380)}h-7z`).join('');
    return svg('0 0 1500 400', `<path class="soft" d="${d}"/><path class="solid heard" d="${d}"/>`);
}

// Many voices stacked into one feed, each ridge hiding the ones behind it.
function ridges() {
    const rows = 13;
    return svg('0 0 1500 500', range(rows).map((k) => {
        const base = 165 + k * 27;
        const v = wave(k * 2.3 + 1, 76);
        const pts = v.map((h, i) => {
            const smooth = (h * 2 + (v[i - 1] ?? 0) + (v[i + 1] ?? 0)) / 4;
            const middle = Math.exp(-(((i - 38 - 9 * Math.sin(k * 1.7)) / 17) ** 2));
            return `${i * 20} ${r(base - smooth * middle * 160)}`;
        });
        return `<path class="ridge" d="M${pts.join('L')}"/>`;
    }).join(''), 'xMidYMin slice');
}

// A ploughed field seen from its edge: rows run to one point on the horizon.
function field() {
    const [vx, rows] = [980, 34];
    const x = (i) => vx + (i - rows * 0.56) * 210;
    const wedges = range(rows).filter((i) => i % 2 === 0).map((i) => `<path class="solid" d="M${vx + (i - 19) * 7} 70Q${r(vx + (i - 19) * 42)} 170 ${r(x(i))} 430H${r(x(i + 1))}Q${r(vx + (i - 18) * 42)} 170 ${vx + (i - 18) * 7} 70Z"/>`).join('');
    const hills = '<path class="hill" d="M0 72V46Q180 10 400 40T820 34T1180 40T1500 18V72Z"/>';
    return svg('0 0 1500 400', `${hills}<path class="soft" d="M0 70H1500V400H0Z"/><g class="rows">${wedges}</g>`);
}

// Guilloche, the interlaced line work printed on banknotes to make them hard to copy.
function guilloche() {
    const line = (f) => `<path class="thread" d="M${range(101).map((i) => `${i * 15} ${r(f(i / 100))}`).join('L')}"/>`;
    const band = range(13).map((k) => line((t) => 200 + Math.sin(t * Math.PI * 7 + k * 0.24) * (70 + 90 * Math.sin(t * Math.PI * 2 + k * 0.1) ** 2)));
    const back = range(13).map((k) => line((t) => 200 - Math.sin(t * Math.PI * 7 + k * 0.24) * (70 + 90 * Math.cos(t * Math.PI * 2 + k * 0.1) ** 2)));
    return svg('0 0 1500 400', `<g class="weft">${band.join('')}</g><g class="warp">${back.join('')}</g>`);
}

const art = { scorehub: pitch, 'oner-education': recording, 'leklok-backend': ridges, farm2fork: field, 'banking-system': guilloche };
export const heroArt = (slug) => art[slug]?.() ?? '';

/* ---------- Figures ---------- */

const figure = (title, body, note) => `<h2>${title}</h2>${body}${note ? `<p class="note">${note}</p>` : ''}`;

// ScoreHub: when each call in a stack is settled during one match.
function match() {
    const goals = [[11, teams.home], [20, teams.away], [67, teams.home]];
    const calls = [
        ['Both teams score', 5, 20, 'Settled by the second goal'],
        ['Over 2.5 goals', 8, 67, 'Settled by the third goal'],
        [`${teams.home} to win`, 10, 90, 'Open until the final whistle'],
    ];
    const pos = (m) => `${((m / 90) * 100).toFixed(2)}%`;
    return figure(
        'Three calls, one match',
        `<div class="mt">
<div class="mt-goals">${goals.map(([m, team], i) => `<p style="left:${pos(m)};--m:${(m / 90).toFixed(3)}"><strong>${goals.slice(0, i + 1).filter((g) => g[1] === teams.home).length}–${goals.slice(0, i + 1).filter((g) => g[1] === teams.away).length}</strong><span>${m}′ ${team}</span></p>`).join('')}</div>
<ol>${calls.map(([name, pts, m, why]) => `<li style="--m:${(m / 90).toFixed(3)}"><p><strong>${name}</strong><span>${pts} points</span></p><div class="mt-track"><i style="width:${pos(m)}"></i></div><p class="mt-why">${why}</p></li>`).join('')}</ol>
<p class="cs-sum"><span>5 + 8 + 10 = 23</span><span>All three right adds half again</span><strong>35 points</strong></p>
</div>`,
        'An invented match, scored with ScoreHub’s published rules. One wrong call would have cost 18 points instead.',
    );
}

// ScoreHub: the same word in the app's ten languages.
function languages() {
    const words = [['en', 'Goal', 'English'], ['es', 'Gol', 'Spanish'], ['de', 'Tor', 'German'], ['fr', 'But', 'French'], ['ar', 'هدف', 'Arabic'], ['pt', 'Golo', 'Portuguese'], ['bg', 'Гол', 'Bulgarian'], ['it', 'Gol', 'Italian'], ['tr', 'Gol', 'Turkish'], ['hr', 'Gol', 'Croatian']];
    return figure('One game in ten languages', `<ul class="ln">${words.map(([code, w, name]) => `<li><strong lang="${code}"${code === 'ar' ? ' dir="rtl"' : ''}>${w}</strong><span>${name}</span></li>`).join('')}</ul>`);
}

// Oner Education: one answer, shown in the form it takes at each step.
function answer() {
    const steps = [
        ['Record', 'The app records the spoken answer', `<div class="an-wave" aria-hidden="true">${wave(3.4, 110).map((h) => `<i style="height:${r(h * 100)}%"></i>`).join('')}</div>`],
        ['Transcribe', 'Whisper turns speech into text', `<p class="an-text">${interview.answer.split(' ').map((w, i, all) => `<span style="--i:${(i / all.length).toFixed(3)}">${esc(w)}</span>`).join(' ')}</p>`],
        ['Grade', 'GPT-4o scores the answer', `<dl class="an-scores">${interview.scores.map(([k, v]) => `<div><dt>${k}</dt><dd><i style="--v:${v / 10}"></i><b>${v}<span> / 10</span></b></dd></div>`).join('')}</dl>`],
        ['Report', 'The student gets one clear next step', `<p class="an-advice">${esc(interview.advice)}</p>`],
    ];
    return figure('One answer, four steps', `<ol class="an">${steps.map(([name, sub, body]) => `<li><div><h3>${name}</h3><p>${sub}</p></div>${body}</li>`).join('')}</ol>`, 'The answer, scores and advice are samples written for this page.');
}

// Leklok: how weighted signals add up to an order.
function ranking() {
    const signals = [['fresh', 'Newest', 70], ['liked', 'Most liked', 40], ['close', 'People you follow', 20]];
    const total = signals.reduce((s, [, , w]) => s + w, 0);
    const rows = posts
        .map((p) => ({ ...p, parts: signals.map(([k, , w]) => (p[k] * w * 100) / total) }))
        .map((p) => ({ ...p, score: p.parts.reduce((a, b) => a + b, 0) }))
        .sort((a, b) => b.score - a.score);
    return figure(
        'Why a post comes first',
        `<ul class="wr-key">${signals.map(([k, name, w]) => `<li data-k="${k}">${name}, weight ${w}</li>`).join('')}</ul>
<ol class="wr">${rows.map((p) => `<li><p><strong>${p.title}</strong><span>${p.by}, ${p.len}</span></p><div class="wr-bar">${p.parts.map((v, i) => `<i data-k="${signals[i][0]}" style="width:${v.toFixed(1)}%"></i>`).join('')}</div><b>${r(p.score)}</b></li>`).join('')}</ol>`,
        'A simplified model with invented posts. The production weights stay with Leklok.',
    );
}

// Farm2Fork: the grade is suggested by the model and decided by the farmer.
function grading() {
    return figure(
        'The model suggests, the farmer decides',
        `<ol class="gr">${['A', 'B', 'C', 'D'].map((g) => `<li${g === 'B' ? ' data-on' : ''}><strong>${g}</strong>${g === 'B' ? '<span>Suggested from the photo</span>' : ''}</li>`).join('')}</ol>
<ol class="gr-steps"><li><strong>Photo</strong><span>Wheat, rice, mango or maize</span></li><li><strong>Suggestion</strong><span>EfficientNet-B0 proposes a grade</span></li><li><strong>Decision</strong><span>The farmer confirms it</span></li><li><strong>Price range</strong><span>Estimated by rules, in PKR per unit</span></li></ol>`,
        'The highlighted grade is an example.',
    );
}

// HBL: the checks in the order the API runs them (backend/src/app.js and middleware/auth.js).
function gates() {
    const checks = [
        ['Known origin', 'Browsers may call the API only from the project’s own apps', 'Blocked'],
        ['Rate limit', '100 requests in 15 minutes by default', '429'],
        ['Valid token', 'The JWT signature and expiry are checked', '401'],
        ['Not revoked', 'Redis keeps a list of signed-out tokens', '401'],
        ['Active account', 'The user still exists and is not deactivated', '401'],
        ['Right role', 'Customer, employee, manager or admin', '403'],
    ];
    return figure('What a request has to pass', `<ol class="gt">${checks.map(([name, text, code]) => `<li><strong>${name}</strong><span>${text}</span><b><span class="sr">Otherwise: </span>${code}</b></li>`).join('')}</ol><p class="cs-sum"><span>All six passed</span><strong>The request reaches the bank</strong></p>`);
}

// Any project: who talks to whom, top to bottom. rows: [[{ label, sub, wide? }]]
export const layers = ({ title, rows }) =>
    figure(esc(title), `<div class="ly">${rows.map((row) => `<ul style="grid-template-columns:${row.map((c) => `minmax(0,${c.wide ?? 1}fr)`).join(' ')}">${row.map((c) => `<li><strong>${esc(c.label)}</strong><span>${esc(c.sub)}</span></li>`).join('')}</ul>`).join('')}</div>`);

export const figures = { match, languages, answer, ranking, grading, gates };
