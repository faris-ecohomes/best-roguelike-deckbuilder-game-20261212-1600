// art.js — every picture in EMBERROOT is drawn here as inline SVG: the burnt-forest
// backdrops, the card illustrations, the hero gardener, the enemies, and the ember
// sprout that grows on a foe as its planted fire stacks toward detonation.

function mulberry(seed) {
  let a = seed >>> 0;
  return () => {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Layered backdrop: dusk sky, moon, burnt pines, glowing ground embers. */
export function backdrop(kind) {
  const rnd = mulberry(kind === 'boss' ? 99 : kind === 'map' ? 41 : 7);
  const sky = kind === 'boss'
    ? ['#2c0d24', '#571c2c', '#8a2c1e']
    : kind === 'map' ? ['#0d1b33', '#173a4d', '#1e5c50'] : ['#160f33', '#3a1c52', '#7a2c3c'];
  let stars = '';
  for (let i = 0; i < 90; i++) {
    stars += `<circle cx="${(rnd() * 1280).toFixed(0)}" cy="${(rnd() * 380).toFixed(0)}" r="${(rnd() * 1.8 + .5).toFixed(1)}" fill="#ffe9c9" opacity="${(rnd() * .7 + .25).toFixed(2)}"/>`;
  }
  let pines = '';
  for (const [base, hgt, col, n] of [[560, 330, '#1d1233', 15], [640, 260, '#120a24', 12]]) {
    for (let i = 0; i < n; i++) {
      const x = (i / (n - 1)) * 1320 - 20 + rnd() * 40, h = hgt * (0.7 + rnd() * 0.55), w = h * 0.24;
      pines += `<path d="M${x} ${base} L${x + w / 2} ${base - h} L${x + w} ${base} Z" fill="${col}"/>`;
      pines += `<rect x="${x + w / 2 - 4}" y="${base - 6}" width="8" height="26" fill="${col}"/>`;
    }
  }
  let embers = '';
  for (let i = 0; i < 46; i++) {
    embers += `<circle cx="${(rnd() * 1280).toFixed(0)}" cy="${(600 + rnd() * 190).toFixed(0)}" r="${(rnd() * 3 + 1.2).toFixed(1)}" fill="${rnd() > .4 ? '#ff8a3c' : '#ffc24d'}" opacity="${(rnd() * .75 + .2).toFixed(2)}"/>`;
  }
  const moon = kind === 'boss'
    ? '<circle cx="1060" cy="128" r="74" fill="#ffb08a"/><circle cx="1034" cy="104" r="14" fill="#e88a68"/><circle cx="1086" cy="150" r="10" fill="#e88a68"/>'
    : '<circle cx="1086" cy="116" r="56" fill="#f7e3b0"/><circle cx="1064" cy="98" r="10" fill="#e0c48c"/><circle cx="1104" cy="134" r="8" fill="#e0c48c"/>';
  return `<svg viewBox="0 0 1280 800" preserveAspectRatio="xMidYMid slice">
    <defs><linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="${sky[0]}"/><stop offset=".55" stop-color="${sky[1]}"/>
      <stop offset="1" stop-color="${sky[2]}"/></linearGradient>
    <radialGradient id="glow" cx=".5" cy="1" r=".9">
      <stop offset="0" stop-color="#ff8a3c" stop-opacity=".34"/>
      <stop offset="1" stop-color="#ff8a3c" stop-opacity="0"/></radialGradient></defs>
    <rect width="1280" height="800" fill="url(#sky)"/>${stars}${moon}
    <path d="M0 560 Q320 480 640 540 T1280 520 V800 H0 Z" fill="#241239"/>
    ${pines}
    <path d="M0 648 Q360 596 720 636 T1280 624 V800 H0 Z" fill="#170b28"/>
    <rect width="1280" height="800" fill="url(#glow)"/>${embers}</svg>`;
}

/** Small scene illustrations for card faces, one per card-art kind. */
export function cardArt(kind) {
  const sky = '<rect width="160" height="92" fill="#2c1a4d"/><circle cx="132" cy="18" r="11" fill="#f7e3b0"/>';
  const ground = '<path d="M0 74 Q40 64 80 72 T160 70 V92 H0 Z" fill="#170b28"/>';
  const flame = (x, y, s, c1, c2) =>
    `<path d="M${x} ${y} C ${x - 13 * s} ${y - 16 * s}, ${x - 4 * s} ${y - 30 * s}, ${x} ${y - 46 * s}
      C ${x + 5 * s} ${y - 30 * s}, ${x + 14 * s} ${y - 16 * s}, ${x} ${y} Z" fill="${c1}"/>
     <path d="M${x} ${y - 2} C ${x - 6 * s} ${y - 12 * s}, ${x - 2 * s} ${y - 20 * s}, ${x} ${y - 28 * s}
      C ${x + 3 * s} ${y - 19 * s}, ${x + 7 * s} ${y - 11 * s}, ${x} ${y - 2} Z" fill="${c2}"/>`;
  const sprout = (x, y, s) =>
    `<path d="M${x} ${y} Q${x + 2 * s} ${y - 18 * s} ${x} ${y - 30 * s}" stroke="#5da85a" stroke-width="${4 * s}" fill="none"/>
     <path d="M${x} ${y - 22 * s} Q${x - 18 * s} ${y - 30 * s} ${x - 20 * s} ${y - 44 * s} Q${x - 4 * s} ${y - 42 * s} ${x} ${y - 30 * s} Z" fill="#8fe388"/>
     <path d="M${x} ${y - 28 * s} Q${x + 18 * s} ${y - 36 * s} ${x + 21 * s} ${y - 50 * s} Q${x + 4 * s} ${y - 48 * s} ${x} ${y - 36 * s} Z" fill="#5da85a"/>`;
  const scenes = {
    seed: sky + ground + sprout(80, 80, 1) + flame(80, 52, .8, '#ff8a3c', '#ffe9b0'),
    jab: sky + ground + '<path d="M18 78 L118 22 L128 34 L44 84 Z" fill="#c9d4e8"/><path d="M118 22 L142 8 L128 34 Z" fill="#ffe9b0"/>' + flame(120, 40, .9, '#ff8a3c', '#ffe9b0'),
    rain: sky + '<g stroke="#7dd8ff" stroke-width="3" stroke-linecap="round">' +
      [30, 55, 80, 105, 130].map((x) => `<path d="M${x} 14 l-8 26 M${x + 8} 40 l-8 26"/>`).join('') + '</g>' +
      ground + sprout(48, 82, .8) + sprout(112, 82, .8) + flame(48, 58, .55, '#ff8a3c', '#ffe9b0') + flame(112, 58, .55, '#ff8a3c', '#ffe9b0'),
    sun: '<rect width="160" height="92" fill="#7a2c3c"/><circle cx="80" cy="52" r="30" fill="#ffc24d"/><circle cx="80" cy="52" r="21" fill="#ffe9b0"/>' +
      '<g stroke="#ffc24d" stroke-width="5" stroke-linecap="round">' +
      [0, 45, 90, 135, 180, 225, 270, 315].map((a) => {
        const r = a * Math.PI / 180;
        return `<path d="M${80 + Math.cos(r) * 38} ${52 + Math.sin(r) * 38} L${80 + Math.cos(r) * 50} ${52 + Math.sin(r) * 50}"/>`;
      }).join('') + '</g>' + ground + sprout(34, 84, .7) + sprout(126, 84, .7),
    harvest: sky + ground + '<path d="M104 12 Q140 34 128 74 Q112 40 84 30 Q100 16 104 12Z" fill="#e8ecf4"/>' +
      '<rect x="96" y="8" width="10" height="30" rx="4" transform="rotate(24 101 23)" fill="#8a5a20"/>' +
      flame(52, 82, 1.25, '#ff6a2c', '#ffc24d') + '<circle cx="30" cy="34" r="4" fill="#ffc24d"/><circle cx="70" cy="22" r="3" fill="#ffc24d"/>',
    thorn: sky + ground + '<path d="M80 84 V30" stroke="#3f7a3a" stroke-width="7"/>' +
      [38, 54, 70].map((y) => `<path d="M80 ${y} L46 ${y - 16} L78 ${y + 8} Z M80 ${y} L114 ${y - 16} L82 ${y + 8} Z" fill="#5da85a"/>`).join('') +
      flame(80, 30, .7, '#ff8a3c', '#ffe9b0'),
    shield: sky + '<path d="M80 10 L122 24 V52 Q122 80 80 90 Q38 80 38 52 V24 Z" fill="#3f6ea8" stroke="#bfe0ff" stroke-width="4"/>' +
      '<path d="M80 20 L112 31 V52 Q112 72 80 80 Q48 72 48 52 V31 Z" fill="#5d94cc"/>' + flame(80, 66, .8, '#ff8a3c', '#ffe9b0'),
    roots: sky + ground + '<path d="M80 74 Q60 56 34 58 M80 74 Q84 50 66 38 M80 74 Q100 54 128 56 M80 74 V44" stroke="#8a5a20" stroke-width="6" fill="none" stroke-linecap="round"/>' +
      flame(34, 58, .6, '#ff8a3c', '#ffe9b0') + flame(128, 56, .6, '#ff8a3c', '#ffe9b0') + flame(80, 46, .75, '#ff8a3c', '#ffe9b0'),
    meteor: sky + '<path d="M128 6 L66 62" stroke="#ffc24d" stroke-width="9" stroke-linecap="round"/>' +
      '<path d="M142 16 L92 62" stroke="#ff8a3c" stroke-width="6" stroke-linecap="round"/>' +
      '<circle cx="58" cy="68" r="17" fill="#8a4a2c"/>' + flame(58, 74, 1, '#ff6a2c', '#ffe9b0') + ground,
    leaf: sky + ground + '<path d="M80 84 Q30 60 34 14 Q84 18 96 58 Q92 82 80 84Z" fill="#5da85a"/>' +
      '<path d="M80 84 Q64 52 44 26" stroke="#2e5c2a" stroke-width="4" fill="none"/>' + flame(112, 78, .8, '#ff8a3c', '#ffe9b0'),
    wave: sky + '<path d="M0 58 Q26 30 52 52 T104 50 T160 44 V92 H0 Z" fill="#1e7a8a"/>' +
      '<path d="M0 70 Q30 48 60 66 T120 62 T160 58 V92 H0 Z" fill="#2ea8b8"/>' +
      flame(44, 52, .8, '#ff8a3c', '#ffe9b0') + flame(112, 50, .8, '#ff8a3c', '#ffe9b0'),
    heart: sky + ground + '<path d="M80 82 C30 52 34 16 58 14 C72 13 80 24 80 30 C80 24 88 13 102 14 C126 16 130 52 80 82Z" fill="#c23c4d"/>' +
      flame(80, 58, .9, '#ffc24d', '#fff3d0'),
    storm: '<rect width="160" height="92" fill="#241239"/><ellipse cx="80" cy="26" rx="52" ry="20" fill="#4a3a6e"/>' +
      '<path d="M86 34 L58 72 L78 72 L64 92 L104 52 L82 52 L100 34Z" fill="#ffe94d"/>' + ground,
    bloom: sky + ground + '<g>' + [0, 60, 120, 180, 240, 300].map((a) => {
        const r = a * Math.PI / 180;
        return `<ellipse cx="${80 + Math.cos(r) * 22}" cy="${44 + Math.sin(r) * 22}" rx="17" ry="11" fill="#ff8ab0" transform="rotate(${a} ${80 + Math.cos(r) * 22} ${44 + Math.sin(r) * 22})"/>`;
      }).join('') + '</g><circle cx="80" cy="44" r="14" fill="#ffc24d"/>' + flame(80, 56, .55, '#ff8a3c', '#fff3d0'),
  };
  return `<svg viewBox="0 0 160 92" preserveAspectRatio="xMidYMid slice">${scenes[kind] || scenes.seed}</svg>`;
}

/** The ember sprout riding on an enemy: bigger and hotter as stacks climb to 6. */
export function emberSprout(stacks) {
  const s = 0.55 + stacks * 0.13;
  const hot = stacks >= 5;
  return `<svg viewBox="0 0 62 78">
    <path d="M31 76 Q33 ${76 - 26 * s} 31 ${76 - 44 * s}" stroke="#5da85a" stroke-width="5" fill="none"/>
    <path d="M31 ${76 - 32 * s} Q${31 - 24 * s} ${76 - 42 * s} ${31 - 26 * s} ${76 - 60 * s}
      Q${31 - 6 * s} ${76 - 56 * s} 31 ${76 - 44 * s} Z" fill="${hot ? '#ffb04d' : '#8fe388'}"/>
    <path d="M31 ${76 - 40 * s} Q${31 + 24 * s} ${76 - 50 * s} ${31 + 27 * s} ${76 - 68 * s}
      Q${31 + 6 * s} ${76 - 64 * s} 31 ${76 - 52 * s} Z" fill="${hot ? '#ff8a3c' : '#5da85a'}"/>
    <path d="M31 ${76 - 34 * s} C ${31 - 9 * s} ${76 - 48 * s}, ${31 - 3 * s} ${76 - 58 * s}, 31 ${76 - 72 * s}
      C ${31 + 4 * s} ${76 - 58 * s}, ${31 + 10 * s} ${76 - 47 * s}, 31 ${76 - 34 * s} Z"
      fill="${hot ? '#ff5d2c' : '#ff8a3c'}"/>
    <circle cx="31" cy="${76 - 40 * s}" r="${5 * s}" fill="#ffe9b0"/></svg>`;
}

/** The hero: a small hooded gardener carrying a lantern of seeds. */
export function heroArt() {
  return `<svg viewBox="0 0 170 210">
    <ellipse cx="85" cy="200" rx="52" ry="10" fill="rgba(0,0,0,.45)"/>
    <path d="M85 34 Q128 44 124 104 L132 196 Q85 210 38 196 L46 104 Q42 44 85 34Z" fill="#2e6e5e"/>
    <path d="M85 34 Q128 44 124 104 L128 168 Q85 180 42 168 L46 104 Q42 44 85 34Z" fill="#3a8a74"/>
    <path d="M46 104 Q85 118 124 104 L126 140 Q85 154 44 140Z" fill="#26594c"/>
    <circle cx="85" cy="72" r="30" fill="#f2c894"/>
    <path d="M52 66 Q56 30 85 26 Q114 30 118 66 Q100 48 85 48 Q70 48 52 66Z" fill="#1e4a3e"/>
    <circle cx="74" cy="72" r="4" fill="#241408"/><circle cx="96" cy="72" r="4" fill="#241408"/>
    <path d="M76 86 Q85 92 94 86" stroke="#8a5a30" stroke-width="3" fill="none" stroke-linecap="round"/>
    <circle cx="62" cy="82" r="6" fill="#f0a878" opacity=".7"/><circle cx="108" cy="82" r="6" fill="#f0a878" opacity=".7"/>
    <path d="M118 116 Q146 122 148 148" stroke="#f2c894" stroke-width="13" fill="none" stroke-linecap="round"/>
    <rect x="132" y="146" width="34" height="42" rx="7" fill="#3a2c14" stroke="#ffc24d" stroke-width="3"/>
    <path d="M149 182 C140 168 143 158 149 148 C155 158 158 168 149 182Z" fill="#ff8a3c"/>
    <path d="M149 178 C144 169 146 162 149 156 C152 162 154 169 149 178Z" fill="#ffe9b0"/>
    <circle cx="149" cy="167" r="26" fill="#ffc24d" opacity=".18"/>
    <path d="M52 118 Q34 140 40 162" stroke="#f2c894" stroke-width="13" fill="none" stroke-linecap="round"/>
    <path d="M40 162 q-8 18 6 24 q12 -8 4 -24Z" fill="#8fe388"/>
    <rect x="58" y="150" width="54" height="12" rx="6" fill="#6e4514"/>
    <circle cx="85" cy="156" r="8" fill="#ffc24d"/></svg>`;
}

const eye = (x, y, r = 5) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#fff3d0"/><circle cx="${x}" cy="${y}" r="${r * .55}" fill="#1c0d08"/>`;

/** Enemy sprites, one hand-drawn creature per species id. */
export function enemyArt(id) {
  const shadow = '<ellipse cx="100" cy="192" rx="62" ry="11" fill="rgba(0,0,0,.45)"/>';
  const art = {
    imp: `${shadow}<path d="M100 60 Q150 66 146 128 Q142 186 100 190 Q58 186 54 128 Q50 66 100 60Z" fill="#7a4a9e"/>
      <path d="M62 70 Q40 34 22 40 Q38 66 54 84Z M138 70 Q160 34 178 40 Q162 66 146 84Z" fill="#5c3578"/>
      <path d="M100 58 q-6 -26 12 -36 q4 20 -4 34Z" fill="#8fe388"/>
      ${eye(80, 108, 8)}${eye(120, 108, 8)}
      <path d="M76 146 Q100 162 124 146 L116 158 L106 148 L96 158 L86 148Z" fill="#fff3d0"/>
      <path d="M56 130 Q28 140 26 164 M144 130 Q172 140 174 164" stroke="#7a4a9e" stroke-width="15" fill="none" stroke-linecap="round"/>`,
    beetle: `${shadow}<path d="M100 52 Q164 58 166 124 Q166 186 100 190 Q34 186 34 124 Q36 58 100 52Z" fill="#4a5e7a"/>
      <path d="M100 52 V190 M44 92 Q100 112 156 92 M40 140 Q100 160 160 140" stroke="#2e3e56" stroke-width="6" fill="none"/>
      <path d="M64 56 Q46 22 24 18 M136 56 Q154 22 176 18" stroke="#2e3e56" stroke-width="8" fill="none" stroke-linecap="round"/>
      <circle cx="22" cy="18" r="8" fill="#ffc24d"/><circle cx="178" cy="18" r="8" fill="#ffc24d"/>
      ${eye(76, 116, 7)}${eye(124, 116, 7)}
      <path d="M82 158 h36" stroke="#1c2838" stroke-width="7" stroke-linecap="round"/>`,
    bat: `${shadow}<path d="M84 92 Q30 40 6 66 Q26 84 18 108 Q44 100 52 128 Q70 112 84 122Z" fill="#5c2c4d"/>
      <path d="M116 92 Q170 40 194 66 Q174 84 182 108 Q156 100 148 128 Q130 112 116 122Z" fill="#5c2c4d"/>
      <ellipse cx="100" cy="122" rx="34" ry="46" fill="#7a3a66"/>
      <path d="M78 84 L70 52 L92 72 M122 84 L130 52 L108 72" fill="#7a3a66"/>
      ${eye(88, 108, 6)}${eye(112, 108, 6)}
      <path d="M88 132 l6 12 l6 -10 l6 10 l6 -12" fill="#fff3d0"/>
      <path d="M100 168 q-4 16 -14 20 M100 168 q4 16 14 20" stroke="#5c2c4d" stroke-width="6" fill="none"/>`,
    witch: `${shadow}<path d="M100 78 Q140 88 136 150 L146 194 L54 194 L64 150 Q60 88 100 78Z" fill="#3a2c5c"/>
      <circle cx="100" cy="76" r="27" fill="#b8d89a"/>
      <path d="M40 62 Q100 30 160 62 Q100 78 40 62Z" fill="#241239"/>
      <path d="M74 52 Q84 8 116 2 Q104 30 122 50 Q98 62 74 52Z" fill="#2e1a4d"/>
      ${eye(89, 76, 5)}${eye(111, 76, 5)}
      <path d="M88 94 Q100 88 112 94" stroke="#3a5c2a" stroke-width="4" fill="none"/>
      <path d="M132 118 L168 66" stroke="#6e4514" stroke-width="8" stroke-linecap="round"/>
      <circle cx="172" cy="60" r="13" fill="#8fe388"/><circle cx="172" cy="60" r="22" fill="#8fe388" opacity=".22"/>
      <path d="M64 122 Q40 134 38 156" stroke="#b8d89a" stroke-width="12" fill="none" stroke-linecap="round"/>`,
    golem: `${shadow}<path d="M52 84 L70 44 L130 44 L148 84 L142 190 L58 190Z" fill="#6e5a4a"/>
      <path d="M52 84 L20 110 L34 168 L58 150 M148 84 L180 110 L166 168 L142 150" fill="#5c4a3c"/>
      <path d="M70 44 L100 70 L130 44 M58 128 L100 108 L142 128" stroke="#46382c" stroke-width="6" fill="none"/>
      <circle cx="100" cy="140" r="17" fill="#ff8a3c"/><circle cx="100" cy="140" r="26" fill="#ff8a3c" opacity=".22"/>
      ${eye(84, 84, 6)}${eye(116, 84, 6)}
      <path d="M80 108 h40" stroke="#2c2018" stroke-width="7" stroke-linecap="round"/>
      <path d="M64 52 q10 -20 30 -18 M118 40 q18 -8 28 6" stroke="#5da85a" stroke-width="7" fill="none" stroke-linecap="round"/>`,
    fox: `${shadow}<path d="M100 190 Q40 186 44 120 Q46 70 100 64 Q154 70 156 120 Q160 186 100 190Z" fill="#c25c2c"/>
      <path d="M58 78 L44 26 L88 54 M142 78 L156 26 L112 54" fill="#a84a20"/>
      <path d="M62 70 L54 40 L80 56 M138 70 L146 40 L120 56" fill="#f2c894"/>
      <path d="M100 190 Q66 160 72 122 Q100 138 128 122 Q134 160 100 190Z" fill="#fdf3da"/>
      ${eye(78, 104, 7)}${eye(122, 104, 7)}
      <ellipse cx="100" cy="128" rx="9" ry="7" fill="#2c1408"/>
      <path d="M156 150 Q196 138 192 96 Q176 128 150 126Z" fill="#a84a20"/>
      <path d="M192 96 Q186 118 172 130 Q190 126 192 96Z" fill="#fdf3da"/>`,
    shroom: `${shadow}<path d="M74 108 L70 190 L130 190 L126 108Z" fill="#e8dcc0"/>
      <path d="M22 112 Q26 40 100 36 Q174 40 178 112 Q100 88 22 112Z" fill="#8a3c5c"/>
      <circle cx="62" cy="72" r="13" fill="#f2d8e4"/><circle cx="118" cy="58" r="10" fill="#f2d8e4"/><circle cx="146" cy="88" r="8" fill="#f2d8e4"/>
      ${eye(84, 140, 6)}${eye(116, 140, 6)}
      <ellipse cx="100" cy="164" rx="11" ry="8" fill="#5c2c3c"/>
      <path d="M72 150 Q44 156 38 178 M128 150 Q156 156 162 178" stroke="#e8dcc0" stroke-width="13" fill="none" stroke-linecap="round"/>`,
    boss: `<ellipse cx="150" cy="288" rx="104" ry="15" fill="rgba(0,0,0,.5)"/>
      <path d="M150 292 Q64 284 70 176 Q74 84 150 76 Q226 84 230 176 Q236 284 150 292Z" fill="#3c1a2c"/>
      <path d="M150 292 Q96 250 104 176 Q150 200 196 176 Q204 250 150 292Z" fill="#571c2c"/>
      <path d="M96 92 Q60 30 26 22 Q52 66 74 108 M204 92 Q240 30 274 22 Q248 66 226 108" fill="#2c1220"/>
      <path d="M150 76 q-10 -44 22 -62 q6 34 -8 58Z M128 80 q-26 -30 -52 -26 q22 22 40 34Z" fill="#5da85a"/>
      <circle cx="118" cy="140" r="13" fill="#ffc24d"/><circle cx="182" cy="140" r="13" fill="#ffc24d"/>
      <circle cx="118" cy="140" r="6" fill="#2c0d08"/><circle cx="182" cy="140" r="6" fill="#2c0d08"/>
      <path d="M104 196 Q150 226 196 196 L184 220 L168 202 L150 224 L132 202 L116 220Z" fill="#fff3d0"/>
      <circle cx="150" cy="252" r="21" fill="#ff6a2c"/><circle cx="150" cy="252" r="34" fill="#ff6a2c" opacity=".22"/>
      <path d="M72 190 Q28 206 22 248 M228 190 Q272 206 278 248" stroke="#3c1a2c" stroke-width="26" fill="none" stroke-linecap="round"/>
      <path d="M22 248 l-8 26 M38 252 l0 26 M278 248 l8 26 M262 252 l0 26" stroke="#e8dcc0" stroke-width="8" stroke-linecap="round"/>`,
  };
  const vb = id === 'boss' ? '0 0 300 300' : '0 0 200 200';
  return `<svg viewBox="${vb}">${art[id] || art.imp}</svg>`;
}
