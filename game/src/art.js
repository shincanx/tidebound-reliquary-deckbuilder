// Procedural SVG art: every creature, card icon and room glyph is drawn here,
// so the game ships zero image files and never touches the network.

const ICON_PATHS = {
  harpoon: '<path d="M14 50 L44 12 M44 12 l-12 2 M44 12 l-2 12 M20 44 l6 6 M14 50 l-4 6 6-4" stroke-width="4"/>',
  shell: '<path d="M32 8 a24 24 0 1 1 -17 41 a17 17 0 1 0 24-24 a10 10 0 1 1 -14 14" stroke-width="4"/>',
  wave: '<path d="M4 38 q10-16 20-8 q12 10 20-2 q8-12 16-6 M4 50 q10-12 20-6 q12 8 20-2 q8-9 16-4" stroke-width="4"/>',
  vortex: '<path d="M32 6 a26 26 0 1 1 -26 26 a19 19 0 1 0 19-19 a12 12 0 1 1 -12 12 a6 6 0 1 0 6-6" stroke-width="4"/>',
  kelp: '<path d="M22 56 C14 40 30 34 22 18 C18 10 24 6 22 2 M40 56 C48 42 32 34 40 20 C44 12 38 8 40 4" stroke-width="4"/>',
  reef: '<path d="M10 54 V34 l10-8 8 10 8-16 8 12 10-6 v28 Z M22 54 V40 M42 54 V36" stroke-width="4"/>',
  pearl: '<circle cx="32" cy="36" r="14" stroke-width="4"/><path d="M12 52 q20-14 40 0 M20 24 q12-14 24 0" stroke-width="4"/>',
  anemone: '<path d="M14 54 q18-10 36 0 M20 48 C16 34 26 30 22 16 M32 46 V14 M44 48 C48 34 38 30 42 16" stroke-width="4"/><circle cx="22" cy="13" r="4"/><circle cx="32" cy="10" r="4"/><circle cx="42" cy="13" r="4"/>',
  bubble: '<circle cx="26" cy="38" r="15" stroke-width="4"/><circle cx="44" cy="20" r="9" stroke-width="4"/><circle cx="20" cy="32" r="3"/>',
  moon: '<path d="M44 8 a24 24 0 1 0 12 36 a19 19 0 0 1 -12-36Z" stroke-width="4"/>',
  eel: '<path d="M6 44 C20 20 34 52 46 28 l10-12 M46 28 l-12 0 M46 28 l2 11" stroke-width="4"/>',
  gate: '<path d="M12 56 V16 h40 v40 M12 30 h40 M24 56 V30 M40 56 V30" stroke-width="4"/>',
  lantern: '<circle cx="32" cy="38" r="15" stroke-width="4"/><path d="M32 23 C32 12 42 12 46 6 M24 34 q8 6 16 0" stroke-width="4"/>',
  leviathan: '<path d="M6 42 q14-22 32-18 q14 3 20-10 l-2 16 q10 2 6 10 q-14 14-34 10 q-16-3-22-8Z" stroke-width="4"/><circle cx="46" cy="28" r="3"/>',
  relic: '<rect x="16" y="22" width="32" height="30" rx="4" stroke-width="4"/><path d="M12 22 q20-16 40 0 M32 22 v30 M26 36 h12" stroke-width="4"/>',
  heart: '<path d="M32 54 C10 38 12 16 26 14 c5-1 6 3 6 3 s1-4 6-3 c14 2 16 24-6 40Z" stroke-width="4"/>',
  sword: '<path d="M16 48 L46 14 M46 14 l-11 1 M46 14 l-1 11 M14 38 l12 12" stroke-width="4"/>',
  shield: '<path d="M32 6 l20 7 v16 c0 14-9 23-20 29 C21 52 12 43 12 29 V13Z" stroke-width="4"/>',
  up: '<path d="M32 54 V14 M16 30 L32 12 L48 30" stroke-width="5"/>',
  down: '<path d="M32 10 V50 M16 34 L32 52 L48 34" stroke-width="5"/>',
  coin: '<circle cx="32" cy="32" r="20" stroke-width="4"/><path d="M32 20 v24 M24 26 q8-5 16 0 q-8 6-16 1 q8 5 16 0" stroke-width="3"/>',
  rest: '<path d="M12 50 q20-26 40 0 M20 50 q12-14 24 0 M32 30 v-8" stroke-width="4"/><circle cx="32" cy="16" r="5"/>',
  shop: '<path d="M10 26 h44 l-5 28 H15Z M22 26 a10 10 0 0 1 20 0" stroke-width="4"/>',
  elite: '<path d="M32 4 l7 16 17 2-12 12 3 17-15-8-15 8 3-17L8 22l17-2Z" stroke-width="4"/>',
  boss: '<path d="M10 50 L16 18 l14 14 L32 10 l6 22 14-14 2 32Z" stroke-width="4"/><circle cx="32" cy="40" r="4"/>',
  event: '<path d="M22 22 a10 10 0 1 1 14 9 c-3 2-4 4-4 8 M32 50 v2" stroke-width="5"/>',
  battle: '<path d="M14 14 L46 46 M46 14 L14 46 M14 14 l10 2 M14 14 l2 10 M46 14 l-10 2 M46 14 l-2 10" stroke-width="4"/>',
};

export function icon(name, size = 40, color = 'currentColor') {
  const body = ICON_PATHS[name] || ICON_PATHS.wave;
  return `<svg class="icon" width="${size}" height="${size}" viewBox="0 0 64 64" fill="none" stroke="${color}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${body}</svg>`;
}

// Layered silhouettes per creature: body gradient, fins/claws, glowing eyes.
const CREATURES = {
  crab: { body: '#c85a3a', dark: '#7e3220', glow: '#ffd27d', svg: `
    <ellipse cx="100" cy="92" rx="52" ry="34"/><path d="M58 78 q-34-26-44-6 q22 4 30 20Z"/><path d="M142 78 q34-26 44-6 q-22 4-30 20Z"/>
    <path d="M56 112 l-30 18 M66 122 l-22 20 M144 112 l30 18 M134 122 l22 20" stroke-width="9" fill="none"/>
    <path d="M78 62 q6-18 14-22 M122 62 q-6-18-14-22" stroke-width="7" fill="none"/>`, eyes: [[86, 52], [114, 52]] },
  jelly: { body: '#7a6fd0', dark: '#453a8f', glow: '#aef2ff', svg: `
    <path d="M44 84 a56 52 0 0 1 112 0 q-14 12-28 0 q-14 12-28 0 q-14 12-28 0 q-14 12-28 0Z"/>
    <path d="M62 92 C54 116 70 126 60 150 M88 96 C82 122 96 132 86 156 M114 96 C120 122 106 132 116 156 M140 92 C148 116 132 126 142 150" stroke-width="7" fill="none"/>`,
    eyes: [[84, 66], [116, 66]] },
  eel: { body: '#3f9d8a', dark: '#1f5c4f', glow: '#d8ffb0', svg: `
    <path d="M14 118 C52 58 96 138 138 76 q22-32 48-30 q-8 26-30 38 q-46 58-96 52 q-30-3-46-18Z"/>
    <path d="M52 96 q10-22 30-26 M96 108 q14-18 32-20" stroke-width="7" fill="none"/>`, eyes: [[168, 62]] },
  acolyte: { body: '#4a6b8a', dark: '#26394d', glow: '#9fe8ff', svg: `
    <path d="M100 18 q34 10 32 52 l10 76 H58 L68 70 q-2-42 32-52Z"/><path d="M74 66 q26 16 52 0 l-4 30 q-22 12-44 0Z" fill="#16222e"/>
    <path d="M58 146 q42-16 84 0" stroke-width="8" fill="none"/>`, eyes: [[86, 80], [114, 80]] },
  turtle: { body: '#5d8a4a', dark: '#33512a', glow: '#ffe9a3', svg: `
    <path d="M36 118 a66 48 0 0 1 128 0Z"/><path d="M64 84 l26-16 24 18-12 26H76Z M114 86 l24-10 14 22-18 14Z" fill="none" stroke-width="6"/>
    <circle cx="172" cy="104" r="17"/><path d="M52 126 l-18 20 M148 126 l16 20" stroke-width="10" fill="none"/>`, eyes: [[178, 100]] },
  siren: { body: '#b45a8c', dark: '#6e2f52', glow: '#ffd7ef', svg: `
    <circle cx="100" cy="42" r="24"/><path d="M76 38 q-20 44 2 74 M124 38 q20 44-2 74" stroke-width="10" fill="none"/>
    <path d="M82 66 q18 10 36 0 l8 44 q-26 14-52 0Z"/><path d="M78 116 q22 30 4 44 q30-4 40-28 q16 20 34 24 q-16-30-46-44Z"/>`,
    eyes: [[90, 42], [110, 42]] },
  warden: { body: '#c96a4a', dark: '#7c3a26', glow: '#ffcf7d', svg: `
    <path d="M100 150 L84 66 q-30-8-36-44 q26 2 36 22 q2-30 16-40 q14 10 16 40 q10-20 36-22 q-6 36-36 44Z"/>
    <path d="M70 104 q-34 6-44 34 M130 104 q34 6 44 34" stroke-width="11" fill="none"/>
    <path d="M84 150 q16-12 32 0" stroke-width="9" fill="none"/>`, eyes: [[88, 62], [112, 62]] },
  boss: { body: '#3a5f8a', dark: '#1d3350', glow: '#8ff4ff', svg: `
    <path d="M22 128 C40 60 78 34 118 44 q44 10 58-26 q14 34-8 58 q30 8 26 34 q-44 34-104 30 q-48-2-68-12Z"/>
    <path d="M52 84 q14-34 44-44 M92 96 q20-28 48-32" stroke-width="8" fill="none"/>
    <path d="M150 96 l18 10-20 6 M138 116 l16 12-22 2" fill="#eaf7ff"/>`, eyes: [[158, 74]] },
  diver: { body: '#e0a458', dark: '#8a5a28', glow: '#fff3c4', svg: `
    <circle cx="100" cy="44" r="27"/><circle cx="100" cy="44" r="17" fill="#bfe9f5"/>
    <path d="M78 72 q22-10 44 0 l8 52 H70Z"/><path d="M70 84 q-28 14-34 40 M130 84 q28 14 34 40" stroke-width="11" fill="none"/>
    <path d="M84 124 l-8 30 M116 124 l8 30" stroke-width="11" fill="none"/><rect x="126" y="66" width="13" height="44" rx="6"/>`,
    eyes: [[92, 44], [108, 44]] },
};

export function creature(art, label) {
  const c = CREATURES[art] || CREATURES.crab;
  const eyes = c.eyes.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="5" fill="${c.glow}"/><circle cx="${x}" cy="${y}" r="11" fill="${c.glow}" opacity="0.25"/>`).join('');
  return `<svg class="creature" viewBox="0 0 200 170" role="img" aria-label="${label}">
    <defs><linearGradient id="g-${art}" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="${c.body}"/><stop offset="1" stop-color="${c.dark}"/></linearGradient></defs>
    <g fill="url(#g-${art})" stroke="${c.dark}" stroke-linecap="round" stroke-linejoin="round">${c.svg}</g>${eyes}</svg>`;
}

// Ambient backdrop: god-rays, distant temple arches, coral silhouettes, bubbles.
export function backdrop(seedBubbles = 26) {
  let bubbles = '';
  let x = 37;
  for (let i = 0; i < seedBubbles; i++) {
    x = (x * 1103515245 + 12345) % 1280;
    const y = (x * 7) % 760 + 20; const r = 2 + (x % 5);
    bubbles += `<circle cx="${x}" cy="${y}" r="${r}" fill="#cfeeff" opacity="${0.12 + (x % 4) * 0.05}"/>`;
  }
  return `<svg class="backdrop" viewBox="0 0 1280 800" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
    <defs><linearGradient id="sea" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#0d4a63"/><stop offset="0.45" stop-color="#08334e"/><stop offset="1" stop-color="#041c30"/></linearGradient>
    <linearGradient id="ray" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#bdf0ff" stop-opacity="0.35"/><stop offset="1" stop-color="#bdf0ff" stop-opacity="0"/></linearGradient></defs>
    <rect width="1280" height="800" fill="url(#sea)"/>
    <polygon points="180,0 320,0 520,800 300,800" fill="url(#ray)"/>
    <polygon points="560,0 660,0 900,800 740,800" fill="url(#ray)" opacity="0.7"/>
    <polygon points="980,0 1060,0 1240,800 1120,800" fill="url(#ray)" opacity="0.55"/>
    <g fill="#062a40" opacity="0.85">
      <path d="M60 800 V430 q60-70 120 0 V800 h-34 V470 q-26-34-52 0 v330Z"/>
      <path d="M1080 800 V400 q60-76 124 0 V800 h-36 V448 q-26-38-52 0 v352Z"/>
      <path d="M470 800 V520 q40-48 80 0 V800 h-24 V556 q-16-24-32 0 v244Z" opacity="0.6"/>
    </g>
    <g fill="#0a3d33">
      <path d="M0 800 V700 q90-40 180-8 q110 38 220 6 q130-36 260-4 q140 34 280 2 q170-36 340 10 V800Z"/>
    </g>
    <g stroke="#14524a" stroke-width="9" fill="none" stroke-linecap="round">
      <path d="M70 760 C50 700 92 690 76 640 M110 766 C128 716 96 700 116 656"/>
      <path d="M1180 764 C1202 706 1158 694 1178 646 M1136 770 C1118 722 1152 706 1132 662"/>
    </g>
    <g fill="#c96a4a" opacity="0.8"><path d="M150 780 q10-44 34-52 q-4 30 12 40 q16-26 30-24 q-12 22-6 36Z"/>
    <path d="M1020 784 q8-38 30-46 q-2 26 12 34 q14-22 28-20 q-10 18-4 32Z"/></g>
    ${bubbles}
  </svg>`;
}
