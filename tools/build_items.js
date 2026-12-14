// data.txt (relevé des cartes) → items.js (catalogue) + copie des images retenues.
const fs = require('fs'), path = require('path');
const [, , DATA, CARDS, OUTJS, OUTIMG] = process.argv;
const DIE = { w: 'white', p: 'purple', t: 'teal', g: 'green', b: 'blue', o: 'orange', r: 'red', k: 'black', y: 'grey' };
const SYM = { S: 'shield', B: 'burst', K: 'book' };
const SET = { mundane: ['mundane', 0], common: ['common', 0], uncommon: ['uncommon', 0], 'unique-mundane': ['mundane', 1], 'unique-common': ['common', 1], 'unique-uncommon': ['uncommon', 1], upgrade: ['', 0],
  // V1.2 (tools/extract12.py) : accessoires sans rang, Rare, butin de monstres, objets cachés d'histoire, familiers.
  accessory: ['', 0, 'norank'], rare: ['rare', 0], loot: ['', 0, 'loot'], hidden: ['', 0, 'story'], familiar: ['', 0],
  // Promo KS 10 pack Resin Kits (Cross Promotion Pack, cartes 27-44 / 068) : rang, Unique et source carte par carte.
  ksr: ['', 0],
  // Autres extensions et promos : rang, Unique et source carte par carte ; images en planches (tools/build_sheets.py).
  ks1: ['', 0], lup: ['', 0], ht: ['', 0], sh: ['', 0], tp: ['', 0], pb: ['', 0], csq: ['', 0] };
const SHEETS = ['ks1', 'lup', 'ht', 'sh', 'tp', 'pb', 'csq'];
const items = [];
for (const line of fs.readFileSync(DATA, 'utf8').split(/\r?\n/)) {
  if (!line.trim() || line.startsWith('#')) continue;
  const f = line.split(' | ').map((x) => x.trim());
  if (f[1].startsWith('dup:')) continue;
  if (f.length !== 12) throw new Error('bad line: ' + line);
  const [id, name, type, cost, hands, dice, armor, def, ap, tags, bar, text0] = f;
  const set = id.replace(/-\d+$/, '');
  let [tier, unique, src] = SET[set];
  let text = text0;
  const tag = (re) => { const m = text.match(re); if (m) text = text.replace(m[0], '').trim(); return m; };
  const t = tag(/\[TIER (\w+)\]\s*/); if (t) tier = t[1];
  const any = tag(/\[ANY\]\s*/);
  if (tag(/\[UNIQUE\]\s*/)) unique = 1;
  const sr = tag(/\[SRC (\w+)\]\s*/); if (sr) src = sr[1];
  // Extension d'origine (bounties) : csq = The Cave Sickle Queen, pb = The Pit Boss.
  const exp = tag(/\[EXP (\w+)\]\s*/);
  const hp = tag(/\[HP\+(\d+)\]\s*/), mv = tag(/\[MV([+-]\d+)\]\s*/), rg = tag(/\[RANGE (\d+)\]\s*/);
  // Barre de symboles : « 2S:+2P 1B:+1P » → coût et gain ; valeur par symbole pour le calculateur.
  const bars = [], sym = { shield: 0, burst: 0, book: 0 }, symRoll = { shield: 0, burst: 0, book: 0 };
  if (bar !== '-') for (const part of bar.match(/\d[SBK](?:\d[SBK])*:(?:[^:]+?)(?=\s\d[SBK](?:\d[SBK])*:|$)/g) || [bar]) {
    const m = part.match(/^((?:\d[SBK])+):(.*)$/);
    if (!m) { bars.push({ cost: {}, gain: part }); continue; }
    const cost = {}; for (const c of m[1].match(/\d[SBK]/g)) cost[SYM[c[1]]] = +c[0];
    const gain = m[2].trim().replace(/^\+(\d+)P$/, '+$1 PHYSICAL DMG').replace(/^\+(\d+)M$/, '+$1 MAGIC DMG');
    bars.push({ cost, gain });
    const ks = Object.keys(cost);
    if (ks.length === 1) {
      const k = ks[0], n = cost[k];
      let g = m[2].trim().match(/^\+(\d+)P$/); if (g) sym[k] = Math.max(sym[k], Math.round(+g[1] / n));
      g = m[2].trim().match(/^\+(\d+) ATK ROLL$/); if (g) symRoll[k] = Math.max(symRoll[k], Math.round(+g[1] / n));
    }
  }
  const it = { id, name, tier, unique: !!unique, type, cost: +cost, hands: +hands, dice: dice === '-' ? [] : dice.split(' ').map((c) => DIE[c]),
    armor: +armor, def: +def, hp: hp ? +hp[1] : 0, mov: mv ? +mv[1] : 0, range: rg ? +rg[1] : 0, ap: +ap, tags: tags === '-' ? '' : tags,
    bars, sym, symRoll, text, img: 'cards/' + id + '.jpg' };
  if (src) it.src = src;
  if (exp) it.exp = exp[1];
  // Type d'attaque (icônes p. 89) : arc + nombre = distance, dague = mêlée, « * » = prend le type de l'arme associée.
  if (type === 'weapon') it.atk = it.range ? 'ranged' : any ? 'any' : 'melee';
  // Améliorations des dés de Conviction et d'incantation (p. 33).
  let m = text.match(/Conviction Upgrade: (\w+)/); if (m) it.convUp = m[1].toLowerCase();
  m = text.match(/Casting Upgrade: (\w+)/); if (m) it.castUp = m[1].toLowerCase();
  // Passifs qui donnent une stat permanente, avec leur condition.
  const pass = [];
  m = text.match(/If you do not have the HEAVY [Tt]ag, Gain \+(\d+) Armor/); if (m) pass.push({ armor: +m[1], if: 'noheavy' });
  m = text.match(/If your equipped Weapons do not provide an Armor Value, (?:this Armor )?Gains? \+(\d+) Armor/); if (m) pass.push({ armor: +m[1], if: 'noweaponarmor' });
  m = text.match(/COMBO: ([A-Z ,]+?) — Gain \+(\d+) Armor and HEAVY/); if (m) pass.push({ armor: +m[2], if: 'combo', tags: m[1].split(',').map((x) => x.trim()), heavy: true, once: name.replace(/ \(.*\)$/, '') && 'WARHAMMER' });
  if (/Gain \+X HP, where X equals the amount of Disciplines/.test(text)) pass.push({ hp: 'disc' });
  // Hair Beads of Ebon Rule : X = niveau de la discipline de plus haut niveau.
  if (/If you do not have the HEAVY tag, Gain \+X HP, where X is equal to your highest LVL Discipline/.test(text)) pass.push({ hp: 'lvl', if: 'noheavy' });
  // Infused Runestone : « COMBO: HEAVY — Gain +X HP. Where X equals twice the total number of HEAVY TAGS your equipped Items have ».
  if (/COMBO: HEAVY — Gain \+X HP\. Where X equals twice the total number of HEAVY TAGS/.test(text)) pass.push({ hp: 'heavy2' });
  m = text.match(/If your equipped Armor has the CLOTH Tag, Gain \+(\d+) Armor/); if (m) pass.push({ armor: +m[1], if: 'cloth' });
  // « The maximum amount of Consumables you can equip is reduced by 1 » (Minimalist Garb, Minimalist Quiver, Pushle).
  m = text.match(/The maximum amount of Consumables you can equip is reduced by (\d+)/); if (m) it.consMinus = +m[1];
  if (pass.length) it.pass = pass;
  if (type === 'upgrade') it.kind = tags.split(' ')[0].toLowerCase();
  if (it.dice.some((c) => !c)) throw new Error('bad dice ' + id);
  items.push(it);
  if (OUTIMG && !SHEETS.includes(set)) fs.copyFileSync(path.join(CARDS, id + '.jpg'), path.join(OUTIMG, id + '.jpg'));
}
// Planche : cards/x-<code>.jpg#<rang>-<nombre>, recadrée par index.html.
for (const code of SHEETS) { const g = items.filter((i) => i.id.replace(/-\d+$/, '') === code); g.forEach((i, k) => { i.img = 'cards/x-' + code + '.jpg#' + k + '-' + g.length; }); }
const js = '// Catalogue des cartes d\'objets de Middara (Acte 1, V1.2), relevé depuis les PDF de cartes.\n'
  + '// Rang : celui du PDF (Mundane, Common, Uncommon, Rare) ; les cartes Unique du PDF mixte sont classées par leurs dés et leur prix. Accessoires (src norank, catégorie « Sans rang »), Monster Loot, objets cachés et familiers : sans rang.\n'
  + '// Généré par tools/build_items.js : ne pas modifier à la main.\n'
  + '(function (root) {\n  const ITEMS = ' + JSON.stringify(items).replace(/</g, '\u003c').replace(/\},\{"id"/g, '},\n    {"id"') + ';\n'
  + '  if (typeof module !== \'undefined\' && module.exports) module.exports = ITEMS;\n  else root.MiddaraItems = ITEMS;\n})(this);\n';
fs.writeFileSync(OUTJS, js);
const by = {}; for (const i of items) { const k = i.type + '/' + (i.tier || '-') + (i.unique ? '*' : ''); by[k] = (by[k] || 0) + 1; }
console.log(items.length, 'items'); console.log(by);
