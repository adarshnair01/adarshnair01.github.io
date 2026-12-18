// "Ask about me": a side panel that answers questions by retrieving passages from this
// site (see lib/ask.js). It shows its steps like an agent trace and cites each source.
import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { ArrowUp, Check, CornerDownRight, Search, Sparkles, X } from 'lucide-react';
import useDialogFocus from '../hooks/useDialogFocus';
import { PASSAGE_COUNT, SUGGESTIONS, search } from '../lib/ask';
import { LINKS } from '../siteConfig';

const SECTION_NAMES = { about: 'About', ai: 'GenAI', work: 'Case studies', experience: 'Experience', credentials: 'Research', skills: 'Toolkit', built: 'Built', writing: 'Writing', contact: 'Contact' };

function Answer({ msg, onGo }) {
    const reduce = useReducedMotion();
    const [stage, setStage] = useState(reduce ? 3 : 0);
    useEffect(() => {
        if (reduce) return undefined;
        const t = [350, 800, 1150].map((ms, i) => setTimeout(() => setStage(i + 1), ms));
        return () => t.forEach(clearTimeout);
    }, [reduce]);
    const [top, ...more] = msg.hits;
    return (
        <div className="space-y-2">
            <ol className="m-0 list-none space-y-1.5 p-0 font-mono text-[11px] text-muted">
                {stage >= 1 && <li className="flex items-center gap-2"><Search size={12} aria-hidden="true" /> Searched {PASSAGE_COUNT} passages</li>}
                {stage >= 2 && <li className="flex items-center gap-2"><Check size={12} className="text-reco" aria-hidden="true" /> {top ? `Found ${msg.hits.length} relevant` : 'Nothing relevant found'}</li>}
            </ol>
            {stage >= 3 && (
                <motion.div initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} className="rounded-2xl rounded-tl-md border border-line bg-white/[0.04] px-4 py-3 text-[15px] leading-relaxed">
                    {top ? (
                        <>
                            <p className="m-0 text-xs font-semibold uppercase tracking-[0.1em] text-light">{top.title}</p>
                            <p className="mt-1.5 mb-0">{top.text}</p>
                            <button type="button" onClick={() => onGo(top.section)} className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-muted hover:text-white">
                                <CornerDownRight size={13} aria-hidden="true" /> Source: {SECTION_NAMES[top.section]} section
                            </button>
                            {more.length > 0 && (
                                <div className="mt-3 flex flex-wrap gap-1.5 border-t border-line pt-3">
                                    <span className="mr-1 text-xs text-muted">Also see</span>
                                    {more.map((h) => <button key={h.id} type="button" onClick={() => onGo(h.section)} className="chip hover:border-white/30">{h.title}</button>)}
                                </div>
                            )}
                        </>
                    ) : (
                        <p className="m-0">I couldn&apos;t find that on this site, and I only answer from what&apos;s here. Try another wording, or ask Adarsh directly at <a className="link" href={LINKS.email}>{LINKS.email.replace('mailto:', '')}</a>.</p>
                    )}
                </motion.div>
            )}
        </div>
    );
}

export default function Assistant({ open, onClose }) {
    const panel = useRef(null);
    const list = useRef(null);
    const [q, setQ] = useState('');
    const [msgs, setMsgs] = useState([]);
    useDialogFocus(panel, open, onClose);

    useEffect(() => { list.current?.scrollTo({ top: list.current.scrollHeight, behavior: 'smooth' }); }, [msgs]);

    const ask = (text) => {
        const question = text.trim();
        if (!question) return;
        setMsgs((m) => [...m, { id: Date.now(), question, hits: search(question, 3) }]);
        setQ('');
    };
    const go = (section) => {
        onClose();
        setTimeout(() => document.getElementById(section)?.scrollIntoView({ behavior: 'smooth' }), 80);
    };

    return (
        <AnimatePresence>
            {open && (
                <motion.div className="fixed inset-0 z-50" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                    <button type="button" aria-label="Close the assistant" tabIndex={-1} onClick={onClose} className="absolute inset-0 h-full w-full cursor-default bg-black/60 backdrop-blur-[2px]" />
                    <motion.aside ref={panel} role="dialog" aria-modal="true" aria-labelledby="ask-title"
                        initial={{ x: 40, opacity: 0 }} animate={{ x: 0, opacity: 1 }} exit={{ x: 40, opacity: 0 }} transition={{ type: 'spring', stiffness: 320, damping: 34 }}
                        className="absolute inset-y-0 right-0 flex w-full max-w-[460px] flex-col border-l border-line bg-[#0b0d12] ">
                        <div className="flex items-start justify-between gap-4 border-b border-line px-5 py-4">
                            <div>
                                <h2 id="ask-title" className="m-0 flex items-center gap-2 text-base font-semibold"><Sparkles size={17} className="text-light" aria-hidden="true" /> Ask about Adarsh</h2>
                                <p className="mt-1 mb-0 text-xs leading-snug text-muted">Answers are passages from this site, found by search in your browser. No AI model, so nothing is made up.</p>
                            </div>
                            <button type="button" onClick={onClose} aria-label="Close" className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-line bg-white/[0.04] text-white"><X size={16} /></button>
                        </div>
                        <div ref={list} className="flex-1 space-y-5 overflow-y-auto px-5 py-5" aria-live="polite">
                            {msgs.length === 0 && (
                                <div>
                                    <p className="m-0 text-sm text-soft">Ask about his work with LLMs and agents, the teams he leads, his research or how to reach him. Try:</p>
                                    <div className="mt-4 flex flex-col gap-2">
                                        {SUGGESTIONS.map((s) => (
                                            <button key={s} type="button" onClick={() => ask(s)} className="rounded-xl border border-line bg-white/[0.04] px-4 py-2.5 text-left text-sm text-white hover:border-light">{s}</button>
                                        ))}
                                    </div>
                                </div>
                            )}
                            {msgs.map((m) => (
                                <div key={m.id} className="space-y-3">
                                    <p className="m-0 ml-auto w-fit max-w-[85%] rounded-2xl rounded-br-md bg-accent px-4 py-2.5 text-sm text-white">{m.question}</p>
                                    <Answer msg={m} onGo={go} />
                                </div>
                            ))}
                        </div>
                        <form onSubmit={(e) => { e.preventDefault(); ask(q); }} className="border-t border-line bg-white/[0.04] p-3">
                            <label htmlFor="ask-input" className="sr-only">Your question</label>
                            <div className="flex items-center gap-2 rounded-full border border-line bg-[#0b0d12] py-1 pl-4 pr-1 focus-within:border-light">
                                <input id="ask-input" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Ask a question…" autoComplete="off" className="min-w-0 flex-1 bg-transparent py-2 text-[15px] text-white outline-none placeholder:text-muted" />
                                <button type="submit" disabled={!q.trim()} aria-label="Ask" className="flex h-9 w-9 items-center justify-center rounded-full bg-accent text-white disabled:opacity-30"><ArrowUp size={16} /></button>
                            </div>
                        </form>
                    </motion.aside>
                </motion.div>
            )}
        </AnimatePresence>
    );
}
