// Tests du glossaire (glossary.js) : node --test
const test = require('node:test');
const assert = require('node:assert/strict');
const G = require('./glossary.js');

const find = (k) => G.ENTRIES.find((e) => e.k === k);

test('chaque entrée a un mot-clé, un nom français, une catégorie connue, une page et un texte', () => {
  const cats = new Set(G.CATS.map((c) => c[0]));
  for (const e of G.ENTRIES) {
    assert.ok(e.k && e.fr && e.txt, e.k);
    assert.ok(cats.has(e.cat), e.k + ' : catégorie ' + e.cat);
    if (e.src) assert.ok(G.SRC[e.src] && Number.isInteger(e.p) && e.p >= 1 && e.p <= 100, e.k + ' : ' + e.src + ' p. ' + e.p);
    else assert.ok(Number.isInteger(e.p) && e.p >= 20 && e.p <= 95, e.k + ' : page ' + e.p);
  }
  assert.equal(new Set(G.ENTRIES.map((e) => e.k)).size, G.ENTRIES.length, 'pas de doublon');
});

test('les mots-clés demandés et ceux des cartes sont présents', () => {
  for (const k of ['SWARM', 'ARCANE', 'NIMBLE', 'HULKING', 'ELUSIVE', 'COUNTER', 'CRUSH', 'INCORPOREAL', 'PROTECTION', 'FINESSE : (DIE)', 'RESISTANCE : (TYPE)', 'INTELLIGENT', 'Courage', 'Barrier', 'Vow', 'EXHAUST'])
    assert.ok(find(k), k);
});

test('les règles de calcul suivent le livre V1.2', () => {
  assert.match(find('RESISTANCE : (TYPE)').txt, /arrondi au-dessus/);
  assert.equal(find('RESISTANCE : (TYPE)').p, 93);
  assert.match(find('ARCANE').txt, /\{shield\}, \{book\} et \{burst\}/);
  assert.match(find('Barrier').txt, /\+1 Armure/);
  assert.match(find('SWARM').txt, /dernier de son groupe/);
});

test('mots-clés des extensions The Pit Boss et The Cave Sickle Queen, avec leur livre de primes', () => {
  for (const k of ['Sedate', 'Miasma', 'CARRY (X)', 'MIMICRY', 'Itlum Shard', 'Ladder', 'Miasma Geyser', 'Itlum Deposit', 'AUGMENTED TERRAIN'])
    assert.equal(find(k) && find(k).src, 'pb', k);
  for (const k of ['Latched · LATCH', 'Sickle Egg', 'Bug Creep', 'ALTERNATE (X)'])
    assert.equal(find(k) && find(k).src, 'csq', k);
  assert.match(find('Sedate').txt, /moitié/);
  assert.equal(find('Sedate').p, 49);
  assert.match(find('Bug Creep').txt, /\+1 en Défense/);
  assert.ok(G.SRC.pb && G.SRC.csq);
  // La recherche par nom d'extension retrouve ses mots-clés.
  assert.ok(G.filter(G.ENTRIES, 'pit boss', 'all').some((e) => e.k === 'Sedate'));
  assert.ok(G.filter(G.ENTRIES, 'sickle queen', 'all').every((e) => e.src === 'csq' || /sickle queen/i.test(e.txt)));
  assert.equal(G.filter(G.ENTRIES, 'sedate', 'all')[0].k, 'Sedate');
});

test('recherche sans accents ni majuscules, mot-clé avant définition', () => {
  const r = G.filter(G.ENTRIES, 'resistance', 'all');
  assert.equal(r[0].k, 'RESISTANCE : (TYPE)');
  assert.ok(r.some((e) => e.k === 'Wilt'), 'Wilt cite les Résistances');
  assert.equal(G.filter(G.ENTRIES, 'essaim', 'all')[0].k, 'SWARM');
  assert.equal(G.filter(G.ENTRIES, 'armor piercing', 'all')[0].k, '+(X) ARMOR PIERCING');
  assert.deepEqual(G.filter(G.ENTRIES, 'zzzz', 'all'), []);
});

test('filtre par catégorie et tri alphabétique sans le préfixe +(X)', () => {
  const eff = G.filter(G.ENTRIES, '', 'eff');
  assert.ok(eff.length > 5 && eff.every((e) => e.cat === 'eff'));
  const tags = G.filter(G.ENTRIES, '', 'tag').map((e) => e.k);
  assert.equal(tags[0], 'ARCANE');
  assert.ok(tags.indexOf('+(X) ARMOR PIERCING') < tags.indexOf('ASSEMBLAGE · CRUOR · MARTIAL · SANCTUS · SUBTERFUGE'));
  assert.equal(G.filter(G.ENTRIES, '', 'all').length, G.ENTRIES.length);
});

test('terrains du livre de base et mots-clés des nouvelles cartes (Hungry Tide, Shadow Harbinger)', () => {
  for (const k of ['Hindering Terrain', 'Dangerous Terrain', 'Obstructing Terrain', 'Water Terrain', 'Muck Terrain']) assert.equal(find(k).p, 21, k);
  for (const k of ['Jump Check', 'Spell-Like Ability', 'RE-EQUIP', 'Break Attack', 'UNIQUE']) assert.ok(find(k) && !find(k).src, k);
  for (const k of ['Underwater Terrain', 'BRIGHT', 'SWIMSUIT', 'Burn', 'Bleed', 'MINION']) assert.equal(find(k).src, 'ht', k);
  assert.equal(find('Unaware').src, 'sh');
  assert.match(find('Hindering Terrain').txt, /2 points de Mouvement/);
  assert.ok(G.SRC.ht && G.SRC.sh);
});
