// Messi: a painted Barcelona night with the number 10 celebrating, both fingers to the sky,
// above the stand; in front of it, a free kick to curl over a wall of three.
import { paintBlaugranaSky, paintCrowd, paintMessi, paintRay } from '../paint.js';

export function buildMessi(ctx, g) {
    const { T, gsap, $, RM, mat, DARKM, glow, canvasTex, texOf, toast, camera } = ctx;
    const uT = { value: 0 };

    /* painted backdrop in three depths, for parallax */
    const plane = (canvas, w, h, x, y, z, extra = {}) => {
        const m = new T.Mesh(new T.PlaneGeometry(w, h, extra.seg || 1, extra.seg || 1), new T.MeshBasicMaterial({ map: texOf(canvas), transparent: true, depthWrite: false, fog: false }));
        m.position.set(x, y, z);
        g.add(m);
        return m;
    };
    const skyP = plane(paintBlaugranaSky(), 180, 90, 0, 14, -62);
    const figMat = new T.MeshBasicMaterial({ map: texOf(paintMessi()), transparent: true, depthWrite: false });
    figMat.onBeforeCompile = (sh) => {
        sh.uniforms.uT = uT;
        // A slow breath and a little sway of the raised arms.
        sh.vertexShader = 'uniform float uT;\n' + sh.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
            float arms = smoothstep(0.55, 0.9, uv.y);
            transformed.x += sin(uT * 1.3) * 0.12 * arms * sign(uv.x - 0.5) * abs(uv.x - 0.5) * 2.0;
            transformed.y += (sin(uT * 1.6) * 0.5 + 0.5) * 0.12 * smoothstep(0.2, 1.0, uv.y);`);
    };
    // Standing on the pitch behind the goal, with the stand further back.
    const FIG = { x: 0, y: 7.6, z: -26, w: 10.67, h: 16 };
    const fig = new T.Mesh(new T.PlaneGeometry(FIG.w, FIG.h, 12, 18), figMat);
    fig.position.set(FIG.x, FIG.y, FIG.z);
    g.add(fig);
    const crowd = plane(paintCrowd(), 130, 30, 0, -2.8, -34);

    // Light falling onto both raised fingertips.
    const rayTex = texOf(paintRay());
    // Fingertips sit at (172, 70) and (428, 70) on the 600 x 900 painting.
    const tipY = FIG.y + (0.5 - 70 / 900) * FIG.h;
    const rays = [172, 428].map((px) => {
        const x = FIG.x + (px / 600 - 0.5) * FIG.w;
        const m = new T.Mesh(new T.PlaneGeometry(1.4, 24), new T.MeshBasicMaterial({ map: rayTex, transparent: true, opacity: 0.5, blending: T.AdditiveBlending, depthWrite: false }));
        m.position.set(x, tipY + 12, FIG.z - 0.2);
        g.add(m);
        const tipGlow = glow(0xfff0c0, 1.8, 0.8);
        tipGlow.position.set(x, tipY, FIG.z + 0.1);
        g.add(tipGlow);
        return { m, tipGlow };
    });
    const layers = [skyP, fig, crowd];

    /* pitch, goal, net */
    const pitch = new T.Mesh(new T.PlaneGeometry(90, 80), new T.MeshBasicMaterial({
        map: canvasTex(512, 512, (c, w) => {
            for (let i = 0; i < 10; i++) {
                c.fillStyle = i % 2 ? '#0d3326' : '#103d2e';
                c.fillRect(0, (i * w) / 10, w, w / 10);
            }
        }),
    }));
    pitch.rotation.x = -Math.PI / 2;
    pitch.position.z = 6;
    g.add(pitch);
    const lineM = new T.LineBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.5 });
    g.add(new T.Line(new T.BufferGeometry().setFromPoints([[-9, -12], [-9, -6.5], [9, -6.5], [9, -12]].map(([x, z]) => new T.Vector3(x, 0.01, z))), lineM));
    g.add(new T.Line(new T.BufferGeometry().setFromPoints([[-30, -12], [30, -12]].map(([x, z]) => new T.Vector3(x, 0.01, z))), lineM));
    const post = (x, y, z, h, horiz) => {
        const m = new T.Mesh(new T.CylinderGeometry(0.06, 0.06, h, 12), new T.MeshBasicMaterial({ color: 0xffffff }));
        m.position.set(x, y, z);
        if (horiz) m.rotation.z = Math.PI / 2;
        g.add(m);
    };
    post(-3.66, 1.22, -12, 2.44);
    post(3.66, 1.22, -12, 2.44);
    post(0, 2.44, -12, 7.38, true);
    const nv = [];
    for (let x = -3.6; x <= 3.61; x += 0.3) nv.push(x, 0, -13.2, x, 2.4, -13.2);
    for (let y = 0; y <= 2.41; y += 0.3) nv.push(-3.66, y, -13.2, 3.66, y, -13.2);
    const netG = new T.BufferGeometry();
    netG.setAttribute('position', new T.Float32BufferAttribute(nv, 3));
    g.add(new T.LineSegments(netG, new T.LineBasicMaterial({ color: 0xcfe6ff, transparent: true, opacity: 0.55 })));
    const netBase = Float32Array.from(nv);
    for (let k = 0; k < 3; k++) {
        const pl = new T.Group();
        pl.position.set(-0.7 + k * 0.66, 0, -1.15);
        const b = new T.Mesh(new T.CylinderGeometry(0.24, 0.2, 1.45, 12), mat(DARKM, 0x9fb3ff));
        b.position.y = 0.72;
        pl.add(b);
        const h = new T.Mesh(new T.SphereGeometry(0.17, 16, 12), mat(DARKM, 0xc9d3e6));
        h.position.y = 1.62;
        pl.add(h);
        g.add(pl);
    }

    /* the ball: blaugrana panels and a 10 */
    const ballTex = canvasTex(256, 128, (c, w, h) => {
        c.fillStyle = '#fff';
        c.fillRect(0, 0, w, h);
        for (let i = 0; i < 6; i++) {
            c.fillStyle = i % 2 ? '#a50044' : '#0a3a9e';
            c.fillRect(i * 44, 0, 14, h);
        }
        c.fillStyle = '#edbb00';
        c.font = '800 60px Unbounded,sans-serif';
        c.textAlign = 'center';
        c.fillText('10', w / 2, h / 2 + 22);
    });
    const ball = new T.Mesh(new T.SphereGeometry(0.17, 32, 20), new T.MeshBasicMaterial({ map: ballTex }));
    const START = new T.Vector3(0, 0.17, 8);
    ball.position.copy(START);
    g.add(ball);
    const aim = new T.Line(new T.BufferGeometry().setFromPoints([START, START]), new T.LineDashedMaterial({ color: 0xffc93c, dashSize: 0.2, gapSize: 0.15 }));
    g.add(aim);

    /* confetti when it goes in */
    const CN = 420;
    const cpos = new Float32Array(CN * 3);
    const cvel = new Float32Array(CN * 3);
    const ccol = new Float32Array(CN * 3);
    const pal = ['#0a3a9e', '#a50044', '#edbb00', '#ffffff', '#3f6bd6'].map((h) => new T.Color(h));
    for (let i = 0; i < CN; i++) {
        const c = pal[i % pal.length];
        ccol.set([c.r, c.g, c.b], i * 3);
        cpos.set([0, -50, 0], i * 3);
    }
    const cg = new T.BufferGeometry();
    cg.setAttribute('position', new T.BufferAttribute(cpos, 3));
    cg.setAttribute('color', new T.BufferAttribute(ccol, 3));
    const confetti = new T.Points(cg, new T.PointsMaterial({ size: 0.16, vertexColors: true, transparent: true, depthWrite: false }));
    g.add(confetti);
    let party = 0;
    const celebrate = (x, y) => {
        party = 3.5;
        for (let i = 0; i < CN; i++) {
            cpos.set([x + (Math.random() - 0.5) * 2, y + Math.random(), -12.4 + (Math.random() - 0.5)], i * 3);
            const a = Math.random() * Math.PI * 2;
            const s = 3 + Math.random() * 6;
            cvel.set([Math.cos(a) * s * 0.6, 4 + Math.random() * 7, Math.sin(a) * s * 0.4 + 2], i * 3);
        }
        rays.forEach(({ m, tipGlow }) => {
            gsap.fromTo(m.material, { opacity: 1 }, { opacity: 0.5, duration: 2.4 });
            gsap.fromTo(tipGlow.scale, { x: 4.5, y: 4.5 }, { x: 2.2, y: 2.2, duration: 1.6, ease: 'expo.out' });
        });
    };

    const st = { on: false, v: new T.Vector3(), spin: 0, drag: null, goals: 0, bins: 0, ripple: 0, rx: 0, ry: 0, reset: 0 };
    const kick = (v, thd, phd, spin) => {
        const th = (thd * Math.PI) / 180;
        const ph = (phd * Math.PI) / 180;
        st.v.set(v * Math.sin(th) * Math.cos(ph), v * Math.sin(ph), -v * Math.cos(th) * Math.cos(ph));
        st.spin = spin;
        st.on = true;
        st.reset = 0;
        ball.position.copy(START);
    };
    $('#autokick').onclick = () => kick(18, -10, 25, 8);

    return {
        down(e) {
            const sp = ball.getWorldPosition(new T.Vector3()).project(camera);
            const bx = ((sp.x + 1) / 2) * innerWidth;
            const by = ((1 - sp.y) / 2) * innerHeight;
            if (Math.hypot(bx - e.clientX, by - e.clientY) < 110 && !st.on) st.drag = { x: e.clientX, y: e.clientY };
        },
        up(e) {
            if (!st.drag) return false;
            const dx = e.clientX - st.drag.x;
            const dy = e.clientY - st.drag.y;
            const len = Math.min(Math.hypot(dx, dy), 260);
            st.drag = null;
            aim.geometry.setFromPoints([START, START]);
            if (len > 30) {
                const th = Math.max(-18, Math.min(18, (-dx / 260) * 18));
                const ph = Math.max(6, Math.min(30, 8 + (dy / 260) * 22));
                kick(14 + (len / 260) * 12, th, ph, -th * 0.8);
            }
            return true;
        },
        update({ t, dt, F }) {
            uT.value = t;
            // The backdrop is huge; fade it as the camera leaves so it never shows in the next scene.
            const w = Math.max(0, Math.min(1, 1.25 - Math.abs(F - 5) * 1.5));
            layers.forEach((l) => {
                l.material.opacity = w;
                l.visible = w > 0.01;
            });
            rays.forEach(({ m, tipGlow }) => {
                m.visible = tipGlow.visible = w > 0.01;
                tipGlow.material.opacity = 0.8 * w;
            });
            crowd.position.y = 2.6 + (RM ? 0 : Math.sin(t * 3) * 0.04);
            rays.forEach(({ m }, i) => {
                if (!gsap.isTweening(m.material)) m.material.opacity = (0.4 + Math.sin(t * 1.4 + i) * 0.15) * w;
            });
            if (st.drag) {
                const dx = ctx.ptr.x - st.drag.x;
                const dy = ctx.ptr.y - st.drag.y;
                const th = (Math.max(-18, Math.min(18, (-dx / 260) * 18)) * Math.PI) / 180;
                const len = Math.min(Math.hypot(dx, dy), 260);
                aim.geometry.setFromPoints([START, START.clone().add(new T.Vector3(Math.sin(th), 0.2 + dy / 400, -Math.cos(th)).multiplyScalar(2 + len / 40))]);
                aim.computeLineDistances();
            }
            if (st.on) {
                for (let s2 = 0; s2 < 4; s2++) {
                    const h = dt / 4;
                    const pz = ball.position.z;
                    st.v.x += st.spin * h;
                    st.v.y -= 9.8 * h;
                    ball.position.addScaledVector(st.v, h);
                    ball.rotation.x -= h * 20;
                    ball.rotation.z += st.spin * h;
                    const b = ball.position;
                    if (pz > -1.15 && b.z <= -1.15 && b.x > -1.1 && b.x < 0.9 && b.y < 1.9) {
                        st.v.z *= -0.35;
                        st.v.x *= 0.4;
                        toast('Blocked by the wall');
                    }
                    if (pz > -12 && b.z <= -12) {
                        if (Math.abs(b.x) < 3.66 && b.y < 2.44 && b.y > 0) {
                            st.goals++;
                            $('#goals').textContent = st.goals;
                            const tb = b.y > 1.55 && Math.abs(b.x) > 2.2;
                            if (tb) {
                                st.bins++;
                                $('#bins').textContent = st.bins;
                            }
                            toast(tb ? 'Top bins!' : 'Goal!');
                            st.ripple = 1;
                            st.rx = b.x;
                            st.ry = b.y;
                            st.v.multiplyScalar(0.15);
                            celebrate(b.x, b.y);
                        } else toast('Just wide');
                    }
                    if (b.y < 0.17) {
                        b.y = 0.17;
                        st.v.y *= -0.45;
                        st.v.x *= 0.8;
                        st.v.z *= 0.8;
                    }
                    if (b.z < -13.1) {
                        b.z = -13.1;
                        st.v.z = 0;
                    }
                }
                st.reset += dt;
                if (st.reset > 2.8) {
                    st.on = false;
                    st.reset = 0;
                    ball.position.copy(START);
                    st.v.set(0, 0, 0);
                }
            }
            if (st.ripple > 0.01) {
                st.ripple *= 0.94;
                const a = netG.attributes.position.array;
                for (let i = 0; i < a.length; i += 3) {
                    const d = Math.hypot(netBase[i] - st.rx, netBase[i + 1] - st.ry);
                    a[i + 2] = netBase[i + 2] - Math.sin(d * 5 - t * 14) * st.ripple * 0.4 * Math.exp(-d * 0.6);
                }
                netG.attributes.position.needsUpdate = true;
            }
            if (party > 0) {
                party -= dt;
                for (let i = 0; i < CN; i++) {
                    const o = i * 3;
                    cvel[o + 1] -= 6 * dt;
                    cvel[o] *= 0.99;
                    cpos[o] += (cvel[o] + Math.sin(t * 6 + i) * 0.6) * dt;
                    cpos[o + 1] += cvel[o + 1] * dt;
                    cpos[o + 2] += cvel[o + 2] * dt;
                }
                if (party <= 0) for (let i = 0; i < CN; i++) cpos[i * 3 + 1] = -50;
                cg.attributes.position.needsUpdate = true;
            }
        },
    };
}
