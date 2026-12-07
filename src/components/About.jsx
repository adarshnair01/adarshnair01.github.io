import { PERSON } from '../data/profile';
import { Reveal, Section } from './ui';

const FACTS = [
    ['Now', 'Senior Data Science Manager (Lead Data Scientist), Yum! Digital & Technology'],
    ['Team', '9 data scientists and analysts'],
    ['Focus', 'LLM agents and RAG, personalisation, marketing science'],
    ['Based in', 'Bengaluru, India · remote'],
    ['Studied', 'M.Tech, Robotics and Automation, IIIT Allahabad'],
];

export default function About() {
    return (
        <Section id="about" eyebrow="About" title="A data scientist who started as an engineer, and still ships like one.">
            <div className="grid gap-12 lg:grid-cols-[220px_1fr] lg:gap-12">
                <div className="hidden lg:block" />
                <div className="grid gap-10 md:grid-cols-[1.3fr_1fr]">
                    <Reveal className="space-y-5 text-[17px] leading-relaxed">
                        <p className="m-0">{PERSON.summary}</p>
                        <p className="m-0">I began at MAQ Software writing search and chatbot features on AWS, moved to Kvantum Inc. to build NLP and forecasting systems, and stayed through its acquisition by Yum! Brands. Since 2021 I have led data science at Yum!, where my team&apos;s work ranges from a recommender serving 7M+ requests a day across international markets to a GenAI agent that answers 85% of KFC India&apos;s customer inquiries on WhatsApp.</p>
                        <p className="m-0">I care about the whole path: the maths, the data, the API and the people who use the result. I publish research with IEEE, build open tools in my spare time, and write about what I learn.</p>
                    </Reveal>
                    <Reveal delay={0.1}>
                        <dl className="m-0 divide-y divide-line rounded-2xl border border-line bg-card">
                            {FACTS.map(([k, v]) => (
                                <div key={k} className="grid grid-cols-[88px_1fr] gap-3 px-5 py-3.5 text-sm">
                                    <dt className="font-mono text-[11px] uppercase tracking-[0.14em] text-muted pt-0.5">{k}</dt>
                                    <dd className="m-0 text-ink">{v}</dd>
                                </div>
                            ))}
                            <div className="grid grid-cols-[88px_1fr] gap-3 px-5 py-3.5 text-sm">
                                <dt className="font-mono text-[11px] uppercase tracking-[0.14em] text-muted pt-0.5">Speaks</dt>
                                <dd className="m-0 text-ink">{PERSON.languages.map((l) => l.name).join(', ')}</dd>
                            </div>
                        </dl>
                    </Reveal>
                </div>
            </div>
        </Section>
    );
}
