import { useId, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';

const spring = { type: 'spring', duration: 0.45, bounce: 0 };

/** Chevrons that point outward when collapsed and fold inward when open. */
function ChevronsIcon({ open }) {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <motion.path initial={false} animate={{ d: open ? 'M7 20 L12 15 L17 20' : 'M7 15 L12 20 L17 15' }} transition={spring} />
      <motion.path initial={false} animate={{ d: open ? 'M7 4 L12 9 L17 4' : 'M7 9 L12 4 L17 9' }} transition={spring} />
    </svg>
  );
}

function ExperienceItem({ item, defaultOpen }) {
  const [open, setOpen] = useState(defaultOpen);
  const reduceMotion = useReducedMotion();
  const panelId = useId();

  return (
    <li className="work-item" data-open={open || undefined}>
      <button type="button" className="work-item__trigger" aria-expanded={open} aria-controls={panelId} onClick={() => setOpen((v) => !v)}>
        <span className="work-item__logo">
          <img src={item.image} alt="" width="40" height="40" loading="lazy" decoding="async" />
        </span>
        <span className="work-item__heading">
          <span className="work-item__title">{item.title}</span>
          <span className="work-item__org">{item.organization}</span>
        </span>
        <span className="work-item__time">{item.time}</span>
        <span className="work-item__chevron">
          <ChevronsIcon open={open} />
        </span>
      </button>

      <AnimatePresence initial={false}>
        {open ? (
          <motion.div
            id={panelId}
            className="work-item__panel"
            initial={reduceMotion ? { opacity: 0 } : { height: 0, opacity: 0 }}
            animate={reduceMotion ? { opacity: 1 } : { height: 'auto', opacity: 1 }}
            exit={reduceMotion ? { opacity: 0 } : { height: 0, opacity: 0 }}
            transition={spring}
          >
            <ul className="work-item__details">
              {item.details.map((detail, index) => (
                <motion.li
                  key={detail}
                  initial={reduceMotion ? false : { opacity: 0, y: 6, filter: 'blur(3px)' }}
                  animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
                  transition={{ ...spring, delay: 0.05 + index * 0.05 }}
                >
                  {detail}
                </motion.li>
              ))}
            </ul>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </li>
  );
}

/**
 * Work history list: logo, role, organization and dates, each expandable to show details.
 * Only the first item starts open unless `openAll` is set.
 */
export default function WorkExperience({ items, openAll = false }) {
  return (
    <ul className="work-list">
      {items.map((item, index) => (
        <ExperienceItem key={`${item.organization}-${item.title}`} item={item} defaultOpen={openAll || index === 0} />
      ))}
    </ul>
  );
}
