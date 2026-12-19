import { PERSON, SKILLS } from '../data/profile';
import { LINKS } from '../siteConfig';
import { Reveal, Section } from './ui';

const FACTS = [
    ['Now', 'Senior Data Science Manager (Lead Data Scientist), Yum! Digital & Technology'],
    ['Team', '9 data scientists and analysts'],
    ['Focus', 'LLM agents and RAG, personalisation, marketing science'],
    ['Education', 'M.Tech, Robotics and Automation, IIIT Allahabad'],
    ['Research', 'Two IEEE papers, 2025'],
    ['Based in', 'Bengaluru, India · remote'],
];

export default function About() {
    return (
        <Section id="about" n="01" eyebrow="About" title="A data scientist who started as an engineer, and still ships like one." titleClass="max-w-[18ch]">
            <div className="max-w-[580px] space-y-5 text-[16px] leading-relaxed text-soft sm:text-[17px]">
                <Reveal as="p" className="m-0">{PERSON.summary}</Reveal>
                <Reveal as="p" className="m-0">I began at MAQ Software writing search and chatbot features on AWS, moved to Kvantum Inc. to build NLP and forecasting systems, and stayed through its acquisition by Yum! Brands. Since 2021 I have led data science at Yum!, where my team&apos;s work ranges from a recommender serving 7M+ requests a day across international markets to a GenAI agent that answers 85% of KFC India&apos;s customer inquiries on WhatsApp.</Reveal>
                <Reveal as="p" className="m-0">I care about the whole path: the maths, the data, the API and the people who use the result. I publish research with IEEE, build open tools in my spare time, and write about what I learn.</Reveal>
                <Reveal as="p" className="m-0">Outside work it&apos;s Itachi, Messi, chess, badminton and long train rides. That side has its own page: <a href={LINKS.life} className="font-semibold text-light underline decoration-accent/60 underline-offset-4 hover:text-white">Off the clock →</a></Reveal>
            </div>
            <Reveal className="mt-10 max-w-[580px]">
                <dl className="glass m-0 divide-y divide-line">
                    {FACTS.map(([k, v]) => (
                        <div key={k} className="grid grid-cols-[96px_1fr] gap-3 px-5 py-3.5 text-sm">
                            <dt className="pt-0.5 font-mono text-[11px] uppercase tracking-[0.1em] text-muted">{k}</dt>
                            <dd className="m-0 text-text">{v}</dd>
                        </div>
                    ))}
                    <div className="grid grid-cols-[96px_1fr] gap-3 px-5 py-3.5 text-sm">
                        <dt className="pt-0.5 font-mono text-[11px] uppercase tracking-[0.1em] text-muted">Speaks</dt>
                        <dd className="m-0 text-text">{PERSON.languages.map((l) => l.name).join(', ')}</dd>
                    </div>
                </dl>
            </Reveal>
            <div id="skills" className="mt-16 max-w-[820px] scroll-mt-24">
                <p className="eyebrow m-0">Toolkit · the tools I reach for</p>
                <dl className="glass m-0 mt-4 divide-y divide-line">
                    {SKILLS.map((s) => (
                        <Reveal key={s.group} className="grid gap-3 px-5 py-4 sm:grid-cols-[170px_1fr]">
                            <dt className="text-sm font-semibold text-white">{s.group}</dt>
                            <dd className="m-0 flex flex-wrap gap-1.5">{s.items.map((t) => <span key={t} className={`chip ${s.group === 'GenAI' ? 'bg-genai/15 text-light' : ''}`}>{t}</span>)}</dd>
                        </Reveal>
                    ))}
                </dl>
            </div>
        </Section>
    );
}
