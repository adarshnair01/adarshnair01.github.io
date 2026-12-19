// A small stable-fluids simulation for the hero: moving the cursor stirs soft peach, lilac and
// mint dye that swirls and fades. WebGL2 with half-float targets; returns null when the
// device can't do it, and the page keeps its plain pastel gradient.
const VS = `#version 300 es
in vec2 p; uniform vec2 tx; out vec2 uv, L, R, T, B;
void main(){ uv = p * .5 + .5; L = uv - vec2(tx.x, 0.); R = uv + vec2(tx.x, 0.); T = uv + vec2(0., tx.y); B = uv - vec2(0., tx.y); gl_Position = vec4(p, 0., 1.); }`;
const HEAD = `#version 300 es
precision highp float; in vec2 uv, L, R, T, B; out vec4 o;`;
const FS = {
    splat: `${HEAD} uniform sampler2D t; uniform float asp, rad; uniform vec3 col; uniform vec2 pt;
        void main(){ vec2 d = uv - pt; d.x *= asp; o = vec4(texture(t, uv).xyz + exp(-dot(d, d) / rad) * col, 1.); }`,
    advect: `${HEAD} uniform sampler2D v, s; uniform vec2 tx; uniform float dt, diss;
        void main(){ vec2 c = uv - dt * texture(v, uv).xy * tx; o = texture(s, c) / (1. + diss * dt); }`,
    div: `${HEAD} uniform sampler2D v;
        void main(){ float l = texture(v, L).x, r = texture(v, R).x, t = texture(v, T).y, b = texture(v, B).y;
        vec2 c = texture(v, uv).xy; if (L.x < 0.) l = -c.x; if (R.x > 1.) r = -c.x; if (T.y > 1.) t = -c.y; if (B.y < 0.) b = -c.y;
        o = vec4(.5 * (r - l + t - b), 0., 0., 1.); }`,
    press: `${HEAD} uniform sampler2D pr, dv;
        void main(){ o = vec4((texture(pr, L).x + texture(pr, R).x + texture(pr, B).x + texture(pr, T).x - texture(dv, uv).x) * .25, 0., 0., 1.); }`,
    grad: `${HEAD} uniform sampler2D pr, v;
        void main(){ vec2 g = vec2(texture(pr, R).x - texture(pr, L).x, texture(pr, T).x - texture(pr, B).x) * .5; o = vec4(texture(v, uv).xy - g, 0., 1.); }`,
    show: `${HEAD} uniform sampler2D d;
        void main(){ vec3 c = texture(d, uv).rgb; float a = clamp(max(c.r, max(c.g, c.b)) * 1.1, 0., .5); o = vec4(c / max(max(c.r, max(c.g, c.b)), 1e-3), a); }`,
};

export function createFluid(canvas, { reduce = false } = {}) {
    if (reduce) return null;
    const gl = canvas.getContext('webgl2', { alpha: true, premultipliedAlpha: false, antialias: false, depth: false });
    if (!gl || !gl.getExtension('EXT_color_buffer_float')) return null;
    gl.getExtension('OES_texture_float_linear');

    const compile = (type, src) => {
        const s = gl.createShader(type);
        gl.shaderSource(s, src);
        gl.compileShader(s);
        if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s));
        return s;
    };
    const vs = compile(gl.VERTEX_SHADER, VS);
    const P = {};
    for (const k in FS) {
        const p = gl.createProgram();
        gl.attachShader(p, vs);
        gl.attachShader(p, compile(gl.FRAGMENT_SHADER, FS[k]));
        gl.bindAttribLocation(p, 0, 'p');
        gl.linkProgram(p);
        const u = {};
        const n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS);
        for (let i = 0; i < n; i++) {
            const name = gl.getActiveUniform(p, i).name;
            u[name] = gl.getUniformLocation(p, name);
        }
        P[k] = { p, u };
    }
    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);

    const target = (w, h) => {
        const t = gl.createTexture();
        gl.bindTexture(gl.TEXTURE_2D, t);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA16F, w, h, 0, gl.RGBA, gl.HALF_FLOAT, null);
        const f = gl.createFramebuffer();
        gl.bindFramebuffer(gl.FRAMEBUFFER, f);
        gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0);
        gl.clearColor(0, 0, 0, 1);
        gl.clear(gl.COLOR_BUFFER_BIT);
        return { t, f, w, h };
    };
    const pair = (w, h) => {
        const a = target(w, h), b = target(w, h);
        return { get r() { return this._r; }, get w() { return this._w; }, _r: a, _w: b, swap() { [this._r, this._w] = [this._w, this._r]; } };
    };

    let vel, dye, div, pres, simW, simH, dyeW, dyeH;
    const size = () => {
        const r = canvas.getBoundingClientRect();
        canvas.width = Math.max(2, Math.round(r.width * 0.5));
        canvas.height = Math.max(2, Math.round(r.height * 0.5));
        const asp = r.width / Math.max(1, r.height);
        simH = 96; simW = Math.round(96 * asp);
        dyeH = 384; dyeW = Math.round(384 * asp);
        vel = pair(simW, simH);
        dye = pair(dyeW, dyeH);
        div = target(simW, simH);
        pres = pair(simW, simH);
    };
    size();
    addEventListener('resize', size);

    const run = (prog, out, set) => {
        gl.useProgram(prog.p);
        set(prog.u);
        gl.bindFramebuffer(gl.FRAMEBUFFER, out ? out.f : null);
        gl.viewport(0, 0, out ? out.w : canvas.width, out ? out.h : canvas.height);
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    };
    let unit = 0;
    const tex = (u, t) => {
        gl.activeTexture(gl.TEXTURE0 + unit);
        gl.bindTexture(gl.TEXTURE_2D, t);
        gl.uniform1i(u, unit++);
    };

    const COLORS = [[1, 0.62, 0.52], [0.72, 0.62, 1], [0.5, 0.86, 0.74], [1, 0.75, 0.86]];
    let ci = 0;
    const splats = [];
    const splat = (x, y, dx, dy, c) => splats.push([x, y, dx, dy, c]);
    let last = null;
    const onMove = (e) => {
        const r = canvas.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width, y = 1 - (e.clientY - r.top) / r.height;
        if (x < 0 || x > 1 || y < 0 || y > 1) { last = null; return; }
        if (last) {
            const dx = (x - last[0]) * r.width, dy = (y - last[1]) * r.height;
            if (Math.abs(dx) + Math.abs(dy) > 0.5) {
                ci = (ci + 0.02) % COLORS.length;
                splat(x, y, dx * 6, dy * 6, COLORS[Math.floor(ci)].map((v) => v * 0.05));
            }
        }
        last = [x, y];
    };
    addEventListener('pointermove', onMove, { passive: true });

    let visible = true, running = true, prev = performance.now(), auto = 0;
    new IntersectionObserver(([e]) => { visible = e.isIntersecting; }).observe(canvas);
    const step = (now) => {
        if (!running) return;
        requestAnimationFrame(step);
        if (!visible) { prev = now; return; }
        const dt = Math.min(0.033, (now - prev) / 1000);
        prev = now;
        // A gentle stir now and then so the hero is alive before anyone moves.
        auto -= dt;
        if (auto < 0) {
            auto = 1.6 + Math.random() * 1.4;
            const a = Math.random() * Math.PI * 2;
            splat(0.55 + Math.random() * 0.35, 0.25 + Math.random() * 0.5, Math.cos(a) * 260, Math.sin(a) * 260, COLORS[(Math.random() * 4) | 0].map((v) => v * 0.14));
        }
        const asp = canvas.width / canvas.height;
        splats.splice(0).forEach(([x, y, dx, dy, c]) => {
            unit = 0;
            run(P.splat, vel.w, (u) => { tex(u.t, vel.r.t); gl.uniform1f(u.asp, asp); gl.uniform1f(u.rad, 0.0025); gl.uniform3f(u.col, dx, dy, 0); gl.uniform2f(u.pt, x, y); });
            vel.swap();
            unit = 0;
            run(P.splat, dye.w, (u) => { tex(u.t, dye.r.t); gl.uniform1f(u.asp, asp); gl.uniform1f(u.rad, 0.0035); gl.uniform3f(u.col, ...c); gl.uniform2f(u.pt, x, y); });
            dye.swap();
        });
        const stx = [1 / simW, 1 / simH];
        gl.useProgram(P.div.p);
        unit = 0;
        run(P.div, div, (u) => { gl.uniform2f(u.tx, ...stx); tex(u.v, vel.r.t); });
        for (let i = 0; i < 10; i++) {
            unit = 0;
            run(P.press, pres.w, (u) => { gl.uniform2f(u.tx, ...stx); tex(u.pr, pres.r.t); tex(u.dv, div.t); });
            pres.swap();
        }
        unit = 0;
        run(P.grad, vel.w, (u) => { gl.uniform2f(u.tx, ...stx); tex(u.pr, pres.r.t); tex(u.v, vel.r.t); });
        vel.swap();
        unit = 0;
        run(P.advect, vel.w, (u) => { gl.uniform2f(u.tx, ...stx); tex(u.v, vel.r.t); tex(u.s, vel.r.t); gl.uniform1f(u.dt, dt); gl.uniform1f(u.diss, 0.6); });
        vel.swap();
        unit = 0;
        run(P.advect, dye.w, (u) => { gl.uniform2f(u.tx, ...stx); tex(u.v, vel.r.t); tex(u.s, dye.r.t); gl.uniform1f(u.dt, dt); gl.uniform1f(u.diss, 0.9); });
        dye.swap();
        unit = 0;
        gl.enable(gl.BLEND);
        gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
        gl.clearColor(0, 0, 0, 0);
        gl.bindFramebuffer(gl.FRAMEBUFFER, null);
        gl.viewport(0, 0, canvas.width, canvas.height);
        gl.clear(gl.COLOR_BUFFER_BIT);
        run(P.show, null, (u) => { gl.uniform2f(u.tx, 1 / dyeW, 1 / dyeH); tex(u.d, dye.r.t); });
        gl.disable(gl.BLEND);
    };
    requestAnimationFrame(step);
    document.addEventListener('visibilitychange', () => {
        const was = running;
        running = !document.hidden;
        if (running && !was) { prev = performance.now(); requestAnimationFrame(step); }
    });
    return { splat };
}
