// The JA monogram as six machined parts. One 2D outline per part (y up), shared by the
// 3D scene, the flat SVG fallback and the case-study header. Each part stands for one area of the work.
const arc = (cx, cy, r, from, to, steps = 40) =>
    Array.from({ length: steps + 1 }, (_, i) => {
        const a = from + ((to - from) * i) / steps;
        return [cx + Math.cos(a) * r, cy + Math.sin(a) * r];
    });

const mirror = (pts, axis) => pts.map(([x, y]) => [2 * axis - x, y]).reverse();

const legLeft = [[-0.2, -2], [0.8, -2], [1.57, 0.37], [1.57, 2], [1.1, 2]];

export const parts = [
    // J crossbar, cut parallel to the A so the letters interlock
    { id: 'web', outline: [[-2.15, 1.3], [0.64, 1.3], [0.87, 2], [-2.15, 2]] },
    // J stem
    { id: 'mobile', outline: [[-1.35, -0.72], [-0.45, -0.72], [-0.45, 1.24], [-1.35, 1.24]] },
    // J hook
    { id: 'data', outline: [...arc(-1.7, -0.78, 1.25, Math.PI, 2 * Math.PI), ...arc(-1.7, -0.78, 0.35, 2 * Math.PI, Math.PI)] },
    { id: 'backend', outline: legLeft },
    { id: 'delivery', outline: mirror(legLeft, 1.6) },
    // A crossbar, the gold part
    { id: 'ai', gold: true, outline: [[1.16, -1.08], [2.04, -1.08], [1.83, -0.42], [1.37, -0.42]] },
];

// Visual centre of the whole mark, so it rotates around itself
export const CENTER = [0.225, 0];

export const toPath = (outline) =>
    `M${outline.map(([x, y]) => `${x.toFixed(3)} ${(-y).toFixed(3)}`).join('L')}Z`;
