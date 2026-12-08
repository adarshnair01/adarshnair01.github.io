// What Adarsh builds with LLMs, each capability tied to shipped work.
import { Bot, Database, FlaskConical, ShieldCheck } from 'lucide-react';
import { AI_CAPABILITIES, GENAI_STACK } from '../data/profile';
import EmbeddingMap from './EmbeddingMap';
import { Reveal, Section } from './ui';

const ICONS = { rag: Database, agents: Bot, finetune: FlaskConical, eval: ShieldCheck };

export default function GenAI() {
    return (
        <Section id="ai" eyebrow="GenAI and agents" title="LLMs that do real work: grounded, measured, and cheap enough to run."
            intro="Since leading the LLM integration into Yum!'s customer support, most of my new work starts with a language model. These are the four things I build, and where each one is running.">
            <div className="grid gap-4 md:grid-cols-2">
                {AI_CAPABILITIES.map((a, i) => {
                    const Icon = ICONS[a.id];
                    return (
                        <Reveal key={a.id} delay={i * 0.05} className="flex flex-col rounded-2xl border border-line bg-card p-6 shadow-card">
                            <div className="flex items-center gap-3">
                                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-accent-soft text-accent"><Icon size={20} aria-hidden="true" /></span>
                                <h3 className="m-0 text-lg font-semibold">{a.title}</h3>
                            </div>
                            <p className="mt-4 mb-0 leading-relaxed">{a.body}</p>
                            <p className="mt-4 mb-0 border-l-2 border-moss pl-3 text-sm font-medium text-ink">{a.proof}</p>
                            <div className="mt-5 flex flex-wrap gap-1.5">{a.tags.map((t) => <span key={t} className="chip">{t}</span>)}</div>
                        </Reveal>
                    );
                })}
            </div>
            <Reveal className="mt-10">
                <h3 className="m-0 font-serif text-2xl font-medium">My work as an embedding space</h3>
                <p className="mt-2 mb-5 max-w-2xl text-[15px] leading-relaxed">Everything I work on, laid out the way a model would see it: related skills sit together. Point at any of them to see its nearest neighbours.</p>
                <EmbeddingMap />
            </Reveal>
            <Reveal className="mt-8 flex flex-wrap items-center gap-2 rounded-2xl border border-dashed border-line px-5 py-4">
                <span className="eyebrow mr-2">GenAI stack</span>
                {GENAI_STACK.map((t) => <span key={t} className="chip">{t}</span>)}
                <span className="ml-auto text-sm text-muted">Certified: DeepLearning.AI, Generative AI with LLMs</span>
            </Reveal>
        </Section>
    );
}
