import { motion } from 'framer-motion';
import { useState } from 'react';
import FullScreenOverlay from './FullScreenOverlay';
import TableTennisGame from './games/TableTennisGame';
import PenaltyGame from './games/PenaltyGame';
import SantaMazeGame from './games/SantaMazeGame';
import TicTacToeGame from './games/TicTacToeGame';
import ArcheryGame from './games/ArcheryGame';
import RacingGame from './games/RacingGame';
import { MangaHeading } from './MangaUI';

const games = [
    { id: 'santa', icon: '🎅', title: 'Santa Maze', desc: 'Deliver the gift', Component: SantaMazeGame },
    { id: 'archery', icon: '🏹', title: 'Archery', desc: 'Hit the star', Component: ArcheryGame },
    { id: 'tictactoe', icon: '⛄', title: 'Tic Tac Toe', desc: 'A game of strategy', Component: TicTacToeGame },
    { id: 'tennis', icon: '🏓', title: 'Table Tennis', desc: 'Pong arcade', Component: TableTennisGame },
    { id: 'penalty', icon: '⚽', title: 'Penalty Kick', desc: 'Test your aim', Component: PenaltyGame },
    { id: 'racing', icon: '🏎️', title: 'Turbo Racer', desc: 'Dodge the traffic', Component: RacingGame },
];

const QuickGames = () => {
    const [activeGame, setActiveGame] = useState(null);
    const current = games.find((g) => g.id === activeGame);

    return (
        <section id="games" className="py-20 bg-transparent relative">
            <div className="container mx-auto px-2 sm:px-4">
                <MangaHeading
                    chapter="BONUS CHAPTER"
                    kana="おまけアーケード"
                    title="Quick Games"
                    subtitle="Take a break and test your skills."
                />

                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
                    {games.map((game, i) => (
                        <motion.button
                            type="button"
                            key={game.id}
                            whileHover={{ y: -5, rotate: i % 2 === 0 ? -1.5 : 1.5 }}
                            whileTap={{ scale: 0.96 }}
                            onClick={() => setActiveGame(game.id)}
                            className="manga-panel hover:shadow-manga-red p-5 flex flex-col items-center text-center group overflow-hidden"
                        >
                            <span className="w-full text-[9px] font-mono font-bold uppercase tracking-widest text-text-muted flex items-center justify-between mb-3">
                                <span>OMAKE 0{i + 1}</span>
                                <span className="text-crimson opacity-0 group-hover:opacity-100 transition-opacity font-manga text-xs">PLAY!</span>
                            </span>

                            <div className="w-16 h-16 bg-manga-gold border-[3px] border-ink shadow-[3px_3px_0_#111115] flex items-center justify-center mb-3 text-3xl group-hover:bg-crimson group-hover:scale-110 transition-all">
                                {game.icon}
                            </div>

                            <h3 className="text-base font-display font-bold text-ink mb-1 leading-tight group-hover:text-crimson transition-colors">
                                {game.title}
                            </h3>
                            <p className="text-[11px] font-medium text-text-muted">{game.desc}</p>
                        </motion.button>
                    ))}
                </div>
            </div>

            <FullScreenOverlay
                isOpen={!!current}
                onClose={() => setActiveGame(null)}
                title={current ? `${current.icon} ${current.title}` : ''}
            >
                {current && <current.Component />}
            </FullScreenOverlay>
        </section>
    );
};

export default QuickGames;
