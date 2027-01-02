// ============================================================================
// Emberguard — pixel badge art for achievements & trials (V2.1)
// Every achievement icon and trial emblem is a hand-drawn 10×10 pixel matrix
// rendered to a crisp data URL (no image assets, pixelated upscale).
// ============================================================================
const PAL: Record<string, string> = {
  '.': '',
  K: '#17131f', W: '#fff4d8', w: '#d8cbb0', a: '#8a8078', A: '#4d4640',
  G: '#ffd76a', g: '#c98a2e', y: '#8a5a1e',
  O: '#f08a2e', o: '#a64a22', R: '#e0483a', r: '#7a2330', E: '#ffb85a',
  B: '#5fb8e8', b: '#2a4a8a', C: '#7fe0e0', c: '#2f7a82',
  V: '#c9a0ff', v: '#5a3a8a', P: '#e08ab8', p: '#8a3a6a',
  N: '#7fd06a', n: '#3a6a3a', L: '#b7c76a', l: '#7a5230', d: '#4a3020',
  S: '#b8c0d0', s: '#6a7288', F: '#ffe9a8',
};

const ICONS: Record<string, string[]> = {
  flame: [
    '....O.....',
    '...OO.....',
    '...OOO....',
    '..OOGO....',
    '..OGGGO...',
    '.OOGWGO...',
    '.OGWWGgO..',
    '.OGGGggO..',
    '..Ogggo...',
    '...oo.....',
  ],
  shield: [
    '.SSSSSSSS.',
    '.SWWSSSSs.',
    '.SWKSSSSs.',
    '.SSSKSSSs.',
    '.SSSSKSSs.',
    '.SSSSSSSs.',
    '.SSSSSSss.',
    '..SSSSss..',
    '...SSss...',
    '....ss....',
  ],
  hammer: [
    '..SSSSS...',
    '.SWWSSSs..',
    '.SWSSSSs..',
    '.SSSSSSs..',
    '..sllls...',
    '...lWl....',
    '...lWl....',
    '...lWl....',
    '...lWl....',
    '...lll....',
  ],
  book: [
    '..bbbbbb..',
    '.bWWWWWWb.',
    '.bWGGGGWb.',
    '.bWWWWWWb.',
    '.bWGGGGWb.',
    '.bWWWWWWb.',
    '.bWWWWWWb.',
    '.bWKKKKWb.',
    '.bWWWWWWb.',
    '..bbbbbb..',
  ],
  skull: [
    '..WWWWWW..',
    '.WWWWWWWW.',
    '.WWKWWKWW.',
    '.WWKWWKWW.',
    '.WWWWWWWW.',
    '..WKWKW...',
    '..WWWWWW..',
    '...WKWK...',
    '...WWWW...',
    '....WW....',
  ],
  star: [
    '....GG....',
    '....GG....',
    '...GFFG...',
    'GGGGFFGGGG',
    '.GGFFFFGG.',
    '..GGFFGG..',
    '.GGGggGGG.',
    '.GGg..gGG.',
    '.Gg....gG.',
    '..g....g..',
  ],
  sword: [
    '.......SS.',
    '......SWS.',
    '.....SWS..',
    '....SWS...',
    '...SWS....',
    '..SWS.....',
    '.gSW......',
    'ggWg......',
    'lg........',
    'l.........',
  ],
  leaf: [
    '......NN..',
    '....NNNNN.',
    '...NNNnNN.',
    '..NNNnNNN.',
    '..NNnNNN..',
    '.NNnNNN...',
    '.NnNNN....',
    '.nNNn.....',
    'lNn.......',
    'll........',
  ],
  snow: [
    '....WW....',
    '.W..WW..W.',
    '..W.WW.W..',
    '...WWWW...',
    'WWWWWWWWWW',
    '...WWWW...',
    '..W.WW.W..',
    '.W..WW..W.',
    '....WW....',
    '....CC....',
  ],
  crown: [
    '..........',
    '.G..GG..G.',
    '.GG.GG.GG.',
    '.GGGGGGGG.',
    '.GWGGWGGG.',
    '.GGGGGGGG.',
    '.GgGgGgGg.',
    '.gggggggg.',
    '..gggggg..',
    '..........',
  ],
  meteor: [
    '.....OOO..',
    '....OEEGO.',
    '...OEFFGO.',
    '..OEFWGO..',
    '.OOEGOo...',
    'OoOOoo....',
    'oo........',
    '.o........',
    '..........',
    '..........',
  ],
  guardian: [
    '...OOOO...',
    '..OEEEEO..',
    '.OEFFFEEO.',
    '.OEFWWFEO.',
    '.OEFWWFEO.',
    '.OEEFFEEO.',
    '..OEEEEO..',
    '...OGGO...',
    '...OGGO...',
    '..oOOOOo..',
  ],
  hero: [
    '...SSSS...',
    '..SWWWWS..',
    '..SSSSSS..',
    '...OOOO...',
    '..OOEEOO..',
    '.sOOEEOOs.',
    '..sOEEOs..',
    '...sSSs...',
    '...S..S...',
    '..SS..SS..',
  ],
  soldier: [
    '...SSSS...',
    '..SWWWWS..',
    '..SSSSSS..',
    '...OOOO...',
    '..OOWWOO..',
    '.SSOOOOSS.',
    '..sOOOOs..',
    '...OOOO...',
    '...S..S...',
    '..SS..SS..',
  ],
  coin: [
    '...GGGG...',
    '..GFFFFG..',
    '.GFGggGFG.',
    '.GFgGGgFG.',
    '.GFgGGgFG.',
    '.GFgGGgFG.',
    '.GFGggGFG.',
    '..GFFFFG..',
    '...GGGG...',
    '....gg....',
  ],
  crownstar: [
    '.G..FF..G.',
    '.GG.FF.GG.',
    '.GGFWWFGG.',
    '.GGWWWWGG.',
    '.GWWFWWWG.',
    '.GGWWWWGG.',
    '.GgGgGgGg.',
    '.gggggggg.',
    '..gggggg..',
    '..........',
  ],
  companions: [
    '.OO....NN.',
    'OEEO..NNNN',
    'OEEO..NNNN',
    '.OO....NN.',
    '..........',
    '.BB....VV.',
    'BCCB..VVVV',
    'BCCB..VVVV',
    '.BB....VV.',
    '..........',
  ],
  scroll: [
    '..dddddd..',
    '.dWWWWWWd.',
    '.dWaaaaWd.',
    '.dWWWWWWd.',
    '.dWaaaaWd.',
    '.dWWWWWWd.',
    '.dWaaaaWd.',
    '.dWWWWWWd.',
    '.dWWWWWWd.',
    '..dddddd..',
  ],
  night: [
    '...BBBB...',
    '..BBBBBB..',
    '.BBBB..BB.',
    '.BBB....W.',
    '.BBB....W.',
    '.BBB......',
    '.BBBB....W',
    '..BBBB..BB',
    '...BBBBBB.',
    '....BBBB..',
  ],
  battle: [
    'S........S',
    'WS......SW',
    '.WS....SW.',
    '..WS..SW..',
    '...WSSW...',
    '...WSSW...',
    '..WS..SW..',
    '.WS....SW.',
    'WS......SW',
    'S........S',
  ],
  wave: [
    '..........',
    '..CCC..C..',
    '.CWWCCWWC.',
    'CWCCWCCWWC',
    'CC..C..CC.',
    'c..c...c..',
    '..........',
    '..BBBB....',
    '.BWWWWBB..',
    'BWWWWWWWWB',
  ],
  sun: [
    '....GG....',
    '.G..GG..G.',
    '..GFFFFG..',
    '..FFWWFF..',
    'GGFWWWWFGG',
    'GGFWWWWFGG',
    '..FFWWFF..',
    '..GFFFFG..',
    '.G..GG..G.',
    '....GG....',
  ],
  gem: [
    '...VVVV...',
    '..VWWVVV..',
    '.VWWVVVVV.',
    'VVVVPVVVVV',
    '.VVVPPVVV.',
    '..VVPPVV..',
    '...VPPV...',
    '....VV....',
    '.....V....',
    '..........',
  ],
  cloud: [
    '..........',
    '....WWW...',
    '..WWWWWWW.',
    '.WWWWWWWWW',
    '.WWWWWWWWW',
    '..WWWWWWW.',
    '...ssssss.',
    '....s..s..',
    '...s....s.',
    '..........',
  ],
  relic: [
    '...GGGG...',
    '..GVVVVG..',
    '.GVVWWVVG.',
    '.GVWKKWVG.',
    '.GVVWWVVG.',
    '..GVVVVG..',
    '...GGGG...',
    '..gGGGGg..',
    '...gggg...',
    '..........',
  ],
  mire: [
    '....L.....',
    '....L..L..',
    '.L..L..L..',
    '.L..L..L..',
    '.L.L...L..',
    '..LLL.LL..',
    '.nnnnnnnn.',
    'nLnnnLnnnn',
    'nnnLnnnnLn',
    '..........',
  ],
  echo: [
    '.O......O.',
    '..O....O..',
    '...O..O...',
    '....OO....',
    '...KWWK...',
    '..KWWWWK..',
    '..KWKKWK..',
    '..KWWWWK..',
    '...KWWK...',
    '....KK....',
  ],
  eternal: [
    '....GG....',
    '...GFFG...',
    '..GFWWFG..',
    '.GFWGGWFG.',
    'GFWGWWGWFG',
    'GFWGWWGWFG',
    '.GFWGGWFG.',
    '..GFWWFG..',
    '...GFFG...',
    '....GG....',
  ],
  trial: [
    '...aaaa...',
    '..aSSSSa..',
    '..aSGGGa..',
    '..aSGEGa..',
    '..aSGGGa..',
    '..aSSSSa..',
    '...aSSa...',
    '....aa....',
    '...gGGg...',
    '..gggggg..',
  ],
  bog: [
    '.L......L.',
    '.L..EE..L.',
    '..L.EE.L..',
    '..LEEEEL..',
    '.LEEWWEEL.',
    '.LEEWWEEL.',
    '..LEEEEL..',
    '.nLLLLLLn.',
    'nLnnEEnnLn',
    'nnnnnnnnnn',
  ],
  astral: [
    '....V.....',
    '...VWV....',
    '..VVWVV...',
    '.VVVKVVV..',
    'VVVVKVVVV.',
    '...VVV....',
    '..VVVVV...',
    '.VVVVVVV..',
    'VVVVVVVVV.',
    'bbbbbbbbb.',
  ],
  king: [
    '.G..GG..G.',
    '.GG.GG.GG.',
    '.GGGGGGGG.',
    '.GWGGGGWG.',
    '.GGGGGGGG.',
    '..gGGGGg..',
    '..gRRRRg..',
    '...gRRg...',
    '....gg....',
    '..........',
  ],
  endless: [
    '..BBBBBB..',
    '.BWWWWWWB.',
    'BWBBBBBBWB',
    'BWB....BWB',
    'BWB.CC.BWB',
    'BWB.CC.BWB',
    'BWB....BWB',
    'BWBBBBBBWB',
    '.BWWWWWWB.',
    '..BBBBBB..',
  ],
  triple: [
    '.G...G...G',
    'GGG.GGG.GG',
    'GFFGFFFGFG',
    'GGGGGGGGGG',
    '.GGG.GGG.G',
    '..g...g...',
    '..g...g...',
    '.GGGGGGGG.',
    '.g.g.g.g..',
    '..g...g...',
  ],
};

const urlCache = new Map<string, string>();

function paint(rows: string[], cell: number, pad: number, bg?: string, glow?: string): string {
  const cols = Math.max(...rows.map((r) => r.length));
  const w = cols * cell + pad * 2;
  const h = rows.length * cell + pad * 2;
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const x = c.getContext('2d')!;
  x.imageSmoothingEnabled = false;
  if (bg) {
    x.fillStyle = bg;
    x.fillRect(0, 0, w, h);
  }
  if (glow) {
    x.fillStyle = glow;
    x.fillRect(0, 0, w, cell);
    x.fillRect(0, h - cell, w, cell);
    x.fillRect(0, 0, cell, h);
    x.fillRect(w - cell, 0, cell, h);
  }
  for (let r = 0; r < rows.length; r++) {
    const row = rows[r];
    for (let q = 0; q < row.length; q++) {
      const col = PAL[row[q]];
      if (!col) continue;
      x.fillStyle = col;
      x.fillRect(pad + q * cell, pad + r * cell, cell, cell);
    }
  }
  // subtle ink outline for readability on any panel background
  x.globalCompositeOperation = 'source-atop';
  x.fillStyle = 'rgba(0,0,0,0.0)';
  x.globalCompositeOperation = 'source-over';
  return c.toDataURL('image/png');
}

/** 40×40 pixel badge for an achievement icon key */
export function achIconUrl(icon: string): string {
  const key = `ach:${icon}`;
  let u = urlCache.get(key);
  if (!u) {
    const rows = ICONS[icon] ?? ICONS.star;
    u = paint(rows, 4, 1, '#1b1626');
    urlCache.set(key, u);
  }
  return u;
}

/** 64×64 framed trial emblem (pixel badge with accent corners) */
export function trialEmblemUrl(emblem: string, accent: string): string {
  const key = `trial:${emblem}:${accent}`;
  let u = urlCache.get(key);
  if (!u) {
    const rows = ICONS[emblem] ?? ICONS.trial;
    u = paint(rows, 5, 2, '#141019', accent);
    urlCache.set(key, u);
  }
  return u;
}

/** keys that have bespoke pixel art (used by tests) */
export const ART_ICON_KEYS = Object.keys(ICONS);
