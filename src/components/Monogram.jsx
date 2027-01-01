import { useMemo, useRef } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Environment, Lightformer } from '@react-three/drei';
import { Color, Euler, ExtrudeGeometry, MathUtils, Quaternion, Shape, Vector3 } from 'three';
import { CENTER, parts } from '../constants/monogram';

const TITANIUM = new Color('#b4b5b8');
const GOLD = new Color('#d0a14f');
const STEEL = new Color('#63646a'); // parts waiting their turn in the skills section
const DEPTH = 0.85;
const { clamp, damp, lerp, smoothstep } = MathUtils;

// Where each part travels when the hero comes apart: outward, leaving the middle clear for text.
const BURST = {
    web: { p: [-2.2, 1.5, 1.2], r: [0.5, 0.5, 0.35] },
    mobile: { p: [-3.3, 0.2, 2], r: [0.3, 1, -0.3] },
    data: { p: [-2.6, -1.5, 0.5], r: [-0.6, 0.4, 0.5] },
    backend: { p: [1.3, 3.5, -1.5], r: [0.4, -0.6, 1.25] },
    delivery: { p: [3, 0.9, 1.6], r: [-0.3, -0.9, -0.4] },
    ai: { p: [1.2, -1.6, 2.6], r: [0.8, 0.6, 0.5] },
};
// Portrait screens: final positions above and below the sentence instead of around it.
const BURST_TALL = { web: [-1.6, 6.3], backend: [2, 7], mobile: [-2.2, 3.9], data: [-2, -3.7], delivery: [2, -4.9], ai: [-0.9, -6.6] };
// Skills: the chosen part flies this far toward the camera and grows to this height.
const CAMERA = 16;
const NEAR = 5;
const CHOSEN = 4.4;
const spot = new Vector3();
const spin = new Quaternion();
const tilt = new Euler();

// Flat plates mirror a single point of the studio and look like paper. Bowing the normals very
// slightly across each part, as real machined faces do, lets the light roll over them.
const bow = (shader) => {
    shader.vertexShader = shader.vertexShader
        .replace('#include <common>', '#include <common>\nvarying vec3 vBow;')
        .replace('#include <beginnormal_vertex>', '#include <beginnormal_vertex>\nvBow = normalMatrix * position;');
    shader.fragmentShader = shader.fragmentShader
        .replace('#include <common>', '#include <common>\nvarying vec3 vBow;')
        .replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\nnormal = normalize(normal + vBow * 0.2);');
};

// The entrance: starts exactly on the drawn outline (same place, same size, no depth), then each part
// gains thickness in turn while the whole mark eases into its pose.
const INTRO = { length: 1.9, settle: 1.7, stagger: 0.09, rise: 1 };
const easeOut = (t) => 1 - (1 - clamp(t, 0, 1)) ** 4;
const easeInOut = (t) => smoothstep(t, 0, 1);

/** Where the SVG outline sits, in scene units. Its viewBox is 6.45 wide and centred on the mark. */
function readOutline({ size, viewport }) {
    const r = document.querySelector('.hero-first .hero-flat')?.getBoundingClientRect();
    if (!r?.width) return null;
    const unit = viewport.width / size.width;
    return {
        x: (r.left + r.width / 2 - size.width / 2) * unit,
        y: (size.height / 2 - r.top - r.height / 2) * unit,
        scale: (r.width / 6.45) * unit,
    };
}

function buildParts() {
    return parts.map((part) => {
        const shape = new Shape();
        part.outline.forEach(([x, y], i) => (i ? shape.lineTo(x, y) : shape.moveTo(x, y)));
        const geometry = new ExtrudeGeometry(shape, {
            depth: DEPTH,
            bevelEnabled: true,
            bevelThickness: 0.08,
            bevelSize: 0.06,
            bevelOffset: -0.06,
            bevelSegments: 4,
        });
        geometry.computeBoundingBox();
        const c = geometry.boundingBox.getCenter(geometry.boundingBox.min.clone());
        geometry.translate(-c.x, -c.y, -c.z);
        const box = geometry.boundingBox;
        const grow = Math.min(2.8, CHOSEN / Math.max(box.max.x - box.min.x, box.max.y - box.min.y));
        return { ...part, geometry, grow, home: [c.x - CENTER[0], c.y - CENTER[1], 0] };
    });
}

/** Pose for whichever transparent section is on screen, derived from scroll position. */
function readPose(wide) {
    const vh = window.innerHeight;
    const rect = (id) => document.getElementById(id)?.getBoundingClientRect();
    const on = (r) => r && r.top < vh && r.bottom > 0;

    const hero = rect('top');
    if (on(hero)) {
        const t = clamp(-hero.top / (vh * 0.85), 0, 1);
        return { id: 'top', x: 0, y: lerp(wide ? 0.15 : 0.14, 0, t), size: wide ? 0.82 : 0.8, rx: 0.08, ry: -0.32 + t * 0.3, burst: smoothstep(t, 0.05, 1) };
    }
    const systems = rect('skills');
    if (on(systems)) {
        // Whole at both ends, apart in between, turning all the way through.
        const t = clamp(-systems.top / (systems.height - vh), 0, 1);
        const apart = smoothstep(t, 0.03, 0.13) * smoothstep(systems.bottom / vh, 0.4, 0.95);
        return { id: 'skills', x: wide ? 0.23 : 0, y: wide ? 0 : 0.25, size: wide ? 0.74 : 0.56, rx: 0.12, ry: lerp(-0.75, 0.55, t), burst: apart * 0.42 };
    }
    const contact = rect('contact');
    if (on(contact)) {
        const t = clamp((vh - contact.top) / vh, 0, 1);
        return { id: 'contact', x: 0, y: wide ? 0.17 : 0.14, size: wide ? 0.78 : 0.8, rx: 0.08, ry: lerp(-1.4, -0.3, t), burst: 1 - smoothstep(t, 0.2, 0.98) };
    }
    return null;
}

function Mark({ activeRef, still, revealed, onReady }) {
    const group = useRef(null);
    const meshes = useRef([]);
    const pose = useRef(null);
    const built = useMemo(buildParts, []);
    const { viewport, size } = useThree();
    const frames = useRef(0);
    const turn = useRef({ x: 0, y: 0 });
    const intro = useRef({ t: 0, from: null });

    useFrame(({ pointer, clock }, rawDelta) => {
        const delta = Math.min(rawDelta, 0.05);
        const wide = window.innerWidth >= 900;
        const target = readPose(wide);
        if (!target || !group.current) return;

        // Hidden for the first frames, while shaders compile and the studio lighting is baked.
        frames.current += 1;
        const it = intro.current;
        if (frames.current === 4) onReady();
        const scrolled = target.burst > 0.02;
        if (revealed) it.t += delta * (scrolled ? 4 : 1); // scrolling hurries it along
        if (still || target.id !== 'top' || (scrolled && !revealed)) it.t = INTRO.length;
        if (it.t < INTRO.length) it.from = readOutline({ size, viewport });
        else it.from = null;
        const settle = it.from ? easeInOut(it.t / INTRO.settle) : 1;
        // Sections are separated by opaque ones, so a change of scene happens unseen: cut, don't tween.
        const cut = still || pose.current?.id !== target.id;
        const go = (from, to, speed = 7) => (cut ? to : damp(from, to, speed, delta));
        const p = pose.current ?? target;
        const next = { id: target.id };
        for (const k of ['x', 'y', 'size', 'rx', 'ry', 'burst']) next[k] = go(p[k], target[k]);
        pose.current = next;

        const fit = Math.min(1, viewport.width / 6.6);
        const g = group.current;
        const from = it.from ?? { x: 0, y: 0, scale: 1 };
        g.position.set(lerp(from.x, next.x * viewport.width, settle), lerp(from.y, next.y * viewport.height, settle), 0);
        g.scale.setScalar(lerp(from.scale, next.size * fit, settle));
        const time = still ? 0 : clock.elapsedTime;
        const px = still ? 0 : pointer.x;
        const py = still ? 0 : pointer.y;
        turn.current.x = go(turn.current.x, next.rx - py * 0.14 + Math.sin(time * 0.5) * 0.02, 4);
        turn.current.y = go(turn.current.y, next.ry + px * 0.35 + Math.sin(time * 0.35) * 0.05, 4);
        g.rotation.set(turn.current.x * settle, turn.current.y * settle, 0);

        const inSkills = target.id === 'skills';
        const around = wide || inSkills;
        // In front of the mark, at the same place on screen, whatever the mark's own rotation
        const depth = (CAMERA - NEAR) / CAMERA;
        spot.set(g.position.x * depth, g.position.y * depth, NEAR).sub(g.position).divideScalar(g.scale.x).applyQuaternion(spin.copy(g.quaternion).invert());
        built.forEach((part, i) => {
            const m = meshes.current[i];
            const b = BURST[part.id];
            const chosen = inSkills && activeRef.current === part.id;
            m.userData.lift = go(m.userData.lift ?? 0, chosen ? 1 : 0, 5);
            const lift = inSkills ? smoothstep(m.userData.lift, 0, 1) : 0;
            m.position.set(
                lerp(part.home[0], around ? part.home[0] + b.p[0] : BURST_TALL[part.id][0], next.burst),
                lerp(part.home[1], around ? part.home[1] + b.p[1] : BURST_TALL[part.id][1], next.burst),
                (around ? b.p[2] : 0) * next.burst,
            ).lerp(spot, lift);
            m.rotation.set(b.r[0] * next.burst, b.r[1] * next.burst, b.r[2] * next.burst);
            m.scale.setScalar(lerp(1, part.grow, lift));
            m.scale.z *= Math.max(0.01, easeOut((it.t - 0.15 - i * INTRO.stagger) / INTRO.rise));
            if (lift) m.quaternion.slerp(spin.setFromEuler(tilt.set(0.25, 0.75 + Math.sin(time * 0.6) * 0.3, 0.1)), lift);
            const colour = inSkills ? (chosen ? GOLD : activeRef.current ? STEEL : TITANIUM) : part.gold ? GOLD : TITANIUM;
            m.material.color.lerp(colour, cut ? 1 : 1 - Math.exp(-9 * delta));
        });
    });

    return (
        <group ref={group}>
            {built.map((part, i) => (
                <mesh key={part.id} geometry={part.geometry} ref={(el) => { meshes.current[i] = el; }}>
                    <meshStandardMaterial color={part.gold ? GOLD : TITANIUM} metalness={1} roughness={0.24} envMapIntensity={1.2} onBeforeCompile={bow} />
                </mesh>
            ))}
        </group>
    );
}

export default function Monogram({ activeRef, running, still, revealed, onReady }) {
    return (
        <Canvas
            frameloop={running ? 'always' : 'never'}
            dpr={[1, 1.75]}
            gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
            camera={{ position: [0, 0, CAMERA], fov: 28, near: 1, far: 40 }}
            eventSource={document.documentElement}
            eventPrefix="client"
        >
            <Mark activeRef={activeRef} still={still} revealed={revealed} onReady={onReady} />
            {/* Studio: long softboxes with dark gaps between them, which is what makes metal read as metal */}
            <Environment resolution={512} frames={1}>
                <color attach="background" args={['#6b6b6e']} />
                <Lightformer form="rect" intensity={3.2} position={[0, 6, 2]} rotation-x={Math.PI / 2} scale={[14, 5, 1]} />
                <Lightformer form="rect" intensity={2.6} position={[-7, 1, 3]} rotation-y={Math.PI / 2} scale={[9, 4, 1]} />
                <Lightformer form="rect" intensity={2} position={[7, 0, 4]} rotation-y={-Math.PI / 2} scale={[5, 7, 1]} />
                <Lightformer form="rect" intensity={2.2} position={[-3.4, 1, 8]} rotation-y={Math.PI} scale={[2, 12, 1]} />
                <Lightformer form="rect" color="#1b1b1d" intensity={1} position={[-1.2, 0, 8]} rotation-y={Math.PI} scale={[1.1, 14, 1]} />
                <Lightformer form="rect" intensity={1.5} position={[0.9, 1, 8]} rotation-y={Math.PI} scale={[1.8, 12, 1]} />
                <Lightformer form="rect" color="#222224" intensity={1} position={[3.2, 0, 8]} rotation-y={Math.PI} scale={[1.6, 14, 1]} />
                <Lightformer form="rect" intensity={2.4} position={[5.4, 0, 7]} rotation-y={Math.PI} scale={[1.2, 12, 1]} />
                <Lightformer form="rect" color="#e9b65f" intensity={1.6} position={[2, -6, 3]} rotation-x={-Math.PI / 2} scale={[9, 2.5, 1]} />
            </Environment>
        </Canvas>
    );
}
