import Navbar from './components/Navbar';
import Hero from './components/Hero';
import About from './components/About';
import Experience from './components/Experience';
import Projects from './components/Projects';
import Tools from './components/Tools';
import QuickGames from './components/QuickGames';
import Footer from './components/Footer';
import MouseFollower from './components/MouseFollower';
import { MotionConfig } from 'framer-motion';
import { MangaBackdrop } from './components/MangaUI';

function App() {
  return (
    <MotionConfig reducedMotion="user">
      <div id="top" className="min-h-screen text-ink selection:bg-crimson selection:text-paper-card overflow-x-hidden relative">
        <MouseFollower />
        <MangaBackdrop />
        <Navbar />

        {/* Subtle comic corner screentone washes */}
        <div className="fixed inset-0 -z-50 pointer-events-none overflow-hidden" aria-hidden="true">
          <div className="absolute -top-24 -right-24 w-[480px] h-[480px] rounded-full halftone-dots-red opacity-40" />
          <div className="absolute -bottom-32 -left-24 w-[520px] h-[520px] rounded-full halftone-dots opacity-30" />
        </div>

        <main className="relative">
          <div className="w-[92%] max-w-[1400px] mx-auto relative">
            <Hero />
            <About />
          </div>

          {/* Full-width manga story arc band */}
          <Experience />

          <div className="w-[92%] max-w-[1400px] mx-auto relative">
            <Projects />
            <Tools />
            <QuickGames />
          </div>
        </main>

        <Footer />
      </div>
    </MotionConfig>
  );
}

export default App;
