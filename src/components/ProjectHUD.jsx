import { motion, AnimatePresence } from 'framer-motion';
import { useRef } from 'react';
import { createPortal } from 'react-dom';
import useDialogFocus from '../hooks/useDialogFocus';
import { X, Github, ChevronLeft, ChevronRight, Zap, Target, Layers, Swords, Sparkles, FileText, Star } from 'lucide-react';

const DossierHeading = ({ icon: Icon, children }) => (
    <h3 className="text-ink text-lg font-manga tracking-wider uppercase mb-3 flex items-center gap-2 border-b-[3px] border-ink pb-2">
        <Icon size={17} className="text-crimson" /> {children}
    </h3>
);

const ProjectHUD = ({ isOpen, onClose, project, onNext, onPrev }) => {
    // Esc closes, arrow keys page through projects, Tab stays inside the dialog
    const dialogRef = useRef(null);
    useDialogFocus(dialogRef, isOpen, onClose, { ArrowRight: onNext, ArrowLeft: onPrev });

    const content = (
        <AnimatePresence>
            {isOpen && project && (
                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="fixed inset-0 z-[150] bg-ink/85 backdrop-blur-sm flex items-center justify-center p-3 md:p-8"
                    onClick={onClose}
                    ref={dialogRef}
                    tabIndex={-1}
                    role="dialog"
                    aria-modal="true"
                    aria-label={project.title}
                >
                    <motion.div
                        key={project.id}
                        initial={{ y: 50, scale: 0.96, opacity: 0 }}
                        animate={{ y: 0, scale: 1, opacity: 1 }}
                        exit={{ y: 40, scale: 0.96, opacity: 0 }}
                        transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
                        onClick={(e) => e.stopPropagation()}
                        className="relative w-full max-w-6xl max-h-[92vh] flex flex-col bg-paper border-[4px] border-ink shadow-[12px_12px_0_#e62429] overflow-hidden"
                    >
                        {/* Top Warning Hatch */}
                        <div className="h-3 manga-stripe shrink-0 border-b-2 border-ink" aria-hidden="true" />

                        <div className="flex-1 overflow-y-auto text-ink relative">
                            <div className="absolute inset-0 halftone-dots opacity-15 pointer-events-none" aria-hidden="true" />

                            {/* Sticky Manga Dossier Header */}
                            <div className="sticky top-0 z-20 bg-paper-card border-b-[3px] border-ink px-5 md:px-8 py-4 flex flex-wrap items-center justify-between gap-3">
                                <div>
                                    <p className="text-crimson font-mono text-xs font-bold uppercase tracking-[0.25em] flex items-center gap-2">
                                        <FileText size={13} /> CLASSIFIED DOSSIER · {project.id}
                                    </p>
                                    <h2 className="text-2xl md:text-4xl font-manga tracking-wider uppercase text-ink leading-tight">
                                        {project.title}
                                    </h2>
                                </div>

                                <div className="flex items-center gap-2">
                                    {project.note && (
                                        <span className="px-3 py-1.5 text-xs font-mono font-bold text-ink bg-paper border-2 border-ink">
                                            {project.note}
                                        </span>
                                    )}
                                    {project.link && (
                                        <a
                                            href={project.link}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="px-3 py-2 bg-manga-gold border-2 border-ink text-ink hover:bg-ink hover:text-paper-card transition-colors flex items-center gap-1.5 text-xs font-mono font-bold uppercase shadow-[2px_2px_0_#111115]"
                                        >
                                            <Github size={15} /> <span className="hidden md:inline">Source</span>
                                        </a>
                                    )}
                                    <button
                                        onClick={onPrev}
                                        aria-label="Previous project"
                                        className="p-2 bg-paper-card border-2 border-ink hover:bg-manga-gold transition-colors shadow-[2px_2px_0_#111115]"
                                    >
                                        <ChevronLeft size={18} />
                                    </button>
                                    <button
                                        onClick={onNext}
                                        aria-label="Next project"
                                        className="p-2 bg-paper-card border-2 border-ink hover:bg-manga-gold transition-colors shadow-[2px_2px_0_#111115]"
                                    >
                                        <ChevronRight size={18} />
                                    </button>
                                    <button
                                        onClick={onClose}
                                        aria-label="Close"
                                        className="p-2 bg-crimson text-paper-card border-2 border-ink hover:bg-ink transition-colors shadow-[2px_2px_0_#111115]"
                                    >
                                        <X size={18} />
                                    </button>
                                </div>
                            </div>

                            <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12">
                                {/* Left column: Splash preview, stats, stack */}
                                <div className="lg:col-span-4 p-5 md:p-7 lg:border-r-[3px] border-ink space-y-6 bg-paper-card/70">
                                    <div className="relative p-2 bg-paper-card border-[3px] border-ink shadow-manga -rotate-1">
                                        <img
                                            src={project.image}
                                            alt={`${project.title} preview`}
                                            width="1024"
                                            height="1024"
                                            decoding="async"
                                            className="w-full aspect-[4/3] object-cover border-2 border-ink"
                                        />
                                        <span className="mt-2 block text-center font-manga tracking-wider uppercase text-lg text-crimson">
                                            {project.title}
                                        </span>
                                    </div>

                                    <div className="grid grid-cols-2 gap-3">
                                        <div className="bg-paper-card p-3 border-[2.5px] border-ink shadow-manga-sm">
                                            <div className="font-mono text-[10px] font-bold text-text-muted uppercase tracking-wider">Latency</div>
                                            <div className="text-ink font-manga text-2xl flex items-center gap-1 mt-0.5">
                                                <Zap size={16} className="text-crimson" />{project.latency || 'N/A'}
                                            </div>
                                        </div>
                                        <div className="bg-manga-gold p-3 border-[2.5px] border-ink shadow-manga-sm">
                                            <div className="font-mono text-[10px] font-bold text-ink/75 uppercase tracking-wider">Accuracy</div>
                                            <div className="text-ink font-manga text-2xl flex items-center gap-1 mt-0.5">
                                                <Target size={16} className="text-ink" />{project.accuracy || 'N/A'}
                                            </div>
                                        </div>
                                    </div>

                                    <div>
                                        <DossierHeading icon={Layers}>Tech Arsenal</DossierHeading>
                                        <div className="flex flex-wrap gap-2">
                                            {project.tags.map((tag) => (
                                                <span
                                                    key={tag}
                                                    className="px-2.5 py-1 bg-ink text-paper-card text-xs font-mono font-bold border-2 border-ink"
                                                >
                                                    {tag}
                                                </span>
                                            ))}
                                        </div>
                                    </div>
                                </div>

                                {/* Right column: Narrative, Features, Challenge vs Solution, Impact */}
                                <div className="lg:col-span-8 p-5 md:p-8 space-y-8 bg-paper">
                                    <div className="bg-paper-card border-[3px] border-ink shadow-manga-sm p-5">
                                        <DossierHeading icon={FileText}>Mission Brief</DossierHeading>
                                        <p className="text-base md:text-lg leading-relaxed font-medium text-ink">
                                            {project.technicalDesc || project.desc}
                                        </p>
                                    </div>

                                    <div>
                                        <DossierHeading icon={Sparkles}>Core Capabilities</DossierHeading>
                                        <ul className="grid md:grid-cols-2 gap-3">
                                            {project.features?.map((feat) => (
                                                <li
                                                    key={feat}
                                                    className="flex items-start gap-2.5 text-sm font-semibold bg-paper-card border-2 border-ink p-3 shadow-[2px_2px_0_#111115]"
                                                >
                                                    <Star size={15} className="mt-0.5 shrink-0 text-crimson fill-manga-gold" />
                                                    <span>{feat}</span>
                                                </li>
                                            ))}
                                        </ul>
                                    </div>

                                    <div>
                                        <DossierHeading icon={Swords}>Challenge vs. Solution</DossierHeading>
                                        <div className="grid md:grid-cols-2 gap-4">
                                            <div className="p-4 bg-paper-card border-[3px] border-ink shadow-[4px_4px_0_#e62429] flex gap-3 items-start">
                                                <img src="/character/expr-fierce.webp" alt="" className="w-12 h-14 object-contain shrink-0 border-2 border-ink bg-paper" />
                                                <div>
                                                    <span className="text-crimson font-mono font-bold text-xs uppercase tracking-widest block mb-1">
                                                        Boss Fight: The Challenge
                                                    </span>
                                                    <p className="text-sm font-medium text-ink leading-relaxed">{project.challenge}</p>
                                                </div>
                                            </div>

                                            <div className="p-4 bg-paper-card border-[3px] border-ink shadow-[4px_4px_0_#10b981] flex gap-3 items-start">
                                                <img src="/character/expr-happy.webp" alt="" className="w-12 h-14 object-contain shrink-0 border-2 border-ink bg-paper" />
                                                <div>
                                                    <span className="text-pine-deep font-mono font-bold text-xs uppercase tracking-widest block mb-1">
                                                        Finishing Move: Solution
                                                    </span>
                                                    <p className="text-sm font-medium text-ink leading-relaxed">{project.solution}</p>
                                                </div>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="bg-panel-grey text-paper-card border-[3px] border-ink p-5 shadow-manga-red">
                                        <div className="grid grid-cols-3 gap-4">
                                            {project.metrics?.map((metric) => (
                                                <div key={metric.label} className="text-center">
                                                    <div className="text-3xl md:text-5xl font-manga tracking-wider text-manga-gold">
                                                        {metric.value}
                                                    </div>
                                                    <div className="font-mono text-[10px] md:text-xs text-paper-card/80 uppercase tracking-widest mt-1">
                                                        {metric.label}
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div className="h-3 manga-stripe-red shrink-0 border-t-2 border-ink" aria-hidden="true" />
                    </motion.div>
                </motion.div>
            )}
        </AnimatePresence>
    );

    if (typeof document === 'undefined') return content;
    return createPortal(content, document.body);
};

export default ProjectHUD;
