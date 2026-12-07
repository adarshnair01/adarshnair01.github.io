import { useState } from 'react';
import { MotionConfig } from 'framer-motion';
import Header from './components/Header';
import Hero from './components/Hero';
import About from './components/About';
import GenAI from './components/GenAI';
import CaseStudies from './components/CaseStudies';
import Experience from './components/Experience';
import Credentials from './components/Credentials';
import Skills from './components/Skills';
import Built from './components/Built';
import Writing from './components/Writing';
import Contact from './components/Contact';
import Assistant from './components/Assistant';

export default function App() {
  const [asking, setAsking] = useState(false);
  const ask = () => setAsking(true);
  return (
    <MotionConfig reducedMotion="user">
      <a href="#about" className="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-[60] focus:rounded-full focus:bg-ink focus:px-4 focus:py-2 focus:text-white">Skip to content</a>
      <Header onAsk={ask} />
      <main>
        <Hero onAsk={ask} />
        <About />
        <GenAI />
        <CaseStudies />
        <Experience />
        <Credentials />
        <Skills />
        <Built />
        <Writing />
      </main>
      <Contact onAsk={ask} />
      <Assistant open={asking} onClose={() => setAsking(false)} />
    </MotionConfig>
  );
}
