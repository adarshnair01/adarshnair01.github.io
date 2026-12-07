import { motion } from 'framer-motion';
import { ArrowUpRight, Github, Wrench } from 'lucide-react';
import { MangaHeading } from './MangaUI';
import { LINKS } from '../siteConfig';

// Free tools I built and run on this site. Each opens in its own app.
const tools = [
    {
        id: 'travelator',
        kana: '旅',
        title: 'Travelator',
        tagline: 'Turn a trip into a reel',
        desc: 'Drop in your trip photos and videos, or pick each place on a map. Travelator draws the route, sends a little car, train, ferry or plane between the stops and shows your photos at every place.',
        features: [
            'Builds the trip from the places and times saved in your photos',
            'Map story or photo + map layouts, in 9:16 or 16:9',
            'Pick the best 5 seconds of each video',
            'Polaroid, postcard, film-strip and scrapbook frames',
        ],
        tags: ['React', 'Remotion', 'd3-geo', 'Leaflet'],
        href: LINKS.travelator,
        source: 'https://github.com/adarshnair01/travelator',
        image: '/tools/travelator.webp',
        cta: 'Make a trip reel',
    },
    {
        id: 'lyrics-studio',
        kana: '歌',
        title: 'Lyric Studio',
        tagline: 'Painted lyric videos from a song',
        desc: 'Add pictures or short clips and a song. Lyric Studio writes out the lyrics with a speech model that runs in the browser, lets you fix and sync each line, and paints it all into a stop-motion lyric video.',
        features: [
            'Transcribes lyrics, including Indian-language songs',
            'Tap to sync your own lyrics line by line',
            'Gouache, pastel chalk, moonlit and soft film looks',
            'Exports an MP4 in 9:16, 4:5, 1:1 or 16:9',
        ],
        tags: ['React', 'Whisper', 'WebGPU', 'Mediabunny'],
        href: LINKS.lyricsStudio,
        source: 'https://github.com/adarshnair01/lyrics-studio',
        image: '/tools/lyrics-studio.webp',
        cta: 'Make a lyric video',
    },
];

const Tools = () => (
    <section id="tools" className="py-20 bg-transparent relative">
        <div className="container mx-auto px-2 sm:px-4">
            <MangaHeading
                chapter="CHAPTER 04"
                kana="道具箱"
                title="Tools I Built"
                subtitle="Free video makers that run right in your browser. No sign-up."
            />

            <div className="grid lg:grid-cols-2 gap-8">
                {tools.map((tool, index) => (
                    <motion.article
                        key={tool.id}
                        initial={{ opacity: 0, y: 28 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        transition={{ delay: index * 0.08 }}
                        className="group manga-panel-hover flex flex-col overflow-hidden"
                    >
                        <div className={`w-full px-4 py-2 border-b-[3px] border-ink flex items-center justify-between ${index === 0 ? 'bg-manga-gold text-ink' : 'bg-crimson text-paper-card'}`}>
                            <span className="font-mono text-xs font-bold uppercase tracking-widest flex items-center gap-1.5">
                                <Wrench size={13} aria-hidden="true" /> TOOL 0{index + 1}
                            </span>
                            <span className="font-display font-black text-sm" aria-hidden="true">{tool.kana}</span>
                        </div>

                        <a href={tool.href} className="block relative border-b-[3px] border-ink bg-ink overflow-hidden" aria-label={`Open ${tool.title}`}>
                            <img
                                src={tool.image}
                                alt={`${tool.title} screen`}
                                width="1024"
                                height="640"
                                loading="lazy"
                                decoding="async"
                                className="w-full aspect-[16/10] object-cover object-top transition-transform duration-500 group-hover:scale-[1.03]"
                            />
                            <span className="absolute bottom-3 right-3 bg-manga-gold border-2 border-ink px-2.5 py-0.5 font-manga text-sm tracking-wider text-ink shadow-[2px_2px_0_#111115]">
                                FREE
                            </span>
                        </a>

                        <div className="p-6 flex-1 flex flex-col gap-4 bg-paper-card">
                            <div>
                                <p className="font-mono text-[11px] font-bold uppercase tracking-widest text-crimson mb-1">{tool.tagline}</p>
                                <h3 className="text-3xl font-display font-bold text-ink mb-2">{tool.title}</h3>
                                <p className="text-text-muted text-sm leading-relaxed font-medium">{tool.desc}</p>
                            </div>

                            <ul className="grid sm:grid-cols-2 gap-2">
                                {tool.features.map((f) => (
                                    <li key={f} className="flex gap-2 text-[13px] font-medium text-ink leading-snug">
                                        <span className="mt-1.5 w-2 h-2 shrink-0 bg-crimson border border-ink" aria-hidden="true" />
                                        {f}
                                    </li>
                                ))}
                            </ul>

                            <div className="flex flex-wrap gap-1.5">
                                {tool.tags.map((tag) => (
                                    <span key={tag} className="px-2 py-0.5 text-[10px] font-mono font-bold text-ink bg-paper border-2 border-ink">{tag}</span>
                                ))}
                            </div>

                            <div className="mt-auto flex flex-wrap items-center gap-3 pt-2">
                                <a href={tool.href} className="manga-btn-primary">
                                    {tool.cta} <ArrowUpRight size={16} aria-hidden="true" />
                                </a>
                                <a href={tool.source} target="_blank" rel="noopener noreferrer" className="manga-btn-light">
                                    <Github size={16} aria-hidden="true" /> Source
                                </a>
                            </div>
                        </div>
                    </motion.article>
                ))}
            </div>
        </div>
    </section>
);

export default Tools;
