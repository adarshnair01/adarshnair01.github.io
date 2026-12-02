// Chapter 02: the journey across India. The trail draws city to city as you scroll;
// each stop's card fades in as its city lights up and out as the next leg starts.
import { useReducedMotion } from 'framer-motion';
import { COLORS, JOURNEY } from './data';
import IndiaMap from './IndiaMap';
import { Fade, Kicker, Scene } from './motion';

const AT = [0.06, 0.3, 0.54, 0.78]; // when each city is reached

export default function Journey() {
    const reduce = useReducedMotion();
    const stops = JOURNEY.map((j, i) => ({ city: j.city, at: AT[i], align: j.city === 'hyderabad' ? 'left' : 'right' }));
    return (
        <Scene id="journey" vh={420} label="The journey">
            {(p) => (
                <div className="h-full max-w-[1400px] mx-auto px-4 sm:px-8 lg:px-14 flex flex-col lg:flex-row items-center justify-center gap-4 lg:gap-16">
                    {reduce ? (
                        <div className="flex-1 min-w-0 w-full">
                            <Kicker>Chapter 02 · The journey</Kicker>
                            <ol className="list-none m-0 mt-6 p-0 flex flex-col gap-6">
                                {JOURNEY.map((j) => (
                                    <li key={j.city}>
                                        <div className="font-mono text-sm tracking-[0.2em] text-amber">{j.years}</div>
                                        <div className="mt-1 font-display uppercase leading-[0.9] text-[clamp(36px,4vw,56px)]">{j.place.split(',').pop().trim()}</div>
                                        <div className="mt-2 text-lg font-semibold">{j.title} <span className="font-normal text-muted">· {j.place}</span></div>
                                        <p className="mt-1 mb-0 max-w-[520px] text-soft">{j.line}</p>
                                    </li>
                                ))}
                            </ol>
                        </div>
                    ) : (
                    <div className="relative flex-1 min-w-0 w-full min-h-[300px] lg:min-h-[420px]">
                        <Fade p={p} at={[0, 0.04]}><Kicker>Chapter 02 · The journey</Kicker></Fade>
                        {JOURNEY.map((j, i) => {
                            const start = AT[i] - 0.05;
                            const end = i < AT.length - 1 ? AT[i + 1] - 0.05 : 1.2;
                            return (
                                <Fade key={j.city} p={p} at={i < AT.length - 1 ? [start, start + 0.05, end - 0.04, end] : [start, start + 0.05]} className="absolute left-0 right-0 top-12 lg:top-16">
                                    <div className="font-mono text-sm tracking-[0.2em] text-amber">{j.years}</div>
                                    <div className="mt-2 font-display uppercase leading-[0.9] text-[clamp(44px,6.4vw,92px)]">{j.place.split(',').pop().trim()}</div>
                                    <div className="mt-4 text-xl sm:text-2xl font-semibold">{j.title}</div>
                                    <div className="mt-1 text-muted">{j.place}</div>
                                    <p className="mt-4 mb-0 max-w-[460px] text-soft leading-relaxed">{j.line}</p>
                                </Fade>
                            );
                        })}
                    </div>
                    )}
                    <div className="flex-1 min-w-0 w-full max-w-[460px] lg:max-w-[540px]">
                        <IndiaMap p={p} stops={stops} className="w-full h-auto max-h-[56svh] lg:max-h-[84svh]" />
                        <Fade p={p} at={[0.8, 0.86]} className="mt-2 text-center font-mono text-xs tracking-[0.16em]" style={{ color: COLORS.muted }}>NEXT: THE FORECASTING YEARS ↓</Fade>
                    </div>
                </div>
            )}
        </Scene>
    );
}
