// art.js — every picture is drawn by code: the cat keeper, stalls, lanterns, cycle wheel.
import { ELEMENTS, ELEMENT_KEYS } from './cards.js';

// The cat keeper: orange tabby in a shop apron and headscarf, paw on a spirit stone.
export function catKeeperSvg() {
  return `<svg viewBox="0 0 272 300" width="272" height="300" role="img" aria-label="Cat keeper">
  <g class="tail">
    <path d="M214 262 Q262 250 258 196 Q256 168 238 158" fill="none" stroke="#e8873a" stroke-width="21" stroke-linecap="round"/>
    <path d="M252 210 Q258 196 254 182" fill="none" stroke="#b85a1e" stroke-width="21" stroke-linecap="round" stroke-dasharray="4 15"/>
  </g>
  <g class="body-bob">
    <ellipse cx="136" cy="278" rx="86" ry="16" fill="rgba(0,0,0,.35)"/>
    <path d="M66 292 Q60 196 96 168 L176 168 Q212 196 206 292 Z" fill="#f4a259"/>
    <path d="M92 292 L98 196 Q136 182 174 196 L180 292 Z" fill="#2e6e6a"/>
    <path d="M98 196 Q136 182 174 196 L172 214 Q136 201 100 214 Z" fill="#ffd98a"/>
    <rect x="118" y="238" width="36" height="30" rx="6" fill="#255a56" stroke="#ffd98a" stroke-width="2.5"/>
    <circle cx="136" cy="252" r="8" fill="#aef3ff"/>
    <path d="M70 214 Q40 238 52 268 Q58 282 74 276 Q86 244 88 224 Z" fill="#e8873a"/>
    <path d="M202 214 Q232 232 226 258 Q220 274 204 266 Q192 240 190 222 Z" fill="#e8873a"/>
    <circle cx="216" cy="262" r="15" fill="#aef3ff" stroke="#37c8e8" stroke-width="3"/>
    <path d="M208 254 L216 244 L225 255 L220 270 L211 269 Z" fill="#e6fbff" opacity=".85"/>
    <path d="M64 108 L52 40 L112 72 Z" fill="#f4a259"/>
    <path d="M208 108 L220 40 L160 72 Z" fill="#f4a259"/>
    <path d="M70 96 L63 56 L98 76 Z" fill="#ffb3c8"/>
    <path d="M202 96 L209 56 L174 76 Z" fill="#ffb3c8"/>
    <circle cx="136" cy="122" r="76" fill="#f7b267"/>
    <path d="M96 58 Q100 76 94 88 M136 50 Q138 70 136 84 M176 58 Q172 76 178 88" stroke="#d97c33" stroke-width="7" fill="none" stroke-linecap="round"/>
    <path d="M60 92 Q136 44 212 92 L206 66 Q136 26 66 66 Z" fill="#c62f3b"/>
    <circle cx="136" cy="52" r="13" fill="#ffd98a" stroke="#b85a1e" stroke-width="3"/>
    <text x="136" y="59" text-anchor="middle" font-size="15" font-weight="900" fill="#8a3b12">猫</text>
    <ellipse cx="102" cy="122" rx="15" ry="19" fill="#fff"/>
    <ellipse cx="170" cy="122" rx="15" ry="19" fill="#fff"/>
    <ellipse cx="104" cy="126" rx="8" ry="13" fill="#26303a"/>
    <ellipse cx="168" cy="126" rx="8" ry="13" fill="#26303a"/>
    <circle cx="107" cy="120" r="3.4" fill="#fff"/><circle cx="171" cy="120" r="3.4" fill="#fff"/>
    <path d="M84 102 Q102 94 120 102 M152 102 Q170 94 188 102" stroke="#8a4a1e" stroke-width="5" fill="none" stroke-linecap="round"/>
    <ellipse cx="82" cy="150" rx="15" ry="9" fill="#ff9db4" opacity=".75"/>
    <ellipse cx="190" cy="150" rx="15" ry="9" fill="#ff9db4" opacity=".75"/>
    <path d="M128 144 Q136 139 144 144 Q140 153 136 153 Q132 153 128 144Z" fill="#e85d7e"/>
    <path d="M136 153 Q136 162 126 163 M136 153 Q136 162 146 163" stroke="#8a4a1e" stroke-width="4" fill="none" stroke-linecap="round"/>
    <path d="M52 138 L18 130 M54 152 L22 156 M220 138 L254 130 M218 152 L250 156" stroke="#ffe9c4" stroke-width="3.4" stroke-linecap="round" opacity=".9"/>
    <path d="M104 186 Q136 200 168 186 L164 204 Q136 216 108 204Z" fill="#c62f3b"/>
    <circle cx="136" cy="208" r="11" fill="#ffd98a" stroke="#b85a1e" stroke-width="2.5"/>
  </g>
</svg>`;
}

// Night-market rooftops and stall awnings along the bottom and sides.
export function stallsSvg() {
  const stall = (x, w, roof, sign) => `
    <g transform="translate(${x} 0)">
      <rect x="0" y="612" width="${w}" height="108" fill="#1c0d33"/>
      <path d="M-14 618 L${w / 2} 566 L${w + 14} 618 Z" fill="${roof}"/>
      <path d="M-14 618 L${w + 14} 618 L${w} 638 L0 638Z" fill="rgba(0,0,0,.28)"/>
      <rect x="${w / 2 - 30}" y="646" width="60" height="44" rx="7" fill="#3a1a52" stroke="#ffd98a" stroke-width="2"/>
      <text x="${w / 2}" y="679" text-anchor="middle" font-size="27" font-weight="900" fill="#ffd98a">${sign}</text>
    </g>`;
  return `<svg viewBox="0 0 1280 720" width="1280" height="720" preserveAspectRatio="none">
    <path d="M0 470 L90 420 L190 462 L300 408 L420 458 L560 414 L700 460 L830 410 L960 456 L1090 416 L1280 464 L1280 720 L0 720Z" fill="rgba(22,9,44,.55)"/>
    ${stall(-30, 190, '#7e1f38', '牌')}
    ${stall(1120, 190, '#255a56', '符')}
    <rect x="0" y="694" width="1280" height="26" fill="#170a2a"/>
  </svg>`;
}

// Hanging lanterns across the top, each swaying on its own delay.
export function lanternsHtml() {
  const spots = [
    [372, 96, '#e8452c', '福'], [486, 82, '#e8a91c', '灵'], [606, 100, '#e8452c', '猫'],
    [726, 84, '#3da35d', '市'], [858, 98, '#e8452c', '夜'],
  ];
  return spots.map(([x, y, colour, ch], i) => `
    <div class="lantern" style="left:${x}px;top:${y - 60}px;animation-delay:${(i * 0.45).toFixed(2)}s">
      <svg width="62" height="104" viewBox="0 0 62 104">
        <line x1="31" y1="0" x2="31" y2="22" stroke="rgba(255,217,138,.7)" stroke-width="2"/>
        <ellipse cx="31" cy="52" rx="27" ry="31" fill="${colour}"/>
        <ellipse cx="31" cy="52" rx="27" ry="31" fill="url(#glow${i})"/>
        <defs><radialGradient id="glow${i}" cx="42%" cy="38%">
          <stop offset="0%" stop-color="rgba(255,246,200,.95)"/>
          <stop offset="55%" stop-color="rgba(255,220,150,.35)"/>
          <stop offset="100%" stop-color="rgba(0,0,0,.18)"/>
        </radialGradient></defs>
        <path d="M12 34 Q31 44 50 34 M9 52 Q31 62 53 52 M12 70 Q31 80 50 70" stroke="rgba(90,20,10,.4)" fill="none" stroke-width="2"/>
        <text x="31" y="62" text-anchor="middle" font-size="24" font-weight="900" fill="#fff3d6">${ch}</text>
        <line x1="31" y1="83" x2="31" y2="100" stroke="#ffd98a" stroke-width="3"/>
      </svg>
    </div>`).join('');
}

// The five-element counter wheel: arrows run Metal→Wood→Earth→Water→Fire→Metal.
export function cycleWheelSvg(highlight = null) {
  const order = ['metal', 'wood', 'earth', 'water', 'fire'];
  const cx = 84, cy = 84, r = 58;
  const pos = {};
  order.forEach((key, i) => {
    const a = -Math.PI / 2 + (i * 2 * Math.PI) / 5;
    pos[key] = [cx + r * Math.cos(a), cy + r * Math.sin(a)];
  });
  const arrows = order.map((key) => {
    const [x1, y1] = pos[key];
    const [x2, y2] = pos[ELEMENTS[key].beats];
    const mx = (x1 + x2) / 2 + (cx - (x1 + x2) / 2) * 0.32;
    const my = (y1 + y2) / 2 + (cy - (y1 + y2) / 2) * 0.32;
    return `<path d="M${x1.toFixed(1)} ${y1.toFixed(1)} Q${mx.toFixed(1)} ${my.toFixed(1)} ${x2.toFixed(1)} ${y2.toFixed(1)}"
      fill="none" stroke="rgba(255,217,138,.75)" stroke-width="2.4" marker-end="url(#arrowHead)"/>`;
  }).join('');
  const nodes = order.map((key) => {
    const e = ELEMENTS[key];
    const [x, y] = pos[key];
    const hot = highlight === key;
    return `<g>
      <circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${hot ? 24 : 20}" fill="${e.main}"
        stroke="${hot ? '#ffffff' : e.edge}" stroke-width="${hot ? 4 : 2.5}"/>
      <text x="${x.toFixed(1)}" y="${(y + 3).toFixed(1)}" text-anchor="middle"
        font-size="19" font-weight="900" fill="#fff8e6">${e.hanzi}</text>
      <text x="${x.toFixed(1)}" y="${(y + 16).toFixed(1)}" text-anchor="middle"
        font-size="8.5" font-weight="900" letter-spacing=".5" fill="#fff8e6">${e.name}</text>
    </g>`;
  }).join('');
  return `<svg viewBox="0 0 168 168" width="168" height="168">
    <defs><marker id="arrowHead" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6.5" markerHeight="6.5" orient="auto-start-reverse">
      <path d="M0 0 L10 5 L0 10Z" fill="#ffd98a"/></marker></defs>
    ${arrows}${nodes}
    <text x="${cx}" y="${cy + 4}" text-anchor="middle" font-size="12.5" font-weight="900" fill="#ffd98a">beats →</text>
  </svg>`;
}

export { ELEMENT_KEYS };
