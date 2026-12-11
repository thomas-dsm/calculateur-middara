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

test('quatre catégories, une par fichier de cartes', () => {
  assert.deepEqual(F.CATS.map((c) => c[0]), ['ic', 'as', 'co', 'hd']);
});
