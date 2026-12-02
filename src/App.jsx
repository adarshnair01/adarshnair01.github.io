import { useState } from 'react';
import { MotionConfig } from 'framer-motion';
import TopBar from './story/TopBar';
import ColdOpen from './story/ColdOpen';
import Origin from './story/Origin';
import Journey from './story/Journey';
import KvantumScene from './story/KvantumScene';
import YumScene from './story/YumScene';
import CaseStudies from './story/CaseStudies';
import SideQuests from './story/SideQuests';
import NextChapter from './story/NextChapter';
import FilmModal from './film/FilmModal';

// The portfolio as a story: a cold open with a 42-second film, then chapters that play
// as you scroll (and rewind when you scroll back).
export default function App() {
  const [film, setFilm] = useState(false);
  const play = () => setFilm(true);
  return (
    <MotionConfig reducedMotion="user">
      <a href="#origin" className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[70] focus:px-4 focus:py-2 focus:rounded-full focus:bg-amber focus:text-ink">Skip to the story</a>
      <TopBar />
      <main className="relative overflow-x-clip">
        <ColdOpen onPlay={play} />
        <Origin />
        <Journey />
        <KvantumScene />
        <YumScene />
        <CaseStudies />
        <SideQuests />
      </main>
      <NextChapter onPlay={play} />
      <FilmModal open={film} onClose={() => setFilm(false)} />
    </MotionConfig>
  );
}
