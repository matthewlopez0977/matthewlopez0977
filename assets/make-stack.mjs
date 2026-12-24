// Builds the animated icon row. Edit STACK (ids from https://skillicons.dev), then run: node assets/make-stack.mjs
import { writeFileSync } from 'node:fs';
const STACK = [
  ['py', 'Python'],
  ['ts', 'TypeScript'],
  ['js', 'JavaScript'],
  ['cs', 'C#'],
  ['cpp', 'C++'],
  ['php', 'PHP'],
  ['react', 'React'],
  ['nextjs', 'Next.js'],
  ['vue', 'Vue'],
  ['html', 'HTML5'],
  ['css', 'CSS'],
  ['sass', 'Sass'],
  ['tailwind', 'Tailwind'],
  ['bootstrap', 'Bootstrap'],
  ['materialui', 'MUI'],
  ['jquery', 'jQuery'],
  ['nodejs', 'Node.js'],
  ['fastapi', 'FastAPI'],
  ['django', 'Django'],
  ['laravel', 'Laravel'],
  ['wordpress', 'WordPress'],
  ['graphql', 'GraphQL'],
  ['postgres', 'PostgreSQL'],
  ['mysql', 'MySQL'],
  ['mongodb', 'MongoDB'],
  ['aws', 'AWS'],
  ['docker', 'Docker'],
  ['webpack', 'Webpack'],
  ['git', 'Git'],
  ['github', 'GitHub'],
];
const icons = await Promise.all(STACK.map(async ([id]) => {
  const res = await fetch(`https://skillicons.dev/icons?i=${id}`);
  const svg = await res.text();
  if (!res.ok || !svg.includes('<svg')) throw new Error(`No icon for ${id}`);
  return Buffer.from(svg).toString('base64');
}));
const COLS = 10, W = 86, H = 104, ROWS = Math.ceil(STACK.length / COLS);
for (const [theme, color, line] of [['dark', '#e6edf3', '#30363d'], ['light', '#1f2328', '#d1d9e0']]) {
  const items = STACK.map(([, name], i) => `<g transform="translate(${i % COLS * W} ${Math.floor(i / COLS) * H})"><rect x="1" y="1" width="${W - 2}" height="${H - 2}" rx="8" fill="none" stroke="${line}"/><image class="i" style="animation-delay:${(i * 0.15 - 4).toFixed(2)}s" x="${W / 2 - 26}" y="18" width="52" height="52" href="data:image/svg+xml;base64,${icons[i]}"/><text x="${W / 2}" y="89" text-anchor="middle">${name}</text></g>`).join('');
  writeFileSync(new URL(`stack-${theme}.svg`, import.meta.url), `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${COLS * W} ${ROWS * H}" role="img" aria-label="${STACK.map(s => s[1]).join(', ')}"><style>text{font:500 13px "Segoe UI",system-ui,-apple-system,sans-serif;fill:${color}}.i{animation:hop 4s ease-in-out infinite}@keyframes hop{0%,24%,100%{transform:translateY(0)}12%{transform:translateY(-12px)}}@media(prefers-reduced-motion:reduce){.i{animation:none}}</style>${items}</svg>`);
}
