import { useEffect, useState } from 'react';

const offsetMinutes = (timeZone, date) => {
  const parts = Object.fromEntries(
    new Intl.DateTimeFormat('en-US', {
      timeZone,
      hourCycle: 'h23',
      year: 'numeric',
      month: 'numeric',
      day: 'numeric',
      hour: 'numeric',
      minute: 'numeric',
    })
      .formatToParts(date)
      .map((part) => [part.type, part.value])
  );
  const asUtc = Date.UTC(parts.year, parts.month - 1, parts.day, parts.hour, parts.minute);
  return Math.round((asUtc - date.getTime()) / 60000);
};

function relative(timeZone, date) {
  const diff = offsetMinutes(timeZone, date) + date.getTimezoneOffset();
  if (Math.abs(diff) < 1) return 'same time';
  const hours = Math.abs(diff) / 60;
  const label = Number.isInteger(hours) ? `${hours}h` : `${hours.toFixed(1)}h`;
  return diff > 0 ? `${label} ahead` : `${label} behind`;
}

/** Owner's local time, plus how far ahead/behind it is of the visitor. */
export default function LocalTime({ timeZone = 'Asia/Phnom_Penh' }) {
  const [now, setNow] = useState(null);

  useEffect(() => {
    setNow(new Date());
    const id = window.setInterval(() => setNow(new Date()), 10_000);
    return () => window.clearInterval(id);
  }, []);

  if (!now) return <span className="local-time">--:-- --</span>;

  const time = now.toLocaleTimeString('en-US', { timeZone, hour: '2-digit', minute: '2-digit' });
  return (
    <span className="local-time">
      <time dateTime={now.toISOString()}>{time}</time>
      <span className="local-time__rel"> // {relative(timeZone, now)}</span>
    </span>
  );
}
