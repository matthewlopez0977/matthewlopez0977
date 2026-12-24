// Builds the banner. Edit NAME or LINES, then run: node assets/make-hero.mjs
import { writeFileSync } from 'node:fs';
const NAME = 'Matthew Lopez';
const LINES = ['AI & full-stack developer', 'Python and TypeScript', 'On GitHub since 2014'];
const AVATAR = ['.###.', '..#..', '#...#', '##.##', '..#..'];
const COLS = 50, ROWS = 12, STEP = 24, LEFT = 36, TOP = 1, CHAR = 15, CYCLE = LINES.length * 4;
const THEMES = {
  dark: { bg: '#0d1b1e', text: '#f0faf8', sub: '#98dcd3', cell: '#98dcd3' },
  light: { bg: '#eaf7f5', text: '#10302d', sub: '#17695f', cell: '#2fa798' },
};
const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');

for (const [theme, c] of Object.entries(THEMES)) {
  let cells = '', css = '';
  const rings = new Set();
  for (let y = 0; y < ROWS; y++) for (let x = 0; x < COLS; x++) {
    const on = AVATAR[Math.floor((y - TOP) / 2)]?.[Math.floor((x - LEFT) / 2)] === '#';
    const ring = Math.round(Math.hypot(x - LEFT - 4.5, y - TOP - 4.5));
    if (x < 14) continue;
    rings.add(ring);
    cells += `<rect class="${on ? 'a' : 'c'} r${ring}" x="${x * STEP + 2}" y="${y * STEP + 2}" width="20" height="20" rx="4"/>`;
  }
  for (const r of rings) css += `.r${r}{animation-delay:${(r * 0.11 - 5).toFixed(2)}s;--p:${Math.max(0.12, 0.6 - r * 0.02).toFixed(2)}}`;
  const pct = s => (s / CYCLE * 100).toFixed(2) + '%';
  const lines = LINES.map((line, i) => {
    const n = line.length, w = n * CHAR, t = i * 4, on = `animation-timing-function:steps(${n},end)`;
    const keys = (from, to) => `0%{${from}}${pct(t + 0.01)}{${from};${on}}${pct(t + 1.4)}{${to}}${pct(t + 3.2)}{${to};${on}}${pct(t + 3.8)}{${from}}100%{${from}}`;
    css += `@keyframes w${i}{${keys('transform:scaleX(0)', 'transform:scaleX(1)')}}@keyframes k${i}{${keys('transform:translateX(0)', `transform:translateX(${w}px)`)}}`
      + `@keyframes v${i}{0%{opacity:${i ? 0 : 1}}${pct(t)}{opacity:1}${pct(t + 3.99)}{opacity:1}${i < LINES.length - 1 ? `${pct(t + 4)}{opacity:0}100%{opacity:0}` : '100%{opacity:1}'}}`
      + `.w${i}{animation:w${i} ${CYCLE}s infinite}.k${i}{animation:k${i} ${CYCLE}s infinite}.v${i}{animation:v${i} ${CYCLE}s step-end infinite}`;
    return `<g class="v${i}${i ? ' extra' : ''}" transform="translate(56 190)"><clipPath id="l${i}"><rect class="w${i}" y="-28" width="${w}" height="40"/></clipPath>`
      + `<text class="sub" clip-path="url(#l${i})" textLength="${w}">${esc(line)}</text><rect class="caret k${i}" x="4" y="-21" width="3" height="27"/></g>`;
  }).join('');
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 288" role="img" aria-label="${esc(NAME)}. ${esc(LINES.join('. '))}."><style>
.c,.a{fill:${c.cell};animation:ripple 5s ease-out infinite}.c{opacity:.07}.a{opacity:.95;animation-name:beat}
@keyframes ripple{0%,30%,100%{opacity:.07}9%{opacity:var(--p)}}@keyframes beat{0%,30%,100%{opacity:.95}9%{opacity:.55}}
.name{font:700 68px "Segoe UI",system-ui,-apple-system,sans-serif;fill:${c.text};letter-spacing:-1.5px}.sub{font:500 25px ui-monospace,SFMono-Regular,Consolas,monospace;fill:${c.sub}}.caret{fill:${c.sub}}
${css}@media(prefers-reduced-motion:reduce){*{animation:none!important}.extra,.caret{display:none}}
</style><defs><linearGradient id="f"><stop offset=".3" stop-color="#000"/><stop offset=".68" stop-color="#fff"/></linearGradient><mask id="m" maskUnits="userSpaceOnUse" x="0" y="0" width="1200" height="288"><rect width="1200" height="288" fill="url(#f)"/></mask></defs>
<rect width="1200" height="288" rx="16" fill="${c.bg}"/><g mask="url(#m)">${cells}</g><text class="name" x="54" y="138">${esc(NAME)}</text>${lines}</svg>`;
  writeFileSync(new URL(`hero-${theme}.svg`, import.meta.url), svg);
}
