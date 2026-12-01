import { useEffect, useState } from 'react';

const forHour = (hour) => {
  if (hour < 5) return 'Good evening';
  if (hour < 12) return 'Good morning';
  if (hour < 18) return 'Good afternoon';
  return 'Good evening';
};

/** Greets the visitor by their own local time of day. */
export default function Greeting({ fallback = 'Hello' }) {
  const [text, setText] = useState(fallback);

  useEffect(() => {
    setText(forHour(new Date().getHours()));
  }, []);

  return (
    <h2 className="greeting" data-ready={text !== fallback || undefined}>
      {text}
    </h2>
  );
}
