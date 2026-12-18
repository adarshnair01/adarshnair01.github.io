// A tiny link between page sections and the WebGL stage. The stage loads lazily, so
// sections call these at any time; the latest value is kept and handed over once it's up.
export const ORDER = ['hero', 'about', 'ai', 'work', 'experience', 'credentials', 'built', 'contact'];

let engine = null;
const pending = { focus: {}, step: 0 };

export function attach(e) {
    engine = e;
    Object.entries(pending.focus).forEach(([k, id]) => e.setFocus(k, id));
    e.setStep(pending.step);
}

export function detach() {
    engine = null;
}

// Highlight one part of a scene (a capability, a pipeline stage, a company), or -1 for none.
export function setFocus(key, id) {
    pending.focus[key] = id;
    engine?.setFocus(key, id);
}

export function setStep(i) {
    pending.step = i;
    engine?.setStep(i);
}

export function replayIntro() {
    window.scrollTo({ top: 0, behavior: 'auto' });
    engine?.replay();
}
