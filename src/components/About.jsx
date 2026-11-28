import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Camera, MapPin, BookOpen, Trophy, ArrowUpRight, Flame, Cpu, User } from 'lucide-react';
import { MangaHeading, SpeechBubble, SfxBadge } from './MangaUI';
import { EXPRESSIONS } from '../data/characterExpressions';
import { LINKS } from '../siteConfig';

// What I'm good at, each backed by something I've shipped (details in Journey & Projects)
const strengths = [
    { name: 'Recommendation Engines', proof: 'Two-tower recommender serving 5M+ daily users', rank: 'S' },
    { name: 'Propensity & Churn', proof: 'Propensity model lifted conversion by 10%', rank: 'S' },
    { name: 'Customer Segmentation', proof: 'Segmentation raised marketing effectiveness by 10%', rank: 'A' },
    { name: 'Time-Series Forecasting', proof: 'Forecasts for 2,000+ stores, 25% more accurate', rank: 'S' },
    { name: 'Generative AI', proof: 'Building with LLMs and retrieval-augmented generation', rank: 'S' },
    { name: 'Team Leadership', proof: 'Leading data science teams since 2021', rank: 'S' },
];

const mlSkills = [
    'LLM', 'GenAI', 'Two-Tower Model', 'RAG',
    'Regression (Linear, Logistic)', 'Kalman Filters', 'Decision Tree',
    'Support Vector Machine', 'K-Nearest Neighbors', 'Random Forest',
    'Gradient Boosting', 'AdaBoost', 'PCA', 'Neural Networks', 'Optimization', 'OLS', 'Deep Learning'
];

const interests = [
    {
        title: 'Photography',
        url: 'https://images.unsplash.com/photo-1516035069371-29a1b244cc32?auto=format&fit=crop&w=400&q=70',
        href: LINKS.instagram,
        icon: Camera,
    },
    {
        title: 'Travel',
        url: 'https://images.unsplash.com/photo-1476514525535-07fb3b4ae5f1?auto=format&fit=crop&w=400&q=70',
        href: LINKS.travel,
        icon: MapPin,
    },
    {
        title: 'Soccer',
        url: 'https://images.unsplash.com/photo-1579952363873-27f3bade9f55?auto=format&fit=crop&w=400&q=70',
        icon: Trophy,
    },
    {
        title: 'Reading',
        url: 'https://images.unsplash.com/photo-1524995997946-a1c2e315a42f?auto=format&fit=crop&w=400&q=70',
        href: LINKS.blog,
        icon: BookOpen,
    },
];

const InterestTile = ({ item, index }) => {
    const Icon = item.icon;
    const inner = (
        <>
            <img
                src={item.url}
                alt=""
                loading="lazy"
                decoding="async"
                onError={(e) => { e.currentTarget.style.display = 'none'; }}
                className="absolute inset-0 w-full h-full object-cover grayscale contrast-125 group-hover:grayscale-0 group-hover:scale-110 transition-all duration-500"
            />
            <div className="absolute inset-0 halftone-dots opacity-35 group-hover:opacity-10 transition-opacity" aria-hidden="true" />
            <div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/35 to-transparent" />

            <span className="absolute top-2 right-2 bg-manga-gold border-2 border-ink px-1.5 py-0.5 font-mono text-[9px] font-bold text-ink">
                0{index + 1}
            </span>

            <div className="absolute inset-0 p-3 flex flex-col justify-end">
                <div className="flex items-center gap-1.5 bg-paper-card border-2 border-ink px-2 py-1 w-fit shadow-[2px_2px_0_#e62429]">
                    <Icon size={13} className="text-crimson" aria-hidden="true" />
                    <span className="text-ink text-xs font-display font-bold uppercase tracking-wide leading-tight">{item.title}</span>
                    {item.href && <ArrowUpRight size={12} className="text-ink/70" aria-hidden="true" />}
                </div>
            </div>
        </>
    );
    const className = 'group relative block bg-ink overflow-hidden border-[3px] border-ink shadow-manga-sm transition-all h-[132px]';

    return item.href ? (
        <motion.a
            href={item.href}
            target="_blank"
            rel="noopener noreferrer"
            whileHover={{ y: -4, rotate: index % 2 ? 1.5 : -1.5 }}
            className={`${className} hover:shadow-manga-red`}
        >
            {inner}
        </motion.a>
    ) : (
        <motion.div
            whileHover={{ y: -4, rotate: index % 2 ? 1.5 : -1.5 }}
            className={className}
        >
            {inner}
        </motion.div>
    );
};

const About = () => {
    const [selectedId, setSelectedId] = useState(EXPRESSIONS[0].id);
    const [lineIndexByMood, setLineIndexByMood] = useState(() =>
        Object.fromEntries(EXPRESSIONS.map((e) => [e.id, 0]))
    );
    const [clickCount, setClickCount] = useState(0);

    const selectedExpr = EXPRESSIONS.find((e) => e.id === selectedId) || EXPRESSIONS[0];
    const currentLines = selectedExpr.bioLines || [selectedExpr.line];
    const currentLineIdx = (lineIndexByMood[selectedExpr.id] || 0) % currentLines.length;
    const activeBioText = currentLines[currentLineIdx];

    const handleMoodClick = (exp) => {
        setClickCount((c) => c + 1);
        if (exp.id === selectedId) {
            // Clicking the active mood advances to its next quote
            setLineIndexByMood((prev) => ({
                ...prev,
                [exp.id]: ((prev[exp.id] || 0) + 1) % (exp.bioLines?.length || 1),
            }));
        } else {
            // Switching to another mood also rotates its line if it was visited before
            setLineIndexByMood((prev) => ({
                ...prev,
                [exp.id]: prev[exp.id] === undefined ? 0 : ((prev[exp.id] + 1) % (exp.bioLines?.length || 1)),
            }));
            setSelectedId(exp.id);
        }
    };

    return (
        <section id="about" className="py-24 bg-transparent relative">
            <div className="container mx-auto px-2 sm:px-4">

                <MangaHeading
                    chapter="CHAPTER 01"
                    kana="キャラクター紹介"
                    title="About Me"
                    subtitle="Character Sheet · Origin, Special Abilities & ML Arsenal"
                />

                <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 items-start">

                    {/* Left Column: Character Bio + Expression Sheet + Interests (6 cols) */}
                    <motion.div
                        initial={{ opacity: 0, x: -30 }}
                        whileInView={{ opacity: 1, x: 0 }}
                        viewport={{ once: true }}
                        transition={{ duration: 0.45 }}
                        className="lg:col-span-6 space-y-8"
                    >
                        {/* Interactive Manga Profile Panel */}
                        <div className="manga-panel p-5 md:p-7 overflow-hidden">
                            <div className="absolute top-0 right-0 w-28 h-28 halftone-dots opacity-40 pointer-events-none" aria-hidden="true" />

                            <div className="flex flex-wrap items-center justify-between gap-2 mb-5 pb-3 border-b-[3px] border-ink">
                                <h3 className="text-2xl font-manga tracking-wider uppercase text-ink flex items-center gap-2">
                                    <User size={20} className="text-crimson" aria-hidden="true" />
                                    Who I Am
                                </h3>
                                <SfxBadge text={selectedExpr.sfx} subtext={selectedExpr.label} color="gold" />
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-12 gap-5 items-center">
                                {/* Expression Portrait */}
                                <div className="sm:col-span-4 flex flex-col items-center">
                                    <div className="w-full max-w-[170px] aspect-[3/4] bg-paper border-[3px] border-ink shadow-manga-sm relative overflow-hidden flex items-end justify-center">
                                        <div className="absolute inset-0 speed-lines opacity-55" aria-hidden="true" />
                                        <AnimatePresence mode="wait">
                                            <motion.img
                                                key={selectedExpr.id}
                                                src={selectedExpr.src}
                                                alt={`Adarsh expression: ${selectedExpr.label}`}
                                                initial={{ opacity: 0, scale: 0.92 }}
                                                animate={{ opacity: 1, scale: 1 }}
                                                exit={{ opacity: 0, scale: 1.04 }}
                                                transition={{ duration: 0.16 }}
                                                className="relative z-10 w-[88%] h-[92%] object-contain object-bottom"
                                            />
                                        </AnimatePresence>
                                    </div>
                                    <span className="mt-2 font-mono text-[10px] font-bold uppercase tracking-wider text-text-muted">
                                        Tap any mood below
                                    </span>
                                </div>

                                {/* Dynamic Mood Speech Bubble */}
                                <div className="sm:col-span-8">
                                    <SpeechBubble tail="left" className="!p-4 md:!p-5">
                                        <div className="flex items-center justify-between gap-2 mb-2">
                                            <span className="font-mono text-[10px] font-bold uppercase tracking-widest text-crimson">
                                                ▸ MOOD: {selectedExpr.label}
                                            </span>
                                            <span className="font-mono text-[10px] font-bold text-text-muted">
                                                {currentLineIdx + 1}/{currentLines.length}
                                            </span>
                                        </div>
                                        <AnimatePresence mode="wait">
                                            <motion.p
                                                key={`${selectedExpr.id}-${currentLineIdx}-${clickCount}`}
                                                initial={{ opacity: 0, y: 6 }}
                                                animate={{ opacity: 1, y: 0 }}
                                                exit={{ opacity: 0, y: -6 }}
                                                transition={{ duration: 0.18 }}
                                                className="text-base md:text-lg leading-relaxed text-ink font-medium"
                                            >
                                                {activeBioText}
                                            </motion.p>
                                        </AnimatePresence>
                                    </SpeechBubble>
                                </div>
                            </div>

                            {/* Expression Picker Strip (All 8 Moods) */}
                            <div className="mt-5 pt-4 border-t-2 border-dashed border-ink/30">
                                <div className="grid grid-cols-4 sm:grid-cols-8 gap-2">
                                    {EXPRESSIONS.map((exp) => {
                                        const active = selectedExpr.id === exp.id;
                                        return (
                                            <button
                                                key={exp.id}
                                                type="button"
                                                onClick={() => handleMoodClick(exp)}
                                                title={`${exp.label} — click for new quote`}
                                                aria-label={`Select ${exp.label} mood`}
                                                aria-pressed={active}
                                                className={`p-1 border-2 border-ink transition-all ${
                                                    active
                                                        ? 'bg-crimson shadow-[3px_3px_0_#111115] -translate-y-1'
                                                        : 'bg-paper hover:bg-manga-gold'
                                                }`}
                                            >
                                                <img src={exp.src} alt="" className="w-full h-11 object-contain" />
                                            </button>
                                        );
                                    })}
                                </div>
                            </div>
                        </div>

                        {/* Personal Interests: 4 Manga Mini-Panels */}
                        <div>
                            <div className="flex items-center justify-between mb-4">
                                <h3 className="text-xl font-manga tracking-wider uppercase text-ink flex items-center gap-2">
                                    <span className="px-2 py-0.5 bg-ink text-manga-gold text-sm font-mono">SIDE QUESTS</span>
                                    Personal Interests
                                </h3>
                            </div>
                            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5">
                                {interests.map((item, index) => (
                                    <InterestTile key={item.title} item={item} index={index} />
                                ))}
                            </div>
                        </div>
                    </motion.div>

                    {/* Middle Column: What I Do / Special Abilities (3 cols) */}
                    <motion.div
                        initial={{ opacity: 0, y: 24 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        transition={{ delay: 0.12 }}
                        className="lg:col-span-3"
                    >
                        <div className="manga-panel p-5 md:p-6">
                            <div className="flex items-center justify-between border-b-[3px] border-ink pb-3 mb-5">
                                <div>
                                    <h3 className="text-2xl font-manga tracking-wider uppercase text-ink flex items-center gap-1.5">
                                        <Flame size={19} className="text-crimson" aria-hidden="true" />
                                        What I Do
                                    </h3>
                                    <p className="font-mono text-[10px] font-bold uppercase tracking-widest text-text-muted">
                                        SIGNATURE ABILITIES
                                    </p>
                                </div>
                            </div>

                            <ul className="space-y-4">
                                {strengths.map((s) => (
                                    <li key={s.name} className="group p-3 bg-paper border-2 border-ink hover:bg-manga-gold/25 transition-colors">
                                        <div className="flex items-center justify-between gap-2">
                                            <p className="text-sm font-display font-bold text-ink group-hover:text-crimson transition-colors">
                                                {s.name}
                                            </p>
                                            <span className="px-1.5 py-0.5 bg-ink text-manga-gold font-mono text-[10px] font-bold shrink-0">
                                                {s.rank}-RANK
                                            </span>
                                        </div>
                                        <p className="text-xs text-text-muted leading-snug mt-1 font-medium">{s.proof}</p>
                                        <div className="mt-2 h-1.5 w-full bg-paper-card border border-ink overflow-hidden" aria-hidden="true">
                                            <div className="h-full bg-crimson w-[88%] group-hover:w-full transition-all duration-300" />
                                        </div>
                                    </li>
                                ))}
                            </ul>
                        </div>
                    </motion.div>

                    {/* Right Column: Machine Learning Arsenal (3 cols) */}
                    <motion.div
                        initial={{ opacity: 0, x: 30 }}
                        whileInView={{ opacity: 1, x: 0 }}
                        viewport={{ once: true }}
                        transition={{ delay: 0.2 }}
                        className="lg:col-span-3"
                    >
                        <div className="manga-panel-dark p-5 md:p-6 overflow-hidden">
                            <div className="absolute inset-0 halftone-dots-light opacity-20 pointer-events-none" aria-hidden="true" />

                            <div className="relative z-10 flex items-center justify-between border-b-2 border-paper-card/25 pb-3 mb-5">
                                <div>
                                    <h3 className="text-2xl font-manga tracking-wider uppercase text-paper-card flex items-center gap-1.5">
                                        <Cpu size={19} className="text-manga-gold" aria-hidden="true" />
                                        Machine Learning
                                    </h3>
                                    <p className="font-mono text-[10px] font-bold uppercase tracking-widest text-manga-gold">
                                        TECHNIQUE ARSENAL
                                    </p>
                                </div>
                            </div>

                            <ul className="relative z-10 flex flex-wrap gap-2">
                                {mlSkills.map((skill, index) => (
                                    <motion.li
                                        key={skill}
                                        initial={{ opacity: 0, scale: 0.88 }}
                                        whileInView={{ opacity: 1, scale: 1 }}
                                        viewport={{ once: true }}
                                        transition={{ delay: index * 0.03 }}
                                        className={`px-2.5 py-1.5 text-[11px] font-mono font-bold border-2 transition-transform hover:-translate-y-0.5 cursor-default ${
                                            index % 3 === 0
                                                ? 'bg-crimson text-paper-card border-paper-card'
                                                : index % 3 === 1
                                                ? 'bg-manga-gold text-ink border-ink'
                                                : 'bg-paper-card text-ink border-ink'
                                        }`}
                                    >
                                        {skill}
                                    </motion.li>
                                ))}
                            </ul>

                            <div className="relative z-10 mt-6 pt-4 border-t-2 border-paper-card/20 flex items-center justify-between font-mono text-[10px] text-paper-card/75">
                                <span>17 TECHNIQUES MASTERED</span>
                                <span className="text-manga-gold">LVL MAX</span>
                            </div>
                        </div>
                    </motion.div>

                </div>
            </div>
        </section>
    );
};

export default About;
