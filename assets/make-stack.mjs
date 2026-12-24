// Builds the animated icon row. Edit STACK (ids from https://skillicons.dev), then run: node assets/make-stack.mjs
import { writeFileSync } from 'node:fs';
const STACK = [['py', 'Python'], ['ts', 'TypeScript'], ['js', 'JavaScript'], ['react', 'React'], ['nodejs', 'Node.js'], ['mongodb', 'MongoDB'], ['html', 'HTML'], ['css', 'CSS']];
const icons = await Promise.all(STACK.map(async ([id]) => {
  const res = await fetch(`https://skillicons.dev/icons?i=${id}`);
  const svg = await res.text();
  if (!res.ok || !svg.includes('<svg')) throw new Error(`No icon for ${id}`);
  return Buffer.from(svg).toString('base64');
}));
const W = 108;
for (const [theme, color] of [['dark', '#e6edf3'], ['light', '#1f2328']]) {
  const items = STACK.map(([, name], i) => `<g transform="translate(${i * W} 0)"><image class="i" style="animation-delay:${(i * 0.15 - 4).toFixed(2)}s" x="28" y="18" width="52" height="52" href="data:image/svg+xml;base64,${icons[i]}"/><text x="${W / 2}" y="96" text-anchor="middle">${name}</text></g>`).join('');
  writeFileSync(new URL(`stack-${theme}.svg`, import.meta.url), `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${STACK.length * W} 108" role="img" aria-label="${STACK.map(s => s[1]).join(', ')}"><style>text{font:500 14px "Segoe UI",system-ui,-apple-system,sans-serif;fill:${color}}.i{animation:hop 4s ease-in-out infinite}@keyframes hop{0%,24%,100%{transform:translateY(0)}12%{transform:translateY(-12px)}}@media(prefers-reduced-motion:reduce){.i{animation:none}}</style>${items}</svg>`);
}
