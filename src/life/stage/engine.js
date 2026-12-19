// The /life stage: a light-theme cousin of the main site's latent-space field. One cloud of
// points morphs between chapter shapes as you scroll, drifts when idle and parts around the
// cursor. Drawn with normal blending so it reads as ink and pastel on a pale page.
import { BufferAttribute, BufferGeometry, Color, NormalBlending, PerspectiveCamera, Points, Scene, ShaderMaterial, Vector2, Vector3, WebGLRenderer } from 'three';

const VERT = /* glsl */ `
attribute vec3 aFrom; attribute vec3 aTo; attribute vec3 aColFrom; attribute vec3 aColTo; attribute float aRand;
attribute float aPartFrom; attribute float aPartTo;
uniform float uMorph, uTime, uSize, uRepel, uAspect, uFocus, uFocusMix;
uniform vec3 uAccent, uSoft;
uniform vec2 uMouse;
varying vec3 vColor; varying float vA;
float ease(float t){ return t < 0.5 ? 4.0*t*t*t : 1.0 - pow(-2.0*t + 2.0, 3.0) / 2.0; }
void main(){
  float m = ease(clamp(uMorph * 1.35 - aRand * 0.35, 0.0, 1.0));
  vec3 p = mix(aFrom, aTo, m);
  vec3 bend = vec3(sin(aRand*41.0), cos(aRand*23.0), sin(aRand*13.0));
  p += bend * sin(m * 3.14159) * 0.55;
  p += 0.03 * (1.0 - uFocusMix * 0.85) * vec3(sin(uTime*0.6 + aRand*30.0), cos(uTime*0.5 + aRand*17.0), sin(uTime*0.4 + aRand*9.0));
  vec4 mv = modelViewMatrix * vec4(p, 1.0);
  gl_Position = projectionMatrix * mv;
  vec2 ndc = gl_Position.xy / gl_Position.w;
  vec2 d = (ndc - uMouse) * vec2(uAspect, 1.0);
  float dl = length(d);
  ndc += (dl > 0.0001 ? d / dl : vec2(0.0)) / vec2(uAspect, 1.0) * smoothstep(uRepel, 0.0, dl) * uRepel * 0.35;
  gl_Position.xy = ndc * gl_Position.w;
  vColor = mix(aColFrom, aColTo, m);
  vA = 0.55 + aRand * 0.45;
  // Highlighted parts (the cities on the journey map): the focused one swells and pulses.
  float part = uMorph > 0.5 ? aPartTo : aPartFrom;
  float city = step(-0.5, part) * uFocusMix;
  float hit = (abs(part - uFocus) < 0.5 ? 1.0 : 0.0) * city;
  vColor = mix(vColor, uSoft, city * (1.0 - hit));
  vColor = mix(vColor, uAccent, hit);
  vA = mix(vA, 1.0, city);
  float grow = 1.0 + city * 0.35 + hit * (1.1 + 0.25 * sin(uTime * 4.0 + aRand * 6.0));
  float vary = mix(0.7 + aRand * 0.7, 0.95 + aRand * 0.15, uFocusMix);
  gl_PointSize = max(1.5, uSize * vary * grow / -mv.z);
}`;
const FRAG = /* glsl */ `
varying vec3 vColor; varying float vA;
void main(){
  float d = length(gl_PointCoord - 0.5);
  if (d > 0.5) discard;
  gl_FragColor = vec4(vColor, vA * smoothstep(0.5, 0.32, d));
  #include <colorspace_fragment>
}`;

export function hasWebGL() {
    try {
        const c = document.createElement('canvas');
        return !!(window.WebGLRenderingContext && (c.getContext('webgl2') || c.getContext('webgl')));
    } catch {
        return false;
    }
}

// shapes: array of { pos, col, part } with the same N; one per chapter. part marks points the
// page can highlight (journey cities), -1 elsewhere.
export function createStage(canvas, shapes, { reduce = false, phone = false } = {}) {
    const N = shapes[0].pos.length / 3;
    const renderer = new WebGLRenderer({ canvas, antialias: false, alpha: true, powerPreference: 'high-performance' });
    renderer.setPixelRatio(Math.min(devicePixelRatio || 1, phone ? 1.5 : 2));
    renderer.setClearColor(0x000000, 0);
    const scene = new Scene();
    const camera = new PerspectiveCamera(45, 1, 0.05, 60);
    camera.position.set(0, 0, 6.4);

    const geo = new BufferGeometry();
    const rand = new Float32Array(N);
    for (let i = 0; i < N; i++) rand[i] = Math.random();
    geo.setAttribute('position', new BufferAttribute(new Float32Array(N * 3), 3));
    geo.setAttribute('aFrom', new BufferAttribute(shapes[0].pos.slice(), 3));
    geo.setAttribute('aTo', new BufferAttribute(shapes[0].pos.slice(), 3));
    geo.setAttribute('aColFrom', new BufferAttribute(shapes[0].col.slice(), 3));
    geo.setAttribute('aColTo', new BufferAttribute(shapes[0].col.slice(), 3));
    geo.setAttribute('aRand', new BufferAttribute(rand, 1));
    const none = new Float32Array(N).fill(-1);
    const partOf = (s) => s.part || none;
    geo.setAttribute('aPartFrom', new BufferAttribute(partOf(shapes[0]).slice(), 1));
    geo.setAttribute('aPartTo', new BufferAttribute(partOf(shapes[0]).slice(), 1));
    const U = {
        uMorph: { value: 0 }, uTime: { value: 0 }, uSize: { value: phone ? 26 : 30 }, uRepel: { value: 0.16 },
        uAspect: { value: 1 }, uMouse: { value: new Vector2(9, 9) },
        uFocus: { value: -1 }, uFocusMix: { value: 0 }, uAccent: { value: new Color('#ff5f3d') }, uSoft: { value: new Color('#ffb59f') },
    };
    const mat = new ShaderMaterial({ vertexShader: VERT, fragmentShader: FRAG, uniforms: U, transparent: true, depthWrite: false, blending: NormalBlending });
    const pts = new Points(geo, mat);
    pts.frustumCulled = false;
    scene.add(pts);

    let pair = [-1, -1];
    let shift = 0, lift = 0, base = 6.4;
    const setPair = (a, b) => {
        if (pair[0] === a && pair[1] === b) return;
        pair = [a, b];
        geo.attributes.aFrom.array.set(shapes[a].pos);
        geo.attributes.aTo.array.set(shapes[b].pos);
        geo.attributes.aColFrom.array.set(shapes[a].col);
        geo.attributes.aColTo.array.set(shapes[b].col);
        geo.attributes.aPartFrom.array.set(partOf(shapes[a]));
        geo.attributes.aPartTo.array.set(partOf(shapes[b]));
        ['aFrom', 'aTo', 'aColFrom', 'aColTo', 'aPartFrom', 'aPartTo'].forEach((k) => (geo.attributes[k].needsUpdate = true));
    };
    setPair(0, 1);

    const size = () => {
        const w = innerWidth, h = innerHeight;
        renderer.setSize(w, h, false);
        camera.aspect = w / h;
        U.uAspect.value = w / h;
        // The copy owns the left on wide screens, so the scene sits right of centre;
        // on phones it sits in the top half above the text.
        const wide = w / h > 1.1;
        shift = wide ? -w * 0.22 : 0;
        lift = wide ? 0 : h * 0.2;
        camera.setViewOffset(w, h, shift, lift, w, h);
        base = wide ? 6.4 : 6.4 + (1 - w / h) * 4.2;
        camera.position.z = base;
        camera.updateProjectionMatrix();
    };
    size();
    addEventListener('resize', size);
    addEventListener('pointermove', (e) => {
        U.uMouse.value.set(((e.clientX + shift) / innerWidth) * 2 - 1, -((e.clientY + lift) / innerHeight) * 2 + 1);
    });
    document.addEventListener('pointerleave', () => U.uMouse.value.set(9, 9));

    let running = true;
    const t0 = performance.now();
    let rx = 0, ry = 0;
    // Focus: a city to highlight, and a gentle camera lean toward it.
    let focusMix = 0, focusOn = false;
    const look = new Vector3(), lookTo = new Vector3();
    let zoom = 0, zoomTo = 0;
    const tick = () => {
        if (!running) return;
        const t = (performance.now() - t0) / 1000;
        U.uTime.value = reduce ? 0 : t;
        // A slow sway, plus a little lean toward the cursor.
        const m = U.uMouse.value;
        const mx = Math.abs(m.x) > 2 ? 0 : m.x, my = Math.abs(m.y) > 2 ? 0 : m.y;
        rx += ((reduce ? 0 : Math.sin(t * 0.2) * 0.18 + mx * 0.25) - rx) * 0.05;
        ry += ((reduce ? 0 : my * 0.12) - ry) * 0.05;
        const calm = 1 - focusMix * 0.7;
        pts.rotation.y = rx * calm;
        pts.rotation.x = -ry * calm;
        focusMix += ((focusOn ? 1 : 0) - focusMix) * 0.08;
        U.uFocusMix.value = focusMix;
        look.lerp(lookTo, 0.06);
        zoom += (zoomTo - zoom) * 0.06;
        camera.position.x = look.x * 0.3 * focusMix;
        camera.position.y = look.y * 0.3 * focusMix;
        camera.position.z = base - zoom * focusMix;
        renderer.render(scene, camera);
        requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
    document.addEventListener('visibilitychange', () => {
        const was = running;
        running = !document.hidden;
        if (running && !was) requestAnimationFrame(tick);
    });

    const v = new Vector3();
    return {
        // Highlight one part (or -1 for none); `at` is its world position, for the camera lean.
        focus(id, at) {
            focusOn = id >= 0;
            if (id >= 0) U.uFocus.value = id;
            if (at) lookTo.set(at[0], at[1], 0);
            zoomTo = focusOn ? 0.6 : 0;
        },
        // World position to page pixels (after the current sway), for labels.
        project(p) {
            v.set(p[0], p[1], p[2] || 0);
            pts.localToWorld(v);
            v.project(camera);
            return [(v.x + 1) / 2 * innerWidth, (1 - v.y) / 2 * innerHeight];
        },
        setScroll(from, to, morph) {
            setPair(from, to);
            U.uMorph.value = morph;
        },
    };
}
