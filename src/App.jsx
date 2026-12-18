import { useState } from 'react';
import { MotionConfig } from 'framer-motion';
import Stage from './scene/Stage';
import Header from './components/Header';
import Hero from './components/Hero';
import About from './components/About';
import GenAI from './components/GenAI';
import CaseStudies from './components/CaseStudies';
import Experience from './components/Experience';
import Research from './components/Research';
import Built from './components/Built';
import Contact, { Writing } from './components/Contact';
import Assistant from './components/Assistant';
import { ReelBand, ReelDialog } from './components/Reel';

export default function App() {
    const [asking, setAsking] = useState(false);
    const [reel, setReel] = useState(false);
    const ask = () => setAsking(true);
    return (
        <MotionConfig reducedMotion="user">
            <a href="#about" className="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-[60] focus:rounded-full focus:bg-accent focus:px-4 focus:py-2 focus:text-white">Skip to content</a>
            <Stage />
            <Header onAsk={ask} />
            <main>
                <Hero onReel={() => setReel(true)} />
                <About />
                <GenAI />
                <CaseStudies />
                <ReelBand onOpen={() => setReel(true)} />
                <Experience />
                <Research />
                <Built />
                <Writing />
            </main>
            <Contact onAsk={ask} />
            <Assistant open={asking} onClose={() => setAsking(false)} />
            <ReelDialog open={reel} onClose={() => setReel(false)} />
        </MotionConfig>
    );
}
