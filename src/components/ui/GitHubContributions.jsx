import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const SKELETON_WEEKS = 53;

const parseDate = (iso) => {
  const [y, m, d] = iso.split('-').map(Number);
  return new Date(y, m - 1, d);
};

const formatDate = (iso) =>
  parseDate(iso).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' });

/** Groups a flat list of days into Sunday-first week columns. */
function toWeeks(days) {
  if (!days.length) return [];
  const weeks = [];
  let week = new Array(parseDate(days[0].date).getDay()).fill(null);
  for (const day of days) {
    week.push(day);
    if (week.length === 7) {
      weeks.push(week);
      week = [];
    }
  }
  if (week.length) weeks.push(week);
  return weeks;
}

/** Month labels placed on the first week column that starts in a new month. */
function toMonthLabels(weeks) {
  const labels = [];
  let lastMonth = -1;
  weeks.forEach((week, index) => {
    const first = week.find(Boolean);
    if (!first) return;
    const month = parseDate(first.date).getMonth();
    if (month !== lastMonth) {
      if (lastMonth !== -1 || index === 0) labels.push({ index, label: MONTHS[month] });
      lastMonth = month;
    }
  });
  // Drop a leading label that would collide with the next one.
  if (labels.length > 1 && labels[1].index - labels[0].index < 3) labels.shift();
  return labels;
}

/**
 * Year-long GitHub contribution heatmap with hover tooltips.
 * Data comes from the public github-contributions-api; on failure the section collapses
 * to a plain profile link.
 */
export default function GitHubContributions({ username }) {
  const [state, setState] = useState({ status: 'loading', days: [], total: 0 });
  const [tooltip, setTooltip] = useState(null);
  const wrapRef = useRef(null);
  const scrollRef = useRef(null);
  const [fade, setFade] = useState({ left: false, right: false });

  useEffect(() => {
    const controller = new AbortController();
    fetch(`https://github-contributions-api.jogruber.de/v4/${encodeURIComponent(username)}?y=last`, {
      signal: controller.signal,
    })
      .then((response) => {
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        return response.json();
      })
      .then((data) => {
        const days = Array.isArray(data.contributions) ? data.contributions : [];
        const total = data.total?.lastYear ?? days.reduce((sum, day) => sum + day.count, 0);
        setState({ status: days.length ? 'ready' : 'error', days, total });
      })
      .catch((error) => {
        if (error.name !== 'AbortError') setState({ status: 'error', days: [], total: 0 });
      });
    return () => controller.abort();
  }, [username]);

  const weeks = useMemo(() => toWeeks(state.days), [state.days]);
  const months = useMemo(() => toMonthLabels(weeks), [weeks]);

  const updateFade = () => {
    const el = scrollRef.current;
    if (!el) return;
    setFade({
      left: el.scrollLeft > 2,
      right: el.scrollLeft + el.clientWidth < el.scrollWidth - 2,
    });
  };

  // On narrow screens, keep the most recent weeks in view until the visitor scrolls themselves.
  useLayoutEffect(() => {
    const el = scrollRef.current;
    if (!el) return undefined;
    let userScrolled = false;
    const markUserScroll = () => {
      userScrolled = true;
    };
    const pinToEnd = () => {
      if (!userScrolled) el.scrollLeft = el.scrollWidth;
      updateFade();
    };
    const observer = new ResizeObserver(pinToEnd);
    observer.observe(el);
    if (el.firstElementChild) observer.observe(el.firstElementChild);
    el.addEventListener('pointerdown', markUserScroll);
    el.addEventListener('wheel', markUserScroll, { passive: true });
    el.addEventListener('touchstart', markUserScroll, { passive: true });
    pinToEnd();
    return () => {
      observer.disconnect();
      el.removeEventListener('pointerdown', markUserScroll);
      el.removeEventListener('wheel', markUserScroll);
      el.removeEventListener('touchstart', markUserScroll);
    };
  }, [state.status]);

  const showTooltip = (event) => {
    const cell = event.target.closest('[data-date]');
    if (!cell || !wrapRef.current) return;
    const cellRect = cell.getBoundingClientRect();
    const wrapRect = wrapRef.current.getBoundingClientRect();
    const count = Number(cell.dataset.count);
    setTooltip({
      x: cellRect.left - wrapRect.left + cellRect.width / 2,
      y: cellRect.top - wrapRect.top,
      text: `${count === 0 ? 'No' : count} contribution${count === 1 ? '' : 's'} on ${formatDate(cell.dataset.date)}`,
    });
  };

  const profileUrl = `https://github.com/${username}`;

  if (state.status === 'error') {
    return (
      <p className="gh-fallback">
        Contribution graph unavailable right now. <a href={profileUrl}>See activity on GitHub</a>.
      </p>
    );
  }

  const loading = state.status === 'loading';
  const columns = loading ? Array.from({ length: SKELETON_WEEKS }, () => new Array(7).fill(null)) : weeks;

  return (
    <div className="gh-contrib" ref={wrapRef} data-loading={loading || undefined}>
      <div className="gh-contrib__scroll" data-fade-left={fade.left || undefined} data-fade-right={fade.right || undefined}>
        <div className="gh-contrib__viewport" ref={scrollRef} onScroll={updateFade}>
          <div className="gh-contrib__inner" style={{ '--weeks': columns.length }}>
            <div className="gh-contrib__months" aria-hidden="true">
              {months.map((month) => (
                <span key={`${month.label}-${month.index}`} style={{ gridColumn: month.index + 1 }}>
                  {month.label}
                </span>
              ))}
            </div>
            <div
              className="gh-contrib__grid"
              role={loading ? undefined : 'img'}
              aria-label={loading ? 'Loading contributions' : `${state.total} GitHub contributions in the last year`}
              onPointerOver={showTooltip}
              onPointerLeave={() => setTooltip(null)}
            >
              {columns.map((week, w) =>
                week.map((day, d) =>
                  day ? (
                    <span
                      key={day.date}
                      className="gh-cell"
                      data-level={day.level}
                      data-date={day.date}
                      data-count={day.count}
                      style={{ gridColumn: w + 1, gridRow: d + 1, '--i': w }}
                    />
                  ) : (
                    <span
                      key={`empty-${w}-${d}`}
                      className={loading ? 'gh-cell gh-cell--skeleton' : 'gh-cell gh-cell--empty'}
                      style={{ gridColumn: w + 1, gridRow: d + 1, '--i': w }}
                    />
                  )
                )
              )}
            </div>
          </div>
        </div>
      </div>

      <div className="gh-contrib__footer">
        <a href={profileUrl} target="_blank" rel="noreferrer">
          {loading ? 'Loading contributions…' : `${state.total.toLocaleString('en-US')} contributions in the last year`}
        </a>
        <span className="gh-contrib__legend" aria-hidden="true">
          Less
          {[0, 1, 2, 3, 4].map((level) => (
            <span key={level} className="gh-cell" data-level={level} />
          ))}
          More
        </span>
      </div>

      {tooltip ? (
        <div className="gh-tooltip" role="status" style={{ left: tooltip.x, top: tooltip.y }}>
          {tooltip.text}
        </div>
      ) : null}
    </div>
  );
}
