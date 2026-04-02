import React, { useEffect } from 'react';
import { AnimatePresence, motion } from 'framer-motion';

/**
 * Reusable modal component with framer-motion transitions.
 */
export default function Modal({ open, title, children, onClose, footer, fullScreen }) {
  useEffect(() => {
    if (!open) return;

    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose?.();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className={`fixed inset-0 z-50 flex items-center justify-center ${
            fullScreen ? 'p-0' : 'p-3'
          }`}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          aria-modal="true"
          role="dialog"
        >
          {/* Backdrop */}
          <motion.div
            className="absolute inset-0 bg-black/70 backdrop-blur-sm"
            onClick={onClose}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          />

          {/* Panel */}
          <motion.div
            className={`relative w-full bg-slate-900 text-slate-100 shadow-2xl overflow-hidden ${
              fullScreen ? 'max-w-none h-[100vh] rounded-none' : 'max-w-3xl rounded-2xl'
            }`}
            initial={{ y: 14, scale: 0.98, opacity: 0 }}
            animate={{ y: 0, scale: 1, opacity: 1 }}
            exit={{ y: 14, scale: 0.98, opacity: 0 }}
            transition={{ type: 'spring', stiffness: 260, damping: 22 }}
          >
            <div className={fullScreen ? 'h-full flex flex-col' : ''}>
            {(title || onClose) && (
              <div className="flex items-center justify-between p-5 border-b border-white/10 shrink-0">
                <div className="text-base font-semibold">{title}</div>
                <button
                  type="button"
                  onClick={onClose}
                  className="px-3 py-1 rounded-lg bg-white/5 hover:bg-white/10 transition-colors text-sm"
                >
                  Close
                </button>
              </div>
            )}

            <div className={fullScreen ? 'p-4 sm:p-5 flex-1 min-h-0 overflow-y-auto' : 'p-5'}>
              {children}
            </div>
            {footer ? <div className="p-5 border-t border-white/10 shrink-0">{footer}</div> : null}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

