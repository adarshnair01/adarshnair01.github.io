// Scroll parallax: children drift at their own speed while their box crosses the screen.
// Only `transform` moves, and nothing moves for people who ask for reduced motion.
import { useRef } from 'react';
import { motion, useReducedMotion, useScroll, useTransform } from 'framer-motion';

export default function Parallax({ speed = 0.15, className = '', children }) {
    const ref = useRef(null);
    const reduce = useReducedMotion();
    const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] });
    const y = useTransform(scrollYProgress, [0, 1], [speed * 160, speed * -160]);
    return (
        <motion.div ref={ref} className={className} style={reduce ? undefined : { y }}>
            {children}
        </motion.div>
    );
}
