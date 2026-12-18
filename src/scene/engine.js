// The latent-space stage: one fixed WebGL canvas behind the page. A single field of
// particles morphs between target shapes on the GPU: the page tells it which two sections
// are on screen and how far the scroll has gone between them.
import {
    AdditiveBlending, BufferAttribute, BufferGeometry, Color, Group, PerspectiveCamera, Points,
    Scene, ShaderMaterial, Vector2, Vector3, WebGLRenderer,
} from 'three';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';
import * as S from './shapes';

const VERT = /* glsl */ `
attribute vec3 aFrom;
attribute vec3 aTo;
attribute vec3 aColFrom;
attribute vec3 aColTo;
attribute vec3 aFlowFrom;
attribute vec3 aFlowTo;
attribute float aPartFrom;
attribute float aPartTo;
attribute float aRand;
uniform float uMorph, uTime, uSwirl, uSize, uScale, uFocus, uFocusMix, uFlow, uDim, uIdle, uGain;
uniform vec2 uMouse;
uniform float uRepel, uAspect;
varying vec3 vColor;
varying float vFade;

float ease(float t) { return t < 0.5 ? 4.0 * t * t * t : 1.0 - pow(-2.0 * t + 2.0, 3.0) / 2.0; }

void main() {
    // Each point leaves a little later than the one before, so a morph reads as flow.
    float m = ease(clamp(uMorph * 1.35 - aRand * 0.35, 0.0, 1.0));
    vec3 from = aFrom;
    if (uSwirl > 0.0) {
        float r = length(from.xy);
        float a = uSwirl * (uTime * 0.9 + 1.4 / (0.35 + r));
        float c = cos(a), s = sin(a);
        from.xy = mat2(c, -s, s, c) * from.xy * (0.72 + 0.28 * (1.0 - uSwirl));
    }
    vec3 p = mix(from, aTo, m);
    // Travel on a curve, not a straight line.
    vec3 bend = vec3(sin(aRand * 41.0), cos(aRand * 23.0), sin(aRand * 13.0));
    p += bend * sin(m * 3.14159) * 0.45;
    // Streaming points move along their segment, over and over.
    vec3 flow = mix(aFlowFrom, aFlowTo, m);
    p += flow * (fract(uTime * 0.22 * uFlow + aRand * 7.31) - 0.5) * step(0.001, uFlow);
    // A slow idle drift keeps the field alive.
    p += uIdle * 0.025 * vec3(sin(uTime * 0.6 + aRand * 30.0), cos(uTime * 0.5 + aRand * 17.0), sin(uTime * 0.4 + aRand * 9.0));

    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    gl_Position = projectionMatrix * mv;

    // Part out of the way of the cursor (in screen space).
    vec2 ndc = gl_Position.xy / gl_Position.w;
    vec2 d = (ndc - uMouse) * vec2(uAspect, 1.0);
    float dl = length(d);
    float push = smoothstep(uRepel, 0.0, dl) * uRepel * 0.3;
    ndc += (dl > 0.0001 ? d / dl : vec2(0.0)) / vec2(uAspect, 1.0) * push;
    gl_Position.xy = ndc * gl_Position.w;

    float part = uMorph > 0.5 ? aPartTo : aPartFrom;
    float hit = abs(part - uFocus) < 0.5 ? 1.0 : 0.0;
    float bright = mix(1.0, mix(0.35, 1.6, hit), uFocusMix);

    vColor = mix(aColFrom, aColTo, m) * bright * uDim * uGain;
    vFade = 1.0;
    gl_PointSize = max(1.5, uSize * uScale * (0.65 + aRand * 0.8) * (0.85 + hit * uFocusMix * 0.35) / -mv.z);
}
`;

const FRAG = /* glsl */ `
varying vec3 vColor;
varying float vFade;
void main() {
    float d = length(gl_PointCoord - 0.5);
    float a = smoothstep(0.5, 0.0, d);
    gl_FragColor = vec4(vColor, a * (0.35 + 0.65 * a) * vFade);
}
`;

// Where the camera sits for each scene, and how far right of centre the scene is drawn
// on wide screens (copy owns the left columns).
const SCENES = {
    hero: { cam: [0, 0, 6.2], shift: 0.07, lift: 0.15, liftNarrow: 0.27, shiftNarrow: -0.12, zNarrow: 2.05, tilt: 1 },
    about: { cam: [0.9, 0.2, 6.6], shift: 0.21, tilt: 0.3 },
    ai: { cam: [1.6, 0.8, 7.4], shift: 0.21, tilt: 0.3 },
    work: { cam: [0, 1.3, 5.2], shift: 0.2, dim: 0.75, tilt: 0.2 },
    experience: { cam: [0.2, 1.3, 6.2], shift: 0.17, lift: 0.08, tilt: 0.3 },
    credentials: { cam: [0, 4.3, 5.4], shift: 0.21, tilt: 0.25 },
    built: { cam: [0, 0.5, 6.6], shift: 0, tilt: 0.2 },
    contact: { cam: [0, 0, 3.4], shift: 0, lift: 0.24, tilt: 0.4 },
};

const smooth = (t) => (t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t));
const easeIO = (t) => (t <= 0 ? 0 : t >= 1 ? 1 : t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

export function supportsWebGL() {
    try {
        const c = document.createElement('canvas');
        return !!(window.WebGLRenderingContext && (c.getContext('webgl2') || c.getContext('webgl')));
    } catch {
        return false;
    }
}

export function createStage(canvas, { order, groups, reduced = false, onHover, onIntro } = {}) {
    const w0 = window.innerWidth;
    const lowPower = (navigator.hardwareConcurrency || 8) <= 4 || navigator.connection?.saveData === true;
    const params = new URLSearchParams(window.location.search);
    const forced = params.get('stage');
    const keepBloom = params.get('bloom') === 'on';
    const tier = ['desktop', 'tablet', 'phone', 'low'].includes(forced) ? forced : lowPower ? 'low' : w0 >= 1024 ? 'desktop' : w0 >= 640 ? 'tablet' : 'phone';
    const N = { desktop: 6000, tablet: 4000, phone: 2500, low: 1500 }[tier];
    const dpr = Math.min(window.devicePixelRatio || 1, tier === 'desktop' ? 2 : 1.5);
    let bloomOn = tier === 'desktop' || tier === 'tablet';

    const renderer = new WebGLRenderer({ canvas, antialias: false, alpha: true, powerPreference: 'high-performance' });
    renderer.setPixelRatio(dpr);
    renderer.setClearColor(new Color(0x07090d), 0);
    const scene = new Scene();
    const camera = new PerspectiveCamera(45, 1, 0.05, 60);
    camera.position.set(0, 0, 6.2);

    // ---- shapes --------------------------------------------------------------------
    const narrow = window.innerWidth / window.innerHeight < 0.9;
    const shapes = {
        noise: S.noise(N),
        name: S.name(N, { narrow }),
        hero: S.clusters(N, groups),
        about: S.network(N),
        ai: S.rag(N),
        work: S.tube(N),
        experience: S.git(N),
        credentials: S.voronoi(N),
        built: S.gallery(N),
        contact: S.converge(N),
    };

    const geo = new BufferGeometry();
    const attr = (name, size) => {
        const a = new BufferAttribute(new Float32Array(N * size), size);
        geo.setAttribute(name, a);
        return a;
    };
    const A = {
        from: attr('aFrom', 3), to: attr('aTo', 3),
        colFrom: attr('aColFrom', 3), colTo: attr('aColTo', 3),
        flowFrom: attr('aFlowFrom', 3), flowTo: attr('aFlowTo', 3),
        partFrom: attr('aPartFrom', 1), partTo: attr('aPartTo', 1),
    };
    geo.setAttribute('position', new BufferAttribute(new Float32Array(N * 3), 3));
    const rand = new Float32Array(N);
    for (let i = 0; i < N; i += 1) rand[i] = ((i * 2654435761) % 4294967296) / 4294967296;
    geo.setAttribute('aRand', new BufferAttribute(rand, 1));

    const U = {
        uMorph: { value: 0 }, uTime: { value: 0 }, uSwirl: { value: 0 },
        uSize: { value: 0.03 }, uScale: { value: 1 },
        uFocus: { value: -1 }, uFocusMix: { value: 0 },
        uFlow: { value: reduced ? 0 : 1 }, uGain: { value: 1.45 }, uDim: { value: 1 }, uIdle: { value: reduced ? 0 : 1 },
        uMouse: { value: new Vector2(9, 9) }, uRepel: { value: 0.2 }, uAspect: { value: 1 },
    };
    const mat = new ShaderMaterial({
        vertexShader: VERT, fragmentShader: FRAG, uniforms: U,
        transparent: true, depthWrite: false, depthTest: false, blending: AdditiveBlending,
    });
    const points = new Points(geo, mat);
    points.frustumCulled = false;
    const group = new Group();
    group.add(points);
    scene.add(group);

    let pairKey = '';
    function setPair(a, b) {
        const key = `${a}|${b}`;
        if (key === pairKey) return;
        pairKey = key;
        const x = shapes[a];
        const y = shapes[b];
        A.from.array.set(x.pos); A.to.array.set(y.pos);
        A.colFrom.array.set(x.col); A.colTo.array.set(y.col);
        A.flowFrom.array.set(x.flow); A.flowTo.array.set(y.flow);
        A.partFrom.array.set(x.part); A.partTo.array.set(y.part);
        Object.values(A).forEach((at) => { at.needsUpdate = true; });
    }

    // ---- post ----------------------------------------------------------------------
    let composer = null;
    let bloom = null;
    function buildComposer() {
        composer = new EffectComposer(renderer);
        composer.addPass(new RenderPass(scene, camera));
        bloom = new UnrealBloomPass(new Vector2(256, 256), 0.5, 0.55, 0.3);
        composer.addPass(bloom);
        composer.addPass(new OutputPass());
    }
    if (bloomOn) buildComposer();

    // ---- size ----------------------------------------------------------------------
    let W = 1;
    let H = 1;
    let shift = 0;
    let lift = 0;
    function resize() {
        W = window.innerWidth;
        H = window.innerHeight;
        renderer.setSize(W, H, false);
        camera.aspect = W / H;
        camera.updateProjectionMatrix();
        U.uAspect.value = W / H;
        U.uRepel.value = 90 / (H / 2);
        U.uScale.value = (H * dpr / 2) / Math.tan((camera.fov * Math.PI) / 360);
        if (composer) {
            composer.setPixelRatio(dpr);
            composer.setSize(W, H);
            bloom.resolution.set(W / 2, H / 2);
        }
    }
    resize();
    window.addEventListener('resize', resize);

    // ---- input from the page -----------------------------------------------------------
    const wide = () => W / H > 1.15 && W >= 900;
    const state = {
        pair: [0, 1], morph: 0,
        pointer: new Vector2(0, 0), pointerSmooth: new Vector2(0, 0), pointerIn: false,
        focus: {}, focusId: -1, focusMix: 0,
        introT: reduced ? 99 : 0, introDone: reduced,
        hover: -1, orbit: 0, step: 0,
    };
    const onMove = (e) => {
        state.pointer.set((e.clientX / W) * 2 - 1, -(e.clientY / H) * 2 + 1);
        state.pointerIn = true;
    };
    const onLeave = () => { state.pointerIn = false; };
    if (!reduced) {
        window.addEventListener('pointermove', onMove, { passive: true });
        document.addEventListener('pointerleave', onLeave);
    }

    // ---- loop ------------------------------------------------------------------------
    const tmpCam = new Vector3();
    const camFrom = new Vector3();
    const camTo = new Vector3();
    const v = new Vector3();
    let last = performance.now();
    let raf = 0;
    let running = true;
    let slow = 0;

    function sceneCam(key, out) {
        const c = SCENES[key].cam;
        out.set(c[0], c[1], c[2]);
        if (key === 'work') {
            const sx = S.TUBE.from + 0.5 + state.step * ((S.TUBE.to - S.TUBE.from - 1) / (S.TUBE.stages - 1));
            out.x = sx * 0.55;
        }
        if (!wide()) out.z *= W / H < 0.7 ? SCENES[key].zNarrow || 1.55 : 1.2;
        return out;
    }

    function frame(now) {
        raf = requestAnimationFrame(frame);
        if (!running) return;
        const dt = Math.min(0.05, (now - last) / 1000);
        last = now;
        U.uTime.value += dt;
        window.__stageFps = 0.9 * (window.__stageFps || 60) + 0.1 / Math.max(dt, 1e-3);

        // Drop bloom if the device can't keep up.
        if (composer && !keepBloom && dt > 1 / 38) { slow += dt; if (slow > 2) { composer = null; bloomOn = false; } } else slow = Math.max(0, slow - dt * 0.5);

        const [fi, ti] = state.pair;
        let a = order[fi];
        let b = order[ti];
        let m = state.morph;
        if (reduced) m = m > 0.5 ? 1 : 0;

        // The intro plays over the hero until the visitor scrolls.
        U.uSwirl.value = 0;
        if (!state.introDone) {
            if (fi !== 0 || m > 0.02) {
                state.introDone = true;
                onIntro?.(99);
            } else {
                state.introT += dt;
                const t = state.introT;
                onIntro?.(t);
                if (t < 2.2) {
                    a = 'noise'; b = 'name';
                    m = easeIO((t - 0.7) / 1.5);
                    U.uSwirl.value = 1 - smooth(t / 2.2);
                } else {
                    a = 'name'; b = 'hero';
                    m = easeIO((t - 3.4) / 1.6);
                }
                if (t > 5.2) { state.introDone = true; onIntro?.(99); }
            }
        }
        setPair(a, b);
        U.uMorph.value = m;

        // Camera between the two scenes' positions.
        const ka = SCENES[a] ? a : 'hero';
        const kb = SCENES[b] ? b : 'hero';
        sceneCam(ka, camFrom);
        sceneCam(kb, camTo);
        const cm = easeIO(m);
        tmpCam.lerpVectors(camFrom, camTo, cm);
        camera.position.lerp(tmpCam, reduced ? 1 : 0.12);
        camera.lookAt(0, 0, 0);
        const shiftOf = (k) => (wide() ? SCENES[k].shift : SCENES[k].shiftNarrow || 0);
        const targetShift = shiftOf(ka) + (shiftOf(kb) - shiftOf(ka)) * cm;
        shift += (targetShift - shift) * 0.12;
        const liftOf = (k) => (wide() ? SCENES[k].lift || 0 : SCENES[k].liftNarrow ?? (SCENES[k].lift || 0) * 1.3);
        const targetLift = liftOf(ka) * (1 - cm) + liftOf(kb) * cm;
        lift += (targetLift - lift) * 0.12;
        camera.setViewOffset(W, H, -shift * W, lift * H, W, H);

        // Mouse tilt and the gallery's slow orbit.
        state.pointerSmooth.lerp(state.pointerIn ? state.pointer : v.set(0, 0, 0), 0.06);
        const tilt = SCENES[ka].tilt + (SCENES[kb].tilt - SCENES[ka].tilt) * cm;
        const hero = ka === 'hero' ? 1 - cm : kb === 'hero' ? cm : 0;
        state.orbit += dt * ((Math.PI * 2) / 60);
        const builtW = (ka === 'built' ? 1 - cm : 0) + (kb === 'built' ? cm : 0);
        group.rotation.y = reduced ? 0 : state.pointerSmooth.x * 0.55 * tilt + Math.sin(U.uTime.value * 0.18) * 0.25 * hero + state.orbit * builtW;
        group.rotation.x = reduced ? 0 : -state.pointerSmooth.y * 0.2 * tilt;
        U.uMouse.value.copy(state.pointerIn && !reduced ? state.pointer : v.set(9, 9, 0));

        // Phones: the scene sits behind the copy, so dim it outside the hero.
        const dimBack = wide() ? 0.9 : 0.5;
        const sceneDim = (SCENES[ka].dim ?? 1) * (1 - cm) + (SCENES[kb].dim ?? 1) * cm;
        U.uDim.value = (hero + (1 - hero) * dimBack) * sceneDim;

        // Hover a cluster in the hero.
        let hover = -1;
        if (hero > 0.8 && state.introDone && state.pointerIn && !reduced) {
            let best = 140;
            S.CLUSTERS.forEach((c, i) => {
                v.set(c.at[0], c.at[1], c.at[2]);
                group.localToWorld(v);
                v.project(camera);
                const px = (v.x + 1) / 2 * W;
                const py = (1 - v.y) / 2 * H;
                const mx = (state.pointer.x + 1) / 2 * W;
                const my = (1 - state.pointer.y) / 2 * H;
                const d = Math.hypot(px - mx, py - my);
                if (d < best) { best = d; hover = i; }
            });
        }
        if (hover !== state.hover) {
            state.hover = hover;
            onHover?.(hover);
        }

        // Focus: a hovered cluster, or whatever the page has highlighted in this scene.
        const dominant = m > 0.5 ? b : a;
        const want = dominant === 'hero' ? state.hover : (state.focus[dominant] ?? -1);
        if (want >= 0) state.focusId = want;
        state.focusMix += ((want >= 0 ? 1 : 0) - state.focusMix) * (reduced ? 1 : 0.12);
        U.uFocus.value = state.focusId;
        U.uFocusMix.value = state.focusMix;

        if (bloom) bloom.strength = 0.45 + ((ka === 'contact' ? 1 - cm : 0) + (kb === 'contact' ? cm : 0)) * 0.45;
        U.uGain.value = composer && bloomOn ? 1.0 : 1.45;
        if (composer && bloomOn) composer.render(dt);
        else renderer.render(scene, camera);
    }
    raf = requestAnimationFrame(frame);

    const onVis = () => {
        running = !document.hidden;
        last = performance.now();
    };
    document.addEventListener('visibilitychange', onVis);

    return {
        tier,
        // fi → ti with morph in 0..1
        setScroll(fi, ti, morph) {
            state.pair = [fi, ti];
            state.morph = morph;
        },
        setFocus(key, id) { state.focus[key] = id; },
        setStep(i) { state.step = i; },
        projectCluster(i) {
            const c = S.CLUSTERS[i];
            v.set(c.at[0], c.at[1], c.at[2]);
            group.localToWorld(v);
            v.project(camera);
            return { x: (v.x + 1) / 2 * W, y: (1 - v.y) / 2 * H };
        },
        replay() {
            state.introT = 0;
            state.introDone = false;
            pairKey = '';
        },
        dispose() {
            cancelAnimationFrame(raf);
            window.removeEventListener('resize', resize);
            window.removeEventListener('pointermove', onMove);
            document.removeEventListener('pointerleave', onLeave);
            document.removeEventListener('visibilitychange', onVis);
            geo.dispose();
            mat.dispose();
            renderer.dispose();
        },
    };
}
