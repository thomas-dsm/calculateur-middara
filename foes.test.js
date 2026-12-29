// Tests du moteur des ennemis (foes.js) : node --test
const test = require('node:test');
const assert = require('node:assert/strict');
const F = require('./foes.js');

const sickle = { id: 'ic-01', cat: 'ic', name: 'Cave Sickle', hp: 6, def: 8, mov: 6, armor: 0, dice: 'pp', conv: 'wp', cast: '-', resist: '', immune: 'POISON' };

test('les dés en lettres deviennent des couleurs', () => {
  assert.deepEqual(F.parseDice('wpto'), ['white', 'purple', 'teal', 'orange']);
  assert.deepEqual(F.parseDice('gbrky'), ['green', 'blue', 'red', 'black', 'grey']);
  assert.deepEqual(F.parseDice('*-'), ['*']);
  assert.deepEqual(F.parseDice(''), []);
});

test('cible simple : Défense, Armure, Conviction, sans Résistance', () => {
  const t = F.target(sickle);
  assert.equal(t.defense, 8);
  assert.equal(t.armor, 0);
  assert.equal(t.resPhys, false);
  assert.equal(t.resMagic, false);
  assert.deepEqual(t.conv, ['white', 'purple']);
  assert.deepEqual(t.vary, []);
});

test('Résistance physique et magique (p. 93) cochées si elles sont sans condition', () => {
  assert.equal(F.target({ ...sickle, resist: 'PHYSICAL' }).resPhys, true);
  assert.equal(F.target({ ...sickle, resist: 'MAGIC' }).resMagic, true);
  const both = F.target({ ...sickle, resist: 'PHYSICAL+MAGIC' });
  assert.equal(both.resPhys && both.resMagic, true);
});

test('Résistance sous condition : rien coché, signalée', () => {
  const t = F.target({ ...sickle, resist: 'PHYSICAL+MAGIC (cond)' });
  assert.equal(t.resPhys, false);
  assert.equal(t.resMagic, false);
  assert.equal(t.resCond, true);
});

test('valeurs étoile (*) : reprises de l\'invocateur, laissées vides', () => {
  const t = F.target({ ...sickle, hp: '*', def: '*', armor: 0, conv: '**' });
  assert.equal(t.defense, null);
  assert.equal(t.armor, 0);
  assert.deepEqual(t.conv, []);
  assert.deepEqual(t.vary, ['Défense', 'Conviction']);
});

test('filtre par catégorie et recherche dans le nom, le type et les mots-clés', () => {
  const list = [sickle, { id: 'hd-02', cat: 'hd', name: 'The Warden', type: 'ELDRITCH', kw: '' }, { id: 'ic-05', cat: 'ic', name: 'Animate', type: 'ELDRITCH', kw: 'NIMBLE' }];
  assert.deepEqual(F.filter(list, 'ic', '').map((e) => e.id), ['ic-01', 'ic-05']);
  assert.deepEqual(F.filter(list, 'all', 'eldritch').map((e) => e.id), ['hd-02', 'ic-05']);
  assert.deepEqual(F.filter(list, 'ic', 'nimble').map((e) => e.id), ['ic-05']);
});

test('libellé court : nom, rang de butin, stats', () => {
  assert.equal(F.label({ ...sickle, loot: 'Mundane' }), 'Cave Sickle (Mundane) · Déf 8 · Arm 0');
  assert.equal(F.label({ ...sickle, loot: '', def: '*' }), 'Cave Sickle · Déf * · Arm 0');
});

test('cinq catégories, une par fichier de cartes', () => {
  assert.deepEqual(F.CATS.map((c) => c[0]), ['ic', 'as', 'co', 'hd', 'pb']);
});

test('niveaux de butin dans l\'ordre du jeu, « Any » et vide à la fin', () => {
  assert.deepEqual(F.LEVELS.map((l) => l[0]), ['Mundane', 'Common', 'Uncommon', 'Rare', 'Epic', 'Legendary', 'Any', '']);
  const list = [{ id: 'a', loot: 'Rare' }, { id: 'b', loot: 'Mundane' }, { id: 'c', loot: '' }, { id: 'd', loot: 'Mundane' }];
  assert.deepEqual(F.byLevel(list).map(([k, l]) => k + ':' + l.map((e) => e.id).join('')), ['Mundane:bd', 'Rare:a', ':c']);
  assert.deepEqual(F.filter(list, 'all', '', 'Mundane').map((e) => e.id), ['b', 'd']);
});

test('autres niveaux du même ennemi (même nom), du plus bas au plus haut', () => {
  const list = [{ id: 'x1', name: 'Cave Sickle', loot: 'Uncommon' }, { id: 'x2', name: 'Cave Sickle', loot: 'Mundane' }, { id: 'x3', name: 'Water Loa', loot: 'Mundane' }, { id: 'x4', name: 'Cave Sickle', loot: 'Common' }];
  assert.deepEqual(F.levels(list, list[0]).map((e) => e.id), ['x2', 'x4', 'x1']);
});

test('texte riche : dés entre crochets en carrés, gras **…**', () => {
  const r = F.rich('1 → [wk] ; **NIMBLE**', (c) => '<' + c + '>');
  assert.equal(r, '1 → <white><black> ; <b>NIMBLE</b>');
  assert.equal(F.rich('a < b', (c) => c), 'a &lt; b');
});

test('capacités de symboles lues sur la barre de la carte (S bouclier, K livre, B éclat)', () => {
  const a = F.symAbilities('K+S +1 PHYSICAL DMG ; B +2 PHYSICAL DMG');
  assert.deepEqual(a.map((x) => [x.cost, x.eff, x.v]), [[{ shield: 1, book: 1, burst: 0 }, 'phys', 1], [{ shield: 0, book: 0, burst: 1 }, 'phys', 2]]);
  assert.deepEqual(F.symAbilities('S(4) +8 PHYSICAL DMG')[0].cost, { shield: 4, book: 0, burst: 0 });
  assert.deepEqual(F.symAbilities('SS +3 PHYSICAL DMG')[0].cost, { shield: 2, book: 0, burst: 0 });
  assert.deepEqual(F.symAbilities('S K +2 PHYSICAL DMG')[0].cost, { shield: 1, book: 1, burst: 0 });
  assert.equal(F.symAbilities('K +1 TO THE ATK ROLL')[0].eff, 'roll');
  assert.equal(F.symAbilities('K +1 ARMOR PIERCING')[0].eff, 'pierce');
  assert.equal(F.symAbilities('B +3 MAGIC DMG')[0].eff, 'magic');
  // FU et symboles étoilés : rappel seulement, hors calcul.
  const fu = F.symAbilities('K(2) FU: HEAL 5');
  assert.equal(fu[0].eff, 'other');
  assert.deepEqual(fu[0].cost, { shield: 0, book: 2, burst: 0 });
  assert.equal(F.symAbilities('S* K* B*')[0].eff, 'other');
  assert.deepEqual(F.symAbilities(''), []);
});

// Seuils de dégâts d'une carte : Gatekeeper « If the Gatekeeper has 20 or more Damage, it Gains +3 » (icône Armure).
test('thresholds : Gatekeeper gagne +3 Armure à 20 dégâts', () => {
  const E = require('./enemies.js'), gk = E.find((e) => e.name === 'Gatekeeper');
  const t = F.thresholds(gk);
  assert.equal(t.length, 1);
  assert.equal(t[0].at, 20); assert.equal(t[0].armor, 3); assert.equal(t[0].name, 'Keys on Keys');
  assert.deepEqual(F.thresholds({ pass: [['X', 'Any time she is dealt **3** or more Damage from a single source, she Gains a Vow token.']] }), []);
});

test('NIMBLE repris de la carte : toujours actif, ou sous condition', () => {
  assert.equal(F.target({ ...sickle, kw: 'NIMBLE, FLIGHT' }).nimble, true);
  const c = F.target({ ...sickle, kw: 'ELUSIVE, NIMBLE (cond), EMPOWER (cond)' });
  assert.deepEqual([c.nimble, c.nimbleCond], [false, true]);
  assert.deepEqual([F.target(sickle).nimble, F.target(sickle).nimbleCond], [false, false]);
});

test('cartes The Pit Boss : 47 cartes, toutes complètes', () => {
  const E = require('./enemies.js').filter((e) => e.cat === 'pb');
  const { FACES } = require('./calc.js');
  assert.equal(E.length, 47);
  for (const e of E) {
    assert.ok(e.pass.length && e.pass.every((p) => p[0] && p[1]), e.id);
    for (const c of F.parseDice(e.dice + e.conv + e.cast)) assert.ok(c === '*' || FACES[c], e.id + ' ' + c);
    assert.ok(require('fs').existsSync(__dirname + '/' + e.img.split('#')[0]), e.img);
  }
  const b = E.find((e) => e.name === 'The Pit Boss');
  assert.deepEqual([b.hp, b.def, b.mov, b.armor, F.parseDice(b.dice), b.kw.includes('NIMBLE (cond)')], [300, 14, 8, 3, ['green', 'grey'], true]);
});
