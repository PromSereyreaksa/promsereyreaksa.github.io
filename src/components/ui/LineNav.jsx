import { useEffect, useState } from 'react';

/**
 * Fixed vertical section nav. Each section is a short line; the active one
 * (scroll-spied) and the hovered one stretch out and reveal their label.
 * With `revealAfter` (an element id), it stays hidden until that element scrolls up into view.
 */
export default function LineNav({ items, revealAfter }) {
  const [active, setActive] = useState(items[0]?.id);
  const [visible, setVisible] = useState(!revealAfter);

  useEffect(() => {
    const sections = items.map((item) => document.getElementById(item.id)).filter(Boolean);
    if (!sections.length) return undefined;

    const revealEl = revealAfter ? document.getElementById(revealAfter) : null;

    const update = () => {
      if (revealEl) setVisible(revealEl.getBoundingClientRect().top <= window.innerHeight * 0.6);
      // The active section is the last one whose top has passed 40% of the viewport.
      const marker = window.innerHeight * 0.4;
      let current = sections[0].id;
      for (const section of sections) {
        if (section.getBoundingClientRect().top <= marker) current = section.id;
      }
      const atBottom = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4;
      setActive(atBottom ? sections[sections.length - 1].id : current);
    };

    let frame = 0;
    const onScroll = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(update);
    };

    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, [items, revealAfter]);

  return (
    <nav className="line-nav" aria-label="On this page" data-visible={visible || undefined}>
      <ul>
        {items.map((item) => (
          <li key={item.id}>
            <a
              href={`#${item.id}`}
              className="line-nav__link"
              aria-current={active === item.id ? 'location' : undefined}
            >
              <span className="line-nav__line" aria-hidden="true" />
              <span className="line-nav__label">{item.label}</span>
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}
