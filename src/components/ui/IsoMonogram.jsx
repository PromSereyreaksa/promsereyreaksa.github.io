import { useEffect, useMemo, useRef, useState } from 'react';
import { MONOGRAM_BLOCKS, MONOGRAM_SIZE } from './monogram.js';

/*
 * Isometric line drawing of the monogram. Blocks lift toward the cursor and
 * ripple down on click, with a small synthesized "thock".
 *
 * Projection: the letter's columns (u) run up-right on screen, its rows (v) run
 * down-right, and z is extrusion height. The faces facing the viewer are the top,
 * the +v face and the -u face.
 */
const UNIT = 40;
const CX = Math.cos(Math.PI / 6) * UNIT;
const CY = Math.sin(Math.PI / 6) * UNIT;
const ZH = UNIT * 0.9;

const BASE = 0.55;
const LIFT = 0.75;
const MAX_H = BASE + LIFT;

const project = (u, v, z) => [(u + v) * CX, (v - u) * CY - z * ZH];
const pts = (list) => list.map(([x, y]) => `${x.toFixed(2)},${y.toFixed(2)}`).join(' ');

/** Back-to-front order: B covers A when it is further along +v, or further along -u. */
function paintOrder(blocks) {
  const behind = (a, b) => {
    const overlapU = a.u < b.u + b.w && b.u < a.u + a.w;
    const overlapV = a.v < b.v + b.d && b.v < a.v + a.d;
    if (overlapU && a.v + a.d <= b.v) return true;
    if (overlapV && a.u >= b.u + b.w) return true;
    return false;
  };
  const n = blocks.length;
  const indegree = new Array(n).fill(0);
  const edges = blocks.map(() => []);
  for (let i = 0; i < n; i += 1) {
    for (let j = 0; j < n; j += 1) {
      if (i !== j && behind(blocks[i], blocks[j])) {
        edges[i].push(j);
        indegree[j] += 1;
      }
    }
  }
  const order = [];
  const ready = blocks.map((_, i) => i).filter((i) => indegree[i] === 0);
  while (ready.length) {
    ready.sort((a, b) => blocks[a].v - blocks[a].u - (blocks[b].v - blocks[b].u));
    const i = ready.shift();
    order.push(i);
    for (const j of edges[i]) {
      indegree[j] -= 1;
      if (indegree[j] === 0) ready.push(j);
    }
  }
  return order;
}

/** Distance (grid units) from a point to a block's footprint; 0 when inside. */
const distanceToBlock = (u, v, b) => {
  const du = Math.max(b.u - u, 0, u - (b.u + b.w));
  const dv = Math.max(b.v - v, 0, v - (b.v + b.d));
  return Math.hypot(du, dv);
};

let audioCtx = null;
function playThock() {
  try {
    audioCtx = audioCtx || new (window.AudioContext || window.webkitAudioContext)();
    const ctx = audioCtx;
    const t = ctx.currentTime;

    const body = ctx.createOscillator();
    const bodyGain = ctx.createGain();
    body.type = 'sine';
    body.frequency.setValueAtTime(190, t);
    body.frequency.exponentialRampToValueAtTime(55, t + 0.14);
    bodyGain.gain.setValueAtTime(0.0001, t);
    bodyGain.gain.exponentialRampToValueAtTime(0.28, t + 0.005);
    bodyGain.gain.exponentialRampToValueAtTime(0.0001, t + 0.18);
    body.connect(bodyGain).connect(ctx.destination);
    body.start(t);
    body.stop(t + 0.2);

    const length = Math.floor(ctx.sampleRate * 0.035);
    const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < length; i += 1) data[i] = (Math.random() * 2 - 1) * (1 - i / length) ** 3;
    const click = ctx.createBufferSource();
    const filter = ctx.createBiquadFilter();
    const clickGain = ctx.createGain();
    click.buffer = buffer;
    filter.type = 'highpass';
    filter.frequency.value = 1800;
    clickGain.gain.value = 0.18;
    click.connect(filter).connect(clickGain).connect(ctx.destination);
    click.start(t);
  } catch {
    /* audio unavailable */
  }
}

export default function IsoMonogram({ className = '' }) {
  const blocks = MONOGRAM_BLOCKS;
  const order = useMemo(() => paintOrder(blocks), [blocks]);
  const svgRef = useRef(null);
  const sim = useRef(null);
  const [heights, setHeights] = useState(() => blocks.map(() => BASE));

  // Bounds: include the tallest possible extrusion, plus room on the right for the angle note.
  const bounds = useMemo(() => {
    const xs = [];
    const ys = [];
    for (const b of blocks) {
      for (const [u, v] of [[b.u, b.v], [b.u + b.w, b.v], [b.u, b.v + b.d], [b.u + b.w, b.v + b.d]]) {
        for (const z of [0, MAX_H]) {
          const [x, y] = project(u, v, z);
          xs.push(x);
          ys.push(y);
        }
      }
    }
    const pad = 6;
    const minX = Math.min(...xs) - pad;
    const minY = Math.min(...ys) - pad;
    return { minX, minY, width: Math.max(...xs) + 110 - minX, height: Math.max(...ys) + pad - minY };
  }, [blocks]);

  useEffect(() => {
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const state = {
      h: blocks.map(() => (reduceMotion ? BASE : 0)),
      vel: blocks.map(() => 0),
      target: blocks.map(() => BASE),
      impulses: [],
      raf: 0,
      last: 0,
      reduceMotion,
    };
    sim.current = state;

    const step = (now) => {
      const dt = Math.min((now - (state.last || now)) / 1000, 1 / 30) || 1 / 60;
      state.last = now;
      state.impulses = state.impulses.filter((impulse) => {
        if (now < impulse.at) return true;
        state.vel[impulse.i] += impulse.dv;
        return false;
      });
      let moving = state.impulses.length > 0;
      for (let i = 0; i < blocks.length; i += 1) {
        const force = (state.target[i] - state.h[i]) * 260 - state.vel[i] * 16;
        state.vel[i] += force * dt;
        state.h[i] = Math.min(Math.max(state.h[i] + state.vel[i] * dt, 0.04), MAX_H + 0.25);
        if (Math.abs(state.vel[i]) > 0.002 || Math.abs(state.target[i] - state.h[i]) > 0.002) moving = true;
      }
      setHeights([...state.h]);
      state.raf = moving ? requestAnimationFrame(step) : 0;
      if (!moving) state.last = 0;
    };

    state.kick = () => {
      if (state.reduceMotion) {
        state.h = [...state.target];
        setHeights([...state.h]);
        return;
      }
      if (!state.raf) state.raf = requestAnimationFrame(step);
    };

    // Entrance: blocks rise one after another.
    if (!reduceMotion) {
      const start = performance.now() + 250;
      blocks.forEach((b, i) => state.impulses.push({ i, at: start + (b.u + b.v) * 45, dv: 3.2 }));
      state.kick();
    }

    return () => cancelAnimationFrame(state.raf);
  }, [blocks]);

  /** Client point → letter-grid coordinates on the plane at the resting height. */
  const toGrid = (clientX, clientY) => {
    const svg = svgRef.current;
    const ctm = svg?.getScreenCTM();
    if (!ctm) return null;
    const point = new DOMPoint(clientX, clientY).matrixTransform(ctm.inverse());
    const a = point.x / CX;
    const c = (point.y + BASE * ZH) / CY;
    return { u: (a - c) / 2, v: (a + c) / 2 };
  };

  const onPointerMove = (event) => {
    const state = sim.current;
    const grid = toGrid(event.clientX, event.clientY);
    if (!state || !grid) return;
    blocks.forEach((b, i) => {
      const t = Math.max(0, 1 - distanceToBlock(grid.u, grid.v, b) / 2.2);
      state.target[i] = BASE + LIFT * t * t;
    });
    state.kick();
  };

  const onPointerLeave = () => {
    const state = sim.current;
    if (!state) return;
    state.target = blocks.map(() => BASE);
    state.kick();
  };

  const press = (grid) => {
    const state = sim.current;
    if (!state) return;
    playThock();
    navigator.vibrate?.(10);
    const now = performance.now();
    const origin = grid || { u: MONOGRAM_SIZE.cols / 2, v: MONOGRAM_SIZE.rows / 2 };
    blocks.forEach((b, i) => {
      const dist = distanceToBlock(origin.u, origin.v, b);
      state.impulses.push({ i, at: now + dist * 55, dv: -5.5 });
    });
    state.kick();
  };

  const onClick = (event) => {
    // Keyboard activation reports clientX/Y = 0; ripple from the centre instead.
    press(event.detail === 0 ? null : toGrid(event.clientX, event.clientY));
  };

  // Angle annotation anchored at the top-right corner (u = cols, v = 0), riding on that block's height.
  const cornerBlock = blocks.findIndex((b) => b.u + b.w === MONOGRAM_SIZE.cols && b.v === 0);
  const [ax, ay] = project(MONOGRAM_SIZE.cols, 0, cornerBlock >= 0 ? heights[cornerBlock] : BASE);
  const arcR = 58;
  const arcEnd = [ax + arcR * Math.cos(Math.PI / 6), ay + arcR * Math.sin(Math.PI / 6)];

  return (
    <button type="button" className={`iso-monogram ${className}`} onClick={onClick} onPointerMove={onPointerMove} onPointerLeave={onPointerLeave} aria-label="PS monogram. Press for a sound.">
      <svg
        ref={svgRef}
        viewBox={`${bounds.minX} ${bounds.minY} ${bounds.width} ${bounds.height}`}
        width={bounds.width}
        height={bounds.height}
        aria-hidden="true"
      >
        <defs>
          <pattern id="iso-hatch" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(-60)">
            <rect width="7" height="7" className="iso-monogram__face" />
            <line x1="0" y1="0" x2="0" y2="7" className="iso-monogram__hatch" />
          </pattern>
        </defs>


        {order.map((i) => {
          const b = blocks[i];
          const h = heights[i];
          const top = [project(b.u, b.v, h), project(b.u + b.w, b.v, h), project(b.u + b.w, b.v + b.d, h), project(b.u, b.v + b.d, h)];
          const front = [project(b.u, b.v + b.d, 0), project(b.u + b.w, b.v + b.d, 0), project(b.u + b.w, b.v + b.d, h), project(b.u, b.v + b.d, h)];
          const side = [project(b.u, b.v, 0), project(b.u, b.v + b.d, 0), project(b.u, b.v + b.d, h), project(b.u, b.v, h)];
          return (
            <g key={`${b.u}-${b.v}`} className="iso-monogram__block">
              <polygon points={pts(side)} className="iso-monogram__face" />
              <polygon points={pts(front)} className="iso-monogram__face" />
              <polygon points={pts(top)} fill="url(#iso-hatch)" />
              <polygon points={pts(side)} className="iso-monogram__edges" />
              <polygon points={pts(front)} className="iso-monogram__edges" />
              <polygon points={pts(top)} className="iso-monogram__edges iso-monogram__edges--top" />
            </g>
          );
        })}

        <g className="iso-monogram__note">
          <line x1={ax + 8} y1={ay} x2={ax + arcR + 30} y2={ay} strokeDasharray="3 3" />
          <path d={`M ${ax + arcR} ${ay} A ${arcR} ${arcR} 0 0 1 ${arcEnd[0]} ${arcEnd[1]}`} />
          <path d={`M ${arcEnd[0] - 4} ${arcEnd[1] - 5} L ${arcEnd[0]} ${arcEnd[1]} L ${arcEnd[0] + 4.5} ${arcEnd[1] - 3}`} />
          <text x={ax + arcR + 12} y={ay + 22}>30°</text>
        </g>
      </svg>
    </button>
  );
}
