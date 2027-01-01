// Interlaced line work, as printed on banknotes. Two sets of 13 SVG paths across a 1500 x 400 drawing.
const line = (f) => `M${Array.from({ length: 101 }, (_, i) => `${i * 15} ${Math.round(f(i / 100))}`).join('L')}`;
const set = (sign, swell) =>
    Array.from({ length: 13 }, (_, k) =>
        line((t) => 200 + sign * Math.sin(t * Math.PI * 7 + k * 0.24) * (70 + 90 * swell(t * Math.PI * 2 + k * 0.1) ** 2)),
    );

export const weft = set(1, Math.sin);
export const warp = set(-1, Math.cos);
