// GenAI and agents. Each capability card lights up its part of the scene behind:
// documents and vector store, the agent loop, the model, the evaluation ring.
import { useState } from 'react';
import { AI_CAPABILITIES, GENAI_STACK } from '../data/profile';
import { setFocus } from '../scene/bus';
import { Reveal, Section } from './ui';

export default function GenAI() {
    const [active, setActive] = useState(-1);
    const pick = (i) => { setActive(i); setFocus('ai', i); };

    return (
        <Section id="ai" n="02" eyebrow="GenAI & agents" title="LLMs that do real work, measured in production."
            intro="Retrieval, agents that act, models tuned to the business and an evaluation loop around all of it. Hover a card to see where it lives in the system.">
            <ul className="m-0 grid max-w-[620px] list-none gap-4 p-0 sm:grid-cols-2" onMouseLeave={() => pick(-1)}>
                {AI_CAPABILITIES.map((c, i) => (
                    <Reveal as="li" key={c.id} delay={i * 0.06}>
                        <button type="button" onMouseEnter={() => pick(i)} onFocus={() => pick(i)} onClick={() => pick(active === i ? -1 : i)} aria-pressed={active === i}
                            className={`glass flex h-full w-full flex-col p-5 text-left transition-colors duration-300 ${active === i ? 'border-light/50 bg-[#111833]/80' : ''}`}>
                            <span className="font-mono text-[11px] text-light">0{i + 1}</span>
                            <span className="mt-2 text-[17px] font-semibold leading-snug text-white">{c.title}</span>
                            <span className="mt-2 text-sm leading-relaxed text-soft">{c.body}</span>
                            <span className="mt-4 border-t border-line pt-3 text-sm text-text"><span className="text-reco">→</span> {c.proof}</span>
                            <span className="mt-3 flex flex-wrap gap-1.5">{c.tags.map((t) => <span key={t} className="chip">{t}</span>)}</span>
                        </button>
                    </Reveal>
                ))}
            </ul>
            <Reveal className="mt-8 flex max-w-[620px] flex-wrap gap-1.5">
                <span className="eyebrow mr-2 self-center">Stack</span>
                {GENAI_STACK.map((t) => <span key={t} className="chip bg-genai/15 text-light">{t}</span>)}
            </Reveal>
        </Section>
    );
}
