import { useEffect, useRef, useState } from 'react';
import { Check, Copy } from 'lucide-react';
import IconSwap from './IconSwap.jsx';

async function writeClipboard(text) {
  if (navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(text);
      return;
    } catch {
      /* permission denied or insecure context: fall through to the legacy path */
    }
  }
  const area = document.createElement('textarea');
  area.value = text;
  area.setAttribute('readonly', '');
  area.style.position = 'fixed';
  area.style.opacity = '0';
  document.body.appendChild(area);
  area.select();
  const ok = document.execCommand('copy');
  area.remove();
  if (!ok) throw new Error('Copy failed');
}

/** Copies `value` and confirms with an icon swap, a live-region message and a light haptic tap. */
export default function CopyButton({ value, label = 'Copy' }) {
  const [copied, setCopied] = useState(false);
  const timer = useRef(0);

  useEffect(() => () => window.clearTimeout(timer.current), []);

  const copy = async () => {
    try {
      await writeClipboard(value);
      navigator.vibrate?.(12);
      setCopied(true);
      window.clearTimeout(timer.current);
      timer.current = window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  };

  return (
    <button type="button" className="copy-button" onClick={copy} aria-label={label} title={label} data-copied={copied || undefined}>
      <IconSwap swapKey={copied ? 'check' : 'copy'}>{copied ? <Check size={14} /> : <Copy size={14} />}</IconSwap>
      <span className="sr-only" aria-live="polite">
        {copied ? 'Copied to clipboard' : ''}
      </span>
    </button>
  );
}
