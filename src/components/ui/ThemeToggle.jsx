import { useEffect, useRef, useState } from 'react';
import { Moon, Sun } from 'lucide-react';
import IconSwap from './IconSwap.jsx';

const getTheme = () =>
  typeof document !== 'undefined' && document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light';

/**
 * Light/dark toggle. Where the View Transitions API exists, the new theme is
 * revealed with a circle that grows out of the button.
 */
export default function ThemeToggle() {
  // null until mounted: the server can't know the theme, so CSS picks the icon until then.
  const [theme, setTheme] = useState(null);
  const buttonRef = useRef(null);

  useEffect(() => {
    setTheme(getTheme());
  }, []);

  const apply = (next) => {
    document.documentElement.dataset.theme = next;
    try {
      localStorage.setItem('theme', next);
    } catch {
      /* storage unavailable */
    }
    setTheme(next);
  };

  const toggle = () => {
    const next = getTheme() === 'dark' ? 'light' : 'dark';
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (!document.startViewTransition || reduceMotion) {
      apply(next);
      return;
    }

    const rect = buttonRef.current.getBoundingClientRect();
    const x = rect.left + rect.width / 2;
    const y = rect.top + rect.height / 2;
    const endRadius = Math.hypot(Math.max(x, window.innerWidth - x), Math.max(y, window.innerHeight - y));

    const transition = document.startViewTransition(() => apply(next));
    transition.ready.then(() => {
      document.documentElement.animate(
        { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${endRadius}px at ${x}px ${y}px)`] },
        { duration: 520, easing: 'cubic-bezier(0.65, 0, 0.35, 1)', pseudoElement: '::view-transition-new(root)' }
      );
    });
  };

  const isDark = theme === 'dark';

  return (
    <button
      ref={buttonRef}
      type="button"
      className="theme-toggle"
      onClick={toggle}
      aria-label={isDark ? 'Switch to light theme' : 'Switch to dark theme'}
      title={isDark ? 'Light theme' : 'Dark theme'}
    >
      {theme === null ? (
        <span className="theme-toggle__static" aria-hidden="true">
          <Sun size={16} className="theme-toggle__sun" />
          <Moon size={16} className="theme-toggle__moon" />
        </span>
      ) : (
        <IconSwap swapKey={theme}>{isDark ? <Sun size={16} /> : <Moon size={16} />}</IconSwap>
      )}
    </button>
  );
}
