// Chapter 06: side quests. Tools, writing and hobbies drift in at different speeds
// (parallax) and settle into a grid as the scene plays.
import { motion, useTransform } from 'framer-motion';
import { ArrowUpRight, Github } from 'lucide-react';
import { COLORS, SIDE_QUESTS } from './data';
import { Fade, Kicker, Scene, Wipe } from './motion';

function Drift({ p, from, className = '', children }) {
    const y = useTransform(p, [0, 0.55], [from, 0]);
    const opacity = useTransform(p, [0.02, 0.3], [0, 1]);
    return <motion.div className={className} style={{ y, opacity }}>{children}</motion.div>;
}

export default function SideQuests() {
    return (
        <Scene id="side-quests" vh={220} label="Side quests" flatOnPhone>
            {(p) => (
                <div className="h-full max-w-[1400px] mx-auto px-4 sm:px-8 lg:px-14 flex flex-col justify-center gap-6 sm:gap-8 py-10">
                    <div className="flex flex-wrap items-end justify-between gap-4">
                        <div>
                            <Fade p={p} at={[0, 0.05]}><Kicker>Chapter 06 · Side quests</Kicker></Fade>
                            <h2 className="m-0 mt-3 font-display uppercase leading-[0.9] text-[clamp(48px,6.5vw,104px)]"><Wipe p={p} at={[0.02, 0.12]}>Side quests</Wipe></h2>
                        </div>
                        <Fade p={p} at={[0.1, 0.2]} className="max-w-md text-soft">What I build, write and chase outside work.</Fade>
                    </div>
                    <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
                        {SIDE_QUESTS.tools.map((t, i) => (
                            <Drift key={t.title} p={p} from={i ? 260 : 160} className="col-span-2 sm:col-span-1 lg:row-span-2">
                                <div className="group h-full flex flex-col rounded-3xl bg-card border border-paper/10 overflow-hidden">
                                    <a href={t.href} className="block overflow-hidden aspect-[16/10]"><img src={t.image} alt={`${t.title} screen`} loading="lazy" decoding="async" className="w-full h-full object-cover object-top transition-transform duration-700 group-hover:scale-105" /></a>
                                    <div className="p-4 sm:p-5 flex flex-col gap-1 flex-1">
                                        <span className="font-mono text-[11px] tracking-[0.16em] text-amber">FREE TOOL</span>
                                        <a href={t.href} className="text-xl font-bold text-paper hover:text-amber inline-flex items-center gap-1.5">{t.title} <ArrowUpRight size={16} aria-hidden="true" /></a>
                                        <span className="text-sm text-muted">{t.line}</span>
                                        <a href={t.source} target="_blank" rel="noopener noreferrer" className="mt-auto pt-2 inline-flex items-center gap-1.5 text-xs font-mono text-muted hover:text-paper"><Github size={13} aria-hidden="true" /> Source</a>
                                    </div>
                                </div>
                            </Drift>
                        ))}
                        {SIDE_QUESTS.writing.map((w, i) => (
                            <Drift key={w.title} p={p} from={[120, 320, 200][i]}>
                                <a href={w.href} className="group h-full min-h-[120px] sm:min-h-[150px] flex flex-col justify-between rounded-3xl p-4 sm:p-5 text-paper hover:-translate-y-1 transition-transform" style={{ background: `linear-gradient(135deg, ${w.tint}, ${COLORS.card})` }}>
                                    <span className="font-mono text-[11px] tracking-[0.16em] text-cyan uppercase">{w.kicker}</span>
                                    <span className="font-display uppercase text-[clamp(26px,3vw,40px)] leading-none inline-flex items-end gap-2">{w.title}<ArrowUpRight size={20} aria-hidden="true" className="mb-1 opacity-60 group-hover:opacity-100" /></span>
                                </a>
                            </Drift>
                        ))}
                        <Drift p={p} from={240}>
                            <div className="h-full min-h-[120px] sm:min-h-[150px] flex flex-wrap content-start gap-2 rounded-3xl p-4 sm:p-5 border border-dashed border-paper/20">
                                <span className="w-full font-mono text-[11px] tracking-[0.16em] text-muted">OFF THE CLOCK</span>
                                {SIDE_QUESTS.hobbies.map((h) => <span key={h} className="px-3 py-1.5 rounded-full bg-paper/5 text-sm font-semibold">{h}</span>)}
                            </div>
                        </Drift>
                    </div>
                </div>
            )}
        </Scene>
    );
}
