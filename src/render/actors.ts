// ============================================================================
// Emberguard — character sprites (heroes, soldiers, 48 enemies & bosses)
// Hand-built at art-pixel resolution with layered shading; finish() adds the
// shared ink outline + bevel light. Units face RIGHT (the renderer mirrors them
// when they walk left).
// ============================================================================
import { Art, C, INK } from './art';

const {
  bone, boneDk, steel, steelHi, steelDk, steelDeep, iron, ironHi, ironDk, gold, goldHi, goldDk,
  wood, woodHi, woodDk, leather, leatherHi, leatherDk, crimson, crimsonHi, crimsonDk,
  skin, skinHi, skinDk, orc, orcHi, orcDk, goblin, goblinHi, goblinDk, purple, purpleHi, purpleDk,
  arcane, arcaneHi, arcaneDk, ember, emberHi, emberHot, fire, fireDk, stoneDk, ice, iceHi,
  iceDk, teal, tealHi, tealDk, white,
} = C;

function ring(a: Art, col: string, cx: number, cy: number, rx: number, ry: number, n = 26): void {
  for (let i = 0; i < n; i++) {
    const t = (i / n) * Math.PI * 2;
    a.r(col, Math.round(cx + Math.cos(t) * rx), Math.round(cy + Math.sin(t) * ry), 1, 1);
  }
}

// ============================================================== enemies ====
// each lives on a 24×24 canvas, feet around y = 22
function drawGoblin(a: Art): void {
  // long ears
  a.r(goblin, 1, 8, 4, 1); a.r(goblin, 2, 7, 3, 2); a.r(goblinDk, 3, 8, 2, 1); a.p('#e08a8a', 3, 9);
  a.r(goblin, 19, 8, 4, 1); a.r(goblin, 19, 7, 3, 2); a.r(goblinDk, 19, 8, 2, 1); a.p('#e08a8a', 20, 9);
  // head
  a.ell(goblin, 12, 9, 4.4, 4.2);
  a.r(goblinHi, 9, 6, 4, 1); a.r(goblinDk, 9, 12, 6, 1);
  // eyes & grin
  a.r('#ffe45a', 9, 8, 2, 2); a.r('#ffe45a', 14, 8, 2, 2);
  a.p('#2a1c14', 10, 9); a.p('#2a1c14', 15, 9);
  a.r('#3a201c', 10, 11, 5, 1); a.p(white, 11, 11); a.p(white, 13, 11);
  // torso: leather vest
  a.r(leather, 8, 13, 8, 6); a.r(leatherHi, 8, 13, 2, 5); a.r(leatherDk, 14, 14, 2, 5);
  a.r('#3a2516', 8, 18, 8, 1); a.r(gold, 12, 18, 2, 1);
  // arms
  a.r(goblin, 5, 14, 2, 4); a.r(goblinDk, 5, 17, 2, 1);
  a.r(goblin, 16, 14, 2, 3);
  // rusty dagger raised
  a.r(steelHi, 19, 8, 1, 2); a.r(steel, 19, 10, 1, 4); a.p(steelDk, 20, 11);
  a.r(goldDk, 18, 14, 3, 1); a.r(leather, 19, 15, 1, 2); a.r(leatherDk, 17, 16, 3, 2);
  // legs
  a.r(leatherDk, 8, 19, 3, 3); a.r(leatherDk, 13, 19, 3, 3);
  a.r('#2c1c14', 7, 22, 4, 1); a.r('#2c1c14', 13, 22, 4, 1);
}

function drawOrc(a: Art): void {
  // legs
  a.r('#5a3b2a', 7, 19, 4, 4); a.r('#5a3b2a', 13, 19, 4, 4);
  a.r('#7a5238', 7, 19, 2, 3); a.r('#2a1c16', 6, 22, 5, 1); a.r('#2a1c16', 13, 22, 5, 1);
  // torso
  a.r('#7a4a30', 6, 12, 12, 7); a.r('#9a6240', 6, 12, 3, 6); a.r('#5a3322', 14, 13, 3, 6);
  // crossed straps + belt
  a.ln('#3a2516', 8, 12, 15, 18); a.ln('#3a2516', 16, 12, 9, 18);
  a.r('#3a2516', 6, 18, 12, 2); a.r(gold, 11, 18, 2, 2);
  // iron pauldron (left) with spike
  a.ell(iron, 6, 12, 3, 2.6); a.r(ironHi, 4, 10, 3, 1); a.r(ironDk, 5, 14, 4, 1); a.r('#ffd76a', 3, 11, 1, 1);
  a.p(steel, 2, 8); a.p(steelHi, 3, 9);
  // arms
  a.r(orc, 3, 15, 2, 4); a.r(orcDk, 3, 18, 2, 1);
  a.r(orc, 18, 14, 2, 4);
  // head: heavy brow, tusks
  a.ell(orc, 12, 8, 4.4, 4.2);
  a.r(orcHi, 9, 5, 4, 1);
  a.r('#2c1c14', 8, 6, 8, 2);
  a.p('#ff5a3a', 9, 7); a.p('#ff5a3a', 10, 7); a.p('#ff5a3a', 14, 7); a.p('#ff5a3a', 15, 7);
  a.r(orcDk, 9, 11, 6, 1);
  a.r(white, 9, 11, 1, 2); a.r(white, 14, 11, 1, 2);
  // cleaver + fist
  a.r(steelHi, 20, 4, 2, 2); a.r(steel, 19, 6, 4, 5); a.r(steelHi, 19, 6, 1, 4); a.r(steelDk, 22, 6, 1, 5);
  a.p(INK, 22, 11); a.r(steelDk, 21, 11, 2, 1);
  a.r('#5a3b2a', 18, 11, 2, 3); a.r(leatherDk, 17, 15, 3, 2);
}

function drawShaman(a: Art): void {
  // staff with cyan orb
  a.r(woodDk, 4, 7, 2, 16); a.r(wood, 4, 7, 1, 16); a.r(gold, 3, 13, 4, 1);
  a.circ(purpleDk, 4, 5, 3); a.circ(arcane, 4, 5, 2); a.p(arcaneHi, 3, 4); a.p(arcaneHi, 4, 5);
  a.p(gold, 2, 2); a.p(gold, 6, 1);
  // robe
  for (let y = 12; y <= 22; y++) {
    const hw = 4 + Math.floor((y - 12) * 0.3);
    a.r(purple, 12 - hw, y, hw * 2 + 1, 1);
  }
  a.r(purpleHi, 8, 13, 2, 8); a.r(purpleDk, 15, 13, 2, 9); a.r(purpleDk, 10, 19, 1, 3);
  a.r(gold, 7, 17, 11, 1); a.r('#2c2148', 6, 22, 13, 1); a.p(gold, 11, 21); a.p(gold, 13, 21);
  // hood
  a.ell(purple, 12, 8, 4.6, 4.4);
  a.ell(purpleHi, 11, 6, 2.6, 1.6);
  a.ell('#241a3a', 12, 9, 2.8, 2.6);
  a.r('#ffe45a', 10, 9, 2, 1); a.r('#ffe45a', 13, 9, 2, 1);
  a.p(gold, 12, 2); a.p(gold, 12, 3);
  // feathers
  a.ln('#e05a8a', 16, 4, 19, 9); a.ln(gold, 15, 5, 17, 9);
  // hand
  a.r(orc, 5, 14, 2, 2);
}

function drawHealer(a: Art): void {
  // halo
  ring(a, goldHi, 14, 3, 3.2, 1.2, 16);
  // staff with leafy orb
  a.r(woodDk, 5, 8, 2, 15); a.r(woodHi, 5, 8, 1, 15);
  a.circ(tealDk, 6, 6, 3); a.circ(tealHi, 6, 6, 2); a.p(white, 5, 5);
  a.ln('#6fc46a', 5, 8, 3, 10); a.p('#9fe08a', 3, 9);
  // robe
  const cream = '#e9e3cd', creamHi = '#fbf8ea', creamDk = '#b5ac92';
  for (let y = 12; y <= 22; y++) {
    const hw = 4 + Math.floor((y - 12) * 0.28);
    a.r(cream, 13 - hw, y, hw * 2 + 1, 1);
  }
  a.r(creamHi, 10, 13, 2, 8); a.r(creamDk, 17, 13, 1, 9);
  // teal mantle
  a.r(teal, 9, 12, 9, 2); a.r(tealHi, 10, 12, 4, 1); a.r(gold, 9, 14, 9, 1);
  a.r(tealDk, 9, 20, 9, 1); a.r(gold, 12, 20, 3, 1); a.p(gold, 13, 21);
  // hood
  a.ell(cream, 13, 8, 4.4, 4.1); a.ell(creamHi, 12, 6, 2.6, 1.4);
  a.ell('#2a3a3a', 13, 9, 2.6, 2.4);
  a.r(tealHi, 12, 9, 1, 1); a.r(tealHi, 15, 9, 1, 1);
  // herb satchel + little green cross
  a.r(leather, 16, 17, 3, 4); a.r('#6fc46a', 17, 18, 1, 2); a.p('#6fc46a', 16, 19);
  a.r(skinDk, 6, 15, 2, 2);
}

function drawOgre(a: Art): void {
  // legs
  a.r('#6a4a34', 6, 21, 6, 4); a.r('#6a4a34', 14, 21, 6, 4);
  a.r('#4a3224', 5, 24, 7, 1); a.r('#4a3224', 14, 24, 7, 1);
  // huge belly / torso
  a.ell(skin, 13, 17, 8, 6.2); a.ell(skinHi, 13, 16, 5, 4.2); a.r(skinDk, 6, 21, 14, 2);
  // belly plate + belt
  a.ell(iron, 13, 18, 3.2, 2.6); a.r(ironHi, 11, 16, 3, 1); a.r(leatherDk, 5, 22, 16, 2); a.r(gold, 12, 22, 2, 2);
  // loincloth
  a.r('#4a3224', 10, 23, 3, 2); a.r('#4a3224', 14, 23, 3, 2);
  // shoulders
  a.ell(skinDk, 5, 13, 3.2, 3.2); a.ell(skinDk, 21, 13, 3.2, 3.2);
  a.r(iron, 3, 10, 2, 2); a.r(steelHi, 3, 9, 1, 1); a.p(steelHi, 2, 8);
  a.r(iron, 21, 10, 2, 2); a.r(steelHi, 22, 9, 1, 1); a.p(steelHi, 23, 8);
  // head
  a.ell(skin, 13, 8, 4, 3.6); a.r(skinHi, 11, 5, 3, 1);
  a.r(skinDk, 10, 10, 6, 1);
  a.p('#ff5a3a', 11, 8); a.p('#ff5a3a', 15, 8);
  a.r(white, 10, 10, 1, 2); a.r(white, 16, 10, 1, 2);
  // horns
  a.ln('#e8dcc0', 9, 5, 6, 2, 1); a.ln('#c8b890', 10, 6, 8, 4, 1);
  a.ln('#e8dcc0', 17, 5, 20, 2, 1); a.ln('#c8b890', 16, 6, 18, 4, 1);
  // massive club (right, raised)
  a.ln(wood, 21, 19, 22, 8, 2); a.ln(woodHi, 21, 19, 22, 8, 1);
  a.ell(woodDk, 22, 5, 2.6, 3.4); a.ell(wood, 22, 5, 2, 2.8); a.r(woodHi, 21, 3, 1, 2);
  a.r(iron, 20, 6, 5, 1); a.p(steelHi, 20, 2); a.p(steelHi, 24, 3); a.p(steelHi, 19, 7);
  // knuckles
  a.r(skinDk, 17, 17, 3, 3); a.r(skin, 18, 17, 2, 1);
}

function drawOrcArmored(a: Art): void {
  // legs: plate greaves
  a.r(steelDk, 8, 19, 4, 4); a.r(steel, 8, 19, 2, 3); a.r(steelDk, 13, 19, 4, 4); a.r(steel, 13, 19, 2, 3);
  a.r(steelDeep, 7, 22, 5, 1); a.r(steelDeep, 13, 22, 5, 1); a.p(gold, 8, 22); a.p(gold, 14, 22);
  // armor skirt
  a.r(steelDk, 7, 17, 10, 3); a.r(steel, 8, 17, 3, 2); a.r(steel, 13, 17, 3, 2); a.r(steelDeep, 11, 18, 2, 2);
  // cuirass
  a.r(steel, 7, 11, 10, 7); a.r(steelHi, 8, 12, 2, 5); a.r(steelDk, 14, 12, 2, 6); a.r(gold, 7, 16, 10, 1);
  a.r(crimson, 11, 13, 3, 2); a.r(crimsonHi, 12, 12, 1, 4);
  // pauldrons
  a.ell(steelDk, 6, 12, 3, 2.6); a.ell(steel, 6, 11, 2.2, 1.6); a.p(gold, 4, 10);
  a.ell(steelDk, 18, 12, 3, 2.6); a.r(steel, 17, 10, 2, 1); a.p(gold, 20, 10);
  // helmet
  a.ell(steel, 12, 8, 4.2, 4.2); a.r(steelHi, 10, 5, 3, 1);
  a.r(steelDeep, 8, 8, 8, 2); a.r('#ff5a3a', 9, 8, 1, 1); a.r('#ff5a3a', 14, 8, 1, 1);
  a.r(steelDk, 10, 10, 4, 1); a.p(steelDk, 11, 11); a.p(steelDk, 12, 11);
  // red plume
  a.r(crimsonHi, 14, 3, 3, 2); a.r(crimson, 16, 2, 2, 3); a.r(crimsonDk, 17, 4, 2, 1);
  // tower shield (left)
  a.r(steelDeep, 1, 11, 6, 10); a.r(steelDk, 2, 12, 4, 8); a.r(steel, 2, 12, 1, 8);
  a.r(gold, 3, 13, 1, 6); a.r(crimson, 3, 15, 3, 3); a.r(gold, 2, 16, 4, 1);
  // sword
  a.ln(steelHi, 19, 4, 18, 13); a.ln(steel, 20, 5, 19, 13); a.r(gold, 16, 14, 5, 1); a.r(leatherDk, 18, 15, 2, 3); a.p(gold, 18, 18);
}

function drawAxethrower(a: Art): void {
  // quiver of axes on the back
  a.r(leatherDk, 5, 6, 3, 9); a.r(wood, 6, 3, 1, 4); a.r(steel, 5, 2, 3, 2); a.r(wood, 7, 4, 1, 3); a.r(steel, 8, 3, 2, 2);
  // legs
  a.r('#4a3a2c', 8, 19, 3, 4); a.r('#4a3a2c', 13, 19, 3, 4);
  a.r(leatherDk, 7, 22, 5, 1); a.r(leatherDk, 13, 22, 5, 1);
  // tunic: cold blue wool
  a.r('#3f6684', 7, 12, 10, 7); a.r('#5c8aa8', 8, 12, 2, 6); a.r('#284258', 14, 13, 2, 6);
  a.r(leatherDk, 7, 18, 10, 2); a.r(gold, 11, 18, 2, 1);
  // fur mantle
  a.ell('#e6e0d2', 12, 12, 5, 2); a.r('#b9b2a0', 8, 13, 8, 1); a.p('#fbf7ea', 9, 11); a.p('#fbf7ea', 13, 11);
  // arm raised with axe
  a.r(skin, 16, 13, 2, 3); a.r(skin, 18, 11, 2, 2); a.r(leather, 17, 14, 2, 2);
  a.r(wood, 20, 5, 2, 9); a.r(woodHi, 20, 5, 1, 9); a.r(steel, 19, 3, 4, 4); a.r(steelHi, 19, 3, 2, 1); a.r(steelDk, 22, 5, 1, 2);
  // head: hood + beard
  a.r('#3f6684', 9, 5, 6, 3); a.r('#5c8aa8', 10, 4, 3, 1);
  a.r(skin, 9, 8, 6, 3); a.r(skinHi, 10, 8, 2, 1); a.r('#6a4a30', 10, 10, 4, 2);
  a.r('#2a1c14', 10, 8, 1, 1); a.r('#2a1c14', 13, 8, 1, 1);
}

function drawSkeleton(a: Art): void {
  // legs
  a.r(bone, 9, 19, 2, 4); a.r(bone, 13, 19, 2, 4); a.r(boneDk, 9, 21, 2, 1); a.r(boneDk, 13, 21, 2, 1);
  a.r(boneDk, 8, 22, 3, 1); a.r(boneDk, 13, 22, 4, 1);
  // pelvis
  a.r(boneDk, 8, 17, 8, 2); a.r(bone, 10, 17, 4, 1); a.r('#2a2028', 11, 18, 2, 1);
  // spine + ribs
  a.r(boneDk, 11, 11, 2, 6);
  a.r(bone, 8, 12, 8, 1); a.r(bone, 7, 14, 9, 1); a.r(bone, 8, 16, 7, 1);
  a.r('#2a2028', 11, 13, 2, 1); a.r('#2a2028', 11, 15, 2, 1);
  // shoulders
  a.r(boneDk, 6, 11, 3, 2); a.r(boneDk, 15, 11, 3, 2);
  // skull
  a.ell(bone, 12, 7, 4.2, 4); a.r(bone, 10, 10, 4, 2); a.r(boneDk, 10, 11, 4, 1);
  a.r('#1c141c', 9, 7, 2, 2); a.r('#1c141c', 14, 7, 2, 2); a.p('#ff5a3a', 10, 8); a.p('#ff5a3a', 15, 8);
  a.p('#2a2028', 12, 9); a.r('#2a2028', 11, 10, 1, 1); a.r('#2a2028', 13, 10, 1, 1);
  // rusty broadsword
  a.ln('#c9b7a0', 20, 4, 18, 13); a.ln('#9a8872', 21, 5, 19, 13); a.r('#7a6a54', 20, 8, 1, 2);
  a.r(goldDk, 16, 13, 5, 1); a.r(leather, 18, 14, 2, 2);
  // round shield (left)
  a.circ(woodDk, 5, 15, 4); a.circ(wood, 5, 15, 3); a.r(steel, 4, 14, 2, 2); a.p(steelDk, 5, 15);
  a.r(steelDk, 2, 15, 6, 1);
}

function drawCultist(a: Art): void {
  // hood tip
  a.r(crimson, 13, 2, 4, 2); a.r(crimson, 16, 3, 2, 2); a.r(crimsonDk, 17, 4, 2, 2);
  // robe
  for (let y = 12; y <= 22; y++) {
    const hw = 4 + Math.floor((y - 12) * 0.3);
    a.r(crimson, 12 - hw, y, hw * 2 + 1, 1);
  }
  a.r(crimsonHi, 8, 13, 2, 8); a.r(crimsonDk, 15, 13, 2, 9);
  a.r('#2a0f16', 6, 22, 13, 1);
  // ember sigil + sash
  a.r(goldDk, 7, 17, 11, 1);
  a.r(ember, 12, 13, 1, 3); a.r(ember, 11, 14, 3, 1); a.r(emberHi, 12, 14, 1, 1);
  // hood
  a.ell(crimson, 12, 8, 4.5, 4.4); a.ell(crimsonHi, 10, 6, 2.4, 1.3);
  a.ell('#1a1018', 12, 9, 2.9, 2.7);
  a.r(emberHi, 10, 9, 2, 1); a.r(emberHi, 13, 9, 2, 1);
  // curved ritual dagger
  a.ln(steelHi, 19, 10, 21, 5); a.ln(steel, 18, 11, 20, 6); a.p(steelDk, 21, 7);
  a.r(gold, 17, 12, 3, 1); a.r(skinDk, 17, 13, 2, 2); a.r(crimsonDk, 16, 15, 3, 2);
  a.r(skinDk, 7, 14, 2, 3);
}

function drawBat(a: Art, frame: number): void {
  const up = frame === 0;
  const wing = (dir: -1 | 1) => {
    const cx = 13 + dir * 6;
    if (up) {
      // raised wing: shoulder → up/out tip → elbow
      a.ln(purpleDk, 13 + dir * 3, 9, 13 + dir * 10, 3, 2);
      a.ln(purpleDk, 13 + dir * 10, 3, 13 + dir * 12, 8, 1);
      a.ell(purple, cx + dir * 1, 6, 4, 2.2);
      a.ell(purpleDk, 13 + dir * 9, 7, 2.2, 2.4);
      a.ln(purpleHi, 13 + dir * 4, 8, 13 + dir * 9, 4);
    } else {
      // lowered wing: sweeps down and out
      a.ln(purpleDk, 13 + dir * 3, 11, 13 + dir * 9, 15, 2);
      a.ln(purpleDk, 13 + dir * 9, 15, 13 + dir * 12, 10, 1);
      a.ell(purple, cx + dir * 1, 13, 4, 2.2);
      a.ell(purpleDk, 13 + dir * 9, 12, 2.2, 2.2);
      a.ln(purpleHi, 13 + dir * 4, 12, 13 + dir * 8, 14);
    }
  };
  wing(-1);
  wing(1);
  // body
  a.ell(purple, 13, 10, 2.6, 3.2); a.r(purpleHi, 12, 8, 2, 1);
  // ears
  a.p(purpleDk, 11, 6); a.p(purpleDk, 15, 6); a.p(purple, 11, 7); a.p(purple, 15, 7);
  // eyes + fangs
  a.r('#ff4a4a', 11, 9, 1, 1); a.r('#ff4a4a', 15, 9, 1, 1); a.p('#ffd0d0', 11, 9); a.p('#ffd0d0', 15, 9);
  a.p(white, 12, 12); a.p(white, 14, 12); a.r('#3a1a2a', 13, 11, 1, 1);
  // tiny feet
  a.p(purpleDk, 12, 13); a.p(purpleDk, 14, 13);
}

function drawWolfrider(a: Art): void {
  // wolf tail
  a.ln('#6a7282', 6, 13, 2, 9, 2); a.p('#9aa4b4', 2, 8); a.p('#3f4756', 3, 11);
  // wolf body
  a.ell('#7f8898', 13, 15, 8, 4.4); a.ell('#aab4c4', 13, 13.5, 6, 2.2); a.r('#4a5464', 8, 18, 10, 2);
  // legs (running pose)
  a.r('#5c6676', 5, 18, 2, 5); a.r('#5c6676', 9, 18, 2, 3); a.p('#2c3340', 5, 23); a.p('#2c3340', 6, 23); a.p('#2c3340', 9, 21); a.p('#2c3340', 10, 21);
  a.r('#6a7484', 15, 18, 2, 3); a.r('#6a7484', 18, 18, 2, 5); a.r('#3a4250', 14, 21, 3, 1); a.r('#3a4250', 18, 23, 3, 1);
  // wolf head (facing right)
  a.ell('#7f8898', 23, 12, 4, 3.2); a.r('#9aa4b4', 21, 9, 2, 2); a.p('#5c6676', 20, 8);
  a.r('#aab4c4', 25, 13, 3, 2); a.p('#2c3340', 28, 13); a.p('#3a4250', 27, 14);
  a.p('#ff4a3a', 24, 11); a.p(white, 26, 15); a.p(white, 25, 15);
  a.r('#4a5464', 21, 14, 4, 1);
  // saddle
  a.r(crimsonDk, 10, 10, 6, 3); a.r(crimson, 11, 10, 4, 2); a.r(gold, 12, 12, 3, 1);
  // goblin rider
  a.ell(goblin, 13, 5, 3.2, 3); a.r(goblin, 9, 4, 2, 1); a.p('#e08a8a', 9, 5);
  a.r('#ffe45a', 13, 5, 1, 1); a.r('#ffe45a', 15, 5, 1, 1); a.p(INK, 14, 6);
  a.r(leather, 11, 8, 5, 3); a.r(leatherHi, 11, 8, 1, 2); a.r(gold, 12, 10, 2, 1);
  // spear
  a.ln(wood, 16, 11, 27, 3); a.r(steelHi, 26, 2, 2, 2); a.p(steel, 28, 2); a.p(steel, 27, 4);
  a.r(goblin, 16, 9, 2, 2);
}

function drawDrake(a: Art, frame: number): void {
  const up = frame === 0;
  // tail
  a.ln(fire, 9, 16, 4, 20, 2); a.ln('#ff8a4a', 5, 20, 2, 22, 1); a.p(goldHi, 2, 23); a.p(ember, 2, 22);
  // far wing
  if (up) {
    a.ln(fireDk, 13, 10, 8, 2, 2); a.ln(fireDk, 8, 2, 4, 5, 1); a.ell('#9a3226', 8, 6, 4, 2.4);
  } else {
    a.ln(fireDk, 12, 12, 5, 15, 2); a.ln(fireDk, 5, 15, 4, 10, 1); a.ell('#9a3226', 7, 13, 4, 2.2);
  }
  // body
  a.ell(fire, 15, 14, 6.4, 4.2); a.ell('#ff9a52', 16, 15.5, 4, 2); a.r('#b83a26', 11, 17, 8, 2);
  // back spikes
  a.p(goldHi, 11, 9); a.p(goldHi, 13, 8); a.p(goldHi, 8, 10);
  // legs / claws
  a.r('#c84a2c', 11, 18, 2, 4); a.r('#c84a2c', 17, 18, 2, 4); a.p(goldHi, 10, 22); a.p(goldHi, 13, 22); a.p(goldHi, 16, 22); a.p(goldHi, 19, 22);
  // neck + head
  a.ell(fire, 23, 11, 4.2, 3.4); a.r('#ff9a52', 21, 9, 4, 1);
  a.r(fireDk, 26, 12, 3, 2); a.p('#ffd76a', 24, 10); a.p('#3a1a12', 24, 10); a.r(white, 27, 13, 2, 1); a.p(INK, 28, 13);
  // horns sweeping back
  a.ln('#ffe0a0', 21, 8, 18, 4); a.ln('#f2b04a', 22, 8, 20, 5); a.p(goldHi, 17, 3);
  // near wing (hero of the silhouette)
  if (up) {
    a.ln('#ff8a4a', 14, 11, 13, 3, 2); a.ln('#ff8a4a', 13, 3, 5, 0, 1); a.ell('#e8532e', 11, 5, 5, 2.4); a.ln('#ffd0a0', 14, 10, 12, 4);
  } else {
    a.ln('#ff8a4a', 14, 13, 18, 20, 2); a.ln('#ff8a4a', 18, 20, 24, 21, 1); a.ell('#e8532e', 18, 17, 5, 2.4); a.ln('#ffd0a0', 14, 13, 18, 18);
  }
}

function drawGolem(a: Art): void {
  const hi = '#c9c2b2', deep = '#49443f', moss = '#5f8a4a', mossHi = '#8fba6a';
  // legs: blocky
  a.r(stoneDk, 8, 22, 5, 5); a.r(hi, 8, 22, 2, 4); a.r(deep, 8, 26, 5, 1);
  a.r(stoneDk, 15, 22, 5, 5); a.r(hi, 15, 22, 2, 4); a.r(deep, 15, 26, 5, 1);
  // torso boulder
  a.ell(stoneDk, 14, 15, 7.5, 6.5); a.ell('#9a9388', 14, 14, 6, 5); a.ell(hi, 12, 12, 3.4, 2.4);
  a.r(deep, 10, 20, 8, 2);
  // rune cracks
  a.ln(arcaneDk, 11, 10, 14, 13, 1); a.ln(arcaneDk, 14, 13, 13, 18, 1); a.ln(arcaneDk, 14, 13, 18, 15, 1);
  a.r(arcane, 14, 12, 1, 2); a.p(arcane, 12, 11); a.p(arcane, 15, 14); a.p(arcane, 17, 15); a.p(arcaneHi, 14, 12);
  // head
  a.r(stoneDk, 11, 6, 6, 5); a.r('#9a9388', 12, 6, 4, 4); a.r(hi, 12, 6, 2, 1);
  a.r(arcane, 12, 8, 2, 1); a.r(arcane, 15, 8, 1, 1); a.p(arcaneHi, 12, 8);
  // moss cap
  a.r(moss, 11, 5, 5, 1); a.r(mossHi, 12, 5, 2, 1); a.p(moss, 16, 6);
  // shoulders
  a.ell(stoneDk, 6, 11, 3.6, 3.2); a.ell(hi, 5, 10, 2, 1.4); a.r(moss, 4, 8, 3, 1); a.p(mossHi, 5, 8);
  a.ell(stoneDk, 22, 11, 3.6, 3.2); a.ell(hi, 21, 10, 2, 1.4);
  // arms + fists
  a.r(stoneDk, 3, 14, 4, 8); a.r(hi, 3, 14, 1, 6); a.r('#9a9388', 3, 15, 2, 6); a.r(stoneDk, 2, 21, 5, 4); a.r(deep, 2, 24, 5, 1);
  a.r(stoneDk, 21, 14, 4, 8); a.r('#9a9388', 21, 15, 2, 6); a.r(stoneDk, 21, 21, 5, 4); a.r(deep, 21, 24, 5, 1);
  a.p(arcane, 3, 16); a.p(arcane, 22, 19);
}

// ================================================================ bosses ====
function drawBoss1(a: Art): void {
  // 36×36 canvas — Ogre King Gruum
  // red cape behind
  a.ell(crimsonDk, 16, 24, 13, 10); a.r(crimson, 6, 24, 6, 9); a.r(crimsonDk, 26, 24, 5, 9);
  a.r(crimsonHi, 14, 15, 6, 2);
  // legs
  a.r('#6a4a34', 10, 29, 6, 6); a.r('#6a4a34', 20, 29, 6, 6);
  a.r('#4a3224', 8, 34, 9, 2); a.r('#4a3224', 20, 34, 9, 2);
  a.r(steel, 9, 31, 8, 2); a.r(steel, 20, 31, 8, 2); a.p(gold, 12, 31); a.p(gold, 23, 31);
  // massive belly
  a.ell(skin, 18, 24, 11, 9); a.ell(skinHi, 18, 22, 7, 6); a.r(skinDk, 8, 31, 20, 3);
  // belly armor plate
  a.ell(iron, 18, 25, 5, 4.4); a.ell(ironDk, 18, 26, 3.4, 2.6); a.r(ironHi, 14, 22, 6, 1); a.r(gold, 12, 25, 12, 1); a.p(goldHi, 18, 23);
  // belt + skull buckle
  a.r(leatherDk, 7, 32, 22, 3); a.r(gold, 16, 32, 4, 3); a.r('#e8dcc0', 17, 32, 2, 2); a.p(INK, 17, 33); a.p(INK, 18, 33);
  // loincloth
  a.r(crimsonDk, 14, 34, 8, 2);
  // shoulders with spiked iron pauldrons
  a.ell(skinDk, 6, 19, 5, 4.6); a.ell(iron, 6, 17, 4.4, 3.4); a.r(ironHi, 3, 15, 4, 1);
  a.p(steelHi, 3, 12); a.p(steelHi, 2, 13); a.p(steelHi, 6, 11); a.r(gold, 3, 18, 6, 1);
  a.ell(skinDk, 29, 19, 5, 4.6); a.ell(iron, 30, 17, 4.4, 3.4); a.r(ironHi, 28, 15, 4, 1);
  a.p(steelHi, 32, 12); a.p(steelHi, 33, 13); a.p(steelHi, 29, 11); a.r(gold, 28, 18, 6, 1);
  // head
  a.ell(skin, 18, 11, 5.6, 5); a.r(skinHi, 15, 7, 5, 2); a.r(skinDk, 13, 14, 10, 2);
  a.r('#ff5a3a', 15, 11, 2, 2); a.r('#ff5a3a', 20, 11, 2, 2); a.p(goldHi, 15, 11); a.p(goldHi, 20, 11);
  a.r(white, 13, 14, 2, 3); a.r(white, 22, 14, 2, 3);
  a.r(INK, 16, 15, 5, 2); a.p(white, 17, 15); a.p(white, 19, 15);
  // golden crown
  a.r(gold, 12, 5, 12, 3); a.r(goldHi, 13, 5, 10, 1); a.r(goldDk, 12, 7, 12, 1);
  a.r(gold, 11, 2, 3, 4); a.r(gold, 17, 1, 3, 5); a.r(gold, 22, 2, 3, 4);
  a.p(crimson, 18, 3); a.p(arcane, 12, 3); a.p(arcane, 23, 3);
  // arms: left fist, right raised huge spiked club
  a.r(skin, 3, 22, 4, 6); a.r(skinDk, 3, 27, 4, 2); a.ell(skinDk, 5, 29, 3.2, 2.6); a.r(steel, 2, 29, 6, 1);
  a.r(skin, 28, 21, 4, 4);
  a.ln(wood, 30, 28, 33, 12, 3); a.ln(woodHi, 30, 28, 33, 12, 1); a.r(goldDk, 31, 21, 4, 2);
  a.ell(woodDk, 32, 8, 4.2, 5.2); a.ell(wood, 32, 8, 3.2, 4.2); a.r(woodHi, 30, 5, 2, 2);
  a.r(iron, 28, 7, 9, 2); a.p(steelHi, 28, 3); a.p(steelHi, 34, 4); a.p(steelHi, 27, 9); a.p(steelHi, 36, 8);
  a.p(steelHi, 32, 1); a.p(steelHi, 35, 11);
}

function drawBoss2(a: Art): void {
  // 36×36 — Frost Warlord Varga
  // ice-blue cape
  a.ell('#27405e', 17, 23, 12, 10); a.r('#3a5a80', 7, 22, 5, 10); a.r('#1c3048', 26, 23, 4, 9);
  a.r('#6f9ac4', 13, 14, 8, 1);
  // legs (armored)
  a.r(steelDk, 11, 29, 6, 6); a.r(steel, 11, 29, 2, 5); a.r(steelDk, 20, 29, 6, 6); a.r(steel, 20, 29, 2, 5);
  a.r(steelDeep, 9, 34, 8, 2); a.r(steelDeep, 20, 34, 8, 2); a.r(gold, 10, 34, 2, 1); a.r(gold, 21, 34, 2, 1);
  // tassets
  a.r('#34506e', 10, 26, 17, 4); a.r('#4f7498', 11, 26, 5, 3); a.r(gold, 16, 26, 4, 4); a.p(goldHi, 17, 27);
  // cuirass: dark blue steel
  a.r(steelDeep, 10, 15, 17, 11); a.r('#5a7694', 11, 16, 4, 9); a.r('#2c3c52', 23, 17, 3, 9);
  a.r(gold, 10, 24, 17, 2); a.r(goldHi, 11, 24, 8, 1);
  // chest ice rune
  a.r(ice, 17, 17, 2, 5); a.r(ice, 15, 19, 6, 2); a.p(iceHi, 17, 18); a.p(iceDk, 19, 21);
  // fur mantle
  a.ell('#e9eef4', 18, 15, 10, 3); a.ell('#c2ccd8', 18, 16, 8, 2); a.p(white, 12, 14); a.p(white, 20, 13); a.p(white, 24, 15);
  // pauldrons w/ ice spikes
  a.ell(steelDk, 7, 17, 5, 3.6); a.ell('#5a7694', 7, 16, 3.4, 2.2); a.ln(ice, 5, 14, 3, 10); a.p(iceHi, 3, 9); a.ln(ice, 8, 14, 8, 9); a.p(iceHi, 8, 8);
  a.ell(steelDk, 29, 17, 5, 3.6); a.ell('#5a7694', 29, 16, 3.4, 2.2); a.ln(ice, 31, 14, 33, 10); a.p(iceHi, 33, 9); a.ln(ice, 28, 14, 28, 10);
  // horned helm
  a.ell(steelDk, 18, 10, 5.2, 5); a.ell('#5a7694', 17, 9, 3.4, 3); a.r(steelHi, 15, 6, 3, 1);
  a.r(steelDeep, 13, 10, 11, 3); a.r(ice, 14, 11, 2, 1); a.r(ice, 20, 11, 2, 1); a.p(iceHi, 14, 11);
  a.r(steelDk, 16, 13, 5, 1); a.p(steelDk, 17, 14); a.p(steelDk, 19, 14);
  // great ice horns
  a.ln(iceHi, 13, 7, 8, 3, 2); a.ln(ice, 8, 3, 6, 0, 1); a.p(white, 6, 0);
  a.ln(iceHi, 23, 7, 28, 3, 2); a.ln(ice, 28, 3, 31, 1, 1); a.p(white, 31, 0);
  // ice glaive (right side)
  a.r(steelDeep, 31, 10, 2, 24); a.r(steel, 31, 10, 1, 24); a.r(gold, 30, 20, 4, 2);
  a.ln(iceHi, 30, 5, 34, 9, 2); a.ln(ice, 34, 9, 33, 2, 1); a.ell(ice, 32, 7, 2.6, 3.4); a.p(white, 31, 6); a.p(iceDk, 33, 9);
  a.r(steelDk, 29, 24, 6, 3); a.r(steel, 30, 24, 2, 2); a.r(gold, 31, 27, 2, 2);
}

function drawBoss3(a: Art): void {
  // 36×36 — Ash King Morghe
  // tattered dark cape with burning hem
  a.ell('#241a2c', 17, 23, 13, 11); a.r('#1a1222', 5, 24, 5, 9); a.r('#2c2038', 27, 23, 5, 9);
  a.p(ember, 7, 33); a.p(ember, 10, 34); a.p(emberHi, 29, 33); a.p(ember, 31, 31);
  // legs: black plate
  a.r('#3a3448', 11, 29, 6, 6); a.r('#5a546e', 11, 29, 2, 5); a.r('#3a3448', 20, 29, 6, 6); a.r('#5a546e', 20, 29, 2, 5);
  a.r('#221c2e', 9, 34, 8, 2); a.r('#221c2e', 20, 34, 8, 2);
  a.p(ember, 12, 32); a.p(ember, 21, 32);
  // tassets
  a.r('#2e2840', 10, 26, 17, 4); a.r('#4a4262', 11, 26, 5, 3); a.r(goldDk, 16, 26, 4, 4); a.p(emberHi, 17, 27);
  // cuirass with molten cracks
  a.r('#342e46', 10, 15, 17, 11); a.r('#5a5478', 11, 16, 4, 9); a.r('#221c30', 23, 17, 3, 9);
  a.ln(ember, 14, 17, 17, 20); a.ln(ember, 17, 20, 16, 24); a.ln(ember, 17, 20, 21, 18); a.ln(ember, 19, 22, 22, 24);
  a.p(emberHot, 17, 20); a.p(emberHot, 16, 22); a.p(emberHot, 20, 19);
  a.r(goldDk, 10, 24, 17, 2);
  // burning shoulder plates
  a.ell('#3a3450', 6, 17, 5, 3.8); a.ell('#5a5478', 6, 16, 3.4, 2.2);
  a.ell(fire, 5, 11, 3.4, 3.6); a.ell(ember, 5, 10, 2.4, 2.6); a.ell(emberHi, 5, 11, 1.4, 1.8); a.p(emberHot, 5, 13);
  a.p(fire, 2, 8); a.p(ember, 8, 7);
  a.ell('#3a3450', 30, 17, 5, 3.8); a.ell('#5a5478', 30, 16, 3.4, 2.2);
  a.ell(fire, 31, 11, 3.4, 3.6); a.ell(ember, 31, 10, 2.4, 2.6); a.ell(emberHi, 31, 11, 1.4, 1.8); a.p(emberHot, 31, 13);
  a.p(fire, 34, 8); a.p(ember, 28, 7);
  // hooded skull head
  a.ell('#2a2238', 18, 10, 5.6, 5.4); a.ell('#4a4262', 18, 8, 3.2, 2.2);
  a.ell('#d8d0c0', 18, 11, 3.6, 3.4); a.r('#d8d0c0', 16, 13, 5, 1);
  a.r('#160f1c', 15, 10, 2, 2); a.r('#160f1c', 19, 10, 2, 2); a.p(emberHi, 15, 10); a.p(emberHi, 19, 10); a.p(ember, 16, 11); a.p(ember, 20, 11);
  a.p('#160f1c', 18, 12); a.r('#160f1c', 17, 13, 1, 1); a.r('#160f1c', 19, 13, 1, 1);
  // jagged crown of fire
  const crown = [13, 15, 17, 19, 21, 23];
  for (let i = 0; i < crown.length; i++) {
    const cx = crown[i] - 1;
    const h = 3 + ((i * 5) % 3) + (i === 2 || i === 3 ? 3 : 0);
    a.r(ember, cx, 6 - h, 2, h); a.p(emberHi, cx, 5 - h); a.p(fire, cx + 1, 4 - h);
  }
  a.r(gold, 12, 6, 13, 2); a.r(goldHi, 13, 6, 5, 1); a.p(crimson, 18, 7); a.p(arcane, 14, 7);
  // ember greatsword (right, huge, flaming)
  a.r('#2c2438', 31, 22, 3, 3);
  a.ln('#ffd76a', 32, 6, 32, 23, 2); a.ln(ember, 33, 8, 33, 22, 1); a.ln(emberHot, 32, 10, 32, 20, 1);
  a.r(gold, 28, 21, 8, 2); a.r(goldHi, 29, 21, 4, 1); a.r('#4a2c1c', 31, 23, 2, 4); a.p(gold, 31, 27); a.p(goldHi, 32, 5);
  // flame tongues
  a.p(fire, 33, 4); a.p(emberHi, 31, 8); a.p(fire, 30, 13); a.p(ember, 34, 16); a.p(fire, 33, 2);
  // left hand claw
  a.r(steelDeep, 4, 23, 4, 6); a.r('#5a5478', 4, 23, 2, 3); a.p(ember, 5, 29);
}

// 40×40 canvas — Emberwing Elder Dragon Ignis (final boss)
function drawBoss4(a: Art): void {
  const scale = '#8e2a2a', scaleDk = '#5a1a22', scaleHi = '#c94a34', belly = '#e8a24a', bellyHi = '#ffd27a';
  // left wing rising high (membrane + ribs)
  a.ln(scaleDk, 20, 16, 8, 4, 3); a.ln(scaleDk, 16, 11, 5, 9, 2); a.ln(scaleDk, 14, 13, 4, 15, 2);
  a.ell('#6e2028', 10, 10, 8, 6); a.ell(scale, 9, 9, 6, 4.5); a.ell(scaleHi, 7, 7, 3, 2);
  a.ln(scaleDk, 13, 8, 5, 12, 2); a.ln(scaleDk, 13, 8, 10, 15, 1); a.ln(scaleDk, 13, 8, 16, 12, 1);
  a.p(emberHi, 4, 5); a.p(ember, 2, 7); a.p(fire, 6, 3);
  // right wing behind the body
  a.ell('#4a1620', 28, 11, 8, 9); a.ell('#6e2028', 29, 11, 6, 7); a.ell(scaleDk, 31, 12, 4, 5);
  a.ln(scaleDk, 24, 8, 34, 14, 2); a.ln(scaleDk, 24, 8, 26, 16, 1); a.ln(seedTone(), 24, 8, 20, 16, 2);
  a.ln(scaleDk, 24, 8, 22, 16, 2); a.ln('#b8402e', 25, 8, 22, 15, 1);
  a.p(emberHi, 33, 4); a.p(ember, 35, 6); a.p(fire, 30, 3);
  // tail curling low to the left, spiked tip
  a.ln(scaleDk, 18, 30, 10, 34, 3); a.ln(scaleDk, 10, 34, 4, 32, 2); a.ln(scaleDk, 4, 32, 2, 27, 2);
  a.ln(scale, 16, 31, 10, 33, 1); a.p(scaleHi, 6, 33);
  a.r(belly, 15, 31, 2, 2); a.r(belly, 11, 33, 2, 2); a.r(belly, 7, 33, 2, 1);
  a.ln(ember, 2, 25, 3, 22, 1); a.p(emberHi, 3, 21); a.p(fire, 1, 27); a.p(ember, 5, 24);
  a.ln(gold, 13, 26, 15, 29, 1); a.ln(gold, 17, 25, 18, 28, 1);
  // hind legs with talons
  a.r(scaleDk, 15, 30, 6, 7); a.r(scale, 16, 30, 3, 6); a.r(scaleHi, 16, 31, 1, 4);
  a.r(scaleDk, 25, 31, 6, 6); a.r(scale, 26, 31, 3, 5); a.r(scaleHi, 26, 32, 1, 3);
  a.r(belly, 14, 36, 8, 2); a.r(belly, 24, 36, 8, 2);
  a.p(bone, 12, 38); a.p(bone, 15, 38); a.p(bone, 18, 38); a.p(bone, 22, 38); a.p(bone, 25, 38); a.p(bone, 28, 38); a.p(bone, 31, 38);
  // torso with ember belly plates
  a.ell(scaleDk, 22, 24, 9, 9); a.ell(scale, 21, 23, 7.5, 7.5); a.ell(scaleHi, 18, 20, 3.4, 3);
  a.ell(belly, 22, 27, 5.2, 5); a.ell(bellyHi, 20, 25, 2.4, 2.4);
  for (let i = 0; i < 4; i++) a.r('#9a5a22', 18 + (i % 2), 24 + i * 2, 8 - (i % 2) * 2, 1);
  a.r(ember, 21, 25, 2, 2); a.p(emberHot, 21, 25);
  // chest scales highlight
  a.p(scaleHi, 16, 18); a.p(scaleHi, 19, 16); a.p(scaleHi, 23, 17); a.ln(scaleDk, 17, 19, 25, 22, 1);
  // shoulders / arm with claws
  a.ell(scaleDk, 28, 22, 4, 4); a.ell(scale, 28, 21, 2.6, 2.6); a.r(scaleDk, 29, 24, 4, 6); a.r(scale, 30, 24, 2, 5);
  a.p(bone, 32, 30); a.p(bone, 34, 29); a.p(bone, 30, 31); a.p(emberHi, 31, 25);
  // neck
  a.ln(scaleDk, 26, 18, 31, 14, 6); a.ln(scale, 26, 17, 31, 13, 4); a.ln(scaleHi, 26, 15, 30, 12, 1);
  a.r(belly, 27, 17, 3, 1); a.r(belly, 29, 15, 3, 1);
  // head (right-facing) with snout, horns, fangs & burning eye
  a.ell(scaleDk, 33, 11, 6, 5); a.ell(scale, 33, 10, 5, 4); a.ell(scaleHi, 31, 8, 2.4, 1.8);
  a.r(scale, 35, 11, 5, 4); a.r(scaleDk, 35, 14, 5, 1); a.r(scaleHi, 36, 11, 3, 1);
  a.r(INK, 38, 13, 2, 1); a.p(bone, 36, 14); a.p(bone, 38, 14); a.p(INK, 37, 15);
  a.r(INK, 34, 9, 3, 2); a.r(emberHi, 35, 9, 2, 2); a.r(emberHot, 35, 9, 1, 1); a.p(ember, 34, 10);
  // horns sweeping back
  a.ln(goldDk, 30, 7, 26, 2, 2); a.ln(gold, 30, 6, 27, 2, 1); a.ln(goldHi, 28, 3, 26, 1, 1);
  a.ln(goldDk, 33, 6, 31, 1, 2); a.ln(goldHi, 32, 2, 32, 1, 1);
  a.r(gold, 31, 6, 5, 1); a.p(emberHi, 34, 5);
  // fiery breath embers from the snout
  a.p(ember, 38, 10); a.p(fire, 39, 8); a.p(emberHi, 39, 11); a.p(emberHot, 38, 7);
  // loose embers around wings
  a.p(emberHi, 12, 4); a.p(fire, 18, 2); a.p(ember, 24, 3); a.p(emberHi, 6, 16); a.p(ember, 9, 18); a.p(fire, 36, 20); a.p(emberHi, 37, 24);
}
function seedTone(): string {
  return '#3a1020';
}

// 40×40 canvas — Varro, the Uncrowned Bishop (无冕主教·瓦尔莫)
function drawBoss5(a: Art): void {
  const robe = '#f2eee4', robeHi = '#ffffff', robeDk = '#bfb7a2', robeSh = '#9a917c';
  const crim = '#b0342e', crimHi = '#e8644e', crimDk = '#5e1a1e';
  const pale = '#dfeaff', paleHi = '#ffffff', gold = C.gold, goldHi = C.goldHi, goldDk = C.goldDk;
  // broken halo ring (crownless): a circle of pale-gold light with a gap at the top
  for (let i = 0; i < 40; i++) {
    const ang = -Math.PI / 3 + (i / 39) * Math.PI * 1.667;
    const x = Math.round(20 + Math.cos(ang) * 10.5), y = Math.round(11 + Math.sin(ang) * 10.5);
    a.p(i % 4 === 0 ? goldHi : goldDk, x, y);
    if (i % 6 === 0) a.p(goldHi, Math.round(20 + Math.cos(ang) * 11.6), Math.round(11 + Math.sin(ang) * 11.6));
  }
  // long cape pooling behind
  a.ell(robeDk, 20, 30, 14, 9); a.r(robeDk, 6, 22, 5, 15); a.r(robeDk, 30, 22, 5, 15);
  a.r(robeSh, 5, 35, 8, 3); a.r(robeSh, 28, 35, 8, 3);
  // crimson lining strips
  a.r(crimDk, 7, 24, 2, 13); a.r(crim, 8, 25, 1, 11); a.r(crimDk, 31, 24, 2, 13); a.r(crim, 31, 25, 1, 11);
  // outer robe flaring to the floor
  for (let y = 15; y <= 37; y++) {
    const t = (y - 15) / 22;
    const hw = Math.round(5 + t * 9);
    a.r(y < 30 ? robe : robeDk, 20 - hw, y, hw * 2 + 1, 1);
  }
  // shading folds
  a.r(robeDk, 11, 20, 2, 14); a.r(robeDk, 27, 20, 2, 14); a.r(robeSh, 10, 31, 2, 6); a.r(robeSh, 28, 31, 2, 6);
  a.r(robeHi, 15, 17, 2, 12); a.r(robeHi, 23, 18, 1, 8);
  // gold hem
  a.r(gold, 9, 36, 23, 1); a.r(goldHi, 14, 36, 6, 1); a.r(goldDk, 9, 37, 23, 1);
  // tall collar rising behind shoulders
  a.r(robeDk, 12, 13, 4, 6); a.r(robe, 12, 12, 4, 5); a.r(gold, 12, 12, 4, 1);
  a.r(robeDk, 25, 13, 4, 6); a.r(robe, 25, 12, 4, 5); a.r(gold, 25, 12, 4, 1);
  // crimson stole down the front with gold sigils
  a.r(crimDk, 18, 17, 5, 19); a.r(crim, 19, 17, 3, 18); a.r(crimHi, 19, 18, 1, 9);
  for (let i = 0; i < 5; i++) { a.p(gold, 20, 20 + i * 3); a.p(goldHi, 20, 20 + i * 3); }
  a.r(gold, 18, 35, 5, 1); for (let x = 18; x <= 22; x += 2) a.p(goldDk, x, 37);
  // upper arms: wide sleeves; right arm raised toward the pale light
  a.r(robe, 8, 19, 6, 6); a.r(robeDk, 8, 23, 6, 2); a.r(gold, 8, 24, 6, 1);
  a.r(robe, 26, 19, 6, 5); a.r(robeDk, 26, 22, 6, 2); a.r(gold, 26, 23, 6, 1); a.r(robeHi, 27, 19, 2, 3);
  // right hand lifted: pale extinguishing flame
  a.r('#e8d8c8', 31, 15, 3, 3); a.p(gold, 32, 15);
  a.ell(pale, 33, 9, 3.2, 4.2); a.ell(paleHi, 33, 8, 1.8, 2.6); a.r(pale, 34, 5, 1, 3); a.p(paleHi, 32, 4);
  a.p(pale, 30, 8); a.p(paleHi, 35, 10);
  // left hand holding the extinguished lantern
  a.r('#e8d8c8', 6, 20, 3, 3); a.r(goldDk, 6, 20, 3, 1);
  a.r('#3a3440', 4, 23, 6, 1); a.r('#2a2430', 4, 24, 6, 6); a.r('#5a5468', 5, 25, 4, 4); a.r('#1e1a24', 6, 26, 2, 2); a.p('#8a8498', 5, 25);
  // head: gaunt pale face
  a.r('#e8d4c0', 17, 12, 6, 7); a.ell('#e8d4c0', 20, 13, 4, 4.4); a.r('#c9b29c', 22, 14, 1, 4); a.r('#c9b29c', 17, 12, 1, 5);
  // closed serene eyes with a pale glow, thin smile
  a.r('#8a7a6a', 18, 14, 2, 1); a.r('#8a7a6a', 21, 14, 1, 1); a.p(paleHi, 18, 13); a.p(pale, 22, 13);
  a.r('#8a7a6a', 19, 16, 3, 1); a.p('#c9b29c', 21, 17);
  // white mitre with gold band and a hollow crown mark
  a.r(robe, 15, 7, 10, 6); a.r(robeHi, 16, 6, 4, 4); a.r(robeDk, 23, 8, 2, 5);
  a.r(robe, 17, 3, 6, 5); a.r(robeHi, 18, 2, 3, 3); a.r(robeDk, 22, 4, 1, 4); a.p(gold, 20, 1);
  a.r(gold, 15, 10, 10, 2); a.r(goldHi, 16, 10, 4, 1); a.p(crim, 20, 11); a.p(goldHi, 20, 8);
  a.r('#3a3440', 19, 6, 2, 2); a.p(gold, 20, 5);
  // drifting pale motes (the stolen fire)
  a.p(pale, 12, 8); a.p(paleHi, 10, 14); a.p(pale, 36, 16); a.p(paleHi, 28, 6); a.p(goldHi, 24, 3);
}

// 44×44 canvas — Nox, the Ever-Night Shadow (永夜之影·诺克斯)
function drawBoss6(a: Art): void {
  const night = '#141832', nightMid = '#1e2548', nightHi = '#2a3360', rim = '#5a72b8', glow = '#9fe0ff', glowHi = '#ffffff';
  const eclipse = '#080a16', star = '#dfeaff', pale = '#b8d4ff';
  // trailing tendrils of living dark
  a.ell(night, 22, 36, 15, 8);
  a.ln(night, 12, 36, 5, 42, 3); a.ln(nightMid, 11, 36, 6, 41, 1); a.p(nightHi, 3, 42);
  a.ln(night, 32, 36, 39, 42, 3); a.ln(nightMid, 33, 36, 38, 41, 1); a.p(nightHi, 41, 42);
  a.ln(night, 22, 38, 22, 43, 3); a.ln(nightMid, 21, 38, 21, 42, 1);
  a.ln(night, 15, 40, 10, 43, 2); a.ln(night, 29, 40, 34, 43, 2);
  a.p(rim, 8, 43); a.p(rim, 36, 43); a.p(glow, 22, 42);
  // huge cloaked torso
  a.ell(nightHi, 22, 27, 13, 12); a.ell(nightMid, 22, 28, 12, 11); a.ell(night, 22, 30, 11, 10);
  a.ell(nightMid, 12, 22, 6, 6); a.ell(nightMid, 32, 22, 6, 6);
  // rim light along the cloak's left edge
  a.ln(rim, 10, 22, 12, 34, 1); a.ln(rim, 13, 18, 10, 24, 1); a.p(glow, 12, 34);
  // shadow crest spikes around the head (corona of night, top arc)
  for (let i = 0; i < 11; i++) {
    const ang = -Math.PI + 0.17 + (i / 10) * (Math.PI - 0.34);
    const r1 = 9, r2 = 13 + (i % 3);
    const x1 = Math.round(22 + Math.cos(ang) * r1), y1 = Math.round(15 + Math.sin(ang) * r1);
    const x2 = Math.round(22 + Math.cos(ang) * r2), y2 = Math.round(15 + Math.sin(ang) * r2);
    a.ln(nightMid, x1, y1, x2, y2, 2); a.p(rim, x2, y2);
  }
  // the eclipse orb head
  a.circ(rim, 22, 15, 8); a.circ(nightHi, 22, 15, 7); a.circ(eclipse, 22, 15, 6);
  // burning crescent rim on the left edge
  for (let i = 0; i < 14; i++) {
    const ang = Math.PI * 0.5 + (i / 13) * Math.PI;
    a.p(glow, Math.round(22 + Math.cos(ang) * 6), Math.round(15 + Math.sin(ang) * 6));
    a.p(glowHi, Math.round(21 + Math.cos(ang) * 5.2), Math.round(14 + Math.sin(ang) * 5.2));
  }
  // two cold eyes + slit
  a.r(glow, 17, 14, 3, 2); a.r(glow, 24, 14, 3, 2); a.p(glowHi, 17, 14); a.p(glowHi, 24, 14);
  a.r(nightHi, 21, 19, 3, 1);
  // chest: a smaller eclipsed-flame sigil
  a.circ(nightHi, 22, 29, 4); a.circ(eclipse, 22, 29, 3); a.p(glow, 20, 28); a.p(glowHi, 21, 26); a.p(pale, 24, 30);
  // left arm sweeping low with long claws
  a.ln(nightMid, 11, 23, 4, 28, 3); a.ln(nightHi, 11, 23, 5, 27, 1);
  a.r(night, 2, 27, 4, 3); a.p(rim, 1, 28); a.ln(rim, 3, 30, 1, 34, 1); a.ln(rim, 4, 30, 4, 35, 1); a.ln(rim, 5, 30, 7, 33, 1);
  // right arm raised, claws spread
  a.ln(nightMid, 33, 22, 39, 17, 3); a.ln(nightHi, 33, 22, 38, 18, 1);
  a.r(night, 38, 14, 4, 4); a.p(rim, 41, 14);
  a.ln(rim, 39, 14, 37, 9, 1); a.ln(rim, 41, 13, 42, 8, 1); a.ln(rim, 42, 16, 43, 12, 1);
  a.p(glow, 38, 8); a.p(glow, 43, 7);
  // scattered cold stars & motes
  a.p(star, 6, 8); a.p(glow, 9, 5); a.p(star, 36, 6); a.p(glow, 35, 3); a.p(pale, 3, 17); a.p(star, 40, 24); a.p(glow, 28, 2); a.p(star, 15, 3);
}

// ========================================================= V1.3 enemies ====
// 28×28 — Oathbreaker knight (背誓骑士): broken plate, torn surcoat, notched greatsword
function drawOathbreaker(a: Art): void {
  const plate = '#5a5a6e', plateDk = '#34344a', plateHi = '#8a8aa6', rag = '#b0a898', ragDk = '#6a6258';
  // tattered grey-white cape
  a.ell(ragDk, 13, 18, 9, 8); a.r(rag, 6, 16, 4, 9); a.r(ragDk, 5, 24, 5, 3); a.p(rag, 4, 26); a.p(rag, 9, 25);
  // legs
  a.r(plateDk, 9, 21, 5, 5); a.r(plate, 9, 21, 2, 4); a.r(plateDk, 15, 21, 5, 5); a.r(plate, 15, 21, 2, 4);
  a.r('#22223a', 8, 25, 6, 2); a.r('#22223a', 15, 25, 6, 2);
  // tassets + cuirass
  a.r(plateDk, 8, 18, 13, 4); a.r(plate, 9, 18, 4, 3); a.r(plateDk, 12, 19, 2, 3);
  a.r(plate, 8, 11, 13, 8); a.r(plateHi, 9, 12, 3, 6); a.r(plateDk, 18, 12, 2, 7);
  // broken oath sigil on chest (cracked crimson flame)
  a.r(crimson, 13, 13, 2, 4); a.p(crimsonHi, 13, 13); a.ln('#1a1424', 12, 15, 16, 17, 1);
  a.r(goldDk, 8, 17, 13, 1);
  // pauldrons with spikes
  a.ell(plateDk, 7, 13, 4, 3.2); a.ell(plate, 7, 12, 2.6, 2); a.p(steelHi, 4, 9); a.r(plateHi, 5, 10, 2, 1);
  a.ell(plateDk, 21, 13, 4, 3.2); a.ell(plate, 21, 12, 2.6, 2); a.p(steelHi, 24, 9);
  // great helm: visor slit glowing, cracked horn stub
  a.ell(plate, 13, 8, 4.6, 4.6); a.r(plateHi, 11, 4, 3, 2); a.r(plateDk, 9, 8, 9, 2);
  a.r('#120e18', 10, 8, 7, 1); a.p('#ff5a3a', 11, 8); a.p('#ff5a3a', 14, 8);
  a.r(plateDk, 11, 11, 5, 1); a.p(plateDk, 12, 12); a.p(plateDk, 14, 12);
  a.ln(plateHi, 9, 5, 6, 2, 1); a.p(plateHi, 5, 1);
  // greatsword planted, blade notched with ember cracks
  a.ln(steel, 23, 9, 24, 23, 2); a.ln(steelHi, 22, 10, 23, 21, 1); a.p('#1a1424', 24, 14); a.p('#1a1424', 25, 19);
  a.p(ember, 23, 13); a.p(emberHi, 24, 17);
  a.r(goldDk, 21, 22, 6, 1); a.r('#3a2a1c', 23, 23, 2, 3);
  a.r(plate, 21, 19, 3, 3);
  // left hand
  a.r(plateDk, 5, 16, 2, 4);
}

// 24×24 — White-robed inquisitor (白袍审判官): pointed hood, gilded mask, flame-seal staff
function drawInquisitor(a: Art): void {
  const robe = '#f2eee2', robeHi = '#ffffff', robeDk = '#c4bca8', red = '#b83a3a', redHi = '#e0605a', redDk = '#6a1c22';
  // staff with flame-seal (left)
  a.r('#6a4a2c', 4, 4, 1, 18); a.r('#8a6238', 4, 4, 1, 5);
  a.r(red, 2, 3, 4, 2); a.r(redHi, 3, 3, 2, 1); a.p(gold, 4, 2); a.p(redDk, 2, 5); a.p(redDk, 5, 5);
  // robe
  for (let y = 11; y <= 22; y++) { const hw = 3 + Math.floor((y - 11) * 0.4); a.r(robe, 12 - hw, y, hw * 2 + 1, 1); }
  a.r(robeHi, 9, 12, 2, 9); a.r(robeDk, 15, 12, 2, 9);
  // red sash + gold seal
  a.r(red, 7, 16, 11, 2); a.r(redHi, 8, 16, 5, 1); a.r(redDk, 7, 17, 11, 1); a.p(gold, 12, 17);
  a.r(redDk, 6, 22, 13, 1);
  // pointed hood, shadowed face, gilded mask
  a.r(robe, 10, 3, 4, 3); a.r(robeDk, 12, 2, 2, 2); a.p(robeHi, 11, 3);
  a.ell(robe, 12, 8, 4.2, 3.8); a.ell(robeDk, 11, 7, 2.6, 1.6);
  a.ell('#1c1620', 12, 9, 2.6, 2.6);
  a.r('#e8c060', 11, 8, 3, 2); a.p('#1c1620', 12, 9); a.p('#fff2c4', 13, 8);
  // raised hand holding a sealed scroll
  a.r(robe, 16, 13, 2, 3); a.r('#e8d0b0', 17, 15, 2, 2); a.r('#f4ead8', 18, 11, 2, 4); a.p(red, 18, 12); a.p(red, 19, 13);
}

// 24×24 — White-robed chaplain (白袍祭司): sun-disk halo, golden censer trailing smoke
function drawChaplain(a: Art): void {
  const robe = '#f4eedc', robeHi = '#ffffff', robeDk = '#c8bea4';
  // sun-disk halo
  ring(a, goldHi, 13, 4, 3.6, 1.4, 18); a.p(goldHi, 13, 1); a.p(gold, 9, 2); a.p(gold, 17, 2);
  // censer staff (left)
  a.r('#6a4a2c', 5, 5, 1, 18); a.p(goldHi, 5, 4);
  a.r(gold, 3, 7, 5, 1); a.r(goldDk, 4, 8, 3, 3); a.r(gold, 4, 8, 1, 2); a.p('#ffe08a', 5, 12); a.p('#ffd76a', 4, 13); a.p('#ffe08a', 6, 14); a.p('#fff8e0', 5, 3);
  // robe
  for (let y = 12; y <= 22; y++) { const hw = 4 + Math.floor((y - 12) * 0.34); a.r(robe, 13 - hw, y, hw * 2 + 1, 1); }
  a.r(robeHi, 10, 13, 2, 8); a.r(robeDk, 16, 13, 2, 9);
  a.r(gold, 8, 17, 11, 1); a.r(goldDk, 7, 22, 13, 1); a.r(gold, 12, 18, 2, 4); a.p(goldHi, 12, 19);
  // hood + serene face
  a.ell(robe, 13, 8, 4.2, 4); a.ell(robeHi, 11, 6, 2.4, 1.3);
  a.ell('#f2d2ac', 13, 9, 2.6, 2.4);
  a.r('#6a5a44', 12, 9, 1, 1); a.r('#6a5a44', 14, 9, 1, 1); a.p('#b87a6a', 13, 11);
  a.r(gold, 10, 10, 1, 1); a.r(gold, 15, 10, 1, 1);
  // blessing hand with a tiny spark
  a.r(robe, 17, 14, 2, 3); a.r('#f2d2ac', 18, 17, 2, 2); a.p('#ffe08a', 19, 16); a.p('#fff8e0', 20, 15); a.p('#ffd76a', 19, 19);
}

// 26×20 — Eclipse shade (蚀影): a flying crescent of living night
function drawEclipse(a: Art, frame: number): void {
  const up = frame === 0;
  const body = '#1c2038', bodyHi = '#3a4470', rim = '#8fd0ff', eye = '#d8f0ff';
  // trailing shadow wisps
  a.ln('#141830', 9, 13, 3, 16, 2); a.ln('#141830', 10, 15, 5, 19, 1); a.p('#2a3258', 2, 15);
  // wings (shadowy crescents)
  if (up) {
    a.ell(bodyHi, 7, 6, 5, 3); a.ell(body, 6, 7, 4, 2.4); a.ln(rim, 3, 4, 8, 2, 1); a.p(rim, 2, 3);
    a.ell(bodyHi, 19, 6, 5, 3); a.ell(body, 20, 7, 4, 2.4); a.ln(rim, 23, 4, 18, 2, 1); a.p(rim, 24, 3);
  } else {
    a.ell(bodyHi, 7, 13, 5, 3); a.ell(body, 7, 12, 4, 2.4); a.ln(bodyHi, 3, 15, 8, 11, 1);
    a.ell(bodyHi, 19, 13, 5, 3); a.ell(body, 19, 12, 4, 2.4); a.ln(bodyHi, 23, 15, 18, 11, 1);
  }
  // core body — an eclipsed crescent
  a.ell(body, 13, 10, 3.4, 4); a.ell(bodyHi, 13, 9, 2.2, 2.6);
  a.ell('#0a0c18', 14, 9, 2, 2.2); a.ln(rim, 12, 6, 11, 12, 1);
  // eyes
  a.r(eye, 11, 9, 2, 1); a.r(eye, 14, 9, 1, 1); a.p(rim, 11, 9); a.p(rim, 14, 9);
  // wisps below
  a.r(bodyHi, 12, 14, 2, 2); a.p(body, 13, 17); a.p(rim, 13, 16);
}

// 24×24 — Duskblade assassin (暮刃刺客): lithe indigo leathers, twin dusk blades
function drawDuskblade(a: Art): void {
  const suit = '#2a2c4a', suitHi = '#4a5488', suitDk = '#181a30', scarf = '#6a3a8a', scarfHi = '#a86ad0', blade = '#9fe0ff', bladeHi = '#ffffff';
  // scarf trailing left
  a.r(scarf, 3, 8, 6, 2); a.r(scarfHi, 4, 8, 4, 1); a.r(scarf, 2, 10, 4, 1); a.p(scarfHi, 1, 11);
  // legs in a crouch
  a.r(suitDk, 8, 19, 3, 5); a.r(suit, 9, 19, 1, 4); a.r(suitDk, 14, 19, 3, 5); a.r(suit, 14, 19, 1, 4);
  a.r('#101018', 7, 23, 4, 2); a.r('#101018', 14, 23, 5, 2);
  // torso + belt
  a.r(suit, 8, 13, 8, 7); a.r(suitHi, 9, 14, 2, 5); a.r(suitDk, 14, 14, 2, 6);
  a.r(scarf, 8, 16, 8, 1); a.p(blade, 12, 18); a.r(suitDk, 8, 20, 8, 1);
  // hood + mask
  a.ell(suitDk, 12, 8, 4, 3.8); a.ell(suit, 11, 7, 3, 2.6); a.ell(suitHi, 10, 5, 1.8, 1);
  a.r('#14141e', 10, 8, 6, 3); a.r('#b8f0ff', 14, 9, 2, 1); a.p(bladeHi, 14, 9);
  // twin dusk blades
  a.ln(blade, 19, 13, 23, 5, 1); a.ln(bladeHi, 20, 11, 22, 6, 1); a.p(blade, 18, 14); a.r(scarf, 17, 14, 2, 2);
  a.ln(blade, 6, 15, 2, 9, 1); a.ln(bladeHi, 5, 13, 3, 10, 1); a.r(scarf, 5, 15, 2, 2);
}


// ============================================== V1.5 远火篇 enemies =========
// 24×24 — Drowned sailor (溺亡水手): bloated, barnacled, tricorn hat, boarding axe
function drawDrowned(a: Art): void {
  const sk = '#7fa8a0', skHi = '#a8ccc0', skDk = '#4a6f72', coat = '#3a5a72', coatHi = '#5a86a0', coatDk = '#243a4c';
  const weed = '#4f9a6a', weedHi = '#7fc88a', hat = '#1e2c38', eye = '#d8ffb0', spot = '#e8d8b0';
  // tattered coat tail
  a.r(coatDk, 5, 18, 14, 4); a.p(coatDk, 4, 21); a.p(coatDk, 18, 21); a.r(coat, 6, 18, 10, 3);
  // legs / boots
  a.r(skDk, 8, 21, 3, 2); a.r(skDk, 13, 21, 3, 2);
  // torso: swollen belly under wet coat
  a.ell(coat, 12, 14, 6, 5); a.r(coatHi, 8, 12, 2, 4); a.r(coatDk, 15, 13, 2, 5); a.ell(skDk, 14, 15, 2.6, 2.6);
  a.r('#c8b888', 9, 16, 8, 1); a.p(gold, 12, 17); a.p(gold, 13, 17);
  // arms: left hangs with dripping water, right lifts a rusted axe
  a.r(coat, 5, 13, 2, 5); a.r(sk, 5, 18, 2, 2); a.p('#9fd8d0', 5, 21);
  a.r(coatHi, 17, 12, 2, 4); a.r(sk, 18, 15, 2, 2);
  a.r('#6a4a2c', 19, 9, 1, 7); a.r('#8a94a0', 18, 8, 5, 2); a.r('#b0bcc8', 18, 8, 3, 1); a.p('#5a6470', 22, 9);
  // head: swollen, one eye milky
  a.ell(sk, 12, 8, 4.2, 4); a.r(skHi, 9, 5, 3, 1); a.ell(skDk, 11, 11, 3, 1.2);
  a.p(eye, 14, 8); a.p(eye, 10, 8); a.p('#2a3a3a', 10, 8); a.r('#3a5058', 11, 11, 5, 1);
  // tricorn hat with seaweed drape
  a.r(hat, 7, 4, 11, 2); a.r('#2e4250', 8, 2, 8, 2); a.r('#40586a', 9, 2, 4, 1); a.r(hat, 6, 6, 13, 1);
  a.r(weed, 8, 4, 3, 1); a.r(weedHi, 8, 4, 1, 1); a.r(weed, 7, 6, 1, 4); a.r(weedHi, 7, 7, 1, 2); a.p(weed, 19, 5);
  // barnacles
  a.p(spot, 9, 14); a.p(spot, 15, 18); a.p(spot, 6, 17);
}

// 26×22 — Tide-song siren (潮歌海妖): flying, teal fins, water orb
function drawSiren(a: Art, frame: number): void {
  const skin = '#6fd0c8', skinHi = '#b8f4ec', skinDk = '#2f7f88', fin = '#3fa0b8', finHi = '#8fe3e0', finDk = '#1f6078';
  const hair = '#1f4f6a', hairHi = '#3f88a8', orb = '#c8f8ff', orbHi = '#ffffff';
  const up = frame === 0;
  // fin wings (fan)
  if (up) {
    a.ln(finDk, 12, 10, 3, 3, 2); a.ln(fin, 12, 10, 5, 5, 1); a.ln(finHi, 4, 4, 8, 7, 1); a.ln(fin, 12, 10, 2, 6, 1); a.p(finHi, 2, 3);
    a.ln(finDk, 12, 10, 23, 3, 2); a.ln(fin, 12, 11, 21, 6, 1); a.ln(finHi, 22, 4, 15, 8, 1); a.p(finHi, 24, 2);
  } else {
    a.ln(finDk, 12, 11, 3, 9, 2); a.ln(fin, 12, 12, 5, 12, 1); a.ln(finHi, 4, 9, 9, 10, 1);
    a.ln(finDk, 12, 11, 23, 9, 2); a.ln(fin, 12, 12, 21, 12, 1); a.ln(finHi, 22, 9, 15, 10, 1);
  }
  // trailing fish tail curling left
  a.ln(finDk, 9, 16, 4, 19, 2); a.ln(fin, 4, 19, 2, 17, 1); a.p(finHi, 1, 16); a.p(fin, 1, 20); a.p(finDk, 3, 21);
  // body
  a.ell(skin, 13, 13, 3.2, 4.2); a.r(skinHi, 12, 11, 1, 3); a.r(skinDk, 15, 13, 1, 3);
  a.r(fin, 11, 15, 5, 1); a.p(orb, 13, 14);
  // head + long wet hair streaming back
  a.ell(skin, 13, 7, 3, 3); a.r(skinHi, 12, 5, 2, 1);
  a.r(hair, 8, 5, 5, 2); a.r(hair, 6, 7, 4, 2); a.r(hairDkH(hair), 4, 9, 4, 1); a.r(hairHi, 7, 5, 3, 1); a.p(hair, 3, 10);
  a.p('#1a2a3a', 14, 7); a.p('#1a2a3a', 16, 7); a.p(skinDk, 15, 9);
  // arm raised with a water orb
  a.r(skin, 16, 11, 2, 2); a.circ(finDk, 20, 8, 3); a.circ(orb, 20, 8, 2); a.p(orbHi, 20, 7); a.p(finHi, 21, 9);
  a.p(orb, 23, 5); a.p(finHi, 23, 10);
}
function hairDkH(c: string): string { return '#163a50'; }

// 26×22 — Reef-armoured crab (礁甲巨蟹): huge stone shell, heavy claws
function drawCrab(a: Art): void {
  const shell = '#c85a3a', shellHi = '#f08a5a', shellDk = '#7a2e20', rock = '#8a8a7a', rockHi = '#b8b8a4', leg = '#8a3424', eye = '#ffe45a';
  // legs
  for (const [x, y] of [[5, 18], [7, 19], [12, 19], [15, 19], [19, 19], [21, 18]]) a.r(leg, x, y, 2, 3);
  a.p('#3a1a12', 5, 21); a.p('#3a1a12', 20, 21);
  // big carapace with rock plates
  a.ell(shellDk, 13, 12, 9, 6); a.ell(shell, 13, 11, 8, 5); a.ell(shellHi, 11, 9, 5, 2);
  a.r(rock, 9, 8, 5, 3); a.r(rockHi, 10, 8, 3, 1); a.r(rock, 15, 10, 4, 2); a.r(rockHi, 16, 10, 2, 1); a.r(shellDk, 12, 13, 2, 1);
  a.r(shellDk, 17, 14, 4, 1); a.r(shellDk, 6, 14, 3, 1);
  // eyes on stalks
  a.r(leg, 10, 6, 1, 3); a.r(leg, 16, 6, 1, 3); a.r(eye, 10, 5, 2, 2); a.r(eye, 16, 5, 2, 2); a.p('#2a1a12', 11, 6); a.p('#2a1a12', 17, 6);
  // claws: left raised, right forward
  a.r(leg, 3, 12, 2, 3); a.ell(shellDk, 3, 9, 3.4, 3); a.ell(shell, 3, 9, 2.4, 2); a.r(shellDk, 1, 7, 2, 2); a.r(shell, 3, 7, 2, 1); a.p(shellHi, 2, 8);
  a.r(leg, 21, 12, 2, 3); a.ell(shellDk, 23, 11, 3.2, 3); a.ell(shell, 23, 10, 2.2, 2); a.r(shellDk, 22, 7, 2, 2); a.r(shell, 24, 8, 1, 2);
}

// 42×42 — Abysso, Lord of the Drowned Bell (沉钟领主·阿比索)
function drawBoss7(a: Art): void {
  const bronze = '#c8913a', bronzeHi = '#f2c86a', bronzeDk = '#7a4c1e', bronzeDeep = '#3e2610';
  const teal = '#2f8a92', tealHi = '#7fe0d8', tealDk = '#164a54', ghost = '#9fe8d8', eye = '#e8fff0', rust = '#5a8a6a';
  // cloak of tide: wave-like hem
  a.r(tealDk, 6, 20, 30, 19); a.ell(tealDk, 21, 20, 15, 8); a.r(teal, 9, 22, 24, 13); a.r(tealHi, 10, 22, 3, 10);
  for (let x = 6; x < 36; x += 4) { a.p(teal, x, 39); a.p(tealHi, x + 1, 40); a.p(tealDk, x + 2, 40); }
  // anchor chain across chest
  a.ln(bronzeDk, 10, 24, 32, 32, 2); a.ln(bronze, 11, 24, 32, 31, 1);
  for (let i = 0; i < 6; i++) a.p(bronzeHi, 12 + i * 4, 25 + i * 1.3);
  // torso: great bronze bell with a glowing clapper
  a.ell(bronze, 21, 24, 13, 14); a.r(bronze, 8, 22, 26, 16); a.ell(bronzeHi, 16, 16, 5, 3); a.r(bronzeDk, 29, 22, 4, 14);
  a.r(bronzeDk, 8, 34, 27, 3); a.r(bronzeHi, 9, 34, 22, 1); a.r(bronzeDeep, 8, 36, 27, 1);
  a.r(rust, 12, 24, 3, 2); a.r(rust, 26, 29, 4, 2); a.r(rust, 18, 20, 2, 2);
  a.circ(bronzeDeep, 21, 28, 4); a.circ(tealHi, 21, 28, 2); a.p(eye, 21, 27); a.p(ghost, 21, 29);
  // cracks leaking ghost-light
  a.ln(tealHi, 15, 18, 17, 26, 1); a.p(ghost, 18, 28); a.ln(teal, 25, 22, 27, 32, 1);
  // pauldrons: barnacled shells
  a.ell(tealDk, 7, 18, 6, 5); a.ell(teal, 7, 17, 4, 3); a.r(tealHi, 5, 15, 2, 1); a.r(bronzeHi, 4, 19, 2, 1);
  a.ell(tealDk, 35, 18, 6, 5); a.ell(teal, 35, 17, 4, 3); a.r(tealHi, 33, 15, 2, 1); a.r(bronzeHi, 36, 19, 2, 1);
  // arms: left grips a dripping anchor, right holds a bell-hammer
  a.r(tealDk, 2, 22, 5, 13); a.r(teal, 3, 22, 3, 11); a.r(ghost, 3, 35, 3, 2);
  a.r(bronzeDk, 1, 35, 1, 7); a.r(bronzeDk, 6, 35, 1, 7); a.r(bronze, 0, 36, 8, 2); a.p(bronzeHi, 2, 37); a.p(bronzeHi, 5, 37);
  a.r(tealDk, 35, 22, 5, 12); a.r(teal, 36, 22, 3, 10);
  a.r(bronzeDk, 37, 4, 2, 20); a.r(bronze, 38, 4, 1, 20); a.ell(bronzeDk, 42, 12, 5, 6); a.ell(bronze, 42, 11, 4, 4); a.p(tealHi, 42, 11);
  // head: crowned drowned king with a bell-crown
  a.ell(ghost, 21, 13, 6, 6); a.ell(bronze, 21, 9, 7, 3); a.r(bronzeHi, 16, 8, 4, 1);
  a.r(bronzeDk, 15, 5, 2, 4); a.r(bronzeDk, 20, 3, 2, 6); a.r(bronzeDk, 25, 5, 2, 4); a.p(tealHi, 20, 2); a.p(tealHi, 15, 4); a.p(tealHi, 26, 4);
  a.r('#0e3a44', 16, 11, 10, 3); a.r(eye, 18, 12, 2, 1); a.r(eye, 23, 12, 2, 1); a.r(tealDk, 19, 16, 5, 1);
  // splash sprite at the feet
  a.p(ghost, 6, 38); a.p(ghost, 35, 39); a.p(tealHi, 3, 40); a.p(tealHi, 38, 40);
}

// 24×24 — Sand-sworn mummy guard (沙卫木乃伊)
function drawSandguard(a: Art): void {
  const wrap = '#cfa96a', wrapHi = '#ecd29a', wrapDk = '#8a6a3c', wrapDeep = '#4e3a20', bronze = '#b8863a', bronzeHi = '#e8bf6a', bronzeDk = '#8a5e22', eye = '#ffe45a', sand = '#e8c88a';
  // legs wrapped
  a.r(wrapDk, 8, 19, 3, 4); a.r(wrapDk, 13, 19, 3, 4); a.r(wrap, 8, 19, 2, 1); a.r(wrap, 13, 19, 2, 1);
  a.r(wrapDeep, 7, 22, 4, 1); a.r(wrapDeep, 13, 22, 4, 1);
  // torso in wrappings with a bronze collar
  a.r(wrap, 7, 12, 10, 7); a.r(wrapHi, 8, 13, 2, 4); a.r(wrapDk, 14, 13, 2, 5);
  a.ln(wrapDk, 7, 15, 16, 14, 1); a.ln(wrapDk, 8, 17, 16, 18, 1); a.r(bronze, 8, 11, 9, 2); a.r(bronzeHi, 9, 11, 3, 1);
  a.p(bronze, 12, 14); a.r(wrapDeep, 7, 19, 10, 1);
  // khopesh in left hand
  a.r(bronzeDk, 3, 12, 1, 5); a.ln(bronze, 3, 11, 2, 4, 1); a.ln(bronzeHi, 2, 11, 1, 7, 1); a.p(bronzeDk, 4, 16);
  // shield-arm
  a.r(wrapDk, 17, 13, 2, 4); a.r(wrap, 18, 16, 2, 2);
  // head: wrapped skull, bronze brow
  a.ell(wrap, 12, 8, 4, 4); a.r(wrapHi, 9, 5, 3, 1); a.ln(wrapDk, 9, 7, 15, 8, 1); a.ln(wrapDk, 9, 10, 15, 9, 1);
  a.r(bronzeDk, 8, 5, 9, 2); a.p(bronzeHi, 12, 5);
  a.r(wrapDeep, 9, 8, 7, 2); a.r(eye, 10, 8, 1, 1); a.r(eye, 14, 8, 1, 1);
  a.r(wrapDeep, 10, 11, 4, 1);
  // sand drifting off the body
  a.p(sand, 4, 20); a.p(sand, 20, 21); a.p(sand, 19, 11);
}

// 28×22 — Red dune scorpion (赤沙巨蝎)
function drawScorpion(a: Art): void {
  const chitin = '#c8522e', chitinHi = '#f08a4a', chitinDk = '#7a2a18', chitinDeep = '#3e140c', eye = '#ffe45a', venom = '#b8ff6a';
  // legs (three per side)
  for (const [x, y] of [[5, 17], [8, 18], [11, 18], [17, 18], [20, 18], [23, 17]]) { a.r(chitinDk, x, y, 2, 4); a.p(chitinDeep, x, y + 3); }
  // segmented abdomen
  a.ell(chitinDk, 14, 13, 6, 4); a.ell(chitin, 14, 12, 5, 3); a.ell(chitinHi, 12, 11, 3, 1);
  a.r(chitinDeep, 11, 13, 1, 3); a.r(chitinDeep, 15, 13, 1, 3); a.r(chitinDk, 9, 14, 10, 1);
  // tail arcing up behind, ending in a venom stinger
  a.ln(chitinDk, 8, 11, 4, 9, 2); a.ln(chitinDk, 4, 9, 3, 4, 2); a.ln(chitin, 4, 10, 4, 5, 1); a.p(chitinHi, 3, 8);
  a.ln(chitinDk, 3, 4, 6, 2, 2); a.ln(chitin, 4, 4, 6, 3, 1); a.p(venom, 7, 2); a.p(venom, 8, 3); a.p(chitinHi, 5, 6);
  // head & pincers
  a.ell(chitin, 21, 13, 3.4, 3); a.p(eye, 21, 11); a.p(eye, 23, 11); a.p(chitinDeep, 22, 12);
  a.ln(chitinDk, 23, 14, 26, 13, 2); a.ln(chitinDk, 25, 13, 27, 11, 1); a.ln(chitinDk, 25, 13, 27, 15, 1);
  a.ln(chitinHi, 24, 14, 26, 14, 1);
  // front pincer (left)
  a.r(chitinDk, 18, 15, 2, 2); a.ln(chitin, 19, 16, 22, 17, 1);
  // venom drip
  a.p(venom, 8, 4); a.p(venom, 9, 6);
}

// 24×26 — Dusk-sand priest (暮沙祭司): sunset robes, sun-disc headdress
function drawDuskpriest(a: Art): void {
  const robe = '#a8542e', robeHi = '#e08a4a', robeDk = '#5c2a18', gold2 = '#f2c84b', goldHi = '#ffe9a0', sun = '#ff8a3a', sunHi = '#fff2c4', dark = '#2a1610';
  // sun halo
  ring(a, sun, 12, 5, 6, 2.2, 18); ring(a, gold2, 12, 5, 4.4, 1.4, 14);
  // robe flaring to feet
  for (let y = 12; y <= 23; y++) { const hw = 4 + Math.floor((y - 12) * 0.34); a.r(robe, 12 - hw, y, hw * 2 + 1, 1); }
  a.r(robeHi, 9, 13, 2, 9); a.r(robeDk, 15, 14, 2, 9);
  a.r(gold2, 7, 17, 11, 1); a.r(robeDk, 6, 21, 13, 1); a.p(gold2, 11, 22); a.p(gold2, 13, 22);
  // sun emblem
  a.r(sun, 12, 18, 1, 3); a.r(sun, 10, 19, 5, 1); a.p(sunHi, 12, 19);
  // hood & dark face with bright eyes
  a.ell(robeDk, 12, 8, 4.4, 4.2); a.ell(robe, 12, 7, 3.6, 3.4); a.ell(robeHi, 10, 5, 2, 1.2);
  a.ell(dark, 12.5, 9, 2.6, 2.4); a.p(sun, 13, 9); a.p(sun, 11, 9);
  // headdress disc
  a.circ(gold2, 12, 3, 2.4); a.circ(sunHi, 12, 3, 1.2); a.p(sun, 12, 4);
  // staff with sun orb
  a.r('#6a3a20', 20, 5, 2, 20); a.r('#8a5a30', 20, 5, 1, 20); a.circ(sun, 21, 5, 3); a.circ(sunHi, 21, 5, 1.4); a.p(goldHi, 20, 4);
}

// 42×42 — Pharaoh Heptu of the Sand Sea (沙海法老·赫普图)
function drawBoss8(a: Art): void {
  const gold1 = '#d8a83a', goldHi = '#ffe08a', goldDk = '#8a5e1e', goldDeep = '#4a2e0e';
  const lapis = '#2a5a9a', lapisHi = '#5a9ae0', band = '#f2c84b', eye = '#ffe45a', sand = '#e8c88a', gem = '#e04a3a';
  // royal sarcophagus lower half (stands upright like a naos)
  a.r(goldDk, 10, 24, 22, 17); a.r(gold1, 12, 24, 18, 15); a.r(goldHi, 13, 25, 3, 12); a.r(goldDeep, 27, 25, 3, 16);
  // lapis inlay stripes & hieroglyph rows
  for (let y = 27; y <= 36; y += 3) { a.r(lapis, 14, y, 14, 1); a.p(band, 16, y + 1); a.p(band, 21, y + 1); a.p(sand, 25, y + 1); }
  // crossed crook & flail on chest
  a.ln(goldDeep, 15, 26, 27, 38, 2); a.ln(band, 16, 26, 27, 37, 1); a.r(lapis, 28, 38, 2, 2); a.p(goldHi, 29, 38);
  a.ln(goldDeep, 27, 26, 14, 38, 2); a.ln(band, 26, 26, 14, 37, 1); a.r(lapis, 12, 38, 4, 3); a.r(goldHi, 13, 39);
  // wide shoulders of the golden coffin
  a.ell(goldDk, 8, 20, 7, 6); a.ell(gold1, 8, 19, 5, 4); a.ell(goldDk, 34, 20, 7, 6); a.ell(gold1, 34, 19, 5, 4);
  a.r(lapis, 3, 21, 10, 2); a.r(goldHi, 4, 20, 4, 1); a.r(lapis, 29, 21, 10, 2); a.r(goldHi, 30, 20, 4, 1);
  // arms: right (viewer left) raised with the crook, left holds the flail
  a.r(goldDk, 3, 23, 5, 10); a.r(gold1, 4, 23, 3, 8);
  a.r(goldDk, 1, 14, 2, 11); a.ln(gold1, 2, 14, 6, 12, 2); a.r(band, 5, 11, 3, 2); a.p(lapisHi, 6, 11);
  a.r(goldDk, 34, 23, 5, 10); a.r(gold1, 35, 23, 3, 8);
  a.r(goldDk, 38, 20, 2, 14); a.r(gold1, 39, 20, 1, 14);
  for (const y of [22, 25, 28, 31]) { a.r(band, 39, y, 3, 1); a.p(lapis, 41, y); }
  // nemes headdress: striped glory
  a.ell(lapis, 21, 9, 12, 10); a.ell(goldDk, 21, 9, 11, 9); a.ell(band, 21, 9, 10, 8);
  for (let i = 0; i < 5; i++) { a.r(lapis, 12 + i * 4, 3, 2, 5); a.r(lapis, 11 + i * 4, 14, 2, 6); }
  a.r(lapis, 10, 15, 2, 6); a.r(lapis, 31, 15, 2, 6);
  // golden face: serene, kohl-lined eyes, lapis beard
  a.ell(gold1, 21, 12, 7, 7); a.ell(goldHi, 18, 8, 3, 1.6); a.r(goldDk, 25, 10, 2, 6);
  a.r(lapis, 15, 11, 4, 2); a.r(lapis, 23, 11, 4, 2); a.r(eye, 16, 11, 2, 1); a.r(eye, 24, 11, 2, 1);
  a.r(goldDeep, 18, 15, 6, 1); a.p(gem, 21, 17); a.r(lapis, 20, 18, 3, 6); a.r(lapisHi, 20, 18, 1, 4); a.r(band, 20, 23, 3, 1);
  // forehead serpent
  a.r(gem, 21, 5, 2, 3); a.p(goldHi, 21, 4); a.p(lapisHi, 22, 7);
  // sandstone dust + glow at base
  a.p(sand, 7, 40); a.p(sand, 34, 40); a.p(sand, 9, 41); a.p(sand, 31, 41); a.p(eye, 21, 39);
}

// 24×24 — Ice-shell husk (冰壳行尸)
function drawIcehusk(a: Art): void {
  const ice1 = '#8fd0f0', iceHi = '#e0f6ff', iceDk = '#3f78a0', iceDeep = '#1c3a58', core = '#2a4a66', eye = '#c8f8ff', snow = '#ffffff';
  // legs frozen in ice blocks
  a.r(iceDk, 7, 18, 4, 5); a.r(ice1, 8, 18, 2, 4); a.r(iceDk, 13, 18, 4, 5); a.r(ice1, 14, 18, 2, 4);
  a.r(iceDeep, 6, 22, 5, 1); a.r(iceDeep, 13, 22, 5, 1);
  // torso: jagged ice shell around a dark frozen core
  a.r(ice1, 7, 11, 10, 8); a.r(iceDk, 14, 12, 3, 7); a.r(iceHi, 8, 11, 2, 5);
  a.r(core, 10, 13, 4, 4); a.p(eye, 11, 14); a.p(eye, 13, 15);
  // icicle spikes on shoulders
  a.ln(iceHi, 6, 11, 4, 7, 1); a.ln(ice1, 7, 11, 6, 8, 1); a.ln(iceHi, 17, 11, 20, 8, 1); a.ln(ice1, 17, 12, 19, 10, 1);
  // arms: frozen club-fists
  a.r(iceDk, 3, 13, 3, 6); a.r(ice1, 3, 13, 2, 4); a.r(iceHi, 2, 19, 4, 2); a.r(iceDk, 17, 13, 4, 5); a.r(iceHi, 18, 18, 4, 2);
  // head: crystalline helmet with glowing eyes
  a.ell(ice1, 12, 8, 4.2, 4); a.r(iceHi, 10, 4, 3, 2); a.r(iceDeep, 9, 8, 7, 2); a.p(eye, 10, 8); a.p(eye, 14, 8); a.r(iceDk, 11, 11, 4, 1);
  a.p(snow, 9, 3); a.p(iceHi, 17, 14); a.p(ice1, 5, 10);
}

// 26×20 — Frostshade (霜影): flying blue shadow with icy trail
function drawFrostshade(a: Art, frame: number): void {
  const body = '#1e3a6a', bodyHi = '#3f6ab0', rim = '#bfeaff', glow = '#e8fbff', deep = '#0e1e3a';
  const up = frame === 0;
  // trailing frost wisps
  a.ln(rim, 10, 13, 3, 15, 1); a.ln(bodyHi, 11, 15, 5, 18, 1); a.p(rim, 2, 13); a.p(glow, 2, 17);
  // tattered wing-shroud
  if (up) { a.ell(bodyHi, 9, 6, 6, 3); a.ell(body, 8, 7, 4, 2); a.ln(rim, 3, 4, 9, 3, 1); a.ell(bodyHi, 18, 7, 5, 3); a.ell(body, 19, 8, 4, 2); a.p(rim, 24, 4); }
  else { a.ell(bodyHi, 8, 12, 6, 3); a.ell(body, 8, 11, 4, 2); a.ell(bodyHi, 18, 12, 5, 3); a.ell(body, 18, 11, 4, 2); a.p(rim, 3, 15); a.p(rim, 24, 15); }
  // hooded head with hollow eyes
  a.ell(body, 13, 8, 4, 4.2); a.ell(bodyHi, 13, 6, 2.6, 2); a.ell(deep, 13, 9, 2.6, 2.4);
  a.p(glow, 11, 9); a.p(glow, 15, 9); a.p(rim, 11, 9); a.p(rim, 15, 9);
  // icy shard claws
  a.ln(rim, 17, 12, 21, 15, 1); a.p(glow, 22, 15); a.ln(rim, 16, 10, 20, 11, 1);
  a.r(bodyHi, 12, 13, 2, 2); a.p(rim, 13, 16);
}

// 34×28 — Woolly mammoth (冻原长毛象)
function drawMammoth(a: Art): void {
  const fur = '#d8e4ee', furHi = '#f8fcff', furDk = '#8aa4bc', furDeep = '#4a6480', tusk = '#fff4d8', tuskDk = '#c8b88a', eye = '#2a3a4a', ice1 = '#8fd0f0', shag = '#b8ccdc';
  // legs: four pillars
  a.r(furDk, 5, 19, 6, 8); a.r(fur, 6, 19, 3, 6); a.r(furDeep, 4, 26, 8, 2);
  a.r(furDk, 12, 20, 5, 7); a.r(furDeep, 11, 26, 7, 2);
  a.r(furDk, 21, 19, 6, 8); a.r(fur, 22, 19, 3, 6); a.r(furDeep, 20, 26, 8, 2);
  // great shaggy body
  a.ell(furDk, 16, 14, 12, 9); a.ell(fur, 16, 12, 11, 7); a.ell(furHi, 13, 8, 6, 2.4);
  // hanging fur tufts
  for (let x = 5; x <= 27; x += 3) { a.r(fur, x, 19, 2, 3 + (x % 2)); a.r(shag, x, 20, 1, 2); }
  a.ln(furDk, 10, 14, 24, 13, 1); a.p(furHi, 10, 9); a.ln(furDk, 14, 16, 22, 17, 1);
  // head dome & ear
  a.ell(fur, 27, 12, 6, 7); a.ell(furHi, 26, 8, 3, 2); a.ell(furDk, 24, 13, 2.4, 3.4); a.r(furDeep, 24, 13, 1, 4);
  a.p(eye, 29, 11); a.p(ice1, 29, 12);
  // trunk curling down
  a.ln(fur, 31, 15, 33, 21, 3); a.ln(furDk, 32, 17, 33, 22, 1); a.r(fur, 32, 22, 3, 2); a.p(furHi, 33, 19);
  // curved tusks
  a.ln(tusk, 28, 19, 33, 19, 2); a.ln(tusk, 33, 19, 35, 15, 1); a.p(tuskDk, 28, 21); a.ln(tusk, 27, 21, 31, 22, 1); a.p(tusk, 34, 16);
  // frost breath
  a.p(ice1, 35, 13); a.p('#e0f6ff', 36, 11); a.p('#e0f6ff', 35, 9);
}

// 44×44 — Eternal Colossus of Winter, Rinshuang (永冬巨像·凛霜)
function drawBoss9(a: Art): void {
  const ice1 = '#7fc0e8', iceHi = '#d8f4ff', iceDk = '#3a6e9a', iceDeep = '#173250', glow = '#a8f0ff', core = '#e8ffff', rune = '#ffe98a', snow = '#ffffff';
  // snow-dusted legs of ice blocks
  a.r(iceDk, 9, 31, 10, 11); a.r(ice1, 11, 31, 5, 9); a.r(iceHi, 12, 31, 2, 6); a.r(iceDeep, 7, 41, 13, 2); a.r(snow, 9, 31, 8, 1);
  a.r(iceDk, 25, 31, 10, 11); a.r(ice1, 27, 31, 5, 9); a.r(iceHi, 28, 31, 2, 6); a.r(iceDeep, 24, 41, 13, 2); a.r(snow, 25, 31, 8, 1);
  // massive torso: faceted glacier slab with an ember core
  a.r(iceDk, 10, 13, 24, 20); a.r(ice1, 12, 14, 20, 17); a.r(iceHi, 13, 14, 5, 13); a.r(iceDeep, 29, 16, 3, 15);
  a.ln(iceDeep, 15, 15, 19, 31, 1); a.ln(iceDeep, 25, 14, 22, 30, 1); a.ln(iceHi, 18, 20, 20, 28, 1);
  // ribs of dark ice & glowing core
  a.ell(iceDeep, 22, 24, 5, 6); a.ell(iceDk, 22, 24, 4, 5); a.ell(glow, 22, 24, 2.4, 3); a.p(core, 22, 23); a.p(rune, 22, 25);
  // runes carved into the slab
  a.r(rune, 14, 18, 1, 3); a.r(rune, 13, 19, 3, 1); a.r(rune, 30, 22, 1, 3); a.p(rune, 29, 23); a.p(rune, 31, 23);
  a.r(rune, 16, 27, 1, 2); a.p(rune, 15, 28); a.p(rune, 17, 28);
  // shoulders: jagged ice peaks with snow caps
  a.ln(iceHi, 8, 14, 3, 6, 2); a.ln(ice1, 9, 15, 5, 8, 1); a.ln(iceHi, 9, 14, 1, 5, 1); a.r(snow, 2, 5, 3, 2); a.p(ice1, 4, 3);
  a.ln(iceHi, 35, 14, 40, 6, 2); a.ln(ice1, 34, 15, 38, 8, 1); a.ln(iceHi, 35, 14, 42, 7, 1); a.r(snow, 39, 5, 3, 2); a.p(ice1, 41, 3);
  a.ell(iceDk, 8, 17, 5, 5); a.ell(ice1, 8, 16, 3.4, 3); a.ell(iceDk, 36, 17, 5, 5); a.ell(ice1, 36, 16, 3.4, 3);
  // arms: left arm a hanging glacier fist, right arm an ice maul
  a.r(iceDk, 3, 19, 6, 12); a.r(ice1, 4, 19, 3, 10); a.r(iceDk, 2, 30, 8, 6); a.r(iceHi, 3, 30, 3, 4); a.r(iceDeep, 2, 35, 8, 1); a.p(glow, 6, 33);
  a.r(iceDk, 35, 19, 6, 11); a.r(ice1, 36, 19, 3, 9);
  a.r('#4a5a6a', 39, 6, 2, 26); a.r('#6a7c8e', 39, 6, 1, 4);
  a.r(iceDk, 33, 2, 12, 9); a.r(ice1, 34, 3, 9, 6); a.r(iceHi, 35, 3, 4, 2); a.p(glow, 38, 6); a.p(rune, 40, 7); a.r(iceDeep, 33, 10, 12, 1);
  // head: crowned ice skull wreathed in frost
  a.ell(iceDk, 22, 9, 6, 6); a.ell(ice1, 22, 8, 5, 5); a.ell(iceHi, 20, 5, 3, 1.6);
  a.ln(iceHi, 17, 5, 15, 1, 2); a.ln(iceHi, 22, 3, 22, 0, 2); a.ln(iceHi, 27, 5, 29, 1, 2); a.p(snow, 15, 1); a.p(snow, 29, 1);
  a.r(iceDeep, 18, 8, 8, 3); a.r(core, 19, 9, 2, 1); a.r(core, 23, 9, 2, 1); a.r(iceDeep, 20, 12, 4, 1); a.p(glow, 22, 12);
  // mist curling at the feet
  a.p(glow, 5, 40); a.p(iceHi, 38, 40); a.p(glow, 14, 42); a.p(iceHi, 30, 42);
}

// 18×16 — Crystal shardling (晶屑虫): tiny gem-backed bug
function drawShardling(a: Art): void {
  const gem = '#b48cff', gemHi = '#f0e0ff', gemDk = '#5a3a9a', body = '#3a2e5a', bodyHi = '#6a5a9a', leg = '#241c3a', eye = '#fff2a8';
  // legs
  for (const x of [4, 7, 10, 13]) { a.p(leg, x, 13); a.p(leg, x - 1, 14); }
  // body
  a.ell(body, 9, 9, 5, 3.4); a.ell(bodyHi, 8, 8, 3, 1.6);
  // crystal shards on the back
  a.ln(gemDk, 6, 7, 4, 3, 1); a.p(gem, 5, 4); a.p(gemHi, 4, 3);
  a.ln(gemDk, 9, 6, 9, 1, 1); a.p(gem, 9, 2); a.p(gemHi, 9, 1);
  a.ln(gemDk, 12, 7, 14, 3, 1); a.p(gem, 13, 4); a.p(gemHi, 14, 3);
  a.p(gemHi, 8, 5); a.p(gem, 11, 5);
  // head & eyes
  a.ell(bodyHi, 14, 9, 2, 2); a.p(eye, 14, 8); a.p(eye, 16, 9); a.p(leg, 15, 11);
}

// 24×22 — Gem-eye (宝石瞳怪): floating eye orbited by crystal shards
function drawGemeye(a: Art, frame: number): void {
  const sclera = '#e8f0ff', iris = '#7fe0ff', irisDk = '#2a6a9a', pupil = '#141a3a', shard = '#b48cff', shardHi = '#f0e0ff', shardDk = '#5a3a9a', glow = '#c8f8ff';
  // orbiting crystal shards
  if (frame === 0) { a.ln(shardDk, 3, 5, 1, 2, 1); a.p(shard, 2, 3); a.p(shardHi, 1, 2); a.ln(shardDk, 21, 17, 22, 20, 1); a.p(shard, 22, 19); }
  else { a.ln(shardDk, 3, 17, 1, 20, 1); a.p(shard, 2, 19); a.ln(shardDk, 21, 5, 22, 2, 1); a.p(shard, 22, 3); a.p(shardHi, 23, 2); }
  // trailing crystal tail
  a.ln(shardDk, 8, 17, 4, 19, 1); a.p(shard, 3, 19); a.p(shardHi, 2, 18);
  // eye orb
  a.circ('#2a3a6a', 12, 11, 7); a.circ(sclera, 12, 11, 6); a.circ(iris, 14, 11, 4); a.circ(irisDk, 14, 11, 3);
  a.circ(pupil, 14, 11, 1.6); a.p('#ffffff', 12, 8); a.r('#ffffff', 15, 10, 1, 1);
  // crystal facets around the orb
  a.p(shardHi, 7, 5); a.p(shard, 6, 6); a.p(shard, 18, 16); a.p(shardHi, 19, 17); a.ln(irisDk, 5, 11, 8, 10, 1); a.ln(irisDk, 12, 16, 14, 14, 1);
  // little dark lashes
  a.p(shardDk, 12, 3); a.p(shardDk, 6, 14); a.p(glow, 20, 12);
}

// 28×28 — Crystal warden (晶甲卫士)
function drawCrystalwarden(a: Art): void {
  const cr = '#8a6ae0', crHi = '#d8c8ff', crDk = '#4a329a', crDeep = '#22164e', edge = '#7fe0ff', glow = '#e8fbff', gold2 = '#f2c84b';
  // legs of crystal
  a.r(crDk, 8, 21, 5, 6); a.r(cr, 8, 21, 3, 5); a.r(crHi, 9, 21, 1, 3); a.r(crDeep, 7, 26, 6, 2);
  a.r(crDk, 15, 21, 5, 6); a.r(cr, 15, 21, 3, 5); a.r(crHi, 16, 21, 1, 3); a.r(crDeep, 15, 26, 6, 2);
  // torso: faceted cuirass with glowing core
  a.r(crDk, 8, 12, 12, 10); a.r(cr, 9, 12, 9, 8); a.r(crHi, 10, 13, 2, 5); a.r(crDk, 16, 13, 2, 7);
  a.ln(crDeep, 10, 16, 14, 20, 1); a.ln(crDeep, 17, 14, 14, 20, 1);
  a.p(edge, 13, 16); a.p(glow, 13, 17); a.p(edge, 12, 17); a.p(edge, 14, 17);
  a.r(gold2, 8, 20, 12, 1);
  // pauldron spikes
  a.ln(crHi, 7, 12, 4, 7, 2); a.p(crHi, 3, 6); a.ln(edge, 8, 12, 6, 9, 1);
  a.ln(crHi, 21, 12, 24, 8, 2); a.p(crHi, 25, 7); a.ln(edge, 21, 13, 23, 10, 1);
  a.ell(crDk, 7, 13, 3, 3); a.ell(cr, 7, 12, 2, 2); a.ell(crDk, 21, 13, 3, 3); a.ell(cr, 21, 12, 2, 2);
  // crystal tower shield (left) with prism emblem
  a.r(crDeep, 1, 11, 7, 14); a.r(crDk, 2, 12, 5, 11); a.r(cr, 3, 13, 3, 8); a.r(crHi, 3, 13, 1, 5);
  a.p(edge, 3, 16); a.p(glow, 4, 16); a.p(edge, 4, 17); a.p(glow, 3, 18);
  // crystal lance (right)
  a.r(crDeep, 23, 8, 2, 16); a.r(cr, 24, 9, 1, 14); a.ln(crHi, 24, 9, 27, 2, 1); a.ln(edge, 25, 4, 27, 1, 1); a.p(glow, 28, 1);
  a.r(gold2, 22, 19, 4, 1);
  // head: faceted helm with visor slit
  a.ell(crDk, 14, 7, 4.4, 4.4); a.ell(cr, 14, 6, 3.4, 3.4); a.ell(crHi, 12, 4, 2, 1.2);
  a.r(crDeep, 10, 7, 8, 2); a.p(glow, 12, 7); a.p(glow, 15, 7); a.p(edge, 11, 7); a.r(crDk, 14, 11, 2, 1);
  a.ln(crHi, 14, 1, 14, 3, 1); a.p(glow, 14, 1);
}

// 42×42 — Prism, Warden of the Crystal Core (晶核守卫·棱光)
function drawBoss10(a: Art): void {
  const cr = '#8a6ae0', crHi = '#e0d4ff', crDk = '#4a329a', crDeep = '#1e1450', cy = '#7fe0ff', cyHi = '#e8fbff', pink = '#ff9ae0', gold2 = '#f2c84b', white2 = '#ffffff';
  // floating crystal throne-shards around the body
  const sh = (x: number, y: number, w: number, h: number) => { a.ln(crDeep, x, y, x + Math.sign(w), y - h, 1); a.ln(crDk, x + 1, y, x + 1 + Math.sign(w), y - h + 1, 1); a.p(crHi, x + Math.sign(w), y - h); a.p(cy, x + Math.sign(w), y - h + 1); };
  sh(3, 18, 2, 8); sh(4, 30, 1, 6); sh(38, 18, -2, 8); sh(37, 30, -1, 6); sh(10, 8, 1, 5); sh(31, 8, -1, 5);
  // legs: crystal pillars
  a.r(crDk, 11, 30, 8, 10); a.r(cr, 12, 30, 5, 8); a.r(crHi, 13, 30, 2, 5); a.r(crDeep, 9, 39, 11, 2);
  a.r(crDk, 23, 30, 8, 10); a.r(cr, 24, 30, 5, 8); a.r(crHi, 25, 30, 2, 5); a.r(crDeep, 22, 39, 11, 2);
  // torso: cathedral of facets around a prism heart
  a.r(crDk, 11, 13, 20, 18); a.r(cr, 13, 14, 16, 15); a.r(crHi, 14, 14, 4, 10); a.r(crDeep, 27, 16, 3, 13);
  a.ln(crDeep, 16, 15, 20, 29, 1); a.ln(crDeep, 26, 15, 22, 29, 1); a.ln(crHi, 19, 18, 21, 27, 1);
  // prism heart: a diamond splitting light into a rainbow
  a.ell(crDeep, 21, 22, 6, 7); a.ell(crDk, 21, 22, 5, 6);
  a.r(cyHi, 21, 17, 2, 10); a.r(cy, 20, 19, 4, 6); a.p(white2, 21, 19); a.p(cyHi, 21, 23);
  a.p(pink, 17, 20); a.p(gold2, 16, 22); a.p('#8aff9a', 17, 24); a.p(cy, 25, 20); a.p(pink, 26, 22); a.p(gold2, 25, 24);
  // shoulders: massive shard fans
  a.ln(crHi, 9, 14, 3, 6, 2); a.ln(crDk, 10, 15, 6, 8, 2); a.p(cyHi, 2, 5); a.p(pink, 5, 6);
  a.ln(crHi, 33, 14, 39, 6, 2); a.ln(crDk, 32, 15, 36, 8, 2); a.p(cyHi, 40, 5); a.p(gold2, 37, 6);
  a.ell(crDk, 9, 17, 6, 6); a.ell(cr, 9, 16, 4, 4); a.ell(crHi, 8, 14, 2, 1.4);
  a.ell(crDk, 33, 17, 6, 6); a.ell(cr, 33, 16, 4, 4); a.ell(crHi, 32, 14, 2, 1.4);
  // arms: left a crystal blade, right a refraction orb
  a.r(crDk, 3, 20, 6, 11); a.r(cr, 4, 20, 3, 9); a.r(crDk, 1, 30, 7, 4); a.p(cyHi, 4, 32);
  a.r(crDk, 33, 20, 6, 11); a.r(cr, 34, 20, 3, 9); a.r(crDk, 33, 30, 7, 4);
  a.ln(crHi, 38, 22, 41, 14, 2); a.p(cyHi, 41, 12); a.p(white2, 40, 13); a.ln(crDk, 37, 23, 39, 17, 1);
  // head: a floating crystalline mask with a crown of shards
  a.ln(crHi, 21, 9, 17, 2, 2); a.ln(crHi, 21, 9, 25, 2, 2); a.ln(cr, 21, 9, 21, 0, 2); a.p(cyHi, 21, 0); a.p(pink, 17, 2); a.p(gold2, 25, 2);
  a.ell(crDk, 21, 10, 6, 6.4); a.ell(cr, 21, 9, 5, 5.4); a.ell(crHi, 19, 6, 3, 1.4);
  a.r(crDeep, 16, 9, 11, 3); a.r(cyHi, 17, 10, 3, 1); a.r(cyHi, 22, 10, 3, 1); a.p(white2, 18, 10); a.p(pink, 23, 10);
  a.r(crDeep, 19, 13, 4, 1); a.p(cyHi, 21, 13);
  // scattered sparkles
  a.p(cyHi, 6, 26); a.p(pink, 36, 26); a.p(cy, 2, 12); a.p(gold2, 40, 12); a.p(cy, 21, 36);
}

// 26×22 — Gale harpy (逐风鹰身女妖)
function drawHarpy(a: Art, frame: number): void {
  const wing = '#3a6a9a', wingHi = '#7fb0e0', wingDk = '#1e3a5e', body = '#c8a070', bodyHi = '#f0d0a8', bodyDk = '#7a5a3a', talon = '#ffe08a', hair = '#e8d8a0', crest = '#ffe066', eye = '#1a2a3a';
  const up = frame === 0;
  // feathered wings
  if (up) {
    a.ell(wingDk, 7, 6, 6, 4); a.ell(wing, 7, 5, 5, 3); a.ell(wingHi, 6, 4, 3, 1.4); a.ln(wingDk, 2, 7, 6, 6, 1); a.p(wingHi, 1, 4); a.p(wing, 3, 2);
    a.ell(wingDk, 20, 6, 6, 4); a.ell(wing, 20, 5, 5, 3); a.ell(wingHi, 19, 4, 3, 1.4); a.ln(wingDk, 25, 7, 21, 6, 1); a.p(wingHi, 26, 4); a.p(wing, 24, 2);
  } else {
    a.ell(wingDk, 6, 12, 6, 4); a.ell(wing, 6, 11, 5, 3); a.ell(wingHi, 5, 10, 3, 1.2); a.p(wingDk, 1, 14);
    a.ell(wingDk, 20, 12, 6, 4); a.ell(wing, 20, 11, 5, 3); a.ell(wingHi, 19, 10, 3, 1.2); a.p(wingDk, 25, 14);
  }
  // body & feathered skirt
  a.ell(bodyDk, 13, 14, 3.6, 4.6); a.ell(body, 13, 13, 2.8, 3.6); a.r(bodyHi, 12, 11, 1, 2);
  a.r(bodyDk, 12, 17, 2, 4); a.r(bodyDk, 15, 17, 2, 4); a.p(talon, 12, 21); a.p(talon, 15, 21); a.p(talon, 11, 20); a.p(talon, 16, 20);
  // head: fierce bird-woman with crest
  a.ell(body, 13, 7, 3.2, 3.2); a.ell(bodyHi, 12, 5, 2, 1.2);
  a.ln(crest, 9, 5, 6, 3, 2); a.p(crest, 5, 2); a.r(hair, 7, 7, 4, 2); a.r(hair, 5, 9, 3, 1);
  a.p(eye, 14, 7); a.p(eye, 12, 7); a.ln(talon, 16, 8, 18, 9, 1);
  // outstretched talons
  a.r(body, 17, 12, 2, 2); a.ln(talon, 19, 13, 21, 14, 1); a.ln(talon, 19, 13, 21, 12, 1);
  a.p(bodyDk, 10, 12);
}

// 28×28 — Cloud-sea knight (云海骑士)
function drawCloudknight(a: Art): void {
  const plate = '#c8d4e0', plateHi = '#f4faff', plateDk = '#6a7e94', plateDeep = '#33465a', tab = '#3a78b8', tabHi = '#7fb8f0', cloud = '#e8f4ff', gold2 = '#ffe066', bolt = '#fff8c8', eye = '#ffe98a';
  // cloud swirl behind legs
  a.ell(cloud, 5, 24, 4, 2.4); a.ell('#bfe0f8', 4, 25, 3, 1.4); a.p(cloud, 22, 25); a.p(cloud, 24, 23);
  // legs
  a.r(plateDk, 9, 21, 4, 5); a.r(plate, 9, 21, 2, 4); a.r(plateDeep, 8, 25, 5, 2);
  a.r(plateDk, 15, 21, 4, 5); a.r(plate, 15, 21, 2, 4); a.r(plateDeep, 15, 25, 5, 2);
  // cuirass + tabard
  a.r(plate, 8, 12, 12, 9); a.r(plateHi, 9, 12, 3, 7); a.r(plateDk, 17, 13, 2, 8);
  a.r(tab, 12, 13, 4, 8); a.r(tabHi, 12, 13, 1, 6); a.r(gold2, 12, 17, 4, 1); a.p(gold2, 13, 19);
  a.r(plateDeep, 8, 20, 12, 1);
  // pauldrons with cloud curls
  a.ell(plateDk, 7, 12, 3.6, 3.2); a.ell(plate, 7, 11, 2.4, 2); a.ell(cloud, 5, 9, 2, 1.2); a.p(gold2, 6, 10);
  a.ell(plateDk, 21, 12, 3.6, 3.2); a.ell(plate, 21, 11, 2.4, 2); a.ell(cloud, 22, 9, 2, 1.2);
  // kite shield with lightning crest (left)
  a.r(plateDeep, 1, 11, 6, 9); a.r(plateDk, 2, 12, 4, 7); a.r(tab, 3, 13, 2, 5); a.r(bolt, 4, 12, 1, 3); a.p(bolt, 3, 15); a.p(bolt, 4, 16); a.p(bolt, 5, 14);
  a.r(plateDeep, 2, 20, 3, 1);
  // lightning lance (right)
  a.r(plateDeep, 23, 8, 2, 16); a.r(plate, 24, 9, 1, 13);
  a.ln(bolt, 24, 6, 26, 2, 1); a.ln(bolt, 25, 4, 27, 1, 1); a.p('#ffffff', 27, 1); a.r(gold2, 22, 19, 4, 1);
  a.p(bolt, 22, 7); a.p(bolt, 26, 8);
  // helm with cloud plume
  a.ell(plate, 14, 8, 4.2, 4.2); a.ell(plateHi, 12, 5, 2.4, 1.4); a.r(plateDeep, 10, 8, 8, 2); a.p(eye, 12, 8); a.p(eye, 15, 8);
  a.r(plateDk, 12, 11, 4, 1); a.r(gold2, 14, 4, 1, 5);
  a.ell(cloud, 10, 3, 4, 2.2); a.ell('#ffffff', 8, 2, 2, 1.2); a.ell(cloud, 15, 2, 3, 1.8); a.p('#bfe0f8', 6, 4);
}

// 24×26 — Storm caller (唤雷祭司)
function drawStormcaller(a: Art): void {
  const robe = '#4a5aa8', robeHi = '#8a9ae8', robeDk = '#262e66', bolt = '#fff2a0', boltHi = '#ffffff', volt = '#b8a0ff', skin2 = '#d8b890', dark = '#14183a', gold2 = '#ffe066';
  // thunder halo: broken ring with fork sparks
  ring(a, robeHi, 12, 5, 6, 2.2, 16); a.p(bolt, 5, 4); a.p(bolt, 19, 4); a.p(boltHi, 12, 2);
  a.ln(bolt, 3, 6, 1, 8, 1); a.ln(bolt, 3, 8, 0, 7, 1); a.ln(bolt, 21, 6, 23, 8, 1); a.ln(bolt, 23, 8, 24, 6, 1);
  // robe
  for (let y = 12; y <= 23; y++) { const hw = 4 + Math.floor((y - 12) * 0.34); a.r(robe, 12 - hw, y, hw * 2 + 1, 1); }
  a.r(robeHi, 9, 13, 2, 9); a.r(robeDk, 15, 14, 2, 9);
  a.r(gold2, 7, 17, 11, 1); a.r(robeDk, 6, 21, 13, 1); a.p(gold2, 11, 22); a.p(gold2, 13, 22);
  // lightning sigil on chest
  a.r(bolt, 12, 18, 1, 2); a.p(bolt, 11, 20); a.p(bolt, 13, 20); a.p(volt, 13, 21);
  // hood + masked face
  a.ell(robeDk, 12, 8, 4.4, 4.2); a.ell(robe, 12, 7, 3.6, 3.4); a.ell(robeHi, 10, 5, 2, 1.2);
  a.ell(dark, 12.5, 9, 2.6, 2.4); a.p(bolt, 12, 9); a.p(bolt, 14, 9);
  // staff with forked lightning
  a.r('#2a2e5a', 20, 6, 2, 20); a.r('#5a6ab0', 20, 6, 1, 20);
  a.ln(bolt, 21, 6, 19, 2, 1); a.ln(bolt, 21, 6, 24, 2, 1); a.p(boltHi, 19, 1); a.p(boltHi, 24, 1); a.circ(volt, 21, 6, 1.6); a.p(boltHi, 21, 6);
  a.r(robe, 5, 16, 2, 3); a.r(skin2, 5, 19, 2, 2);
}

// 44×44 — Tempest, Lord of the Thundercloud (雷云领主·飓霆)
function drawBoss11(a: Art): void {
  const cloud = '#5a6a9a', cloudHi = '#9aaee0', cloudDk = '#2e3866', cloudDeep = '#141a3a', bolt = '#fff2a0', boltHi = '#ffffff', volt = '#b8a0ff', gold2 = '#ffe066', eye = '#ffffff';
  // great storm-cloud body swirling below the waist
  a.ell(cloudDeep, 22, 36, 18, 7); a.ell(cloudDk, 22, 34, 16, 6); a.ell(cloud, 22, 32, 14, 5); a.ell(cloudHi, 16, 30, 6, 2.4);
  for (const [x, y, r] of [[8, 36, 4], [16, 38, 5], [26, 38, 5], [34, 36, 4], [22, 39, 4]]) { a.ell(cloudDk, x, y, r, r * 0.6); a.ell(cloud, x, y - 1, r * 0.7, r * 0.4); }
  // lightning crawling through the cloud
  a.ln(bolt, 10, 34, 13, 37, 1); a.ln(bolt, 13, 37, 12, 40, 1); a.p(boltHi, 12, 40);
  a.ln(volt, 30, 33, 28, 36, 1); a.ln(volt, 28, 36, 31, 38, 1); a.p(bolt, 31, 38);
  a.p(boltHi, 20, 35); a.p(volt, 36, 34);
  // torso: storm-forged plate
  a.r(cloudDk, 13, 16, 18, 16); a.r(cloud, 15, 17, 14, 13); a.r(cloudHi, 16, 17, 4, 9); a.r(cloudDeep, 27, 19, 3, 12);
  a.r(gold2, 15, 22, 14, 1); a.r(gold2, 21, 17, 2, 13);
  // lightning core in the chest
  a.circ(cloudDeep, 22, 24, 4); a.circ(volt, 22, 24, 2.6); a.p(boltHi, 22, 23); a.p(bolt, 21, 25); a.p(bolt, 23, 25);
  // shoulders: cloud pauldrons with lightning arcs
  a.ell(cloudDk, 8, 16, 7, 6); a.ell(cloud, 8, 15, 5, 4); a.ell(cloudHi, 6, 13, 3, 1.6);
  a.ell(cloudDk, 36, 16, 7, 6); a.ell(cloud, 36, 15, 5, 4); a.ell(cloudHi, 34, 13, 3, 1.6);
  a.ln(bolt, 2, 12, 6, 15, 1); a.ln(bolt, 6, 15, 4, 18, 1); a.ln(volt, 42, 12, 38, 15, 1); a.ln(volt, 38, 15, 40, 18, 1);
  // arms: left holds a thunder-forged shield, right raises a great trident
  a.r(cloudDk, 2, 21, 6, 12); a.r(cloud, 3, 21, 4, 10); a.r(cloudDeep, 1, 32, 8, 5); a.r(cloudDk, 2, 33, 6, 3); a.p(gold2, 4, 34);
  a.r(cloudDk, 36, 21, 6, 11); a.r(cloud, 37, 21, 4, 9);
  a.r(gold2, 39, 6, 2, 26); a.r('#fff2a0', 39, 6, 1, 10);
  a.ln(gold2, 39, 6, 34, 3, 2); a.ln(gold2, 40, 6, 45, 3, 2); a.r(gold2, 39, 2, 2, 5); a.p(boltHi, 39, 1);
  a.r(cloud, 34, 2, 4, 2); a.r(cloud, 42, 2, 4, 2);
  a.r(gold2, 38, 12, 4, 1);
  // head: crowned storm-king with a cloud beard & blazing eyes
  a.ell(cloud, 22, 10, 6, 6); a.ell(cloudHi, 20, 7, 3, 1.4); a.r(cloudDk, 17, 12, 11, 3);
  a.r(eye, 19, 10, 2, 1); a.r(eye, 24, 10, 2, 1); a.p(bolt, 19, 10); a.p(bolt, 25, 10);
  a.ell(cloudHi, 22, 16, 4, 2); a.p(cloud, 22, 18); a.ln(bolt, 21, 14, 21, 16, 1);
  a.r(gold2, 16, 5, 12, 2); a.r(gold2, 16, 2, 2, 4); a.r(gold2, 21, 1, 2, 5); a.r(gold2, 26, 2, 2, 4); a.p(boltHi, 21, 1); a.p(bolt, 16, 2); a.p(bolt, 27, 2);
  // rain & sparks below
  a.p(cloudHi, 6, 42); a.p(cloudHi, 34, 42); a.p(bolt, 38, 40); a.p(volt, 3, 39);
}

// 20×18 — Starling (陨星幼体): a falling spark with a comet tail
function drawStarling(a: Art, frame: number): void {
  const core = '#fff2a8', coreHi = '#ffffff', hot = '#ffb04a', tail = '#c86a2a', tailDk = '#6a2e2a', wing = '#3a2a5a', wingHi = '#7a5ab0';
  const up = frame === 0;
  // comet tail streaming left
  a.ln(hot, 8, 9, 3, 9, 2); a.ln(tail, 4, 9, 1, 8, 1); a.p(tailDk, 1, 7); a.p(tail, 2, 11); a.p(hot, 6, 7); a.p(tail, 4, 6);
  a.p('#ffe066', 2, 10); a.p(tailDk, 3, 12);
  // tiny wings
  if (up) { a.ln(wing, 11, 8, 8, 3, 2); a.p(wingHi, 8, 3); a.ln(wing, 12, 9, 15, 4, 2); a.p(wingHi, 15, 4); }
  else { a.ln(wing, 11, 10, 7, 14, 2); a.p(wingHi, 7, 14); a.ln(wing, 12, 10, 16, 14, 2); a.p(wingHi, 16, 14); }
  // body: bright core
  a.ell(hot, 11, 9, 4, 4); a.ell(core, 11, 9, 2.8, 2.8); a.ell(coreHi, 11, 8, 1.4, 1.4);
  // two dark little eyes
  a.p('#5a2a1a', 12, 8); a.p('#5a2a1a', 14, 9);
  a.p(core, 16, 7); a.p(hot, 17, 5); a.p(coreHi, 15, 5);
}

// 26×28 — Void priest (虚空祭司): hooded faceless starfield
function drawVoidpriest(a: Art): void {
  const robe = '#2a2452', robeHi = '#4a4088', robeDk = '#151230', robeDeep = '#0a0818', star = '#e8e0ff', starHi = '#ffffff', ringC = '#9a8cf0', voidC = '#070510', trim = '#6a5ab8', skin2 = '#b8a8e0';
  // astral halo ring behind the hood
  ring(a, ringC, 13, 7, 7, 2.6, 20); a.p(starHi, 6, 6); a.p(starHi, 20, 6); a.p(star, 13, 3);
  // robe
  for (let y = 12; y <= 25; y++) { const hw = 4 + Math.floor((y - 12) * 0.36); a.r(robe, 13 - hw, y, hw * 2 + 1, 1); }
  a.r(robeHi, 10, 13, 2, 10); a.r(robeDk, 16, 14, 2, 10);
  a.r(trim, 8, 17, 11, 1); a.r(robeDeep, 7, 24, 13, 1); a.p(star, 12, 23); a.p(star, 14, 23); a.p(starHi, 13, 22);
  // constellation stitches
  a.p(star, 10, 15); a.p(star, 15, 19); a.p(star, 12, 21); a.ln(trim, 10, 15, 12, 21, 1);
  // deep hood with a starfield face
  a.ell(robeDk, 13, 9, 5, 5.2); a.ell(robe, 13, 8, 4.2, 4.2); a.ell(robeHi, 11, 5, 2.4, 1.4);
  a.ell(robeDeep, 13, 10, 3.4, 3.4); a.ell(voidC, 13, 10, 2.8, 2.8);
  a.p(starHi, 11, 9); a.p(star, 15, 10); a.p(star, 13, 12); a.p(ringC, 12, 11); a.p(starHi, 14, 8);
  a.r(trim, 9, 13, 9, 1);
  // staff topped with a miniature eclipse
  a.r('#3a3468', 22, 6, 2, 21); a.r('#6a5ab8', 22, 6, 1, 21);
  a.circ(ringC, 23, 5, 3.4); a.circ(robeDeep, 23, 5, 2.6); a.p(star, 24, 4); a.p(starHi, 22, 3); a.p(ringC, 25, 6);
  // hand + drifting motes
  a.r(robe, 6, 16, 2, 3); a.r(skin2, 6, 19, 2, 2); a.p(star, 5, 18); a.p(ringC, 4, 20);
}

// 34×34 — Meteorite colossus (陨星巨像): rock body cracked with magma
function drawMeteorite(a: Art): void {
  const rock = '#5a4a5a', rockHi = '#8a7888', rockDk = '#33283a', rockDeep = '#1a1220', magma = '#ff8a2e', magmaHi = '#ffe066', core = '#fff2a8', flame = '#e0602a', flameHi = '#ffb04a', eye = '#ffe066';
  // legs of slag
  a.r(rockDk, 8, 24, 8, 9); a.r(rock, 9, 24, 5, 7); a.r(rockHi, 10, 24, 2, 4); a.r(rockDeep, 6, 32, 11, 2);
  a.r(rockDk, 19, 24, 8, 9); a.r(rock, 20, 24, 5, 7); a.r(rockHi, 21, 24, 2, 4); a.r(rockDeep, 18, 32, 11, 2);
  // molten cracks in the legs
  a.ln(magma, 11, 27, 13, 31, 1); a.p(magmaHi, 12, 29); a.ln(flame, 22, 26, 24, 31, 1);
  // massive boulder torso
  a.ell(rockDeep, 17, 17, 13, 11); a.ell(rockDk, 17, 16, 12, 10); a.ell(rock, 17, 14, 10, 8); a.ell(rockHi, 14, 9, 6, 2.6);
  // magma veins across the chest
  a.ln(magma, 8, 15, 13, 17, 2); a.ln(magmaHi, 9, 15, 12, 16, 1); a.ln(magma, 13, 17, 15, 22, 1); a.ln(magma, 21, 12, 24, 16, 2);
  a.ln(magma, 24, 16, 22, 21, 1); a.p(core, 13, 17); a.p(magmaHi, 17, 20); a.p(magma, 19, 11);
  // blazing core in the belly
  a.circ(rockDeep, 17, 17, 4); a.circ(magma, 17, 17, 3); a.circ(magmaHi, 17, 17, 1.8); a.p(core, 17, 16);
  // shoulders & arms of basalt
  a.ell(rockDeep, 5, 11, 5, 5); a.ell(rockDk, 5, 10, 4, 4); a.ell(rockHi, 4, 8, 2, 1.2);
  a.ell(rockDeep, 29, 11, 5, 5); a.ell(rockDk, 29, 10, 4, 4); a.ell(rockHi, 28, 8, 2, 1.2);
  a.r(rockDk, 1, 14, 6, 11); a.r(rock, 2, 14, 3, 9); a.r(rockDeep, 0, 24, 8, 4); a.r(rockDk, 1, 25, 6, 2); a.p(magma, 4, 27);
  a.r(rockDk, 27, 14, 6, 10); a.r(rock, 28, 14, 3, 8); a.r(rockDeep, 26, 23, 8, 4); a.r(rockDk, 27, 24, 6, 2); a.p(magmaHi, 30, 26);
  // head: craggy, half sunk in the shoulders
  a.ell(rockDk, 17, 8, 5, 4.4); a.ell(rock, 17, 7, 4, 3.4); a.r(rockHi, 15, 4, 3, 1);
  a.r(rockDeep, 13, 7, 9, 2); a.r(eye, 14, 7, 2, 1); a.r(eye, 18, 7, 2, 1); a.p(magma, 17, 10);
  // fiery trail & embers
  a.ln(flame, 4, 4, 1, 2, 1); a.p(flameHi, 3, 3); a.p(flame, 30, 3); a.p(flameHi, 32, 2); a.p(magmaHi, 8, 2);
  a.p(magma, 3, 30); a.p(flameHi, 31, 30);
}

// 46×46 — Astra, Mother of the Eclipse (蚀星之母·阿丝特拉)
function drawBoss12(a: Art): void {
  const night = '#1a1636', nightHi = '#3a3270', nightDk = '#0c0a1c', violet = '#6a4ac0', violetHi = '#b8a0ff', violetDk = '#3a2880', star = '#e8e0ff', starHi = '#ffffff', gold2 = '#ffe066', ember = '#ff9a3a', emberHi = '#ffe9a0', skin3 = '#d8d0f0', rim = '#ffb8f0';
  // the eclipse disc behind her: a black sun with a corona of stars
  a.circ(violetDk, 23, 16, 15); a.circ(violet, 23, 16, 14); a.circ(nightHi, 23, 16, 12);
  a.circ(night, 23, 16, 11); a.circ(nightDk, 23, 16, 9);
  // corona rays
  for (let i = 0; i < 12; i++) { const t = (i / 12) * Math.PI * 2; const x = Math.round(23 + Math.cos(t) * 16), y = Math.round(16 + Math.sin(t) * 16); a.p(i % 3 === 0 ? gold2 : violetHi, x, y); }
  a.p(starHi, 23, 1); a.p(star, 40, 10); a.p(starHi, 41, 22); a.p(star, 6, 24); a.p(emberHi, 5, 8); a.p(starHi, 7, 6);
  // trailing starfield gown
  for (let y = 24; y <= 43; y++) { const hw = 6 + Math.floor((y - 24) * 0.55); a.r(nightDk, 23 - hw, y, hw * 2 + 1, 1); }
  a.r(night, 15, 26, 16, 16); a.r(nightHi, 16, 26, 4, 10); a.r(violetDk, 31, 28, 4, 14);
  // gown strata of stars
  for (const [x, y] of [[14, 30], [22, 34], [30, 31], [18, 38], [28, 39], [23, 42], [33, 36], [12, 36]]) a.p(star, x, y);
  a.ln(violet, 13, 35, 29, 38, 1); a.ln(violet, 16, 41, 34, 40, 1); a.p(starHi, 21, 30);
  // hem of embers
  for (let x = 8; x <= 38; x += 4) { a.p(ember, x, 44); a.p(emberHi, x + 1, 44); }
  // arms: four, reaching forward — one cradles a small flame
  a.r(night, 8, 22, 4, 10); a.r(nightHi, 9, 22, 2, 8); a.r(skin3, 8, 31, 3, 3);
  a.r(night, 34, 22, 4, 10); a.r(nightHi, 35, 22, 2, 8); a.r(skin3, 36, 31, 3, 3);
  // upper hands cupping an ember
  a.r(violet, 14, 22, 4, 8); a.r(violetHi, 15, 22, 2, 6); a.r(skin3, 16, 29, 3, 2);
  a.r(violet, 28, 22, 4, 8); a.r(violetHi, 29, 22, 2, 6); a.r(skin3, 27, 29, 3, 2);
  a.circ(ember, 23, 30, 2.6); a.circ(emberHi, 23, 30, 1.4); a.p('#ffffff', 23, 29); a.p(ember, 21, 27); a.p(emberHi, 25, 27);
  // collar of night & stars
  a.ell(night, 23, 23, 8, 3); a.ell(violetDk, 23, 23, 6, 2); a.p(star, 19, 23); a.p(starHi, 25, 22); a.p(gold2, 23, 24);
  // head: serene, crowned by a thin crescent of pale hair
  a.ell(violetDk, 23, 12, 6, 6); a.ell(night, 23, 12, 5, 5);
  a.ell(skin3, 23, 12, 3.2, 3.6); a.r(night, 20, 12, 3, 2); a.r(night, 24, 12, 3, 2);
  a.r(rim, 21, 12, 1, 1); a.r(rim, 25, 12, 1, 1); a.p(rim, 23, 15);
  // crown of three stars + crescent
  a.ln(gold2, 16, 8, 19, 5, 1); a.p(starHi, 19, 4); a.p(gold2, 23, 3); a.p(starHi, 23, 2); a.ln(gold2, 30, 8, 27, 5, 1); a.p(starHi, 27, 4);
  a.p(emberHi, 23, 7);
}

// ============================================== V1.5 远火篇 heroes ==========
// 26×30 — Mira, the Tidesong Priestess (弥拉·潮歌祭司)
function drawMira(a: Art): void {
  const robe = '#2a7a8a', robeHi = '#5fc8d0', robeDk = '#164a5a', cream = '#e8f4f0', creamDk = '#a8c8c4', shell = '#f2c84b', shellHi = '#fff2c4', hair = '#1f5f7a', hairHi = '#5fb8c8', skin2 = '#f6d8b8', skinDk = '#d0a888', orb = '#8fe3e0', orbHi = '#ffffff', pearl = '#fff8f0';
  // back veil like a tide
  a.r(robeDk, 5, 13, 3, 12); a.r(robeDk, 18, 14, 3, 11); a.p(robeHi, 5, 14); a.p(robeHi, 18, 15);
  // flowing sea-green hair behind
  a.r(hair, 6, 6, 4, 10); a.r(hair, 5, 12, 3, 6); a.r(hairHi, 7, 7, 1, 6); a.p(hair, 4, 18); a.p(hairHi, 6, 17);
  // long robe flaring, with wave hem
  for (let y = 13; y <= 28; y++) { const hw = 4 + Math.floor((y - 13) * 0.34); a.r(robe, 12 - hw, y, hw * 2 + 1, 1); }
  a.r(robeHi, 9, 14, 2, 11); a.r(robeDk, 15, 15, 2, 11);
  // cream stole & sash
  a.r(cream, 10, 13, 4, 12); a.r(creamDk, 13, 13, 1, 12); a.r(shell, 9, 20, 7, 1); a.p(shellHi, 12, 20);
  for (let x = 5; x <= 19; x += 2) { a.r(x % 4 === 1 ? robeHi : cream, x, 27, 1, 1); a.p(robe, x, 28); }
  a.r(shell, 12, 24, 1, 3); a.p(shellHi, 12, 25);
  // shell brooch at the collar
  a.ell(shell, 12, 13, 1.8, 1.6); a.p(shellHi, 12, 12); a.p(cream, 12, 14);
  // head, serene face, closed eyes
  a.ell(skin2, 13, 8, 2.8, 2.8); a.r(skinHiC(skin2), 12, 6, 2, 1);
  a.r(hair, 9, 5, 7, 2); a.r(hairHi, 10, 5, 3, 1); a.r(hair, 9, 7, 3, 4); a.r(hair, 15, 7, 2, 3);
  a.p('#2a4a5a', 13, 8); a.p('#2a4a5a', 15, 8); a.p('#d88a8a', 16, 10); a.r(skinDk, 13, 11, 2, 1);
  // coral hairpin & pearl drops
  a.p('#ff8a7a', 9, 5); a.p('#ffb0a0', 10, 4); a.p(pearl, 8, 9); a.p(pearl, 8, 11);
  // left hand lifted, summoning a pearl of tide
  a.r(robeHi, 6, 15, 2, 3); a.r(skin2, 6, 18, 2, 2); a.p(orb, 5, 16); a.p(orbHi, 5, 15); a.p(orb, 4, 18);
  // conch staff in the right hand
  a.r('#c8b48a', 21, 6, 2, 22); a.r('#e8d8b0', 21, 6, 1, 20);
  a.ell(cream, 22, 5, 3.4, 3); a.ell(creamDk, 23, 6, 2, 1.6); a.ln(robeDk, 21, 4, 25, 3, 1); a.p(orbHi, 23, 4);
  a.circ(orb, 22, 5, 1.2); a.p(orbHi, 22, 4);
  a.r(skin2, 21, 19, 2, 2); a.p(pearl, 24, 10); a.p(orb, 24, 12); a.p(orbHi, 25, 8);
}
function skinHiC(_c: string): string { return '#ffe6cc'; }

// 26×30 — Kail, the Cloud-Falcon Rider (凯尔·云隼骑手)
function drawKail(a: Art): void {
  const leather = '#6a4a2c', leatherHi = '#9a7048', leatherDk = '#3a2616', scarf = '#ffe066', scarfHi = '#fff8c8', scarfDk = '#c89a2a', plate = '#c8d4e0', plateHi = '#f4faff', plateDk = '#6a7e94', skin2 = '#f0c898', blade = '#fff2c4', bladeHi = '#ffffff', feather = '#e8f4ff', featherDk = '#8ab0d0', boot = '#3a2c1c';
  // wind-swept scarf trailing left
  a.r(scarf, 2, 9, 8, 2); a.r(scarfHi, 4, 9, 5, 1); a.r(scarf, 1, 11, 6, 2); a.r(scarfDk, 3, 13, 4, 1); a.p(scarfHi, 1, 8); a.p(scarf, 6, 14);
  // short cape of falcon feathers
  a.ell(featherDk, 7, 16, 4, 6); a.ell(feather, 7, 15, 3, 4); a.r(featherDk, 5, 19, 2, 3); a.r(feather, 8, 17, 1, 3);
  // legs: light leather greaves & boots
  a.r(leatherDk, 8, 22, 4, 5); a.r(leather, 8, 22, 2, 4); a.r(boot, 7, 27, 5, 3); a.r(leatherDk, 14, 22, 4, 5); a.r(leather, 14, 22, 2, 4); a.r(boot, 14, 27, 5, 3);
  a.r(plate, 8, 23, 4, 1); a.r(plate, 14, 23, 4, 1);
  // light cuirass over tunic
  a.r(leather, 8, 13, 9, 9); a.r(leatherHi, 9, 13, 2, 6); a.r(leatherDk, 15, 14, 2, 7);
  a.r(plate, 9, 14, 7, 4); a.r(plateHi, 10, 14, 3, 2); a.r(plateDk, 15, 15, 1, 3);
  a.r(scarfDk, 8, 19, 9, 1); a.r(scarf, 12, 19, 2, 2); a.p(scarfHi, 12, 19);
  // shoulder guard: falcon wing pauldron
  a.ell(plateDk, 7, 14, 3, 3); a.ell(plate, 7, 13, 2, 2); a.ln(feather, 5, 12, 3, 9, 1); a.p(feather, 3, 8); a.p(featherDk, 4, 11);
  // head: tousled hair, goggles on brow, confident grin
  a.ell(skin2, 13, 8, 2.8, 2.8); a.r(skinHiC2(skin2), 12, 6, 2, 1);
  a.r('#5a3a22', 9, 5, 7, 2); a.r('#8a5e3a', 10, 4, 4, 1); a.p('#5a3a22', 8, 7); a.p('#5a3a22', 15, 4);
  a.r(plateDk, 10, 5, 3, 2); a.r(plate, 11, 5, 1, 1); a.r(plateDk, 13, 5, 2, 2); a.p(plateHi, 14, 6);
  a.p('#2a2018', 13, 8); a.p('#2a2018', 15, 8); a.r('#8a5a3a', 13, 10, 3, 1); a.p(scarfHi, 15, 10);
  // twin wind-blades: one high in the right hand, one reversed in the left
  a.ln(blade, 20, 15, 24, 4, 2); a.ln(bladeHi, 21, 13, 24, 5, 1); a.p(scarf, 19, 16); a.r(scarfDk, 18, 17, 3, 1);
  a.r(leatherDk, 18, 17, 2, 2); a.r(skin2, 18, 19, 2, 2);
  a.ln(blade, 5, 16, 2, 8, 2); a.ln(bladeHi, 4, 14, 2, 9, 1); a.p(scarf, 6, 17); a.r(scarfDk, 5, 18, 3, 1);
  a.r(leatherDk, 6, 18, 2, 2); a.r(skin2, 6, 20, 2, 2);
  // wind flecks
  a.p(scarfHi, 2, 20); a.p(scarf, 1, 22); a.p(blade, 23, 2); a.p(scarfHi, 22, 1);
}
function skinHiC2(_c: string): string { return '#ffe0c0'; }


// ================================================================== hero ====
// 26×30 canvas
function drawHero(a: Art): void {
  // crimson cape billowing behind
  a.ell(crimsonDk, 12, 20, 8, 9); a.r(crimson, 5, 13, 4, 13); a.r(crimson, 18, 14, 4, 12); a.r(crimsonDk, 21, 18, 2, 8);
  a.r(crimsonHi, 6, 14, 2, 8); a.r(crimsonDk, 7, 26, 10, 2); a.p(gold, 8, 27); a.p(gold, 12, 27); a.p(gold, 16, 27);
  // legs: greaves
  a.r(steelDk, 8, 23, 4, 6); a.r(steel, 8, 23, 2, 5); a.r(steelDeep, 7, 28, 5, 2); a.p(gold, 8, 28);
  a.r(steelDk, 14, 23, 4, 6); a.r(steel, 14, 23, 2, 5); a.r(steelDeep, 14, 28, 5, 2); a.p(gold, 15, 28);
  // tassets (crimson skirt with gold hem)
  a.r(crimsonDk, 8, 20, 10, 4); a.r(crimson, 9, 20, 8, 3); a.r(gold, 8, 23, 10, 1); a.p(goldHi, 12, 21); a.p(goldHi, 13, 21);
  // cuirass
  a.r(steel, 7, 11, 12, 10); a.r(steelHi, 8, 12, 3, 8); a.r(steelDk, 16, 12, 2, 9); a.r(steelDeep, 8, 20, 10, 1);
  a.r(gold, 8, 16, 10, 1); a.r(gold, 12, 11, 2, 10);
  // ember emblem (flame) on chest
  a.r(goldHi, 12, 13, 2, 2); a.r(ember, 11, 15, 3, 2); a.p(emberHot, 12, 13); a.p(fire, 11, 17); a.p(fire, 13, 17);
  // necklace gold
  a.p(goldHi, 10, 12); a.p(goldHi, 15, 12); a.p(gold, 12, 12); a.p(gold, 13, 12);
  // pauldrons
  a.ell(steelDk, 6, 12, 3.4, 3); a.ell(steel, 6, 11, 2.4, 2); a.r(steelHi, 4, 10, 2, 1); a.p(gold, 3, 12); a.r(gold, 4, 14, 4, 1);
  a.ell(steelDk, 20, 12, 3.4, 3); a.ell(steel, 20, 11, 2.4, 2); a.r(steelHi, 19, 10, 2, 1); a.p(gold, 22, 12); a.r(gold, 18, 14, 4, 1);
  // head / helm
  a.ell(steel, 13, 7, 4.2, 4.4); a.r(steelHi, 11, 4, 3, 2); a.r(steelDk, 16, 6, 1, 4);
  a.r(steelDeep, 9, 8, 8, 2); a.r('#fff2c4', 11, 8, 2, 1); a.r('#fff2c4', 14, 8, 2, 1);
  a.r(steelDk, 12, 10, 3, 1); a.r(gold, 12, 5, 2, 7); a.p(goldHi, 12, 5);
  // crimson plume sweeping back
  a.r(crimsonHi, 12, 2, 4, 2); a.r(crimson, 9, 2, 4, 2); a.r(crimson, 6, 3, 4, 2); a.r(crimsonDk, 4, 5, 3, 2); a.p(crimson, 3, 7);
  a.p(goldHi, 14, 3);
  // left arm + gauntlet
  a.r(steelDk, 5, 15, 2, 4); a.r(steel, 5, 15, 1, 4); a.r(leather, 4, 19, 3, 2);
  // right arm + greatsword planted upright
  a.r(steelDk, 19, 15, 2, 4); a.r(steel, 19, 15, 1, 4); a.r(leather, 19, 19, 3, 2); a.r(gold, 19, 19, 3, 1);
  // sword blade (flame-etched)
  a.r(ember, 21, 2, 1, 15); a.r(emberHi, 22, 3, 1, 13); a.r('#ffd76a', 22, 4, 1, 12); a.p(emberHot, 22, 8); a.p(emberHot, 22, 12);
  a.p(fire, 20, 5); a.p(fire, 23, 9); a.p(fire, 21, 14); a.p(ember, 23, 3); a.p(ember, 20, 1);
  a.r(gold, 19, 17, 5, 2); a.r(goldHi, 20, 17, 2, 1); a.r(leatherDk, 22, 19, 2, 3); a.p(goldHi, 23, 22); a.p(gold, 21, 23);
}

// 26×30 — Lyra, the Windwhisper Ranger (莱拉·风语游侠)
function drawLyra(a: Art): void {
  const cloak = '#3c7a4a', cloakDk = '#244e34', cloakHi = '#62a860', leaf = '#8fd06a', leafHi = '#c8f0a0';
  // cloak billowing behind
  a.ell(cloakDk, 9, 20, 6, 8); a.r(cloak, 4, 14, 4, 11); a.r(cloakDk, 3, 24, 5, 3); a.r(cloakHi, 5, 15, 1, 7); a.p(leaf, 7, 27);
  // quiver on back with leaf-fletched arrows
  a.r('#6a4a2c', 6, 9, 3, 8); a.r('#8a6238', 7, 9, 1, 7);
  a.r('#c9b48a', 6, 5, 1, 4); a.r('#c9b48a', 8, 4, 1, 5);
  a.p(leafHi, 5, 4); a.p(leaf, 6, 5); a.p(leaf, 8, 3); a.p(leafHi, 9, 4); a.p(leaf, 7, 6);
  // legs: dark leggings + leather boots
  a.r('#3a4a3c', 8, 23, 4, 5); a.r('#3a4a3c', 13, 23, 4, 5);
  a.r('#6a4a2c', 7, 27, 5, 3); a.r('#6a4a2c', 13, 27, 5, 3);
  a.r('#3a2a1a', 7, 29, 5, 1); a.r('#3a2a1a', 13, 29, 5, 1);
  // tunic: leaf green with cream trim
  a.r(cloak, 8, 13, 9, 9); a.r(cloakHi, 9, 14, 2, 7); a.r(cloakDk, 15, 14, 2, 8);
  a.r('#e8dcc0', 8, 17, 9, 1); a.r('#6a4a2c', 8, 21, 9, 2); a.r(gold, 12, 21, 2, 2); a.p(goldHi, 12, 21);
  // shoulder cape
  a.ell(cloakDk, 7, 14, 3, 2.4); a.ell(cloak, 7, 13, 2, 1.4); a.p(leafHi, 6, 13);
  // hood, face, braid
  a.ell(cloakDk, 12, 8, 4.4, 4.4); a.ell(cloak, 12, 7.4, 3.6, 3.6); a.ell(cloakHi, 10, 5, 2, 1.2);
  a.ell('#f2c9a0', 13, 9, 2.8, 2.6); a.r('#f2c9a0', 13, 11, 2, 1);
  a.r('#2a3a2a', 14, 9, 1, 1); a.r('#2a3a2a', 16, 9, 1, 1);
  a.r('#b8c86a', 10, 10, 2, 2); a.r('#b8c86a', 9, 12, 2, 3); a.r('#8fa04a', 9, 15, 1, 2); a.p(gold, 9, 17);
  // bow arm
  a.r(cloak, 17, 15, 2, 3); a.r('#f2c9a0', 18, 17, 2, 2);
  // longbow: curved yew arc + string
  a.ln('#8a6238', 21, 6, 24, 11, 1); a.ln('#8a6238', 24, 11, 24, 17, 1); a.ln('#b88a50', 24, 17, 21, 22, 1);
  a.ln('#c9b48a', 21, 6, 21, 22, 1);
  // nocked arrow with leaf fletching
  a.ln('#c9b48a', 17, 14, 24, 14, 1); a.p(leafHi, 24, 14); a.p(leafHi, 23, 13); a.p(leaf, 18, 13); a.p(leafHi, 18, 15);
}

// 26×30 — Sera, the Duskstar Mage (塞拉·暮星术士)
function drawSera(a: Art): void {
  const robe = '#4a3a7a', robeDk = '#2c2250', robeHi = '#7a68c0', star = '#bfe0ff', starHi = '#ffffff';
  // astral sigil ring behind the head
  ring(a, '#6a5ab0', 13, 6, 5.5, 1.6, 20);
  // cloak wings
  a.r(robeDk, 5, 13, 3, 11); a.r(robeDk, 18, 14, 3, 10);
  // robe flaring to the feet
  for (let y = 12; y <= 27; y++) { const hw = 4 + Math.floor((y - 12) * 0.36); a.r(robe, 12 - hw, y, hw * 2 + 1, 1); }
  a.r(robeHi, 9, 13, 2, 12); a.r(robeDk, 15, 14, 2, 12);
  // star motes on robe
  a.p(star, 9, 18); a.p(star, 14, 21); a.p(star, 11, 24); a.p(starHi, 15, 16);
  // hem trim + sash
  a.r(gold, 5, 25, 15, 1); a.r(goldDk, 6, 27, 13, 1);
  a.r('#d8b84a', 8, 16, 9, 1); a.p(starHi, 12, 16);
  // hood with crescent shadow
  a.ell(robeDk, 12, 8, 4.6, 4.4); a.ell(robe, 12, 7, 3.6, 3.4); a.ell(robeHi, 10, 5, 2, 1.2);
  a.ell('#1a1430', 12.5, 9, 2.6, 2.6); a.r(star, 12, 8, 1, 1); a.p(starHi, 13, 8);
  a.p(starHi, 15, 5); a.p(star, 16, 6);
  // silver hair strands
  a.r('#d8d4f0', 8, 10, 1, 4); a.r('#d8d4f0', 15, 10, 1, 3);
  // staff with twilight-star orb (right)
  a.r('#6a4a2c', 20, 6, 1, 22); a.r('#8a6238', 20, 6, 1, 5);
  a.circ('#2a2250', 21, 5, 3); a.circ(star, 21, 5, 2); a.p(starHi, 21, 4); a.p('#e8c84a', 22, 6);
  a.p(star, 19, 2); a.p(starHi, 24, 3); a.p(star, 24, 7);
  // left hand + spark
  a.r(robe, 6, 16, 2, 3); a.r('#e8d8f0', 6, 19, 2, 2); a.p(starHi, 5, 18); a.p(star, 4, 20);
}

// 26×30 — Livia, the Lantern Keeper (莉薇娅·守灯人)
function drawLivia(a: Art): void {
  const robe = '#f0e8d4', robeHi = '#fffaf0', robeDk = '#c8bca0', shawl = '#e8a040', shawlDk = '#a8641e', shawlHi = '#ffd27a';
  // back veil
  a.r(robeDk, 5, 12, 3, 12); a.r(robeDk, 18, 13, 3, 11);
  // robe
  for (let y = 12; y <= 28; y++) { const hw = 4 + Math.floor((y - 12) * 0.32); a.r(robe, 12 - hw, y, hw * 2 + 1, 1); }
  a.r(robeHi, 9, 13, 2, 12); a.r(robeDk, 15, 14, 2, 12);
  // shawl over the shoulders with gold band
  a.r(shawl, 7, 12, 11, 3); a.r(shawlHi, 8, 12, 5, 1); a.r(shawlDk, 7, 14, 11, 1); a.p(gold, 12, 13);
  // ember cross emblem + hem
  a.r(gold, 5, 24, 15, 1); a.r('#e8a040', 12, 17, 1, 4); a.r('#e8a040', 10, 18, 5, 1); a.p('#ffd76a', 12, 18);
  // hair + face
  a.ell('#8a4a2c', 12, 8, 4.2, 4); a.ell('#b86a3a', 12, 7, 3.4, 3.2);
  a.ell('#f6d0a8', 13, 9, 2.6, 2.4); a.r('#f6d0a8', 12, 11, 3, 1);
  a.r('#3a2a1a', 14, 9, 1, 1); a.r('#3a2a1a', 16, 9, 1, 1); a.p('#d88a7a', 15, 11);
  // headband + small flame mark
  a.r(gold, 8, 5, 9, 1); a.p('#ffd76a', 12, 4);
  // right arm holding the lantern staff
  a.r(robe, 17, 14, 2, 3); a.r('#f6d0a8', 18, 17, 2, 2);
  a.r('#6a4a2c', 22, 4, 1, 24); a.r('#8a6238', 22, 4, 1, 4);
  // lantern hanging from the staff hook
  a.p('#c9b48a', 21, 5); a.p('#c9b48a', 20, 6);
  a.r('#8a5a2a', 18, 7, 4, 1); a.r('#ffb040', 18, 8, 4, 4); a.r('#fff2c4', 19, 9, 2, 2); a.r('#ffd76a', 18, 12, 4, 1);
  a.p('#ffe08a', 17, 9); a.p('#ffe08a', 23, 10); a.p('#fff8e0', 20, 8); a.p('#ffd76a', 19, 13); a.p('#ffd76a', 21, 13);
}

// =============================================================== soldiers ====
// 22×24 canvas, feet around y = 22. cfg-driven so every upgrade / spec reads clearly.
interface TroopCfg {
  skin: string;
  armor: string;
  armorHi: string;
  armorDk: string;
  cloth: string;
  clothHi: string;
  clothDk: string;
  legs: string;
  boots: string;
  helm: 'cap' | 'kettle' | 'sallet' | 'full' | 'templar' | 'horned' | 'flame';
  weapon: 'spear' | 'sword' | 'halberd' | 'greatsword' | 'axes' | 'ember';
  shield: 'round' | 'kite' | 'tower' | 'holy' | 'none';
  plume?: string;
  glow?: string;
  bare?: boolean;
}

function drawTroop(a: Art, t: TroopCfg): void {
  const g = t.glow ?? gold;
  // legs
  a.r(t.legs, 7, 19, 3, 4); a.r(t.legs, 12, 19, 3, 4);
  a.r(t.boots, 6, 22, 4, 2); a.r(t.boots, 12, 22, 4, 2);
  // torso
  a.r(t.armor, 6, 12, 10, 7); a.r(t.armorHi, 7, 12, 3, 6); a.r(t.armorDk, 13, 13, 2, 6);
  if (!t.bare) {
    // cloth tabard / belt
    a.r(t.cloth, 9, 13, 4, 5); a.r(t.clothHi, 9, 13, 1, 4); a.r(t.clothDk, 12, 13, 1, 5);
    a.r(t.boots, 6, 18, 10, 2); a.r(g, 10, 18, 2, 1);
  } else {
    a.r(t.boots, 6, 18, 10, 2); a.r(g, 10, 18, 2, 1); a.r(t.armorDk, 7, 13, 1, 3); a.r(t.armorDk, 14, 13, 1, 3);
  }
  // pauldrons
  a.ell(t.armorDk, 5, 12, 2.6, 2.2); a.ell(t.armor, 5, 11, 1.6, 1.2);
  a.ell(t.armorDk, 17, 12, 2.6, 2.2); a.ell(t.armor, 17, 11, 1.6, 1.2);
  // head
  a.ell(t.skin, 11, 8, 3.4, 3.2); a.r(t.skin, 9, 10, 5, 1);
  if (t.helm === 'cap') {
    a.r(t.clothDk, 8, 4, 7, 3); a.r(t.cloth, 9, 4, 4, 1); a.r(t.clothDk, 7, 6, 9, 1);
    a.p(INK, 10, 8); a.p(INK, 13, 8);
  } else if (t.helm === 'kettle') {
    a.r(t.armorDk, 8, 4, 7, 3); a.r(t.armor, 9, 4, 4, 1); a.r(t.armorDk, 7, 7, 9, 1); a.r(t.armorHi, 8, 6, 6, 1);
    a.p(INK, 10, 8); a.p(INK, 13, 8);
  } else if (t.helm === 'sallet') {
    a.ell(t.armorDk, 11, 6, 3.8, 3.2); a.r(t.armor, 9, 4, 3, 2); a.r(t.armorDk, 8, 8, 7, 2);
    a.r(INK, 9, 8, 6, 1); a.p('#ffe08a', 10, 8); a.p('#ffe08a', 13, 8);
  } else if (t.helm === 'full') {
    a.ell(t.armor, 11, 7, 4, 3.8); a.r(t.armorHi, 9, 4, 3, 2);
    a.r(t.armorDk, 8, 8, 7, 2); a.r('#ffe08a', 9, 8, 1, 1); a.r('#ffe08a', 13, 8, 1, 1);
    a.r(t.armorDk, 10, 10, 3, 1);
  } else if (t.helm === 'templar') {
    a.ell(white, 11, 7, 4, 3.8); a.r('#d8d0bc', 12, 8, 2, 2); a.r(gold, 10, 4, 2, 5);
    a.r('#6a5a3a', 9, 8, 1, 1); a.r('#6a5a3a', 13, 8, 1, 1); a.r(gold, 9, 10, 5, 1);
  } else if (t.helm === 'horned') {
    a.ell(t.armorDk, 11, 7, 3.8, 3.4); a.r(t.armor, 9, 5, 3, 1);
    a.ln('#efe4c8', 8, 6, 5, 3); a.ln('#efe4c8', 14, 6, 17, 3);
    a.r(INK, 9, 8, 6, 1); a.p('#ffd76a', 10, 8); a.p('#ffd76a', 13, 8);
  } else {
    // flame helm
    a.ell(t.armor, 11, 7, 3.8, 3.6); a.r(t.armorHi, 9, 4, 3, 1);
    a.r('#fff2c4', 9, 8, 6, 2); a.r('#ffb040', 10, 8, 1, 2); a.r('#ffb040', 13, 8, 1, 2);
  }
  if (t.plume) {
    a.r(t.plume, 13, 2, 3, 2); a.r(t.plume, 15, 3, 2, 2); a.p(shadePlume(t.plume), 16, 5);
  }
  // shield (viewer's left)
  if (t.shield === 'round') {
    a.circ(t.armorDk, 4, 15, 3.4); a.circ(t.armor, 4, 15, 2.4); a.r(g, 3, 14, 2, 2);
  } else if (t.shield === 'kite') {
    a.r(t.armorDk, 1, 12, 5, 7); a.r(t.armor, 2, 13, 3, 5); a.p(g, 3, 15); a.p(g, 3, 16); a.r(t.armorDk, 2, 19, 3, 1);
  } else if (t.shield === 'tower') {
    a.r(t.armorDk, 1, 11, 5, 10); a.r(t.armor, 2, 12, 3, 8); a.r(t.cloth, 2, 14, 3, 3); a.r(g, 2, 15, 3, 1); a.r(t.armorHi, 2, 12, 1, 8);
  } else if (t.shield === 'holy') {
    a.r(gold, 1, 11, 6, 11); a.r(white, 2, 12, 4, 9); a.r(gold, 3, 13, 2, 7); a.r(gold, 2, 15, 4, 2); a.r(goldHi, 2, 12, 1, 1);
  }
  // weapon (viewer's right)
  const wh = t.weapon === 'ember' ? '#ffe08a' : steelHi;
  const wb = t.weapon === 'ember' ? ember : steel;
  if (t.weapon === 'spear') {
    a.r(wood, 16, 5, 1, 15); a.r(woodHi, 16, 5, 1, 2); a.p(steelHi, 16, 3); a.p(steel, 17, 4); a.p(steel, 16, 4); a.p(steel, 15, 4);
  } else if (t.weapon === 'sword') {
    a.ln(wb, 17, 7, 16, 16); a.ln(wh, 18, 8, 17, 16); a.r(goldDk, 15, 16, 4, 1); a.r(leatherDk, 16, 17, 1, 2);
  } else if (t.weapon === 'halberd') {
    a.r(wood, 17, 3, 1, 18); a.p(steelHi, 17, 1); a.p(steel, 17, 2); a.r(steelHi, 18, 4, 2, 3); a.p(steel, 18, 7); a.r(steel, 15, 4, 2, 2);
  } else if (t.weapon === 'greatsword') {
    a.ln(wb, 18, 4, 17, 15, 1); a.ln(wh, 19, 5, 18, 15, 1); a.r(gold, 15, 15, 5, 1); a.r(goldHi, 16, 15, 2, 1); a.r(leatherDk, 18, 16, 1, 3); a.p(gold, 18, 19);
  } else if (t.weapon === 'axes') {
    a.r(wood, 17, 8, 1, 10); a.r(steel, 16, 7, 4, 3); a.r(steelHi, 16, 7, 2, 1); a.r(steelDk, 19, 9, 1, 1);
    a.r(wood, 15, 10, 1, 8); a.r(steel, 12, 9, 3, 3); a.r(steelHi, 12, 9, 1, 1); a.r(steelDk, 12, 11, 3, 1);
  } else {
    // ember blade
    a.ln(wb, 18, 3, 17, 16, 2); a.ln(wh, 18, 4, 17, 15, 1); a.p(emberHot, 18, 5); a.p(emberHot, 17, 11);
    a.r(gold, 15, 16, 5, 1); a.r(leatherDk, 17, 17, 2, 3); a.p(goldHi, 17, 20);
    a.p(fire, 20, 5); a.p(fire, 16, 8); a.p(ember, 19, 12);
  }
  // sword hand / arm on weapon side
  a.r(t.skin, 16, 14, 2, 2);
}

function shadePlume(c: string): string {
  return c === '#f06a58' ? '#a02c2c' : c;
}

const TROOPS: Record<string, TroopCfg> = {
  militia: {
    skin, armor: '#c9a06a', armorHi: '#e6c48c', armorDk: '#8f6a3e', cloth: '#8a5a36', clothHi: '#b98052', clothDk: '#5a3820',
    legs: '#6a5238', boots: '#3a2a1c', helm: 'cap', weapon: 'spear', shield: 'round',
  },
  guard: {
    skin, armor: steelDk, armorHi: steel, armorDk: steelDeep, cloth: '#8a4a36', clothHi: '#b86a4a', clothDk: '#5c2e24',
    legs: '#5a4a3a', boots: '#2e2218', helm: 'kettle', weapon: 'sword', shield: 'kite',
  },
  veteran: {
    skin, armor: steel, armorHi: steelHi, armorDk: steelDk, cloth: '#3f5a9a', clothHi: '#7f9ee0', clothDk: '#263a68',
    legs: steelDk, boots: '#2c3444', helm: 'sallet', weapon: 'halberd', shield: 'kite', plume: '#e84a44',
  },
  champion: {
    skin, armor: steelHi, armorHi: '#fbfdff', armorDk: steelDk, cloth: '#34508c', clothHi: '#7f9ee0', clothDk: '#1f355e',
    legs: steelDk, boots: '#2c3444', helm: 'full', weapon: 'greatsword', shield: 'tower', plume: '#f06a58',
  },
  templar: {
    skin, armor: white, armorHi: '#ffffff', armorDk: '#bfb7a2', cloth: gold, clothHi: goldHi, clothDk: goldDk,
    legs: white, boots: '#8a7a52', helm: 'templar', weapon: 'greatsword', shield: 'holy',
  },
  berserker: {
    skin, armor: '#d99a6c', armorHi: '#f6c79c', armorDk: '#a86a44', cloth: '#8a2a24', clothHi: '#d85a44', clothDk: '#521612',
    legs: '#4a3524', boots: '#241812', helm: 'horned', weapon: 'axes', shield: 'none', plume: '#e84a44', bare: true,
  },
  guardian: {
    skin: '#ffe0a0', armor: '#ffcf6a', armorHi: '#fff4c8', armorDk: '#e08a2e', cloth: '#ffe9a0', clothHi: '#fff8e0', clothDk: '#f0a040',
    legs: '#d87a2e', boots: '#8a3a16', helm: 'flame', weapon: 'ember', shield: 'none', glow: '#ffe08a', plume: '#ff8a3a',
  },
};

export function troopSprite(kind: 'barracks' | 'guardian', level: number, spec: string | null): HTMLCanvasElement {
  const a = new Art(22, 24);
  let cfg: TroopCfg;
  if (kind === 'guardian') cfg = TROOPS.guardian;
  else if (spec === 'templar') cfg = TROOPS.templar;
  else if (spec === 'berserker') cfg = TROOPS.berserker;
  else cfg = level >= 4 ? TROOPS.champion : level >= 3 ? TROOPS.veteran : level >= 2 ? TROOPS.guard : TROOPS.militia;
  drawTroop(a, cfg);
  return a.finish();
}

// =========================================================== public API =====
const heroDrawers: Record<string, (a: Art) => void> = {
  arthur: drawHero,
  lyra: drawLyra,
  sera: drawSera,
  livia: drawLivia,
  mira: drawMira,
  kail: drawKail,
};

/** hero portrait / battlefield sprite; all four share the 26×30 canvas */
export function heroCanvas(id = 'arthur'): HTMLCanvasElement {
  const a = new Art(26, 30);
  (heroDrawers[id] ?? drawHero)(a);
  return a.finish();
}

const enemyDrawers: Record<string, (a: Art, frame: number) => void> = {
  goblin: (a) => drawGoblin(a),
  orc: (a) => drawOrc(a),
  shaman: (a) => drawShaman(a),
  healer: (a) => drawHealer(a),
  ogre: (a) => drawOgre(a),
  orc_armored: (a) => drawOrcArmored(a),
  axethrower: (a) => drawAxethrower(a),
  skeleton: (a) => drawSkeleton(a),
  cultist: (a) => drawCultist(a),
  bat: (a, f) => drawBat(a, f),
  wolfrider: (a) => drawWolfrider(a),
  drake: (a, f) => drawDrake(a, f),
  golem: (a) => drawGolem(a),
  boss1: (a) => drawBoss1(a),
  boss2: (a) => drawBoss2(a),
  boss3: (a) => drawBoss3(a),
  boss4: (a) => drawBoss4(a),
  // ---- V1.3: Crown & Conspiracy / Long Night ----
  oathbreaker: (a) => drawOathbreaker(a),
  inquisitor: (a) => drawInquisitor(a),
  chaplain: (a) => drawChaplain(a),
  eclipse: (a, f) => drawEclipse(a, f),
  duskblade: (a) => drawDuskblade(a),
  boss5: (a) => drawBoss5(a),
  boss6: (a) => drawBoss6(a),
  // ---- V1.5: The Far Flames ----
  drowned: (a) => drawDrowned(a),
  siren: (a, f) => drawSiren(a, f),
  crab: (a) => drawCrab(a),
  boss7: (a) => drawBoss7(a),
  sandguard: (a) => drawSandguard(a),
  scorpion: (a) => drawScorpion(a),
  duskpriest: (a) => drawDuskpriest(a),
  boss8: (a) => drawBoss8(a),
  icehusk: (a) => drawIcehusk(a),
  frostshade: (a, f) => drawFrostshade(a, f),
  mammoth: (a) => drawMammoth(a),
  boss9: (a) => drawBoss9(a),
  shardling: (a) => drawShardling(a),
  gemeye: (a, f) => drawGemeye(a, f),
  crystalwarden: (a) => drawCrystalwarden(a),
  boss10: (a) => drawBoss10(a),
  harpy: (a, f) => drawHarpy(a, f),
  cloudknight: (a) => drawCloudknight(a),
  stormcaller: (a) => drawStormcaller(a),
  boss11: (a) => drawBoss11(a),
  starling: (a, f) => drawStarling(a, f),
  voidpriest: (a) => drawVoidpriest(a),
  meteorite: (a) => drawMeteorite(a),
  boss12: (a) => drawBoss12(a),
};

const ENEMY_SIZE: Record<string, [number, number]> = {
  bat: [26, 20], wolfrider: [30, 24], drake: [30, 26], golem: [28, 28],
  boss1: [36, 36], boss2: [36, 36], boss3: [36, 36], boss4: [40, 40],
  oathbreaker: [28, 28], eclipse: [26, 20], boss5: [40, 40], boss6: [44, 44],
  // ---- V1.5: The Far Flames (kept compact, bosses capped at 46px) ----
  siren: [26, 22], crab: [26, 22], boss7: [42, 42],
  scorpion: [28, 22], duskpriest: [24, 26], boss8: [42, 42],
  frostshade: [26, 20], mammoth: [34, 28], boss9: [44, 44],
  shardling: [18, 16], gemeye: [24, 22], crystalwarden: [28, 28], boss10: [42, 42],
  harpy: [26, 22], cloudknight: [28, 28], stormcaller: [24, 26], boss11: [44, 44],
  starling: [20, 18], voidpriest: [26, 28], meteorite: [34, 34], boss12: [46, 46],
};

export function buildEnemySprite(id: string, frame = 0): HTMLCanvasElement {
  const [w, h] = ENEMY_SIZE[id] ?? [24, 24];
  const a = new Art(w, h);
  const fn = enemyDrawers[id];
  if (fn) fn(a, frame & 1);
  else drawGoblin(a);
  return a.finish();
}
