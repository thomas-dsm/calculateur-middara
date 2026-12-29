const test = require('node:test');
const assert = require('node:assert');
const { computeAttack, computeSpell } = require('./calc.js');

test("Exemple de Remi (V1.2 p. 55) : 13 contre 9, +7, armure 3 → 8", () => {
  const r = computeAttack({ roll: 13, defense: 9, physBonus: 7, armor: 3 });
  assert.equal(r.hit, true);
  assert.equal(r.margin, 4);
  assert.equal(r.physical, 11);
  assert.equal(r.blocked, 3);
  assert.equal(r.final, 8);
  assert.equal(r.counter, false);
});

test("Exemple de Nightingale (V1.2 p. 45) : 13 contre 9, +3, perce-armure 2 annule l'armure 2 → 7", () => {
  const r = computeAttack({ roll: 13, defense: 9, physBonus: 3, armor: 2, pierce: 2 });
  assert.equal(r.armorEff, 0);
  assert.equal(r.final, 7);
});

test("Sort de Zeke (V1.2 p. 54) : Force 6 + dé 7 = 13, Conviction 7 → réussi", () => {
  assert.deepEqual(computeSpell({ force: 6, castDie: 7, conviction: 7 }), { power: 13, success: true, autoFail: false, selfDamage: 0 });
  assert.equal(computeSpell({ force: 6, castDie: 7, conviction: 13 }).success, false);
});

test("Perce-armure supérieur à l'armure : armure effective 0", () => {
  const r = computeAttack({ roll: 10, defense: 10, armor: 1, pierce: 3 });
  assert.equal(r.armorEff, 0);
  assert.equal(r.final, 0);
});

test("Résistance physique : dégâts physiques après armure divisés par 2, arrondi au-dessus (p. 93, p. 71)", () => {
  assert.equal(computeAttack({ roll: 15, defense: 10, resPhys: true }).final, 3);            // 5 → 3
  assert.equal(computeAttack({ roll: 14, defense: 10, resPhys: true }).final, 2);            // 4 → 2
  assert.equal(computeAttack({ roll: 11, defense: 10, resPhys: true }).final, 1);            // 1 → 1
  assert.equal(computeAttack({ roll: 15, defense: 10, armor: 2, resPhys: true }).final, 2);  // 5 − 2 = 3 → 2
  const z = computeAttack({ roll: 10, defense: 10, resPhys: true });
  assert.equal(z.final, 0); assert.equal(z.counter, true);
  assert.equal(computeAttack({ roll: 15, defense: 10, resMagic: true }).final, 5);           // mauvais type : rien
});

test("Jet égal à la défense : touché, écart 0", () => {
  const r = computeAttack({ roll: 9, defense: 9, physBonus: 1 });
  assert.equal(r.hit, true);
  assert.equal(r.margin, 0);
  assert.equal(r.final, 1);
});

test("Crâne sur le dé noir : raté malgré un gros jet", () => {
  const r = computeAttack({ roll: 20, defense: 5, skull: true, physBonus: 4 });
  assert.equal(r.hit, false);
  assert.equal(r.autoMiss, true);
  assert.equal(r.final, 0);
  assert.equal(r.counter, true);
});

test("Boucliers d'esquive ajoutés à la défense", () => {
  const r = computeAttack({ roll: 11, defense: 9, dodgeShields: 3 });
  assert.equal(r.def, 12);
  assert.equal(r.hit, false);
});

test("Dégâts magiques ignorent l'armure ; Résistance magique les divise par 2 ; irréductibles jamais réduits", () => {
  const r = computeAttack({ roll: 10, defense: 10, armor: 5, magic: 3 });
  assert.equal(r.blocked, 0);
  assert.equal(r.final, 3);
  assert.equal(computeAttack({ roll: 10, defense: 10, magic: 3, resMagic: true }).final, 2);
  const all = computeAttack({ roll: 15, defense: 10, magic: 3, irreducible: 4, resPhys: true, resMagic: true });
  assert.equal(all.final, 3 + 2 + 4);
  assert.equal(all.resist, 2 + 1);
});

test("Valeurs vides ou invalides traitées comme 0", () => {
  const r = computeAttack({ roll: '', defense: 'abc', armor: undefined });
  assert.equal(r.hit, true);
  assert.equal(r.final, 0);
  assert.deepEqual(computeSpell({}), { power: 0, success: false, autoFail: false, selfDamage: 0 });
});

const { FACES, readPool, symbolBonus } = require('./calc.js');

test("Faces des dés : dé blanc et dé violet conformes au tableau V1.2 p. 102", () => {
  assert.deepEqual(FACES.white.map(f => f.v), [2, 3, 4, 5, 6, 7]);
  assert.deepEqual(FACES.white[5], { v: 7, shield: 2, book: 1, burst: 1, skull: false });
  assert.deepEqual(FACES.purple.map(f => f.v), [1, 2, 3, 5, 6, 7]);
  assert.deepEqual(FACES.purple[4], { v: 6, shield: 1, book: 2, burst: 0, skull: false });
  assert.deepEqual(FACES.grey.map(f => f.v), [4, 5, 6, 8, 9, 10]);
  assert.equal(FACES.black[5].skull, true);
  assert.equal(Object.keys(FACES).length, 13); // 9 du livre V1.2 + Fire, Yellow, Sky, Brown (Actes 2 et 3)
});

test("Lecture du jet de Remi : blanc 6, blanc 7, noir 2 boucliers 2 livres", () => {
  const p = readPool([{ c: 'white', f: 4 }, { c: 'white', f: 5 }, { c: 'black', f: 0 }]);
  assert.deepEqual(p, { sum: 13, shield: 6, book: 4, burst: 1, skull: false });
});

test("Dé sans face choisie ignoré ; crâne détecté", () => {
  const p = readPool([{ c: 'orange', f: null }, { c: 'black', f: 5 }, { c: 'nope', f: 1 }]);
  assert.deepEqual(p, { sum: 0, shield: 0, book: 0, burst: 0, skull: true });
});

test("Valeur des symboles : vers les dégâts ou vers le jet", () => {
  const cfg = { shield: { val: 1, to: 'dmg' }, burst: { val: 2, to: 'roll' }, book: { val: 0, to: 'dmg' } };
  assert.deepEqual(symbolBonus({ shield: 6, book: 4, burst: 1 }, cfg), { dmg: 6, roll: 2 });
  assert.deepEqual(symbolBonus({ shield: 3 }, {}), { dmg: 0, roll: 0 });
});

const { castValue } = require('./calc.js');

test("Dé d'incantation : un seul dé compte, l'amélioration remplace le violet (V1.2 p. 33)", () => {
  assert.deepEqual(castValue([{ c: 'white', f: 5 }]), { best: 7, skull: false, books: 0, extra: 0 });
  // Deux dés non noirs : seul le premier compte, l'autre est signalé en trop.
  assert.deepEqual(castValue([{ c: 'purple', f: 0 }, { c: 'white', f: 5 }]), { best: 1, skull: false, books: 0, extra: 1 });
  assert.deepEqual(castValue([]), { best: 0, skull: false, books: 0, extra: 0 });
});

test("Sort Empower : chaque livre du dé noir ajoute +1 à la Force (V1.2 p. 52)", () => {
  const cv = castValue([{ c: 'purple', f: 3 }, { c: 'black', f: 1 }]); // violet 5, noir 1 bouclier + 3 livres
  assert.deepEqual(cv, { best: 5, skull: false, books: 3, extra: 0 });
  assert.equal(computeSpell({ force: 6, castDie: cv.best, books: cv.books, conviction: 0 }).power, 14);
});

test("Dé noir de renforcement sur un sort : crâne détecté, sans chiffre ni livre", () => {
  assert.deepEqual(castValue([{ c: 'purple', f: 3 }, { c: 'black', f: 5 }]), { best: 5, skull: true, books: 0, extra: 0 });
});

test("Sort de Zeke avec les dés : Force 6 + dé 7 contre Conviction blanc 3 + orange 4", () => {
  const conv = readPool([{ c: 'white', f: 1 }, { c: 'orange', f: 2 }]).sum;
  assert.equal(conv, 7);
  const r = computeSpell({ force: 6, castDie: castValue([{ c: 'white', f: 5 }]).best, conviction: conv });
  assert.equal(r.power, 13);
  assert.equal(r.success, true);
});

test("Crâne sur un sort : échec automatique, 3 dégâts irréductibles au lanceur (V1.2 p. 52)", () => {
  const r = computeSpell({ force: 6, castDie: 7, conviction: 0, skull: true });
  assert.equal(r.success, false);
  assert.equal(r.autoFail, true);
  assert.equal(r.selfDamage, 3);
});

const { DISCIPLINES, schoolLevels, disciplineMods, attackWithDisciplines, spellWithDisciplines } = require('./calc.js');

test("Liste des disciplines : 5 écoles et l'histoire, identifiants uniques", () => {
  const ids = DISCIPLINES.map(d => d.id);
  assert.equal(new Set(ids).size, ids.length);
  assert.deepEqual([...new Set(DISCIPLINES.map(d => d.school))].sort(), ['assemblage', 'cruor', 'martial', 'sanctus', 'story', 'subterfuge']);
  assert.ok(DISCIPLINES.length >= 100);
});

test("Niveau max par école calculé depuis les disciplines choisies", () => {
  assert.deepEqual(schoolLevels([{ id: 'hammer_helm' }, { id: 'dead_end' }, { id: 'gore_shot' }]).martial, 2);
});

test("Passif appliqué sans activation : Hammer Helm +1 dégât physique", () => {
  const r = attackWithDisciplines({ pool: [{ c: 'white', f: 4 }, { c: 'white', f: 5 }], defense: 10, armor: 2 }, [{ id: 'hammer_helm' }]);
  assert.equal(r.atk.final, 2); // écart 3 + 1 − armure 2
});

test("Exhaust seulement si activé : Trick Shot −1 au jet, +3 dégâts", () => {
  const base = { pool: [{ c: 'white', f: 4 }, { c: 'white', f: 5 }], defense: 10 };
  assert.equal(attackWithDisciplines(base, [{ id: 'trick_shot' }]).atk.final, 3);
  assert.equal(attackWithDisciplines(base, [{ id: 'trick_shot', on: true }]).atk.final, 2 + 3);
});

test("Precise Strike : +5 irréductibles si le jet dépasse la défense de 4", () => {
  const pool = [{ c: 'white', f: 5 }, { c: 'white', f: 5 }]; // 14
  assert.equal(attackWithDisciplines({ pool, defense: 10, armor: 9 }, [{ id: 'precise_strike', on: true }]).atk.final, 5);
  assert.equal(attackWithDisciplines({ pool, defense: 11, armor: 9 }, [{ id: 'precise_strike', on: true }]).atk.final, 0);
});

test("Kill the Messenger : le dé le plus bas passe à sa face la plus haute", () => {
  const r = attackWithDisciplines({ pool: [{ c: 'white', f: 0 }, { c: 'orange', f: 5 }], defense: 0 }, [{ id: 'kill_messenger', on: true }]);
  assert.equal(r.pool.sum, 7 + 8);
});

test("Dead End : +X boucliers, X = niveau Martial le plus haut", () => {
  const r = attackWithDisciplines({ pool: [], defense: 0 }, [{ id: 'dead_end', on: true }, { id: 'challenge_supreme' }]);
  assert.equal(r.pool.shield, 4);
});

test("Follow Through : +2 par PA (passif) et armure ignorée (exhaust)", () => {
  const r = attackWithDisciplines({ pool: [{ c: 'white', f: 1 }], defense: 3, armor: 5 }, [{ id: 'follow_through', on: true, amt: 2 }]);
  assert.equal(r.atk.final, 0 + 4);
});

test("Blade Distortion : l'esquive de la cible est ignorée", () => {
  const r = attackWithDisciplines({ pool: [{ c: 'white', f: 1 }], defense: 3, dodge: 3 }, [{ id: 'blade_distortion', on: true }]);
  assert.equal(r.atk.hit, true);
});

test("Gore Shot : Force 6, 2 dégâts magiques, +2× niv. Cruor en s'infligeant 2", () => {
  const sel = [{ id: 'gore_shot', on: true, amt: 1 }, { id: 'soul_steal' }];
  const r = spellWithDisciplines({ castPool: [{ c: 'white', f: 0 }], convPool: [{ c: 'purple', f: 0 }] }, sel);
  assert.equal(r.spell.power, 8);
  assert.equal(r.spell.success, true);
  assert.equal(r.damage, 2 + 4);
  assert.equal(r.selfDamage, 2);
});

test("Life Grasp : dégâts = écart avec la Conviction ratée, +6 en option", () => {
  const r = spellWithDisciplines({ castPool: [{ c: 'white', f: 0 }], convPool: [{ c: 'white', f: 1 }] }, [{ id: 'life_grasp', on: true, amt: 1 }]);
  assert.equal(r.spell.power, 14);
  assert.equal(r.damage, 11);
  assert.equal(r.selfDamage, 6);
});

test("Ineptitude : −3 au jet de Conviction de la cible ; sort raté = 0 dégât", () => {
  const r = spellWithDisciplines({ force: 5, castPool: [], convPool: [{ c: 'grey', f: 1 }], spellDmg: 4 }, [{ id: 'ineptitude', on: true }]);
  assert.equal(r.conviction, 2);
  assert.equal(r.spell.success, true);
  assert.equal(r.damage, 4);
  const r2 = spellWithDisciplines({ force: 1, castPool: [], convPool: [{ c: 'grey', f: 5 }], spellDmg: 4 }, []);
  assert.equal(r2.damage, 0);
});


test("Challenge Supreme : exhaust +1 au jet ; passif +1 par SP supplémentaire, 0 SP = +0", () => {
  const pool = [{ c: 'white', f: 1 }];
  assert.equal(attackWithDisciplines({ pool, defense: 0 }, [{ id: 'challenge_supreme' }]).atk.total, 3);
  assert.equal(attackWithDisciplines({ pool, defense: 0 }, [{ id: 'challenge_supreme', on: true }]).atk.total, 4);
  assert.equal(attackWithDisciplines({ pool, defense: 0 }, [{ id: 'challenge_supreme', on: true, amt: 2 }]).atk.total, 6);
  assert.equal(attackWithDisciplines({ pool, defense: 0 }, [{ id: 'challenge_supreme', amt: 2 }]).atk.total, 5);
});

test("Kill the Messenger puis Morbid Envy : X lit le dé après changement", () => {
  // Orange sur sa face basse (2) → face haute (8). Blanc 4. Jet 12, X = 8.
  const pool = [{ c: 'orange', f: 0 }, { c: 'white', f: 2 }];
  const r = attackWithDisciplines({ pool, defense: 0 }, [{ id: 'kill_messenger', on: true }, { id: 'morbid_envy', on: true }]);
  assert.equal(r.pool.sum, 12);
  assert.equal(r.atk.final, 12 + 8);
});

test("Kill the Messenger : rien si aucun dé n'est sur sa face la plus basse", () => {
  const pool = [{ c: 'white', f: 2 }, { c: 'orange', f: 3 }]; // 4 + 6
  const r = attackWithDisciplines({ pool, defense: 0 }, [{ id: 'kill_messenger', on: true }]);
  assert.equal(r.pool.sum, 10);
});

// ---------- Sanctus (texte des cartes, Acte 1) ----------
const castOk = { castPool: [{ c: 'white', f: 5 }], convPool: [] }; // Force 6 + 7 = 13, Conviction 0

test("Zealous Reprisal : dégâts = dés de combat − cases au-delà de l'adjacence", () => {
  const z = (on, amt, amt2) => spellWithDisciplines(castOk, [{ id: 'zealous_reprisal', on, amt, amt2 }]).damage;
  assert.equal(z(false, 9, 0), 0);          // choisie mais pas lancée
  assert.equal(z(true, 9, undefined), 9);   // compteur de distance par défaut : 0
  assert.equal(z(true, 9, 0), 9);           // cible adjacente
  assert.equal(z(true, 9, 3), 6);           // 3 cases au-delà : −3
  assert.equal(z(true, 2, 5), 0);           // jamais négatif
  assert.equal(z(true, 0, 0), 0);
});

test("Courage Stifle : 2× armure totale ; Fervor : armure totale", () => {
  assert.equal(spellWithDisciplines(castOk, [{ id: 'courage_stifle', on: true, amt: 0 }]).damage, 0);
  assert.equal(spellWithDisciplines(castOk, [{ id: 'courage_stifle', on: true, amt: 4 }]).damage, 8);
  assert.equal(spellWithDisciplines(castOk, [{ id: 'courage_stifle', amt: 4 }]).damage, 0);
  assert.equal(spellWithDisciplines(castOk, [{ id: 'fervor', on: true, amt: 4 }]).damage, 4);
});

test("Dimension Shift : dégâts = résultat d'un dé de combat ; sort résisté = 0", () => {
  assert.equal(spellWithDisciplines(castOk, [{ id: 'dimension_shift', on: true, amt: 6 }]).damage, 6);
  const fort = { castPool: [{ c: 'white', f: 0 }], convPool: [{ c: 'grey', f: 5 }] }; // Force 8, Conviction 10
  assert.equal(spellWithDisciplines(fort, [{ id: 'dimension_shift', on: true, amt: 6 }]).damage, 0);
});

test("Cartes Sanctus sans effet chiffré : pas d'onglet", () => {
  const sans = DISCIPLINES.filter(d => d.school === 'sanctus' && !d.tab).map(d => d.id).sort();
  assert.equal(sans.length, 18);
  assert.equal(DISCIPLINES.filter(d => d.school === 'sanctus').length, 22);
});

test("Détail par discipline : chaque carte garde sa part du jet, des dégâts et de la Force", () => {
  const m = disciplineMods([{ id: 'challenge_supreme', on: true, amt: 2 }, { id: 'trick_shot', on: true }, { id: 'hammer_helm' }], 'atk', { maxDie: 7 });
  assert.deepEqual(m.by.roll, [{ name: 'Challenge Supreme', v: 3 }, { name: 'Trick Shot', v: -1 }]);
  assert.deepEqual(m.by.phys, [{ name: 'Trick Shot', v: 3 }, { name: 'Hammer Helm', v: 1 }]);
  assert.equal(m.roll, 2); assert.equal(m.phys, 4);
  const s = disciplineMods([{ id: 'felled_afterlife', amt: 2 }], 'spl', {});
  assert.deepEqual(s.by.force, [{ name: 'Felled Afterlife', v: 1 }]);
  assert.deepEqual(disciplineMods([{ id: 'challenge_supreme', amt: 0 }], 'atk', {}).by.roll, []);
});

test("Disciplines appliquées : une carte n'apparaît qu'une fois (passif + exhaust)", () => {
  assert.deepEqual(disciplineMods([{ id: 'challenge_supreme', on: true, amt: 1 }], 'atk', {}).used, ['Challenge Supreme']);
});

test("Résistance magique sur un sort : dégâts divisés par 2, arrondi au-dessus", () => {
  const cast = { castPool: [{ c: 'white', f: 5 }], convPool: [] };
  assert.equal(spellWithDisciplines({ ...cast, spellDmg: 5 }, []).damage, 5);
  const r = spellWithDisciplines({ ...cast, spellDmg: 5, resMagic: true }, []);
  assert.equal(r.damage, 3); assert.equal(r.resisted, 2);
  assert.equal(spellWithDisciplines({ ...cast, resMagic: true }, [{ id: 'courage_stifle', on: true, amt: 3 }]).damage, 3); // 6 → 3
});

test("Precise Strike s'ajoute aux irréductibles saisis, sans être réduit par la Résistance", () => {
  const pool = [{ c: 'white', f: 5 }, { c: 'white', f: 5 }]; // 14
  const r = attackWithDisciplines({ pool, defense: 10, armor: 9, irr: 2, resPhys: true }, [{ id: 'precise_strike', on: true }]);
  assert.equal(r.atk.final, 5 + 2);
});

test("Master of the Vessel : +1 éclat et +1 dégât à chaque symbole qui fait des dégâts", () => {
  const cfg = { burst: { val: 2 }, shield: { val: 1, to: 'roll' }, book: { val: 0 } };
  const base = { pool: [], defense: 0, cfg };
  const off = attackWithDisciplines(base, [{ id: 'master_of_the_vessel' }]);
  assert.equal(off.atk.final, 0);
  const r = attackWithDisciplines(base, [{ id: 'master_of_the_vessel', on: true }]);
  assert.equal(r.pool.burst, 1);
  assert.equal(r.atk.final, 2 + 1); // éclat gagné : 2, +1 de la carte
  assert.deepEqual(r.m.by.phys, [{ name: 'Master of the Vessel', v: 1 }]);
  // Boucliers réglés en bonus au jet : ils ne prennent pas le +1.
  const r2 = attackWithDisciplines(base, [{ id: 'master_of_the_vessel', on: true }, { id: 'dead_end', on: true }]);
  assert.equal(r2.sb.roll, 4); // Dead End : 4 boucliers (niveau Martial 4) au jet, sans +1
  assert.deepEqual(r2.m.by.phys, [{ name: 'Master of the Vessel', v: 1 }]);
});

// ---------- Effets (livre V1.2 p. 95) ----------
const { EFFECTS } = require('./calc.js');
// Dés : blanc face 4 (6, 2 boucliers, 1 livre) + blanc face 5 (7, 2 boucliers, 1 livre, 1 éclat) = 13.
const W2 = [{ c: 'white', f: 4 }, { c: 'white', f: 5 }];

test("Effets : la liste couvre Darkness, Courage, Vow, Barrier, Wilt, Nemesis", () => {
  const ids = EFFECTS.map((e) => e.id);
  for (const id of ['darkness', 'courage', 'vow', 't_darkness', 'barrier', 'wilt', 'nemesis']) assert.ok(ids.includes(id), id);
});

test("Darkness sur l'attaquant (p. 95) : −1 au jet d'attaque", () => {
  const r = attackWithDisciplines({ pool: W2, defense: 13 }, [], ).atk;
  assert.equal(r.hit, true);
  const d = attackWithDisciplines({ pool: W2, defense: 13, fx: ['darkness'] }, []).atk;
  assert.equal(d.total, 12); assert.equal(d.hit, false);
});

test("Darkness sur la cible (p. 95) : elle ne peut pas esquiver", () => {
  const r = attackWithDisciplines({ pool: W2, defense: 10, dodge: 3, fx: ['t_darkness'] }, []);
  assert.equal(r.dodge, 0); assert.equal(r.atk.def, 10);
});

test("Courage (p. 95) : +1 bouclier et +1 livre à l'attaque", () => {
  const cfg = { shield: { val: 1, to: 'dmg' }, book: { val: 2, to: 'dmg' } };
  const r = attackWithDisciplines({ pool: W2, defense: 13, cfg, fx: ['courage'] }, []);
  assert.equal(r.pool.shield, 5); assert.equal(r.pool.book, 3);
  assert.equal(r.atk.final, 0 + 5 + 6);
});

test("Barrier (p. 95) : +1 Armure à la cible", () => {
  assert.equal(attackWithDisciplines({ pool: W2, defense: 10, armor: 2, fx: ['barrier'] }, []).atk.final, 3 - 3);
  assert.equal(attackWithDisciplines({ pool: W2, defense: 9, armor: 2, fx: ['barrier'] }, []).atk.final, 1);
});

test("Wilt (p. 95) : Résistances ignorées, sinon +2 dégâts irréductibles", () => {
  const a = attackWithDisciplines({ pool: W2, defense: 5, resPhys: true, fx: ['wilt'] }, []);
  assert.equal(a.atk.final, 8); assert.equal(a.atk.resist, 0);
  const b = attackWithDisciplines({ pool: W2, defense: 5, fx: ['wilt'] }, []);
  assert.equal(b.atk.final, 8 + 2);
  assert.equal(attackWithDisciplines({ pool: W2, defense: 20, fx: ['wilt'] }, []).atk.final, 0);
});

test("Nemesis et Vow (p. 95) : +2 dégâts d'un type déjà infligé, le plus utile", () => {
  // 5 physiques contre 9 d'armure, 1 magique : les +2 vont aux magiques.
  const r = attackWithDisciplines({ pool: W2, defense: 8, armor: 9, magic: 1, fx: ['nemesis'] }, []);
  assert.equal(r.atk.final, 3);
  assert.deepEqual(r.fx.find((e) => e.id === 'nemesis').type, 'magic');
  const v = attackWithDisciplines({ pool: W2, defense: 8, fx: ['nemesis', 'vow'] }, []);
  assert.equal(v.atk.final, 5 + 4);
  assert.equal(attackWithDisciplines({ pool: W2, defense: 20, fx: ['nemesis'] }, []).atk.final, 0);
});

test("Effets sur un sort : Wilt, Nemesis, Vow ; les autres sans effet", () => {
  const base = { force: 6, castPool: [{ c: 'white', f: 5 }], convPool: [{ c: 'white', f: 0 }], spellDmg: 3 };
  assert.equal(spellWithDisciplines({ ...base, resMagic: true, fx: ['wilt'] }, []).damage, 3);
  assert.equal(spellWithDisciplines({ ...base, fx: ['wilt'] }, []).damage, 3 + 2);
  assert.equal(spellWithDisciplines({ ...base, fx: ['nemesis', 'vow', 'barrier', 'darkness'] }, []).damage, 3 + 4);
  assert.equal(spellWithDisciplines({ ...base, spellDmg: 0, fx: ['nemesis', 'wilt'] }, []).damage, 0);
});

// Blot out the Sun (Subterfuge niv. 4, EXHAUST) : « After resolving this Attack, roll one of your equipped Combat Dice
// and deal X PHYSICAL DMG, where X is the number rolled, to your target and each adjacent figure ».
// Dégâts à part : l'armure de la cible les réduit à nouveau, sans le perce-armure de l'attaque ; ils arrivent même si l'attaque rate.
test("Blot out the Sun : X dégâts physiques à part, après l'attaque", () => {
  assert.equal(DISCIPLINES.filter(d => d.school === 'subterfuge').length, 22);
  const inp = { pool: [{ c: 'white', f: 4 }, { c: 'white', f: 5 }], defense: 10, armor: 2, pierce: 2 };
  // Choisie, non activée : rien.
  let r = attackWithDisciplines(inp, [{ id: 'blot_out_the_sun', amt: 6 }]);
  assert.equal(r.atk.final, 3); assert.equal(r.after, null);
  // Activée, X = 0 : +0.
  r = attackWithDisciplines(inp, [{ id: 'blot_out_the_sun', on: true, amt: 0 }]);
  assert.equal(r.after, null); assert.equal(r.total, 3);
  // Activée, X = 6 : 6 − armure 2 (perce-armure de l'attaque non repris) = 4, en plus des 3 de l'attaque.
  r = attackWithDisciplines(inp, [{ id: 'blot_out_the_sun', on: true, amt: 6 }]);
  assert.deepEqual([r.after.raw, r.after.blocked, r.after.final, r.total], [6, 2, 4, 7]);
  // Attaque ratée : les dégâts d'après l'attaque restent.
  r = attackWithDisciplines({ ...inp, defense: 30 }, [{ id: 'blot_out_the_sun', on: true, amt: 6 }]);
  assert.equal(r.atk.final, 0); assert.equal(r.total, 4);
  // Résistance physique : moitié, arrondi au-dessus (p. 93, p. 71).
  r = attackWithDisciplines({ ...inp, resPhys: true }, [{ id: 'blot_out_the_sun', on: true, amt: 7 }]);
  assert.equal(r.after.final, 3);
});

test("Poison et Condemn (p. 95, STATUS) : effets de début de tour, sans effet sur les dégâts de l'attaque ou du sort", () => {
  for (const id of ['poison', 'condemn']) {
    const e = EFFECTS.find((x) => x.id === id);
    assert.ok(e && e.status && e.on === 'target', id);
    assert.equal(attackWithDisciplines({ pool: W2, defense: 8, fx: [id] }, []).atk.final, 5);
    assert.equal(spellWithDisciplines({ force: 6, castPool: [{ c: 'white', f: 5 }], convPool: [{ c: 'white', f: 0 }], spellDmg: 3, fx: [id] }, []).damage, 3);
  }
});

test("Position (p. 21, 22, 43, 50) : terrain gênant −1, allié −1, plus haut +1, tenaille +1", () => {
  const { SITUATIONS } = require('./calc.js');
  assert.deepEqual(SITUATIONS.map((s) => [s.id, s.v]), [['hind', -1], ['ally', -1], ['high', 1], ['flank', 1]]);
  const base = { pool: W2, defense: 13 };
  assert.equal(attackWithDisciplines({ ...base, sit: ['hind'] }, []).atk.total, 12);
  // Terrain gênant et allié se cumulent : −2 au plus (p. 43).
  assert.equal(attackWithDisciplines({ ...base, sit: ['hind', 'ally'] }, []).atk.total, 11);
  const r = attackWithDisciplines({ ...base, sit: ['high', 'flank'], rollBonus: 1 }, []);
  assert.equal(r.atk.total, 16); assert.deepEqual(r.sit.map((s) => s.v), [1, 1]);
});

// ---------- Défense : un ennemi attaque le personnage ----------
const { enemyAttack } = require('./calc.js');
const AB = (shield, book, burst, eff, v) => ({ cost: { shield, book, burst }, eff, v });

test("Exemple de l'Animate contre Remi (V1.2 p. 61) : 8 contre Défense 7, 2 symboles → +1, armure 2 → 0", () => {
  // Blanc 6 (face 4 : 1 bouclier, 1 livre) + violet 2 (face 1) = 8 ; « spends the two Symbols to add +1 PHYSICAL DMG ».
  const R = enemyAttack({ pool: [{ c: 'white', f: 4 }, { c: 'purple', f: 1 }], abilities: [AB(1, 1, 0, 'phys', 1), AB(0, 0, 1, 'phys', 2)], defense: 7, armor: 2 });
  assert.equal(R.atk.total, 8);
  assert.equal(R.atk.hit, true);
  assert.equal(R.atk.physical, 2);
  assert.equal(R.atk.final, 0);
  assert.deepEqual(R.used.map((u) => u.times), [1]);
});

test('Intelligent : les symboles sont dépensés pour le plus de dégâts (p. 60), un symbole une seule fois', () => {
  // 2 boucliers, 1 éclat. S +1 PHYS, SS +3 PHYS : 2 boucliers → SS (+3) plutôt que 2 × S (+2).
  const R = enemyAttack({ pool: [{ c: 'blue', f: 4 }, { c: 'blue', f: 0 }], abilities: [AB(1, 0, 0, 'phys', 1), AB(2, 0, 0, 'phys', 3)], defense: 10, armor: 0 });
  // Bleu 9 (2 boucliers, 1 livre) + bleu 5 = 14 ; écart 4 ; + 3.
  assert.equal(R.atk.final, 7);
  assert.equal(R.sym.phys, 3);
});

test("Livre au jet quand il fait toucher : sans lui l'attaque rate", () => {
  // Blanc 4 (face 2 : 1 bouclier) ... on prend vert 7 (face 3 : 1 bouclier, 1 livre) contre Défense 8.
  const ab = [AB(0, 1, 0, 'roll', 1), AB(1, 0, 0, 'phys', 1)];
  const R = enemyAttack({ pool: [{ c: 'green', f: 3 }], abilities: ab, defense: 8, armor: 0 });
  assert.equal(R.atk.hit, true);
  assert.equal(R.atk.total, 8);
  assert.equal(R.atk.final, 1);
});

test('Esquive (p. 41, 52) : +1 Défense par bouclier du dé noir ; crâne : rien, même avec un bonus', () => {
  const pool = [{ c: 'white', f: 5 }]; // 7
  assert.equal(enemyAttack({ pool, defense: 6, dodge: 3 }).atk.hit, false); // 4 boucliers → Défense 10
  assert.equal(enemyAttack({ pool, defense: 6, dodge: 5, dodgeUp: 1 }).atk.def, 6); // crâne
  assert.equal(enemyAttack({ pool, defense: 6, dodge: 4, dodgeUp: 1 }).atk.def, 7); // 0 bouclier + 1 (amélioration d'esquive)
  // Darkness sur vous : « You may not DODGE ».
  assert.equal(enemyAttack({ pool, defense: 6, dodge: 3, fx: ['t_darkness'] }).atk.def, 6);
});

test("Réduction des dégâts physiques (ex. « Reduce PHYSICAL DMG dealt to you by 2 ») après l'armure, avant la Résistance", () => {
  // Rouge 9 (face 5) contre Défense 4 : 5 physiques, armure 1 → 4, réduction 2 → 2, Résistance → 1.
  const R = enemyAttack({ pool: [{ c: 'red', f: 5 }], abilities: [], defense: 4, armor: 1, reduce: 2, resPhys: true });
  assert.equal(R.atk.final, 1);
  assert.equal(R.atk.reduced, 2);
});

test('Dégâts magiques et perce-armure des symboles ; Barrier sur vous', () => {
  // Orange 8 (face 5 : 1 bouclier, 2 livres, 1 éclat) contre Défense 8 : écart 0.
  const ab = [AB(0, 1, 0, 'pierce', 1), AB(0, 0, 1, 'magic', 3), AB(1, 0, 0, 'phys', 1)];
  const R = enemyAttack({ pool: [{ c: 'orange', f: 5 }], abilities: ab, defense: 8, armor: 3, fx: ['barrier'] });
  // 1 physique, armure 3 + 1 − 2 = 2 → 0 ; 3 magiques.
  assert.equal(R.atk.final, 3);
  assert.equal(R.atk.armorEff, 2);
});

// Capacités des objets équipés (cartes) : inp.items, chacune nommée dans le détail (m.by).
test('objets : +1 dégât physique (COMBO SWORD) et éclat +2 au lieu de +1 (COMBO LONG SWORD)', () => {
  // Jet 13 (blancs 6 + 7) contre 10 : écart 3 ; 1 éclat ; armure 2.
  const base = { pool: W2, defense: 10, armor: 2, cfg: { burst: { val: 1, to: 'dmg' } } };
  assert.equal(attackWithDisciplines(base, []).atk.final, 3 + 1 - 2);
  const r = attackWithDisciplines({ ...base, items: [{ name: 'Long Sword', phys: 1 }, { name: 'Long Sword', sym: { burst: [1, 2, 'phys'] } }] }, []);
  assert.equal(r.atk.final, 3 + 1 + 2 - 2);
  assert.deepEqual(r.m.by.phys.map((e) => [e.name, e.v]), [['Long Sword', 1], ['Long Sword', 1]]);
});

test('objets : conditions tenaille, écart de plus de 2, Empower, sans réduction par l\'armure', () => {
  const base = { pool: W2, defense: 10, armor: 2 };
  assert.equal(attackWithDisciplines({ ...base, items: [{ name: 'Marbas Threads', phys: 2, when: 'flank' }] }, []).atk.final, 1);
  assert.equal(attackWithDisciplines({ ...base, sit: ['flank'], items: [{ name: 'Marbas Threads', phys: 2, when: 'flank' }] }, []).atk.final, 4 + 2 - 2);
  // Morbid Leather : écart 3 > 2 → +2.
  assert.equal(attackWithDisciplines({ ...base, items: [{ name: 'Morbid Leather', phys: 2, when: 'margin2' }] }, []).atk.final, 3);
  assert.equal(attackWithDisciplines({ ...base, defense: 11, items: [{ name: 'Morbid Leather', phys: 2, when: 'margin2' }] }, []).atk.final, 0);
  // Loche Smasher : +1 perce-armure si un dé noir est lancé.
  assert.equal(attackWithDisciplines({ ...base, items: [{ name: 'Loche Smasher', pierce: 1, when: 'empower' }] }, []).atk.final, 1);
  assert.equal(attackWithDisciplines({ ...base, pool: W2.concat({ c: 'black', f: 3 }), items: [{ name: 'Loche Smasher', pierce: 1, when: 'empower' }] }, []).atk.final, 2);
  // Barbed Arrows : +3 seulement si l'armure n'a rien réduit.
  assert.equal(attackWithDisciplines({ ...base, items: [{ name: 'Barbed Arrows', phys: 3, when: 'noblock' }] }, []).atk.final, 1);
  assert.equal(attackWithDisciplines({ ...base, armor: 0, items: [{ name: 'Barbed Arrows', phys: 3, when: 'noblock' }] }, []).atk.final, 6);
  // Dégâts magiques d'un objet (Runed Silver Musket) : ignorent l'armure.
  assert.equal(attackWithDisciplines({ ...base, items: [{ name: 'Runed Silver Musket', magic: 10 }] }, []).atk.final, 11);
});

test('objets : capacité de symbole en dégâts magiques (Otherworldly, 2 livres : +2) préférée si elle fait plus', () => {
  const base = { pool: W2, defense: 10, armor: 5, cfg: { book: { val: 1, to: 'dmg' } } };
  // 2 livres : +2 physiques bloqués par l'armure 5 ; +2 magiques passent.
  assert.equal(attackWithDisciplines(base, []).atk.final, 0);
  assert.equal(attackWithDisciplines({ ...base, items: [{ name: 'Otherworldly', sym: { book: [2, 2, 'magic'] } }] }, []).atk.final, 2);
});

test('Défense : objets du personnage (réduction, Résistance) appliqués', () => {
  const { enemyAttack } = require('./calc.js');
  const base = { pool: W2, defense: 10, armor: 0 };
  assert.equal(enemyAttack(base).atk.final, 3);
  const r = enemyAttack({ ...base, items: [{ name: 'Ancient Fullplate', reduce: 4 }] });
  assert.equal(r.atk.final, 0); assert.deepEqual(r.items.map((e) => e.name), ['Ancient Fullplate']);
  assert.equal(enemyAttack({ ...base, items: [{ name: 'Hardcore Core', resPhys: true }] }).atk.final, 2);
  // Too Many Belts : seulement si vous esquivez.
  assert.equal(enemyAttack({ ...base, items: [{ name: 'Too Many Belts', reduce: 2, when: 'dodge' }] }).atk.final, 3);
  assert.equal(enemyAttack({ ...base, dodge: 5, items: [{ name: 'Too Many Belts', reduce: 2, when: 'dodge' }] }).atk.final, 1);
});

test('objets : deux capacités sur le même symbole (deux Long Sword) : une seule compte', () => {
  const base = { pool: W2, defense: 10, armor: 2, cfg: { burst: { val: 1, to: 'dmg' } } };
  const two = [{ name: 'Long Sword', sym: { burst: [1, 2, 'phys'] } }, { name: 'Long Sword', sym: { burst: [1, 2, 'phys'] } }];
  const r = attackWithDisciplines({ ...base, items: two }, []);
  assert.equal(r.atk.final, 3 + 2 - 2);
  assert.equal(r.m.by.phys.length, 1);
  // La meilleure des deux (Elenian Edge +3) l'emporte, quel que soit l'ordre.
  const r2 = attackWithDisciplines({ ...base, items: [two[0], { name: 'Elenian Edge', sym: { burst: [1, 3, 'phys'] } }] }, []);
  assert.equal(r2.atk.final, 3 + 3 - 2);
  assert.deepEqual(r2.m.by.phys.map((e) => [e.name, e.v]), [['Elenian Edge', 2]]);
});

// Bâtons (Magic Staff, Inscribed Casting Rod, The Iridescent, Doomcaster) : « When determining the Force of a Spell,
// you may DISCARD any amount of Energy tokens from this card to add +1 to your roll » et « Before the target of one of
// your Spells makes a Conviction Check, in addition to the effect of the Spell, deal a WHITE die of MAGIC DMG ».
test('sort : jetons Energy du bâton (+1 Force) et dé de dégâts magiques infligé même si la cible résiste', () => {
  const base = { castPool: [{ c: 'white', f: 0 }], convPool: [{ c: 'white', f: 5 }], force: 4, spellDmg: 3 }; // Force 4 + 2 = 6, Conviction 7
  const r0 = spellWithDisciplines(base, []);
  assert.equal(r0.spell.success, false);
  const r = spellWithDisciplines({ ...base, items: [{ name: 'Magic Staff', force: 2 }, { name: 'Magic Staff', staff: 5 }] }, []);
  assert.equal(r.spell.power, 8); assert.equal(r.spell.success, true);
  assert.deepEqual(r.m.by.force.map((e) => [e.name, e.v]), [['Magic Staff', 2]]);
  assert.deepEqual(r.staff, { name: 'Magic Staff', raw: 5, final: 5 });
  assert.equal(r.damage, 3);
  // Sort raté : le dé du bâton touche quand même ; Résistance magique : moitié, arrondi au-dessus.
  const r2 = spellWithDisciplines({ ...base, resMagic: true, items: [{ name: 'Doomcaster', staff: 7 }] }, []);
  assert.equal(r2.spell.success, false); assert.equal(r2.damage, 0); assert.equal(r2.staff.final, 4);
  // Crâne du dé noir : le sort échoue, le dé du bâton est déjà lancé (avant le test de Conviction).
  assert.equal(spellWithDisciplines({ ...base, items: [{ name: 'Doomcaster', staff: 7 }], castPool: [{ c: 'white', f: 0 }, { c: 'black', f: 5 }] }, []).staff.final, 7);
});

// Vow (p. 95, Table 4 : Ability tokens) : « When you deal Damage, deal +2 Damage of the same type. (Limit 5) ».
// Les jetons d'aptitude se cumulent jusqu'à la limite (p. 70 : la limite « 1 of any given type » vise les Effets).
test("Vow : chaque jeton ajoute +2, 5 jetons au plus", () => {
  const one = attackWithDisciplines({ pool: W2, defense: 8, fx: ['vow'] }, []);
  assert.equal(one.atk.final, 5 + 2);
  const three = attackWithDisciplines({ pool: W2, defense: 8, fx: ['vow', 'vow', 'vow'] }, []);
  assert.equal(three.atk.final, 5 + 6);
  assert.equal(three.fx.filter((e) => e.id === 'vow').length, 1);
  assert.equal(three.fx.find((e) => e.id === 'vow').n, 3);
  const seven = attackWithDisciplines({ pool: W2, defense: 8, fx: Array(7).fill('vow') }, []);
  assert.equal(seven.atk.final, 5 + 10);
  assert.equal(spellWithDisciplines({ force: 6, castPool: [{ c: 'white', f: 5 }], convPool: [{ c: 'white', f: 0 }], spellDmg: 3, fx: ['vow', 'vow'] }, []).damage, 3 + 4);
  assert.equal(EFFECTS.find((e) => e.id === 'vow').max, 5);
});

test("Vow sur l'ennemi (onglet Défense) : Damocles dépense tous ses jetons", () => {
  const R = enemyAttack({ pool: [{ c: 'white', f: 4 }, { c: 'white', f: 5 }], defense: 5, armor: 0, fx: ['vow', 'vow'] });
  const base = enemyAttack({ pool: [{ c: 'white', f: 4 }, { c: 'white', f: 5 }], defense: 5, armor: 0 });
  assert.equal(R.atk.final, base.atk.final + 4);
});

// BACKSTAB (p. 92) : « While Flanking, Attackers with this Tag Gain +3 PHYSICAL DMG. This Tag stacks with the bonus
// from Flanking ». Objet : capacité { phys: 3, when: 'flank' }.
test("BACKSTAB : +3 physiques seulement en prise en tenaille", () => {
  const it = [{ name: 'Iridium Dagger (BACKSTAB)', phys: 3, when: 'flank' }];
  // Tenaille sans BACKSTAB : +1 au jet (p. 50) ; avec : +1 au jet et +3 physiques.
  const flank = attackWithDisciplines({ pool: W2, defense: 8, sit: ['flank'] }, []);
  const no = attackWithDisciplines({ pool: W2, defense: 8, items: it }, []);
  const yes = attackWithDisciplines({ pool: W2, defense: 8, sit: ['flank'], items: it }, []);
  assert.equal(no.atk.final, 5);
  assert.equal(yes.atk.final, flank.atk.final + 3);
  assert.ok(yes.m.by.phys.some((e) => e.name === 'Iridium Dagger (BACKSTAB)' && e.v === 3));
});

test("Disciplines de l'histoire (Small Hidden Cards V1.2) : 4 cartes, hors niveaux d'arbre", () => {
  const st = DISCIPLINES.filter((d) => d.school === 'story');
  assert.deepEqual(st.map((d) => d.name).sort(), ['Portent of Brutality', 'The Feasting', 'The Infection', 'The Joining']);
  assert.deepEqual(st.map((d) => d.tree).sort(), ['Assemblage', 'Assemblage', 'Assemblage', 'Theodotion']);
  // Elles ne donnent aucun niveau d'arbre (LVL) : « ASSEMBLAGE : STORY ».
  assert.deepEqual(schoolLevels(st.map((d) => ({ id: d.id }))), { subterfuge: 0, sanctus: 0, martial: 0, cruor: 0, assemblage: 0 });
});

test("The Feasting : « FU: Deal a PURPLE of PHYSICAL DMG » ajoute le dé violet aux dégâts physiques", () => {
  const inp = { pool: [{ c: 'white', f: 4 }, { c: 'white', f: 5 }], defense: 10, armor: 2 };
  const base = attackWithDisciplines(inp, []).atk.final;
  assert.equal(attackWithDisciplines(inp, [{ id: 'the_feasting', amt: 5 }]).atk.final, base);
  assert.equal(attackWithDisciplines(inp, [{ id: 'the_feasting', on: true, amt: 5 }]).atk.final, base + 5);
  // Dé violet : 1 à 7.
  assert.equal(DISCIPLINES.find((d) => d.id === 'the_feasting').amt.max, 7);
});

test('Défense : un objet qui ajoute Armure ou Défense (jeton Energy, terrain) compte', () => {
  const { enemyAttack } = require('./calc.js');
  const base = { pool: W2, defense: 10, armor: 0 };
  assert.equal(enemyAttack({ ...base, items: [{ name: 'Stay-Hot Trunks', armor: 2 }] }).atk.final, 1);
  assert.equal(enemyAttack({ ...base, items: [{ name: 'Animate Breastplate', armor: -2 }], armor: 1 }).atk.final, 3);
  assert.equal(enemyAttack({ ...base, items: [{ name: 'Bodysuit of Allurement', def: 4 }] }).atk.hit, false);
});

test("Lancer virtuel : chaque dé reçoit une face de 0 à 5 tirée au hasard, couleur gardée", () => {
  const { rollPool, FACES } = require('./calc.js');
  const seq = [0, 0.99, 0.5];
  let k = 0;
  const out = rollPool([{ c: 'white', f: null }, { c: 'black', f: 2 }, { c: 'purple', f: 1 }], () => seq[k++]);
  assert.deepEqual(out, [{ c: 'white', f: 0 }, { c: 'black', f: 5 }, { c: 'purple', f: 3 }]);
  assert.ok(FACES.black[out[1].f].skull);
  // Sans générateur fourni : faces valides, dés inconnus laissés tels quels.
  const r = rollPool([{ c: 'red', f: null }, { c: 'nope', f: null }]);
  assert.ok(r[0].f >= 0 && r[0].f < 6);
  assert.equal(r[1].f, null);
});

test("Lancer virtuel : un seul dé (esquive) donne une face de 0 à 5", () => {
  const { rollDie } = require('./calc.js');
  assert.equal(rollDie('black', () => 0.2), 1);
  assert.equal(rollDie('nope', () => 0.2), null);
});

// Chances avant le jet : toutes les combinaisons de faces, chacune aussi probable (1/6 par dé).
const { odds } = require('./calc.js');
test("odds : un dé blanc (2 à 7) contre Défense 4 → 4 faces sur 6", () => {
  const o = odds(['white'], (f) => { const r = computeAttack({ roll: [2, 3, 4, 5, 6, 7][f[0]], defense: 4 }); return { hit: r.hit, dmg: r.final }; });
  assert.equal(o.exact, true);
  assert.ok(Math.abs(o.pHit - 4 / 6) < 1e-9);
  // Dégâts = écart : 0, 1, 2, 3 sur les 4 faces qui touchent.
  assert.ok(Math.abs(o.mean - 6 / 6) < 1e-9);
  assert.ok(Math.abs(o.pDmg - 3 / 6) < 1e-9);
  assert.ok(Math.abs(o.atLeast(3) - 1 / 6) < 1e-9);
});
test("odds : deux dés → 36 combinaisons exactes", () => {
  let n = 0; const o = odds(['white', 'black'], () => { n++; return { hit: true, dmg: 1 }; });
  assert.equal(n, 36); assert.equal(o.exact, true); assert.equal(o.pHit, 1);
});
test("odds : trop de combinaisons → tirage au hasard reproductible", () => {
  const f = (x) => ({ hit: x[0] >= 3, dmg: 0 });
  const a = odds(Array(7).fill('white'), f, 2000), b = odds(Array(7).fill('white'), f, 2000);
  assert.equal(a.exact, false); assert.equal(a.count, 2000); assert.equal(a.pHit, b.pHit);
  assert.ok(Math.abs(a.pHit - 0.5) < 0.05);
});
test("odds : aucun dé → rien", () => {
  assert.equal(odds([], () => ({ hit: true, dmg: 1 })), null);
});

// ARCANE (p. 92) : « When making an Attack against a figure with Arcane, [shield], [book], and [burst] rolled during the
// Attack roll are considered non-existent ».
test("ARCANE : les symboles obtenus au jet ne comptent pas", () => {
  const M = require('./calc.js');
  const cfg = { shield: { val: 2, to: 'dmg' }, burst: { val: 2, to: 'dmg' }, book: { val: 1, to: 'roll' } };
  // Blanc face 6 : 7, 2 boucliers, 1 livre, 1 éclat.
  const base = { pool: [{ c: 'white', f: 5 }], cfg, defense: 5, armor: 0 };
  const a = M.attackWithDisciplines(base, []), b = M.attackWithDisciplines({ ...base, arcane: true }, []);
  assert.equal(a.atk.total, 8); assert.equal(a.atk.final, 3 + 6);
  assert.equal(b.atk.total, 7); assert.equal(b.atk.final, 2);
  assert.deepEqual(b.arcane, { shield: 2, book: 1, burst: 1 });
  assert.equal(b.pool.shield + b.pool.book + b.pool.burst, 0);
  // Le crâne du dé noir n'est pas un symbole annulé : raté quand même.
  assert.equal(M.attackWithDisciplines({ ...base, pool: [{ c: 'white', f: 5 }, { c: 'black', f: 5 }], arcane: true }, []).atk.autoMiss, true);
});

// Otherworldly : « When determining the Force of a Spell, you may spend 2 books on your Casting Die to Gain +1 Force ».
test('Sort : bookForce = +1 Force si le dé d\'incantation montre 2 livres', () => {
  const M = require('./calc.js'), it = [{ name: 'Otherworldly', bookForce: 2 }];
  // Violet face 5 : 6, 1 bouclier, 2 livres. Face 4 : 5, 1 livre.
  const a = M.spellWithDisciplines({ force: 6, castPool: [{ c: 'purple', f: 4 }], convPool: [], items: it }, []);
  assert.equal(a.spell.power, 13); assert.deepEqual(a.m.by.force, [{ name: 'Otherworldly', v: 1 }]);
  const b = M.spellWithDisciplines({ force: 6, castPool: [{ c: 'purple', f: 3 }], convPool: [], items: it }, []);
  assert.equal(b.spell.power, 11);
  // Les livres du dé noir (Empower) ne comptent pas : ils sont déjà +1 Force chacun.
  const c = M.spellWithDisciplines({ force: 6, castPool: [{ c: 'purple', f: 0 }, { c: 'black', f: 4 }], convPool: [], items: it }, []);
  assert.equal(c.spell.power, 6 + 1 + 4);
});

// Wand of Coiled Fragments : « When determining the Force of a Spell, roll your Casting die and both of your Conviction
// dice and choose 1 to use ».
test('Sort : castChoose = le meilleur des dés non noirs lancés', () => {
  const M = require('./calc.js');
  const pool = [{ c: 'purple', f: 0 }, { c: 'white', f: 5 }, { c: 'teal', f: 1 }, { c: 'black', f: 1 }];
  assert.equal(M.castValue(pool).best, 1);
  const cv = M.castValue(pool, true);
  assert.equal(cv.best, 7); assert.equal(cv.extra, 0); assert.equal(cv.books, 3);
  const r = M.spellWithDisciplines({ force: 6, castPool: pool, convPool: [], items: [{ name: 'Wand of Coiled Fragments', castChoose: true }] }, []);
  assert.equal(r.spell.power, 6 + 7 + 3);
  assert.equal(r.cv.chosen, 1);
});

// Deux Otherworldly (arme à 2 mains) : chacun dépense ses 2 livres ; le dé d'incantation n'en montre que 2 au plus.
test('Sort : deux Otherworldly → +1 Force seulement avec 2 livres', () => {
  const M = require('./calc.js'), it = [{ name: 'Otherworldly', bookForce: 2 }, { name: 'Otherworldly', bookForce: 2 }];
  const a = M.spellWithDisciplines({ force: 6, castPool: [{ c: 'purple', f: 4 }], convPool: [], items: it }, []);
  assert.equal(a.spell.power, 13); assert.equal(a.m.by.force.length, 1);
});

// NIMBLE (p. 93) : « The first time each turn this figure can Dodge an Attack, they DODGE. During this Dodge,
// if this figure doesn't roll [crâne], add +1 to the result. »
test('NIMBLE de la cible : +1 à l\'esquive sans crâne (onglet Attaque)', () => {
  const C = require('./calc.js'), base = { pool: [{ c: 'white', f: 5 }], defense: 5, armor: 0 };
  const at = (x) => C.attackWithDisciplines({ ...base, ...x }, []);
  assert.equal(at({ dodge: 0 }).atk.def, 7);
  assert.equal(at({ dodge: 0, nimble: true }).atk.def, 8);
  assert.equal(at({ dodge: 4, nimble: true }).atk.def, 6); // aucun bouclier : +1 quand même
  assert.equal(at({ dodge: 5, nimble: true }).atk.def, 5); // crâne
  assert.equal(at({ dodge: null, nimble: true }).atk.def, 5); // dé pas encore lancé
  assert.equal(at({ dodge: 0, nimble: true, fx: ['t_darkness'] }).atk.def, 5);
});
test('NIMBLE du personnage : +1 à l\'esquive sans crâne (onglet Défense)', () => {
  const C = require('./calc.js'), at = (x) => C.enemyAttack({ pool: [{ c: 'white', f: 5 }], abilities: [], defense: 5, armor: 0, ...x }).atk.def;
  assert.equal(at({ dodge: 0, nimble: true }), 8);
  assert.equal(at({ dodge: 0, nimble: true, dodgeUp: 1 }), 9);
  assert.equal(at({ dodge: 5, nimble: true, dodgeUp: 1 }), 5);
  assert.equal(at({ dodge: 0, nimble: true, fx: ['t_darkness'] }), 5);
});
test('dés des Actes 2 et 3 présents sur les cartes Pit Boss (Dice Breakdown, New Rules p. 60)', () => {
  const F = require('./calc.js').FACES, v = (c) => F[c].map((f) => f.v);
  assert.deepEqual(v('fire'), [6, 7, 8, 9, 10, 11]);
  assert.deepEqual(v('yellow'), [7, 8, 9, 10, 11, 12]);
  assert.deepEqual(v('sky'), [5, 6, 7, 9, 10, 11]);
  assert.deepEqual(v('brown'), [6, 7, 8, 10, 11, 12]);
});

// ---------- Relances (p. 71) ----------
const { oddsReroll } = require('./calc.js');
const near = (a, b) => assert.ok(Math.abs(a - b) < 1e-9, a + ' ≠ ' + b);
const need = (cols, def) => (f) => { const r = attackWithDisciplines({ pool: cols.map((c, i) => ({ c, f: f[i] })), defense: def }, []); return { hit: r.atk.hit, dmg: r.atk.final }; };
const RRL = (...k) => k.map((x) => ({ k: x }));
test("relance : sans relance ou sans dé → null", () => {
  assert.equal(oddsReroll(['white'], 1, need(['white'], 5), []), null);
  assert.equal(oddsReroll([], 0, need([], 5), RRL('all')), null);
});
test("relance : Intervention sur un dé blanc, Défense 5 (3 faces sur 6) → 75 %, deux jetons → 87,5 %", () => {
  const o = oddsReroll(['white'], 1, need(['white'], 5), RRL('all'));
  near(o.base, 0.5); near(o.pHit, 0.75); near(Object.values(o.dist).reduce((a, b) => a + b, 0), 1);
  near(oddsReroll(['white'], 1, need(['white'], 5), RRL('all', 'all')).pHit, 0.875);
});
test("relance : tous les dés → 1 − (raté)²", () => {
  const c = ['white', 'red', 'black'], o = oddsReroll(c, 3, need(c, 12), RRL('all'));
  near(o.pHit, 1 - (1 - o.base) ** 2);
});
test("relance d'un dé : même résultat qu'un calcul à la main (meilleur dé à chaque raté)", () => {
  const c = ['white', 'green'], fn = need(c, 11); let t = 0;
  for (let a = 0; a < 6; a++) for (let b = 0; b < 6; b++) {
    if (fn([a, b]).hit) { t += 1; continue; }
    let x = 0, y = 0; for (let k = 0; k < 6; k++) { x += fn([k, b]).hit / 6; y += fn([a, k]).hit / 6; }
    t += Math.max(x, y);
  }
  near(oddsReroll(c, 2, fn, RRL('one')).pHit, t / 36);
});
test("relance : au choix ≥ tous et ≥ un seul ; sauf le noir ne sauve pas un crâne", () => {
  const c = ['white', 'white', 'black'], fn = need(c, 9), p = (k) => oddsReroll(c, 3, fn, RRL(k)).pHit;
  assert.ok(p('any') >= p('all') && p('any') >= p('one') && p('one') >= p('one-nb'));
  const e = need(c, 0); near(oddsReroll(c, 3, e, RRL('any-nb')).pHit, 5 / 6); near(oddsReroll(c, 3, e, RRL('black')).pHit, 35 / 36);
});
test("relance : face la plus basse seulement", () => {
  near(oddsReroll(['white'], 1, need(['white'], 5), RRL('low')).pHit, 0.5 + (1 / 6) * 0.5);
});
test("relance : le dé d'esquive de la cible n'est jamais relancé", () => {
  const o = oddsReroll(['white', 'black'], 1, (f) => ({ hit: f[1] === 0, dmg: 1 }), RRL('any', 'all'));
  near(o.pHit, 1 / 6);
});
test("Hammer Helm et Forebode : relance si activées, Forebode à partir du niveau 3 Assemblage", () => {
  assert.deepEqual(disciplineMods([{ id: 'hammer_helm' }], 'atk', {}).reroll, []);
  assert.deepEqual(disciplineMods([{ id: 'hammer_helm', on: true }], 'atk', {}).reroll, [{ name: 'Hammer Helm', k: 'any' }]);
  assert.deepEqual(disciplineMods([{ id: 'forebode', on: true }], 'atk', {}).reroll, []);
  assert.deepEqual(disciplineMods([{ id: 'forebode', on: true }, { id: 'resonance' }], 'atk', {}).reroll, [{ name: 'Forebode', k: 'all' }]);
  assert.deepEqual(disciplineMods([{ id: 'forebode', on: true }, { id: 'summoning' }], 'spl', {}).reroll, [{ name: 'Forebode', k: 'all' }]);
  assert.deepEqual(disciplineMods([{ id: 'forebode', on: true }, { id: 'summoning' }], 'atk', {}).reroll, []);
});

// Sort : 1 dé d'incantation, 1 dé de Conviction ; calculs refaits à la main, face par face.
const spellFn = (f) => ({ hit: f[1] < f[0] + 1, dmg: 2 }); // réussite : (a + 1) faces de Conviction sur 6
test("relance d'un sort : l'incantation se décide avant de voir la Conviction", () => {
  const p = [1, 2, 3, 4, 5, 6].map((x) => x / 6), m = p.reduce((a, b) => a + b) / 6;
  const o = oddsReroll(['white', 'white'], 1, spellFn, RRL('all'), 1);
  near(o.base, m); near(o.pHit, p.reduce((t, x) => t + Math.max(x, m), 0) / 6);
  near(Object.values(o.dist).reduce((a, b) => a + b, 0), 1); near(o.mean, 2 * o.pHit);
});
test("relance d'un sort : la Conviction se relance après un échec ; 'fig' au moins aussi bon que les deux", () => {
  const p = [1, 2, 3, 4, 5, 6].map((x) => x / 6), q = (k) => oddsReroll(['white', 'white'], 1, spellFn, RRL(...k), 1).pHit;
  near(q(['conv']), p.reduce((t, x) => t + x + (1 - x) * x, 0) / 6);
  assert.ok(q(['fig']) >= q(['conv']) - 1e-9 && q(['fig']) >= q(['all']) - 1e-9 && q(['all', 'conv']) > q(['conv']));
});
test("relance d'un sort : 'cast' ne relance pas le dé noir", () => {
  const o = (k) => oddsReroll(['white', 'black', 'white'], 2, (f) => ({ hit: f[1] !== 5, dmg: 1 }), RRL(k), 1).pHit;
  near(o('cast'), 5 / 6); near(o('any'), 35 / 36);
});
