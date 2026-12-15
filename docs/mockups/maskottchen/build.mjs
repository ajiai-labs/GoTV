// Mascot drafts (15.12.2026), in the logo's colours. `node build.mjs` writes
// the single SVGs and uebersicht.html.
import fs from 'node:fs';
const INK = '#1B1D23', CREAM = '#F4F1EA', WOOD = '#DDA654', EDGE = '#B67F35', RED = '#FF5A3C';
const line = `stroke-linecap="round" stroke-linejoin="round" fill="none"`;
const antenna = (x, y, color, s = 1) => `<g stroke="${color}" stroke-width="${9 * s}" ${line}><path d="M${x} ${y} L${x - 34 * s} ${y - 44 * s}M${x} ${y} L${x + 34 * s} ${y - 44 * s}"/></g><circle cx="${x - 34 * s}" cy="${y - 44 * s}" r="${9 * s}" fill="${color}"/><circle cx="${x + 34 * s}" cy="${y - 44 * s}" r="${9 * s}" fill="${RED}"/>`;
// moods: froh, denkt, hoppla
const mouth = (x, y, mood, color, w = 26) => mood === 'froh' ? `<path d="M${x - w} ${y} Q${x} ${y + w * 1.15} ${x + w} ${y}" stroke="${color}" stroke-width="8" ${line}/>`
	: mood === 'denkt' ? `<path d="M${x - w * 0.5} ${y + 8} Q${x + 4} ${y} ${x + w * 0.7} ${y + 4}" stroke="${color}" stroke-width="8" ${line}/>`
	: `<ellipse cx="${x}" cy="${y + 10}" rx="${w * 0.42}" ry="${w * 0.5}" fill="${color}"/>`;
const look = { froh: [3, 2], denkt: [9, -10], hoppla: [0, 4] };
const eye = (x, y, r, white, pupil, mood, ring = '') => { const [dx, dy] = look[mood]; return `<circle cx="${x}" cy="${y}" r="${r}" fill="${white}" ${ring}/><circle cx="${x + dx * r / 26}" cy="${y + dy * r / 26}" r="${r * 0.5}" fill="${pupil}"/><circle cx="${x + dx * r / 26 + r * 0.17}" cy="${y + dy * r / 26 - r * 0.18}" r="${r * 0.15}" fill="${white}"/>`; };
const svg = (body) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 340">${body}</svg>`;
const ground = `<ellipse cx="160" cy="322" rx="92" ry="9" fill="#000" opacity=".12"/>`;

// A: the logo come alive - a board as a TV, two stones as eyes.
const tele = (mood) => svg(`${ground}
<g stroke="${INK}" stroke-width="12" ${line}><path d="M124 276 V310 H106"/><path d="M196 276 V310 H214"/><path d="${mood === 'froh' ? 'M262 190 Q300 176 296 132' : mood === 'denkt' ? 'M262 208 Q298 226 246 246' : 'M262 190 Q302 190 304 158'}"/><path d="${mood === 'hoppla' ? 'M58 190 Q18 190 16 158' : 'M58 200 Q26 214 34 246'}"/></g>
${antenna(160, 92, INK, 1.1)}
<rect x="52" y="88" width="216" height="190" rx="40" fill="${WOOD}" stroke="${INK}" stroke-width="11"/>
<g stroke="#3B2A14" stroke-opacity=".28" stroke-width="4"><path d="M106 94V272M160 94V272M214 94V272M58 140H262M58 184H262M58 228H262"/></g>
${eye(116, 168, 31, CREAM, INK, mood, `stroke="${INK}" stroke-width="5"`)}${eye(204, 168, 31, CREAM, INK, mood, `stroke="${INK}" stroke-width="5"`)}
${mouth(160, 222, mood, INK)}
${mood === 'froh' ? `<circle cx="297" cy="116" r="21" fill="${INK}"/><circle cx="290" cy="109" r="5" fill="#fff" opacity=".35"/>` : ''}`);

// B: a stone with two eyes ("zwei Augen leben").
const stein = (mood) => svg(`${ground}
<g stroke="${INK}" stroke-width="12" ${line}><path d="M132 280 V312 H114"/><path d="M188 280 V312 H206"/><path d="${mood === 'froh' ? 'M256 178 Q292 160 288 124' : 'M258 206 Q290 222 280 250'}"/><path d="${mood === 'hoppla' ? 'M64 178 Q28 160 32 124' : 'M62 206 Q30 222 40 250'}"/></g>
${antenna(160, 88, INK)}
<defs><radialGradient id="s" cx=".36" cy=".3" r=".85"><stop offset="0" stop-color="#565a61"/><stop offset=".45" stop-color="#2a2d34"/><stop offset="1" stop-color="#14161a"/></radialGradient></defs>
<circle cx="160" cy="184" r="104" fill="url(#s)"/>
<ellipse cx="122" cy="116" rx="34" ry="14" fill="#fff" opacity=".13" transform="rotate(-28 122 116)"/>
${eye(123, 176, 33, CREAM, INK, mood)}${eye(197, 176, 33, CREAM, INK, mood)}
${mouth(160, 230, mood, CREAM)}
<circle cx="98" cy="222" r="11" fill="${RED}" opacity=".5"/><circle cx="222" cy="222" r="11" fill="${RED}" opacity=".5"/>`);

// C: black and white together - one asks, one explains.
const duo = (mood) => svg(`${ground}
<defs><radialGradient id="d" cx=".36" cy=".3" r=".85"><stop offset="0" stop-color="#565a61"/><stop offset=".45" stop-color="#2a2d34"/><stop offset="1" stop-color="#14161a"/></radialGradient><radialGradient id="w" cx=".36" cy=".3" r=".85"><stop offset="0" stop-color="#fffdf8"/><stop offset=".6" stop-color="#f0ebdf"/><stop offset="1" stop-color="#cfc6b3"/></radialGradient></defs>
<g stroke="${INK}" stroke-width="10" ${line}><path d="M84 282V312H70M124 282V312H136M208 290V312H196M240 290V312H254"/></g>
${antenna(106, 124, INK, 0.85)}
<circle cx="106" cy="208" r="80" fill="url(#d)"/>
${eye(80, 198, 24, CREAM, INK, mood)}${eye(132, 198, 24, CREAM, INK, mood)}${mouth(106, 238, mood, CREAM, 20)}
<circle cx="224" cy="232" r="62" fill="url(#w)" stroke="${INK}" stroke-width="5"/>
<circle cx="206" cy="224" r="10" fill="${INK}"/><circle cx="242" cy="224" r="10" fill="${INK}"/><circle cx="209" cy="221" r="3" fill="#fff"/><circle cx="245" cy="221" r="3" fill="#fff"/>
${mouth(224, 246, mood === 'denkt' ? 'hoppla' : 'froh', INK, 15)}
<path d="M174 196 Q184 182 178 172" stroke="${INK}" stroke-width="8" ${line}/>`);

const MOODS = [['froh', 'geschafft'], ['denkt', 'Tipp'], ['hoppla', 'noch nicht']];
const LIST = [['a-tele', 'A · Das Logo lebt', 'Ein Go-Brett als Fernseher, zwei Steine als Augen.', tele], ['b-stein', 'B · Der Stein mit zwei Augen', 'Im Go lebt eine Gruppe mit zwei Augen – er also auch.', stein], ['c-duo', 'C · Schwarz und Weiß', 'Einer erklärt, der Kleine lernt mit.', duo]];
for (const [id, , , draw] of LIST) for (const [mood] of MOODS) fs.writeFileSync(`${id}-${mood}.svg`, draw(mood));
fs.writeFileSync('uebersicht.html', `<!doctype html><meta charset="utf-8"><title>GoTV-Maskottchen – Entwürfe</title><style>
body{margin:0;padding:34px 40px;font:17px/1.45 "Noto Sans",system-ui,sans-serif;background:#f4efe6;color:${INK}}h1{margin:0 0 20px;font-size:28px}
.row{display:grid;grid-template-columns:270px repeat(3,170px) 64px 1fr;gap:18px;align-items:center;background:#fff;border-radius:18px;padding:16px 24px;margin-bottom:16px}
h2{margin:0 0 6px;font-size:21px}p{margin:0;color:#555}figure{margin:0;text-align:center;font-size:14px;color:#666}figure svg{width:160px;display:block;margin:auto}.small svg{width:44px;display:block;margin:6px auto}
.talk{display:flex;gap:10px;align-items:end}.talk svg{width:92px;flex:none}.bubble{background:#d6ebe2;border-radius:16px 16px 16px 4px;padding:12px 16px;font-weight:600}</style><h1>GoTV-Maskottchen – drei Entwürfe</h1>
${LIST.map(([, name, text, draw]) => `<div class="row"><div><h2>${name}</h2><p>${text}</p></div>${MOODS.map(([m, l]) => `<figure>${draw(m)}${l}</figure>`).join('')}<div class="small">${draw('froh')}<div style="background:${INK};border-radius:10px;padding:2px">${draw('froh').replaceAll(`stroke="${INK}"`, `stroke="${CREAM}"`)}</div></div><div class="talk">${draw('denkt')}<div class="bubble">Wo hat der weiße Stein noch Luft?</div></div></div>`).join('')}`);
