import {
  SiAstro, SiReact, SiJavascript, SiTypescript,
  SiNodedotjs, SiExpress, SiMongodb, SiTailwindcss,
  SiFigma, SiGit, SiPython, SiFlutter,
  SiNextdotjs, SiThreedotjs, SiVite, SiOpenjdk,
  SiRedux, SiSqlite, SiJsonwebtokens, SiVuedotjs,
  SiSupabase, SiRedis, SiSocketdotio, SiDjango, SiReactrouter,
  SiFramer, SiSvelte, SiCss3, SiNpm,
} from 'react-icons/si';

const icons = {
  'Astro': SiAstro,
  'React': SiReact,
  'JavaScript': SiJavascript,
  'TypeScript': SiTypescript,
  'Svelte': SiSvelte,
  'CSS': SiCss3,
  'npm': SiNpm,
  'Node.js': SiNodedotjs,
  'Express': SiExpress,
  'Express JS': SiExpress,
  'MongoDB': SiMongodb,
  'Tailwind CSS': SiTailwindcss,
  'Figma': SiFigma,
  'Git': SiGit,
  'Python': SiPython,
  'Flutter': SiFlutter,
  'Java': SiOpenjdk,
  'Next.js': SiNextdotjs,
  'Three.js': SiThreedotjs,
  'Vite': SiVite,
  'Redux Toolkit': SiRedux,
  'Redux': SiRedux,
  'SQLite': SiSqlite,
  'JWT': SiJsonwebtokens,
  'Vue': SiVuedotjs,
  'Supabase': SiSupabase,
  'Redis': SiRedis,
  'WebSocket': SiSocketdotio,
  'Django': SiDjango,
  'React Router': SiReactrouter,
  'Framer': SiFramer,
};

/**
 * Tech stack as monochrome logo chips (logos follow the text color, so they work in
 * both themes). Anything past `max` collapses into a "+N" chip.
 */
export default function TechTags({ stack, max = 5 }) {
  const shown = stack.slice(0, max);
  const hidden = stack.slice(max);

  return (
    <ul className="tech-tags">
      {shown.map((name) => {
        const Icon = icons[name];
        return (
          <li key={name} className="tech-tag" title={name}>
            {Icon ? <Icon size={12} aria-hidden="true" /> : null}
            {name}
          </li>
        );
      })}
      {hidden.length ? (
        <li className="tech-tag tech-tag--more" title={hidden.join(', ')}>
          +{hidden.length}
        </li>
      ) : null}
    </ul>
  );
}
