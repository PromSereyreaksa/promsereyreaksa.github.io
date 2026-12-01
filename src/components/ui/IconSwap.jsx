import { AnimatePresence, motion, useReducedMotion } from 'motion/react';

/**
 * Swaps between icons with a scale + blur + fade transition.
 * Pass a stable `swapKey` per icon state; `children` is the icon to show.
 */
export default function IconSwap({ swapKey, children, className = '' }) {
  const reduceMotion = useReducedMotion();
  const hidden = reduceMotion
    ? { opacity: 0 }
    : { opacity: 0, scale: 0.4, filter: 'blur(4px)' };

  return (
    <span className={`icon-swap ${className}`}>
      <AnimatePresence initial={false} mode="popLayout">
        <motion.span
          key={swapKey}
          className="icon-swap__item"
          initial={hidden}
          animate={{ opacity: 1, scale: 1, filter: 'blur(0px)' }}
          exit={hidden}
          transition={{ type: 'spring', duration: 0.35, bounce: 0.2 }}
        >
          {children}
        </motion.span>
      </AnimatePresence>
    </span>
  );
}
