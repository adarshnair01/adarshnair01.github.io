// Itachi: a painted red moon, ink clouds, a cloaked figure on a rooftop and a flock of crows.
import { paintMoon, paintInkClouds, paintItachi } from '../paint.js';

export function buildItachi(ctx, g) {
    const { T, gsap, RM, K, glow, texOf } = ctx;
    const uT = { value: 0 };

    const moon = new T.Mesh(new T.SphereGeometry(3, 48, 32), new T.MeshBasicMaterial({ map: texOf(paintMoon()) }));
    moon.position.set(1.5, 1.8, -9);
    moon.rotation.y = -1.2;
    g.add(moon);
    const halo = glow(0xff2a4a, 13, 0.7);
    halo.position.copy(moon.position);
    g.add(halo);
    const rim = new T.Mesh(new T.TorusGeometry(3.25, 0.04, 8, 120), new T.MeshBasicMaterial({ color: 0xff5e7a, transparent: true, opacity: 0.6 }));
    rim.position.copy(moon.position);
    g.add(rim);

    // Ink clouds drifting across the lower half of the moon.
    const cloudTex = texOf(paintInkClouds());
    const clouds = new T.Mesh(new T.PlaneGeometry(26, 9.75), new T.MeshBasicMaterial({ map: cloudTex, transparent: true, depthWrite: false }));
    clouds.position.set(1.5, 0.4, -7.2);
    g.add(clouds);

    // The figure: a subdivided plane so the cloak hem can ripple in the wind.
    const figMat = new T.MeshBasicMaterial({ map: texOf(paintItachi()), transparent: true, depthWrite: false });
    figMat.onBeforeCompile = (sh) => {
        sh.uniforms.uT = uT;
        sh.vertexShader = 'uniform float uT;\n' + sh.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
            float hem = (1.0 - smoothstep(0.12, 0.45, uv.y)) * smoothstep(0.5, 0.85, uv.x);
            transformed.x += sin(uT * 2.2 + uv.y * 9.0 + uv.x * 4.0) * 0.09 * hem;
            transformed.y += sin(uT * 1.7 + uv.x * 7.0) * 0.05 * hem;`);
    };
    const fig = new T.Mesh(new T.PlaneGeometry(4.65, 6.2, 24, 32), figMat);
    fig.position.set(1.4, 0.3, -5);
    g.add(fig);
    const eye = glow(0xff1a33, 0.45, 0.8);
    eye.position.set(1.2, 2.3, -4.95);
    g.add(eye);

    /* crows: an instanced boid flock with a wing-flap shader */
    const N = Math.max(80, (320 * K) | 0);
    const cg = new T.BufferGeometry();
    cg.setAttribute('position', new T.Float32BufferAttribute([0.22, 0, 0, -0.18, 0, 0.05, -0.18, 0, -0.05, 0.05, 0, 0, -0.08, 0, 0.32, -0.06, 0, 0, 0.05, 0, 0, -0.06, 0, 0, -0.08, 0, -0.32], 3));
    cg.scale(1.8, 1.8, 1.8);
    cg.computeVertexNormals();
    const cm = new T.MeshBasicMaterial({ color: 0x1c1236, side: T.DoubleSide });
    cm.onBeforeCompile = (sh) => {
        sh.uniforms.uT = uT;
        sh.vertexShader = 'uniform float uT;attribute float aPh;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n transformed.y+=sin(uT*14.+aPh)*abs(transformed.z)*.9;');
    };
    const crows = new T.InstancedMesh(cg, cm, N);
    const ph = new Float32Array(N);
    for (let i = 0; i < N; i++) ph[i] = Math.random() * 6.28;
    cg.setAttribute('aPh', new T.InstancedBufferAttribute(ph, 1));
    g.add(crows);
    const P = new Float32Array(N * 3);
    const V = new Float32Array(N * 3);
    for (let i = 0; i < N; i++) {
        P.set([1 + (Math.random() - 0.5) * 6, 1.3 + (Math.random() - 0.5) * 3, -2.5 + (Math.random() - 0.5) * 3], i * 3);
        V.set([Math.random() - 0.5, (Math.random() - 0.5) * 0.4, Math.random() - 0.5], i * 3);
    }
    const pn = (260 * K) | 0;
    const pp = new Float32Array(pn * 3);
    for (let i = 0; i < pn; i++) pp.set([(Math.random() - 0.5) * 16, Math.random() * 9 - 3, (Math.random() - 0.5) * 8], i * 3);
    const petalsG = new T.BufferGeometry();
    petalsG.setAttribute('position', new T.BufferAttribute(pp, 3));
    g.add(new T.Points(petalsG, new T.PointsMaterial({ color: 0xff9ab8, size: 0.09, map: ctx.GLOW, transparent: true, depthWrite: false, blending: T.AdditiveBlending })));

    let burst = 0;
    const m4 = new T.Matrix4();
    const qq = new T.Quaternion();
    const e = new T.Euler();
    const one = new T.Vector3(1, 1, 1);
    const vv = new T.Vector3();

    return {
        click() {
            burst = 1;
        },
        update({ t, dt, cl, active, F }) {
            uT.value = t;
            const w = Math.max(0, Math.min(1, 1.25 - Math.abs(F - 4) * 1.5));
            clouds.material.opacity = figMat.opacity = w;
            clouds.visible = fig.visible = w > 0.01;
            clouds.position.x = 1.5 + (RM ? 0 : Math.sin(t * 0.06) * 1.4);
            eye.material.opacity = 0.45 + Math.sin(t * 1.3) * 0.35;
            const cw = cl && active === 4 ? g.worldToLocal(cl.clone()) : null;
            const b = burst;
            burst = 0;
            for (let i = 0; i < N; i++) {
                const o = i * 3;
                let ax = 0, ay = 0, az = 0, cx = 0, cy = 0, cz = 0, vx = 0, vy = 0, vz = 0, nb = 0;
                for (let j = 0; j < N; j += 3) {
                    if (j === i) continue;
                    const p = j * 3;
                    const dx = P[p] - P[o];
                    const dy = P[p + 1] - P[o + 1];
                    const dz = P[p + 2] - P[o + 2];
                    const d2 = dx * dx + dy * dy + dz * dz;
                    if (d2 < 1.6) {
                        nb++;
                        cx += dx;
                        cy += dy;
                        cz += dz;
                        vx += V[p];
                        vy += V[p + 1];
                        vz += V[p + 2];
                        if (d2 < 0.5) {
                            ax -= (dx / (d2 + 0.02)) * 0.08;
                            ay -= (dy / (d2 + 0.02)) * 0.08;
                            az -= (dz / (d2 + 0.02)) * 0.08;
                        }
                    }
                }
                if (nb) {
                    ax += (cx / nb) * 0.25 + (vx / nb - V[o]) * 0.6;
                    ay += (cy / nb) * 0.25 + (vy / nb - V[o + 1]) * 0.6;
                    az += (cz / nb) * 0.25 + (vz / nb - V[o + 2]) * 0.6;
                }
                const ox = P[o] - 1;
                const oy = P[o + 1] - 1.3;
                const oz = P[o + 2] + 2.5;
                if (Math.hypot(ox, oy * 1.6, oz) > 3) {
                    ax -= ox * 0.12;
                    ay -= oy * 0.2;
                    az -= oz * 0.12;
                }
                if (cw) {
                    const dx = P[o] - cw.x;
                    const dy = P[o + 1] - cw.y;
                    const d2 = dx * dx + dy * dy + 0.05;
                    if (d2 < 4) {
                        ax += (dx / d2) * 1.4;
                        ay += (dy / d2) * 1.4;
                    }
                    if (b) {
                        const d = Math.sqrt(d2);
                        V[o] += (dx / d) * 6;
                        V[o + 1] += (dy / d) * 6;
                        V[o + 2] += (Math.random() - 0.5) * 6;
                    }
                }
                V[o] += ax * dt * 3;
                V[o + 1] += ay * dt * 3;
                V[o + 2] += az * dt * 3;
                const sp = Math.hypot(V[o], V[o + 1], V[o + 2]);
                const sc = sp > 3.2 ? 3.2 / sp : sp < 1.2 ? 1.2 / (sp + 1e-4) : 1;
                V[o] *= sc;
                V[o + 1] *= sc;
                V[o + 2] *= sc;
                if (!RM) {
                    P[o] += V[o] * dt;
                    P[o + 1] += V[o + 1] * dt;
                    P[o + 2] += V[o + 2] * dt;
                }
                vv.set(V[o], V[o + 1], V[o + 2]).normalize();
                e.set(0, Math.atan2(-vv.z, vv.x), Math.asin(Math.max(-1, Math.min(1, vv.y))));
                qq.setFromEuler(e);
                m4.compose(vv.set(P[o], P[o + 1], P[o + 2]), qq, one);
                crows.setMatrixAt(i, m4);
            }
            crows.instanceMatrix.needsUpdate = true;
            if (b) {
                gsap.fromTo(moon.scale, { x: 1.12, y: 1.12, z: 1.12 }, { x: 1, y: 1, z: 1, duration: 1, ease: 'elastic.out(1,.4)' });
                gsap.fromTo(halo.material, { opacity: 1 }, { opacity: 0.7, duration: 1 });
                gsap.fromTo(eye.scale, { x: 1.4, y: 1.4 }, { x: 0.45, y: 0.45, duration: 1.2 });
            }
            for (let i = 0; i < pp.length; i += 3) {
                pp[i + 1] -= dt * 0.5;
                pp[i] += Math.sin(t + i) * dt * 0.3;
                if (pp[i + 1] < -3) pp[i + 1] = 6;
            }
            petalsG.attributes.position.needsUpdate = true;
        },
    };
}
