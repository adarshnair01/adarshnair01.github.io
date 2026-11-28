import { Github, Linkedin, Mail, Instagram } from 'lucide-react';
import { LINKS } from '../siteConfig';
import { MangaHeading, SpeechBubble, SfxBadge } from './MangaUI';

const Footer = () => {
    return (
        <footer id="contact" className="relative pt-20 pb-12 mt-14 bg-panel-grey text-paper-card border-t-[4px] border-ink overflow-hidden">
            <div className="absolute inset-x-0 top-0 h-3 manga-stripe" aria-hidden="true" />
            <div className="absolute inset-0 halftone-dots-red opacity-25 pointer-events-none" aria-hidden="true" />

            <div className="container mx-auto px-4 relative z-10 max-w-5xl">
                <MangaHeading
                    chapter="EPILOGUE"
                    kana="つづく"
                    title="Let's Connect"
                    dark
                />

                {/* Manga Epilogue Panel */}
                <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-center bg-paper text-ink border-[4px] border-paper-card shadow-[8px_8px_0_#e62429] p-6 md:p-10">
                    {/* Standing Character Pose */}
                    <div className="md:col-span-4 flex flex-col items-center justify-end relative">
                        <div className="w-full max-w-[210px] h-[250px] bg-manga-gold border-[3px] border-ink shadow-manga-sm relative overflow-hidden flex items-end justify-center">
                            <div className="absolute inset-0 speed-lines opacity-45" aria-hidden="true" />
                            <img
                                src="/character/pose-front.webp"
                                alt="Adarsh Nair manga character"
                                className="relative z-10 h-[92%] w-auto object-contain"
                            />
                        </div>
                        <SfxBadge text="NEXT ARC?" color="crimson" className="-mt-3 z-20" />
                    </div>

                    {/* Speech Bubble & Contact Actions */}
                    <div className="md:col-span-8 space-y-6 text-center md:text-left">
                        <SpeechBubble tail="left">
                            <p className="text-ink text-base md:text-lg font-semibold leading-relaxed">
                                Have a data science problem, a role, or an idea you&apos;d like to talk through?
                                My inbox is open and I&apos;ll get back to you as soon as I can.
                            </p>
                        </SpeechBubble>

                        <div className="flex flex-col sm:flex-row items-center md:items-start gap-4">
                            <a href={LINKS.email} target="_blank" rel="noopener noreferrer" className="manga-btn-primary">
                                <Mail size={18} aria-hidden="true" /> Email Me
                            </a>
                            <span className="font-mono text-sm font-bold text-ink bg-paper-card border-2 border-ink px-4 py-3">
                                {LINKS.email.replace('mailto:', '')}
                            </span>
                        </div>

                        <div className="flex justify-center md:justify-start gap-4 pt-2">
                            {[
                                { href: LINKS.github, label: 'GitHub', Icon: Github },
                                { href: LINKS.linkedin, label: 'LinkedIn', Icon: Linkedin },
                                { href: LINKS.instagram, label: 'Instagram', Icon: Instagram },
                            ].map((item) => (
                                <a
                                    key={item.label}
                                    href={item.href}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    aria-label={item.label}
                                    className="w-12 h-12 bg-paper-card border-[3px] border-ink shadow-manga-sm flex items-center justify-center text-ink hover:bg-manga-gold hover:-translate-y-1 transition-all"
                                >
                                    <item.Icon size={22} />
                                </a>
                            ))}
                        </div>
                    </div>
                </div>

                {/* Classic Manga End Card */}
                <div className="mt-12 text-center space-y-2">
                    <p className="font-manga text-3xl md:text-4xl tracking-widest text-manga-gold uppercase">
                        つづく — To Be Continued...
                    </p>
                    <p className="text-paper-card/80 text-sm font-semibold">
                        Crafted with ink &amp; caffeine by Adarsh Nair
                    </p>
                    <p className="text-paper-card/55 font-mono text-xs">
                        © {new Date().getFullYear()} All rights reserved.
                    </p>
                </div>
            </div>
        </footer>
    );
};

export default Footer;
