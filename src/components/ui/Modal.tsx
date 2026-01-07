import React from 'react';
import { X, GripHorizontal } from 'lucide-react';
import { motion, AnimatePresence, useDragControls } from 'framer-motion';

interface ModalProps {
    isOpen: boolean;
    onClose: () => void;
    title: string;
    children: React.ReactNode;
}

export default function Modal({ isOpen, onClose, title, children }: ModalProps) {
    const controls = useDragControls();

    return (
        <AnimatePresence>
            {isOpen && (
                <>
                    {/* Backdrop */}
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        onClick={onClose}
                        className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[90] transition-all"
                    />

                    {/* Draggable Modal Window */}
                    <div className="fixed inset-0 pointer-events-none z-[100] flex items-center justify-center">
                        <motion.div
                            initial={{ opacity: 0, scale: 0.95, y: 20 }}
                            animate={{ opacity: 1, scale: 1, y: 0 }}
                            exit={{ opacity: 0, scale: 0.95, y: 20 }}
                            transition={{ duration: 0.2 }}
                            drag
                            dragListener={false}
                            dragControls={controls}
                            dragMomentum={false}
                            dragElastic={0}
                            className="pointer-events-auto w-full max-w-4xl max-h-[85vh] flex flex-col bg-slate-900 border border-slate-700 rounded-xl shadow-2xl overflow-hidden"
                        >
                            {/* Draggable Header */}
                            <div
                                onPointerDown={(e) => controls.start(e)}
                                className="flex items-center justify-between p-4 border-b border-slate-700 bg-slate-800 cursor-move select-none"
                            >
                                <div className="flex items-center gap-2 text-slate-200">
                                    <GripHorizontal className="w-5 h-5 text-slate-500" />
                                    <h2 className="text-lg font-semibold">{title}</h2>
                                </div>
                                <button
                                    onClick={onClose}
                                    className="p-2 hover:bg-slate-700 rounded-full transition-colors text-slate-400 hover:text-white"
                                >
                                    <X className="w-5 h-5" />
                                </button>
                            </div>

                            {/* Scrollable Content */}
                            <div className="flex-1 overflow-y-auto p-6 bg-slate-900/95">
                                {children}
                            </div>
                        </motion.div>
                    </div>
                </>
            )}
        </AnimatePresence>
    );
}
