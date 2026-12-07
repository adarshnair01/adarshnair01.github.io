import { useRef } from 'react';
import { motion, useTransform } from 'framer-motion';
import { GraduationCap, Swords } from 'lucide-react';
import { SfxBadge } from './MangaUI';
import useCursorFollow from '../hooks/useCursorFollow';

const experience = [
    {
        role: 'Senior Data Science Manager',
        company: 'Yum! Brands',
        period: '2022 - Present',
        desc: 'Manage a team of data scientists and analysts to build customer propensity and churn models, as well as a recommendation engine to enhance customer experience and revenue growth for a leading restaurant brand.',
    },
    {
        role: 'Data Science Manager',
        company: 'Yum! Brands',
        period: '2021 - 2022',
        desc: 'Led a team of data scientists and analysts to develop predictive models, segmentation strategies, and pricing optimization algorithms, resulting in a 10% increase in conversion rates through a propensity model and a 10% increase in marketing effectiveness through customer segmentation.',
    },
    {
        role: 'Principal Data Scientist',
        company: 'Kvantum Inc.',
        period: '2020 - 2021',
        desc: 'Managed end-to-end development of a sales forecasting system with cross-functional teams, improving forecast accuracy by 25%, while conducting data analysis and creating visualizations for technical and non-technical stakeholders.',
    },
    {
        role: 'Senior Data Scientist',
        company: 'Kvantum Inc.',
        period: '2019 - 2020',
        desc: 'Lead the end-to-end design, development, and deployment of time series predictive modeling solutions.',
    },
    {
        role: 'Data Scientist',
        company: 'Kvantum Inc.',
        period: '2017 - 2019',
        desc: 'Monitored technical aspects of the delivery for several projects and develop new NLP components.',
    },
    {
        role: 'Software Developer',
        company: 'MAQ Software',
        period: '2016 - 2017',
        desc: 'Design software architecture, Develop algorithms and Ensure quality of code.',
    }
];

const education = [
    {
        degree: "Master's Degree in Information Technology",
        school: "Indian Institute of Information Technology, Allahabad (2014 - 2016)",
    },
    {
        degree: "Bachelor's Degree in Information Technology",
        school: "Government Engineering College, Bhavnagar (2009 - 2013)",
    }
];

const EXPERIENCE_INK_POSES = [
    { zone: 'far-left', src: '/character/ink-dash-left.webp' },
    { zone: 'mid-left', src: '/character/ink-guard-left.webp' },
    { zone: 'center', src: '/character/ink-power-center.webp' },
    { zone: 'mid-right', src: '/character/ink-guard-right.webp' },
    { zone: 'far-right', src: '/character/ink-strike-right.webp' },
    { zone: 'up', src: '/character/ink-uppercut.webp' },
    { zone: 'down', src: '/character/ink-power-center.webp' },
];

const Experience = () => {
    const bannerRef = useRef(null);
    const { smoothX, smoothY, zone } = useCursorFollow(bannerRef);
    const actionX = useTransform(smoothX, [-1, 1], [-14, 14]);
    const actionY = useTransform(smoothY, [-1, 1], [-6, 8]);
    const actionRotateY = useTransform(smoothX, [-1, 1], [-12, 12]);
    const activeActionSrc = (EXPERIENCE_INK_POSES.find((p) => p.zone === zone) || EXPERIENCE_INK_POSES[2]).src;

    return (
        <section id="experience" className="relative overflow-hidden py-12">

            {/* Full-Width Manga Story Arc Splash Header */}
            <div ref={bannerRef} style={{ perspective: 900 }} className="relative w-full min-h-[300px] md:min-h-[340px] overflow-hidden bg-gradient-to-b from-panel-grey-light via-panel-grey to-[#272a36] text-paper-card border-y-[4px] border-ink flex items-center justify-center">
                <div className="absolute inset-0 speed-lines-light opacity-60 pointer-events-none" aria-hidden="true" />
                <div className="absolute inset-0 halftone-dots-red opacity-40 pointer-events-none" aria-hidden="true" />
                <div className="absolute inset-x-0 top-0 h-3 manga-stripe" aria-hidden="true" />
                <div className="absolute inset-x-0 bottom-0 h-3 manga-stripe-red" aria-hidden="true" />

                {/* Left & Right Character Poses on Desktop */}
                <motion.img
                    src="/character/pose-back.webp"
                    alt=""
                    aria-hidden="true"
                    style={{ x: actionX, y: actionY }}
                    className="hidden md:block absolute left-[4%] lg:left-[10%] bottom-2 h-[265px] w-auto object-contain opacity-85 drop-shadow-[0_0_20px_rgba(255,190,11,0.3)]"
                />
                <motion.div
                    style={{ x: actionX, y: actionY, rotateY: actionRotateY, transformStyle: 'preserve-3d' }}
                    className="hidden md:block absolute right-[4%] lg:right-[8%] bottom-2 w-[260px] h-[280px] pointer-events-none"
                >
                    {EXPERIENCE_INK_POSES.filter((p, i, arr) => arr.findIndex((q) => q.src === p.src) === i).map((pose) => (
                        <img
                            key={pose.src}
                            src={pose.src}
                            alt=""
                            aria-hidden="true"
                            className={`absolute bottom-0 left-1/2 -translate-x-1/2 h-full w-auto object-contain object-bottom drop-shadow-[0_0_24px_rgba(230,36,41,0.45)] transition-all duration-150 ease-out ${
                                activeActionSrc === pose.src ? 'opacity-90 scale-100' : 'opacity-0 scale-[0.97]'
                            }`}
                        />
                    ))}
                </motion.div>

                <div className="relative z-10 text-center px-4 py-12 max-w-xl">
                    <div className="inline-flex items-center gap-2 mb-3">
                        <span className="px-3 py-1 bg-manga-gold text-ink font-mono text-xs font-bold uppercase tracking-[0.22em] border-2 border-paper-card">
                            CHAPTER 02
                        </span>
                        <span className="px-2.5 py-1 bg-crimson text-paper-card font-display font-black text-xs tracking-widest border-2 border-paper-card">
                            ストーリー
                        </span>
                    </div>
                    <h2
                        className="text-5xl md:text-7xl font-manga tracking-wider uppercase text-paper-card mb-2"
                        style={{ textShadow: '5px 5px 0 #e62429' }}
                    >
                        My Journey
                    </h2>
                    <p className="font-mono text-xs md:text-sm uppercase tracking-[0.22em] text-manga-gold font-bold">
                        FROM CODE ARCHITECT TO DATA SCIENCE LEADER
                    </p>
                </div>
            </div>

            {/* Storyboard Arc Timeline */}
            <div className="relative container mx-auto px-4 pt-16 pb-6 max-w-5xl">
                <div className="relative">
                    {/* Bold Comic Ink Gutter Spine */}
                    <div className="absolute left-6 md:left-1/2 top-0 bottom-0 w-1 -translate-x-1/2 bg-ink" aria-hidden="true" />

                    <ol className="space-y-10 relative">
                        {experience.map((item, index) => {
                            const left = index % 2 === 0;
                            const arcNumber = `ARC 0${experience.length - index}`;
                            const accentBg = index === 0 ? 'bg-crimson text-paper-card' : index % 2 === 1 ? 'bg-manga-gold text-ink' : 'bg-ink text-paper-card';

                            return (
                                <motion.li
                                    key={index}
                                    initial={{ opacity: 0, y: 36 }}
                                    whileInView={{ opacity: 1, y: 0 }}
                                    viewport={{ once: true, margin: '-50px' }}
                                    transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
                                    className={`relative pl-16 md:pl-0 md:w-1/2 ${left ? 'md:pr-14' : 'md:ml-auto md:pl-14'}`}
                                >
                                    {/* Spine Manga Issue Marker */}
                                    <div
                                        aria-hidden="true"
                                        className={`absolute z-10 top-5 w-10 h-10 border-[3px] border-ink shadow-[3px_3px_0_#111115] flex items-center justify-center font-manga text-base ${accentBg} ${
                                            left ? 'left-1 md:left-auto md:-right-5' : 'left-1 md:-left-5'
                                        }`}
                                    >
                                        {experience.length - index}
                                    </div>

                                    <div className="manga-panel-hover p-6 md:p-7 overflow-hidden group">
                                        <div className="absolute top-0 right-0 w-20 h-20 halftone-dots opacity-35 pointer-events-none" aria-hidden="true" />

                                        <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                                            <span className="px-2.5 py-0.5 bg-ink text-manga-gold font-mono text-[11px] font-bold uppercase tracking-widest">
                                                {item.period}
                                            </span>
                                            <span className="font-mono text-[10px] font-bold uppercase tracking-widest text-crimson">
                                                {arcNumber}
                                            </span>
                                        </div>

                                        <h3 className="text-2xl font-display font-bold text-ink leading-tight mb-1 group-hover:text-crimson transition-colors">
                                            {item.role}
                                        </h3>
                                        <p className="inline-block px-2 py-0.5 bg-paper border-2 border-ink font-mono font-bold text-xs uppercase tracking-widest text-ink mb-3">
                                            @ {item.company}
                                        </p>
                                        <p className="text-sm md:text-base leading-relaxed text-text-muted font-medium">
                                            {item.desc}
                                        </p>
                                    </div>
                                </motion.li>
                            );
                        })}
                    </ol>

                    {/* Education: Training Arc */}
                    <div className="relative mt-20 pt-6">
                        <div className="text-center mb-8">
                            <SfxBadge text="ORIGIN ARC" subtext="// TRAINING" color="gold" className="mb-3" />
                            <h3 className="text-3xl md:text-4xl font-manga tracking-wider uppercase text-ink flex items-center justify-center gap-3">
                                <GraduationCap className="text-crimson" size={32} aria-hidden="true" />
                                Education
                            </h3>
                        </div>

                        <div className="grid md:grid-cols-2 gap-6">
                            {education.map((item, index) => (
                                <motion.div
                                    key={index}
                                    initial={{ opacity: 0, y: 20 }}
                                    whileInView={{ opacity: 1, y: 0 }}
                                    viewport={{ once: true }}
                                    transition={{ delay: index * 0.12 }}
                                    className="manga-panel p-6 md:p-7 overflow-hidden"
                                >
                                    <div className="h-2 w-full bg-crimson -mx-6 -mt-6 mb-5 border-b-[3px] border-ink" style={{ width: 'calc(100% + 3rem)' }} aria-hidden="true" />
                                    <div className="flex items-start justify-between gap-3">
                                        <div>
                                            <span className="font-mono text-[10px] font-bold uppercase tracking-widest text-crimson block mb-1">
                                                ACADEMY ARCHIVE 0{index + 1}
                                            </span>
                                            <h4 className="text-xl font-display font-bold text-ink mb-2">{item.degree}</h4>
                                            <p className="text-text-muted text-sm font-bold uppercase tracking-wide">{item.school}</p>
                                        </div>
                                        <Swords size={22} className="text-ink/30 shrink-0" aria-hidden="true" />
                                    </div>
                                </motion.div>
                            ))}
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
};

export default Experience;
