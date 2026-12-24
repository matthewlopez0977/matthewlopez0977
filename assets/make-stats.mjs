// Draws dist/stats.svg from live GitHub numbers. The daily workflow runs this; it needs GITHUB_TOKEN.
import { mkdirSync, writeFileSync } from 'node:fs';
const LOGIN = process.env.GITHUB_REPOSITORY_OWNER || 'matthewlopez0977', NAME = 'Matthew Lopez';
const AVATAR = ['.###.', '..#..', '#...#', '##.##', '..#..'];
async function query(fields) {
  const res = await fetch('https://api.github.com/graphql', {
    method: 'POST', headers: { Authorization: `Bearer ${process.env.GITHUB_TOKEN}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ variables: { login: LOGIN }, query: `query($login:String!){user(login:$login){${fields}}}` }),
  });
  const { data, errors } = await res.json();
  if (!res.ok || errors || !data?.user) throw new Error(`GitHub API failed: ${res.status} ${JSON.stringify(errors ?? '')}`);
  return data.user;
}
const u = await query(`followers{totalCount} repositories(ownerAffiliations:OWNER,privacy:PUBLIC,first:100){totalCount nodes{stargazerCount}}
  contributionsCollection{contributionYears}`);
// GitHub only counts up to one year per request, so add the years together.
const years = await query(u.contributionsCollection.contributionYears.map(y =>
  `y${y}:contributionsCollection(from:"${y}-01-01T00:00:00Z",to:"${y}-12-31T23:59:59Z"){contributionCalendar{totalContributions}}`).join(' '));
const allTime = Object.values(years).reduce((n, y) => n + y.contributionCalendar.totalContributions, 0);
const stats = [
  ['Followers', u.followers.totalCount, '#7dd3fc'],
  ['Repositories', u.repositories.totalCount, '#f9a8d4'],
  ['Stars', u.repositories.nodes.reduce((n, r) => n + r.stargazerCount, 0), '#fcd34d'],
  ['All-time contribs', allTime, '#86efac'],
];
const pixels = AVATAR.flatMap((row, y) => [...row].map((c, x) => c === '#' ? `<rect x="${50 + x * 12}" y="${40 + y * 12}" width="11" height="11" rx="2"/>` : '')).join('');
const chips = stats.map(([label, n, color], i) => `<g class="chip" style="animation-delay:${i * 0.2}s"><rect x="${352 + i * 122}" y="32" width="112" height="76" rx="12" fill="${color}"/>
<text x="${408 + i * 122}" y="70" class="n">${n.toLocaleString('en-US')}</text><text x="${408 + i * 122}" y="93" class="l">${label}</text></g>`).join('');
mkdirSync('dist', { recursive: true });
writeFileSync('dist/stats.svg', `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 860 140" role="img" aria-label="${stats.map(([l, n]) => `${n} ${l.toLowerCase()}`).join(', ')}"><style>
text{font-family:"Segoe UI",system-ui,-apple-system,sans-serif}.name{font-size:24px;font-weight:700;fill:#fff}.url{font-size:14px;fill:#a9b8b6}.n{font-size:26px;font-weight:700;fill:#10201e;text-anchor:middle}.l{font-size:13px;font-weight:600;fill:#10201e;text-anchor:middle}
.chip{animation:hop 4s ease-in-out infinite}@keyframes hop{0%,24%,100%{transform:translateY(0)}12%{transform:translateY(-7px)}}@media(prefers-reduced-motion:reduce){.chip{animation:none}}
</style><rect width="860" height="140" rx="22" fill="#111b1d"/><circle cx="80" cy="70" r="46" fill="#22383a"/><g fill="#98dcd3">${pixels}</g><text x="142" y="67" class="name">${NAME}</text><text x="142" y="91" class="url">github.com/${LOGIN}</text>${chips}</svg>`);
