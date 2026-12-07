import { useRef } from "react";
import { createPortal } from "react-dom";
import useDialogFocus from "../hooks/useDialogFocus";
import { motion, AnimatePresence } from "framer-motion";
import { X } from "lucide-react";

const FullScreenOverlay = ({ isOpen, onClose, title, children }) => {
    const dialogRef = useRef(null);
    useDialogFocus(dialogRef, isOpen, onClose);

    const content = (
        <AnimatePresence>
            {isOpen && (
                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="fixed inset-0 z-[200] bg-ink text-snow flex flex-col border-[6px] border-ink"
                    ref={dialogRef}
                    tabIndex={-1}
                    role="dialog"
                    aria-modal="true"
                    aria-label={typeof title === 'string' ? title : undefined}
                >
                    {/* Header Controls */}
                    <div className="absolute top-0 left-0 right-0 p-4 md:p-6 flex justify-between items-start z-50 pointer-events-none">
                        <div className="bg-manga-gold text-ink px-5 py-2.5 pointer-events-auto border-[3px] border-ink shadow-[4px_4px_0_#e62429]">
                            <h3 className="text-xl font-manga tracking-wider uppercase">
                                {title}
                            </h3>
                        </div>

                        <button
                            onClick={onClose}
                            aria-label="Close (Esc)"
                            className="relative bg-crimson hover:bg-paper-card text-paper-card hover:text-ink p-3 transition-all pointer-events-auto border-[3px] border-ink shadow-[4px_4px_0_#ffbe0b] group"
                        >
                            <X size={26} />
                            <span className="absolute top-full right-0 mt-2 bg-paper-card text-ink border-2 border-ink font-mono text-xs font-bold px-2 py-1 opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap">
                                Close (ESC)
                            </span>
                        </button>
                    </div>

                    <div className="flex-1 w-full h-full flex items-center justify-center p-4 md:p-8 overflow-hidden relative bg-night">
                        <div className="absolute inset-0 speed-lines-light opacity-30 pointer-events-none" aria-hidden="true" />

                        <div className="w-full h-full max-w-7xl max-h-[85vh] flex items-center justify-center relative z-10">
                            {children}
                        </div>
                    </div>
                </motion.div>
            )}
        </AnimatePresence>
    );

    if (typeof document === 'undefined') return content;
    return createPortal(content, document.body);
};

export default FullScreenOverlay;
