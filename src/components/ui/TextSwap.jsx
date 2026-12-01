import { useEffect, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';

/**
 * Cycles through `items`, blurring each word out and the next one in while
 * the wrapper springs to the new width.
 */
export default function TextSwap({ items, interval = 2600, className = '' }) {
  const [index, setIndex] = useState(0);
  const reduceMotion = useReducedMotion();

  useEffect(() => {
    if (items.length < 2) return undefined;
    const id = window.setInterval(() => {
      if (!document.hidden) setIndex((value) => (value + 1) % items.length);
    }, interval);
    return () => window.clearInterval(id);
  }, [items.length, interval]);

  const enter = reduceMotion ? { opacity: 0 } : { opacity: 0, y: '0.55em', filter: 'blur(6px)' };
  const leave = reduceMotion ? { opacity: 0 } : { opacity: 0, y: '-0.55em', filter: 'blur(6px)' };

  return (
    <>
      <span className="sr-only">{items.join(', ')}</span>
      <motion.span
        layout
        aria-hidden="true"
        className={`text-swap ${className}`}
        transition={{ type: 'spring', duration: 0.5, bounce: 0 }}
      >
        <AnimatePresence mode="popLayout" initial={false}>
          <motion.span
            key={items[index]}
            className="text-swap__item"
            initial={enter}
            animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
            exit={leave}
            transition={{ type: 'spring', duration: 0.55, bounce: 0 }}
          >
            {items[index]}
          </motion.span>
        </AnimatePresence>
      </motion.span>
    </>
  );
}
