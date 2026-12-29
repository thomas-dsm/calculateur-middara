const test = require('node:test');
const assert = require('node:assert');
const { DISCIPLINES } = require('./calc.js');
const D = require('./deck.js');

test('fiche vide : aucune arme, aucun objet, 0 main utilisée', () => {
  const d = D.blankDeck();
  assert.deepEqual(d.weapons, []);
  assert.deepEqual(d.relics, []);
  assert.equal(D.handsUsed(d), 0);
  assert.deepEqual(D.deckIssues(d, [], DISCIPLINES), []);
});

test('limites du livre p. 24 : 2 mains, 3 reliques, 3 consommables, sac de 3', () => {
  const raw = {
    weapons: [{ name: 'A', hands: 2 }, { name: 'B', hands: 1 }, { name: 'C', hands: 1 }],
    relics: [{ name: 'r1' }, { name: 'r2' }, { name: 'r3' }, { name: 'r4' }],
    consumables: [{ name: 'c1' }, { name: 'c2' }, { name: 'c3' }, { name: 'c4' }],
    pack: [{ name: 'p1' }, { name: 'p2' }, { name: 'p3' }, { name: 'p4' }]
  };
  const d = D.sanitizeDeck(raw);
  assert.equal(d.relics.length, 3);
  assert.equal(d.consumables.length, 3);
  assert.equal(d.pack.length, 3);
  // On garde les armes tant que les 2 mains ne sont pas dépassées.
  assert.deepEqual(d.weapons.map((w) => w.name), ['A']);
});

test('une arme à 1 main porte 1 amélioration, à 2 mains 2 (p. 26)', () => {
  const d = D.sanitizeDeck({ weapons: [{ name: 'Dague', hands: 1, upg: ['x', 'y', 'z'] }, { name: 'Épée', hands: 1, upg: [] }] });
  assert.deepEqual(d.weapons[0].upg, ['x']);
  const d2 = D.sanitizeDeck({ weapons: [{ name: 'Bâton', hands: 2, upg: ['x', 'y', 'z'] }] });
  assert.deepEqual(d2.weapons[0].upg, ['x', 'y']);
});

test('dés de combat : couleurs connues seulement', () => {
  const d = D.sanitizeDeck({ weapons: [{ name: 'Arc', hands: 2, dice: ['white', 'teal', 'licorne', 3] }] });
  assert.deepEqual(d.weapons[0].dice, ['white', 'teal']);
});

test('nettoyage : textes coupés, nombres bornés, champs inconnus ignorés', () => {
  const d = D.sanitizeDeck({ hero: { name: 'x'.repeat(200), hp: -4, def: '9', mov: 'abc' }, gold: 12.7, pirate: true });
  assert.equal(d.hero.name.length, 40);
  assert.equal(d.hero.hp, 0);
  assert.equal(d.hero.def, 9);
  assert.equal(d.hero.mov, 0);
  assert.equal(d.gold, 12);
  assert.equal(d.pirate, undefined);
});

test('relique en double (équipée ou dans le sac) signalée (p. 24)', () => {
  const d = D.sanitizeDeck({ relics: [{ name: 'Lucky Coin' }], pack: [{ name: 'lucky coin ', type: 'relic' }] });
  const issues = D.deckIssues(d, [], DISCIPLINES);
  assert.ok(issues.some((t) => t.includes('Lucky Coin')));
});

test("discipline de niveau 2 sans niveau 1 du même arbre signalée (p. 24)", () => {
  const issues = D.deckIssues(D.blankDeck(), [{ id: 'quick_blow' }], DISCIPLINES);
  assert.equal(issues.length, 1);
  assert.match(issues[0], /Quick Blow/);
  assert.deepEqual(D.deckIssues(D.blankDeck(), [{ id: 'quick_blow' }, { id: 'speed_injustice' }], DISCIPLINES), []);
});

test('Défense totale = base + cœur + armure ; Armure = valeur de l\'armure', () => {
  const d = D.sanitizeDeck({ hero: { def: 7, hp: 12 }, armor: { name: 'Cuir', armor: 2, def: 1 }, core: { name: 'Cœur', def: 2 } });
  assert.deepEqual(D.deckStats(d), { hp: 12, def: 10, armor: 2, mov: 0 });
});

test('export puis import : même fiche, disciplines retrouvées par id ou par nom', () => {
  const deck = D.sanitizeDeck({ hero: { name: 'Remi', hp: 12, def: 7, mov: 6 }, weapons: [{ name: 'Long Sword', hands: 2, dice: ['white', 'white'], tier: 'common' }], gold: 30 });
  const txt = D.exportDeck('Remi', deck, [{ id: 'speed_injustice', on: true }], DISCIPLINES);
  const o = JSON.parse(txt);
  assert.equal(o.format, 'middara-deck');
  assert.equal(o.version, 1);
  assert.deepEqual(o.disciplines.map((x) => x.name), ['Speed Injustice']);
  const back = D.importDeck(txt, DISCIPLINES);
  assert.equal(back.name, 'Remi');
  assert.deepEqual(back.deck, deck);
  assert.deepEqual(back.disc.map((x) => x.id), ['speed_injustice']);
  // Par nom, sans id : retrouvée aussi.
  o.disciplines = [{ name: 'quick blow' }, { name: 'Carte Inconnue' }];
  const b2 = D.importDeck(JSON.stringify(o), DISCIPLINES);
  assert.deepEqual(b2.disc.map((x) => x.id), ['quick_blow']);
  assert.deepEqual(b2.unknown, ['Carte Inconnue']);
  assert.deepEqual(b2.deck.otherDisc, ['Carte Inconnue']);
});

test('import refusé : pas du JSON, ou pas une fiche Middara', () => {
  assert.throws(() => D.importDeck('{pas du json', DISCIPLINES), /JSON/);
  assert.throws(() => D.importDeck('{"format":"autre"}', DISCIPLINES), /fiche/);
});

test("l'onglet Attaque reprend les dés, le perce-armure et les symboles des armes équipées", () => {
  const d = D.sanitizeDeck({ weapons: [{ name: 'Dague', hands: 1, dice: ['white'], pierce: 1, sym: { burst: 2 } }, { name: 'Épée', hands: 1, dice: ['white', 'teal'], sym: { shield: 1, burst: 1 } }] });
  // Chaque symbole ne se dépense qu'une fois (exemple de Nightingale, livre V1.2) : on garde la meilleure valeur.
  assert.deepEqual(D.weaponLoadout(d), { dice: ['white', 'white', 'teal'], pierce: 1, sym: { shield: 1, burst: 2, book: 0 }, symRoll: { shield: 0, burst: 0, book: 0 }, names: ['Dague', 'Épée'], choice: null, finesse: [], atk: 'melee' });
});

test("type d'attaque des armes équipées : mêlée, distance, « * » prend le type de l'autre arme (p. 89)", () => {
  const W = (atk) => ({ name: atk, hands: 1, dice: ['white'], atk });
  assert.equal(D.weaponLoadout(D.sanitizeDeck({ weapons: [W('ranged')] })).atk, 'ranged');
  assert.equal(D.weaponLoadout(D.sanitizeDeck({ weapons: [W('any'), W('ranged')] })).atk, 'ranged');
  assert.equal(D.weaponLoadout(D.sanitizeDeck({ weapons: [W('any'), W('melee')] })).atk, 'melee');
  // « If both equipped weapons have this icon, they count as melee weapons. »
  assert.equal(D.weaponLoadout(D.sanitizeDeck({ weapons: [W('any'), W('any')] })).atk, 'melee');
  assert.equal(D.weaponLoadout(D.sanitizeDeck({ weapons: [W('any')] })).atk, 'any');
  assert.equal(D.weaponLoadout(D.sanitizeDeck({ weapons: [] })).atk, '');
});

test("dé d'incantation du personnage : couleur connue ou aucun", () => {
  assert.equal(D.sanitizeDeck({ hero: { cast: 'purple' } }).hero.cast, 'purple');
  assert.equal(D.sanitizeDeck({ hero: { cast: 'rose' } }).hero.cast, '');
});

const ITEMS = require('./items.js');
const card = (name) => ITEMS.find((i) => i.name === name);

test('catalogue : chaque carte a un nom, un type, un rang et une image', () => {
  assert.ok(ITEMS.length > 150);
  for (const i of ITEMS) {
    assert.ok(i.name && i.type && i.img, i.id);
    // Sans rang : améliorations, accessoires V1.2, butin de monstres, objets cachés, familiers.
    if (i.type !== 'upgrade' && !i.src && !/^(accessory|familiar)-/.test(i.id)) assert.ok(['mundane', 'common', 'uncommon', 'rare'].includes(i.tier), i.id);
    if (i.type === 'weapon') assert.ok(i.hands === 1 || i.hands === 2, i.id);
  }
  assert.equal(new Set(ITEMS.map((i) => i.id)).size, ITEMS.length);
});

test('Long Sword : 1 main, dé blanc, 2 boucliers = +2 et 1 éclat = +1 → 1 par symbole', () => {
  const w = D.sanitizeDeck({ weapons: [D.cardToItem(card('Long Sword'), 'weapons')] }).weapons[0];
  assert.equal(w.hands, 1);
  assert.deepEqual(w.dice, ['white']);
  assert.deepEqual(w.sym, { shield: 1, burst: 1, book: 0 });
  assert.equal(w.card, 'mundane-001');
  assert.equal(w.tier, 'mundane');
});

test('Katar : +2 perce-armure passif repris ; Espelancer : éclat = +1 au jet', () => {
  const k = D.sanitizeDeck({ weapons: [D.cardToItem(card('Katar'), 'weapons')] }).weapons[0];
  assert.equal(k.pierce, 2);
  const e = D.sanitizeDeck({ weapons: [D.cardToItem(card('Espelancer'), 'weapons')] });
  assert.deepEqual(D.weaponLoadout(e).symRoll, { shield: 0, burst: 1, book: 0 });
});

test('stats : armure, cœur, bouclier, relique et amélioration ajoutent leurs bonus', () => {
  const d = D.sanitizeDeck({
    hero: { hp: 10, def: 7, mov: 5 },
    weapons: [D.cardToItem(card('Buckler'), 'weapons')], // Armure +1
    armor: { ...D.cardToItem(card('Cuirass'), 'armor'), upg: 'Bulky' }, // Armure 2, PV +2 ; Bulky Armure +1
    core: D.cardToItem(card('Defensive Core'), 'core'), // Défense +1, PV +2
    relics: [D.cardToItem(card('Markings of Strength'), 'relics')] // PV +4
  });
  assert.deepEqual(D.deckStats(d, ITEMS), { hp: 18, def: 8, armor: 4, mov: 5 });
  // Sans catalogue, l'amélioration écrite à la main ne compte pas.
  assert.equal(D.deckStats(d).armor, 3);
});

test('une carte du sac garde son type', () => {
  assert.equal(D.cardToItem(card('Cloak'), 'pack').type, 'accessory');
});

test('chaque objet équipé porte Armure, Défense, PV et Mouvement (icônes p. 26-27)', () => {
  const b = (armor, def, hp, mov) => ({ bonus: { armor, def, hp, mov } });
  const d = D.sanitizeDeck({
    hero: { hp: 10, def: 6, mov: 5 },
    weapons: [{ name: 'Bouclier', ...b(1, 0, 0, 0) }],
    armor: { name: 'Armure', ...b(2, 1, 4, 1) },
    core: { name: 'Cœur', ...b(0, 2, 2, 0) },
    accessory: { name: 'Bottes', ...b(0, 0, 0, 1) },
    relics: [{ name: 'Marques', ...b(0, 1, 4, 0) }],
    pack: [{ name: 'Rangé', type: 'armor' }]
  });
  assert.deepEqual(D.deckStats(d), { hp: 20, def: 10, armor: 3, mov: 7 });
});

test('ancienne fiche : Armure et Défense de l\'armure et du cœur passent dans leurs bonus', () => {
  const d = D.sanitizeDeck({ armor: { name: 'Cuir', armor: 2, def: 1 }, core: { name: 'Cœur', def: 2 } });
  assert.deepEqual(d.armor.bonus, { armor: 2, def: 1, hp: 0, mov: 0, conv: null, cast: null });
  assert.deepEqual(d.core.bonus, { armor: 0, def: 2, hp: 0, mov: 0, conv: null, cast: null });
  assert.deepEqual(D.sanitizeDeck(d), d);
});

test('une carte du catalogue met toutes ses icônes dans les bonus de la case', () => {
  assert.deepEqual(D.cardToItem(card('Cuirass'), 'armor').bonus, { armor: 2, def: 0, hp: 2, mov: 0, conv: '', cast: '' });
  assert.deepEqual(D.cardToItem(card('Defensive Core'), 'core').bonus, { armor: 0, def: 1, hp: 2, mov: 0, conv: '', cast: '' });
});

test('statSources nomme chaque source (récapitulatif)', () => {
  const d = D.sanitizeDeck({ hero: { def: 6 }, armor: { ...D.cardToItem(card('Cuirass'), 'armor'), upg: 'Bulky' } });
  const s = D.statSources(d, ITEMS);
  assert.deepEqual(s.armor, [['Cuirass', 2], ['Bulky', 1]]);
  assert.deepEqual(s.def, [["Carte d'aventurier", 6]]);
});

// Gigas Grip (livre V1.2 p. 75) : 2 armes à 2 mains de mêlée ou mixtes, équipées comme si elles étaient à 1 main.
const GG = [{ id: 'gigas_grip' }];
test('Gigas Grip : deux armes de mêlée à 2 mains tiennent dans les 2 mains', () => {
  const raw = { weapons: [D.cardToItem(card('Scythe'), 'weapons'), D.cardToItem(card('Zanbato'), 'weapons')] };
  assert.equal(D.sanitizeDeck(raw).weapons.length, 1);
  const d = D.sanitizeDeck(raw, { gigas: true });
  assert.equal(d.weapons.length, 2);
  assert.equal(D.handsUsed(d, true), 2);
  assert.equal(D.handsUsed(d), 4);
  assert.ok(!D.deckIssues(d, GG, DISCIPLINES).some((x) => /mains/.test(x)));
  assert.match(D.deckIssues(d, [], DISCIPLINES).join(), /Gigas Grip/);
});

test('Gigas Grip ne vaut pas pour une arme à 2 mains à distance seule', () => {
  assert.equal(card('Longbow').atk, 'ranged');
  const d = D.sanitizeDeck({ weapons: [D.cardToItem(card('Longbow'), 'weapons'), D.cardToItem(card('Scythe'), 'weapons')] }, { gigas: true });
  assert.deepEqual(d.weapons.map((w) => w.name), ['Longbow']);
});

test('Gigas Grip : 2 dés non noirs au choix parmi les deux armes, + 1 noir si une arme en a', () => {
  const d = D.sanitizeDeck({ weapons: [D.cardToItem(card('Scythe'), 'weapons'), D.cardToItem(card('The BFS'), 'weapons')] }, { gigas: true });
  const lo = D.weaponLoadout(d, true);
  assert.deepEqual(lo.dice, ['green', 'orange', 'black']);
  assert.deepEqual(lo.choice.sort(), ['green', 'orange', 'teal', 'teal']);
});

test('icônes p. 89 : arme de mêlée et arme à distance seule ne vont pas ensemble ; « * » prend le type de l\'autre', () => {
  const sw = D.cardToItem(card('Long Sword'), 'weapons'), hc = D.cardToItem(card('Hand Crossbow'), 'weapons'), sh = D.cardToItem(card('Buckler'), 'weapons');
  assert.equal(card('Buckler').atk, 'any');
  assert.match(D.deckIssues(D.sanitizeDeck({ weapons: [sw, hc] }), [], DISCIPLINES).join(), /distance/);
  assert.deepEqual(D.deckIssues(D.sanitizeDeck({ weapons: [hc, sh] }), [], DISCIPLINES), []);
});

// Dés de base de la carte d'aventurier (p. 25) et améliorations (p. 33) : 2 au plus pour la Conviction, 1 pour l'incantation.
test('Conviction : 2 violets par défaut, les améliorations des objets équipés remplacent les dés', () => {
  const d0 = D.blankDeck();
  assert.deepEqual(d0.hero.conv, ['purple', 'purple']);
  assert.deepEqual(D.deckDice(d0, ITEMS).conv, ['purple', 'purple']);
  const d = D.sanitizeDeck({
    hero: { cast: 'purple' },
    weapons: [D.cardToItem(card('Magic Staff'), 'weapons')], // Casting Upgrade: WHITE
    core: D.cardToItem(card('Deflection Core'), 'core'), // Conviction Upgrade: WHITE
    relics: [D.cardToItem(card('Valorous Chalice'), 'relics'), D.cardToItem(card('Radiant Septum Ring'), 'relics')] // TEAL, GREEN
  });
  const x = D.deckDice(d, ITEMS);
  assert.deepEqual(x.conv, ['green', 'teal']); // les 2 meilleures, la 3e ne sert pas
  assert.equal(x.cast, 'white');
  assert.deepEqual(x.convSrc.map((s) => s[0]), ['Radiant Septum Ring', 'Valorous Chalice']);
});

test('passifs : +1 Armure sans HEAVY, perdue avec une arme HEAVY', () => {
  const coll = D.cardToItem(card('Collar of Ebon Rule'), 'accessory');
  assert.equal(D.deckStats(D.sanitizeDeck({ accessory: coll }), ITEMS).armor, 1);
  const heavy = D.sanitizeDeck({ accessory: coll, weapons: [D.cardToItem(card('Zanbato'), 'weapons')] });
  assert.ok(!D.statSources(heavy, ITEMS).armor.some(([n]) => /passif/.test(n)));
  assert.deepEqual(D.statSources(D.sanitizeDeck({ accessory: coll }), ITEMS).armor, [['Collar of Ebon Rule (passif)', 1]]);
});

test('passifs : Arrie\'s Lost Greaves +1 Armure si les armes ne donnent pas d\'Armure', () => {
  const g = D.cardToItem(card("Arrie's Lost Greaves"), 'armor');
  assert.equal(D.deckStats(D.sanitizeDeck({ armor: g }), ITEMS).armor, g.bonus.armor + 1);
  assert.equal(D.deckStats(D.sanitizeDeck({ armor: g, weapons: [D.cardToItem(card('Buckler'), 'weapons')] }), ITEMS).armor, g.bonus.armor + 1);
});

test('COMBO : WARHAMMER, SHIELD → +1 Armure avec un bouclier équipé (p. 89)', () => {
  const wh = D.cardToItem(card('Warhammer'), 'weapons'), sh = D.cardToItem(card('Medium Shield'), 'weapons');
  const solo = D.deckStats(D.sanitizeDeck({ weapons: [wh] }), ITEMS).armor;
  const both = D.deckStats(D.sanitizeDeck({ weapons: [wh, sh] }), ITEMS).armor;
  assert.equal(both, solo + sh.bonus.armor + 1);
});

test('Organic Clothes : +1 PV par discipline', () => {
  const d = D.sanitizeDeck({ armor: D.cardToItem(card('Organic Clothes'), 'armor'), otherDisc: ['A'] });
  const base = D.deckStats(d, ITEMS, []).hp;
  assert.equal(D.deckStats(d, ITEMS, [{ id: 'x' }, { id: 'y' }]).hp, base + 2);
});

const ADV = require('./adventurers.js');
test('aventuriers de base : choisir Rook remplit la carte d\'aventurier', () => {
  assert.deepEqual(ADV.map((a) => a.id), ['remi', 'nightingale', 'rook', 'zeke', 'aisling', 'padric', 'justice', 'damocles', 'echo', 'zafir', 'shayliss']);
  const d = D.sanitizeDeck({ hero: D.adventurerToHero(ADV.find((a) => a.id === 'rook')) });
  assert.equal(d.hero.adv, 'rook');
  assert.equal(d.hero.name, 'Rook Lars');
  assert.deepEqual([d.hero.hp, d.hero.def, d.hero.mov, d.hero.sp, d.hero.spMax], [14, 7, 6, 3, 5]);
  assert.deepEqual(d.hero.skills, { presence: 4, lore: 5, agility: 1, perception: 2, strength: 6 });
  assert.deepEqual(d.hero.conv, ['purple', 'purple']);
  assert.equal(d.hero.cast, 'purple');
  assert.deepEqual(D.deckStats(d, ITEMS), { hp: 14, def: 7, armor: 0, mov: 6 });
});

test('Rook : « may equip an additional Consumable » → 4 consommables', () => {
  const four = [{ name: 'a' }, { name: 'b' }, { name: 'c' }, { name: 'd' }, { name: 'e' }];
  assert.equal(D.sanitizeDeck({ consumables: four }).consumables.length, 3);
  const r = D.sanitizeDeck({ hero: D.adventurerToHero(ADV.find((a) => a.id === 'rook')), consumables: four });
  assert.equal(r.consumables.length, 4);
  assert.equal(D.consumableLimit(r), 4);
});

test('ancienne fiche sans compétences : tout à 0, SP à 0', () => {
  const d = D.sanitizeDeck({ hero: { name: 'X', hp: 10 } });
  assert.deepEqual(d.hero.skills, { presence: 0, lore: 0, agility: 0, perception: 0, strength: 0 });
  assert.equal(d.hero.adv, '');
  assert.equal(d.hero.sp, 0);
});

test('aventuriers de base : cartes V1.2 (Défense 7, Zeke relance sans crâne)', () => {
  assert.ok(ADV.every((a) => a.ver === '1.2'));
  for (const id of ['remi', 'nightingale', 'rook', 'zeke']) assert.equal(ADV.find((x) => x.id === id).def, 7);
  assert.match(ADV.find((x) => x.id === 'zeke').ability[0][2], /did not roll a skull/);
});

test('tags d\'une carte : tous les tags imprimés, pour le filtre par tag', () => {
  assert.deepEqual(D.itemTags({ tags: 'SPELLCRAFT • BLUNT • TOME' }), ['SPELLCRAFT', 'BLUNT', 'TOME']);
  assert.deepEqual(D.itemTags({ tags: '-' }), []);
  assert.equal(D.itemFamily({ tags: 'SPELLCRAFT • BLUNT • TOME' }), 'SPELLCRAFT');
});

// Améliorations de Conviction et d'incantation : dans les bonus de la carte, modifiables sur l'objet.
test('bonus de carte : conv et cast repris de la carte, modifiables, et sur un objet saisi à la main', () => {
  const st = D.cardToItem(card('Magic Staff'), 'weapons'), co = D.cardToItem(card('Deflection Core'), 'core');
  assert.equal(st.bonus.cast, 'white'); assert.equal(co.bonus.conv, 'white'); assert.equal(co.bonus.cast, '');
  // Retirer l'amélioration sur l'objet : elle ne compte plus, même si la carte l'imprime.
  const d = D.sanitizeDeck({ hero: { cast: 'purple' }, weapons: [{ ...st, bonus: { ...st.bonus, cast: '' } }], core: { ...co, bonus: { ...co.bonus, conv: 'blue' } } });
  const x = D.deckDice(d, ITEMS);
  assert.equal(x.cast, 'purple');
  assert.deepEqual(x.conv, ['blue', 'purple']);
  // Objet sans carte : l'amélioration saisie compte.
  const m = D.sanitizeDeck({ accessory: { name: 'Bague maison', bonus: { conv: 'orange' } } });
  assert.deepEqual(D.deckDice(m, ITEMS).convSrc, [['Bague maison', 'orange']]);
  // Ancienne fiche sans ces champs : la carte du catalogue décide toujours.
  const old = D.sanitizeDeck({ weapons: [{ ...st, bonus: { armor: 0 } }] });
  assert.equal(old.weapons[0].bonus.cast, null);
  assert.equal(D.deckDice(old, ITEMS).cast, 'white');
  // Couleur inconnue ou noir : ignorée.
  assert.equal(D.sanitizeDeck({ accessory: { name: 'x', bonus: { conv: 'black' } } }).accessory.bonus.conv, '');
});

// FINESSE : « If the listed Condition is met, Weapons with this Tag will substitute their printed Combat Die
// (top-left corner) with the Combat Die specified after FINESSE » (glossaire V1.2). Exemple de Nightingale :
// « because it is a LIGHT Weapon, the Longsword's COMBO Condition Tag grants FINESSE : ORANGE ».
test('FINESSE : la Long Sword passe en orange avec une arme LIGHT ; la Short Sword reste violette', () => {
  const d = D.sanitizeDeck({ weapons: [D.cardToItem(card('Short Sword'), 'weapons'), D.cardToItem(card('Long Sword'), 'weapons')] });
  const lo = D.weaponLoadout(d, false, ITEMS, []);
  assert.deepEqual(lo.dice, ['purple', 'orange']);
  assert.deepEqual(lo.finesse, [{ name: 'Long Sword', from: 'white', to: 'orange', why: 'COMBO : LIGHT' }]);
  // Sans le catalogue (fiche saisie à la main) : dés imprimés.
  assert.deepEqual(D.weaponLoadout(d).dice, ['purple', 'white']);
});

test('Jack of All Blades : l\'autre arme gagne LIGHT, la Short Sword passe en blanc', () => {
  const d = D.sanitizeDeck({ weapons: [D.cardToItem(card('Short Sword'), 'weapons'), D.cardToItem(card('Long Sword'), 'weapons')] });
  const lo = D.weaponLoadout(d, false, ITEMS, [{ id: 'jack_all_blades' }]);
  assert.deepEqual(lo.dice, ['white', 'orange']);
  assert.deepEqual(lo.finesse[0], { name: 'Short Sword', from: 'purple', to: 'white', why: 'COMBO : LIGHT par Jack of All Blades' });
});

test('Jack of All Blades sans arme LIGHT à 1 main : aucun effet', () => {
  const d = D.sanitizeDeck({ weapons: [D.cardToItem(card('Long Sword'), 'weapons'), D.cardToItem(card('Elenian Edge'), 'weapons')] });
  assert.deepEqual(D.weaponLoadout(d, false, ITEMS, [{ id: 'jack_all_blades' }]).dice, ['white', 'teal']);
});

// « If your paired Weapon doesn't have FINESSE : WHITE, Gain FINESSE : WHITE » (Hand Crossbow, Flintlock…).
// Choix de l'utilisateur : il faut une seconde arme ; avec deux armes à ce texte, une seule le gagne.
test('FINESSE « paired » : Hand Crossbow + Flintlock → blanc + teal', () => {
  const d = D.sanitizeDeck({ weapons: [D.cardToItem(card('Hand Crossbow'), 'weapons'), D.cardToItem(card('Flintlock'), 'weapons')] });
  const lo = D.weaponLoadout(d, false, ITEMS, []);
  assert.deepEqual(lo.dice, ['white', 'teal']);
  assert.deepEqual(lo.finesse.map((f) => f.why), ['arme jumelée sans FINESSE : WHITE', 'arme jumelée sans FINESSE : TEAL']);
});
test('FINESSE « paired » : seule, l\'arme garde son dé imprimé', () => {
  const d = D.sanitizeDeck({ weapons: [D.cardToItem(card('Flintlock'), 'weapons')] });
  assert.deepEqual(D.weaponLoadout(d, false, ITEMS, []).dice, ['orange']);
});
test('FINESSE « paired » : deux Flintlock, une seule passe en teal', () => {
  const d = D.sanitizeDeck({ weapons: [D.cardToItem(card('Flintlock'), 'weapons'), D.cardToItem(card('Flintlock'), 'weapons')] });
  assert.deepEqual(D.weaponLoadout(d, false, ITEMS, []).dice, ['teal', 'orange']);
});

// Cartes du jeu de base V1.2 ajoutées le 2026-12-13 : accessoires, Rare, Monster Loot, objets cachés, familiers.
test('catalogue V1.2 : Rare, accessoires, butin de monstres, objets cachés, familiers', () => {
  const ITEMS = require('./items.js'), C = Object.fromEntries(ITEMS.map((i) => [i.id, i]));
  const count = (f) => ITEMS.filter(f).length;
  assert.equal(count((i) => i.tier === 'rare' && !i.unique && !i.exp), 52);
  assert.equal(count((i) => i.src === 'loot' && !i.exp), 25);
  assert.equal(count((i) => i.src === 'story' && !i.exp), 30);
  assert.equal(count((i) => i.type === 'familiar'), 4);
  assert.equal(count((i) => i.type === 'accessory' && !i.unique && i.src === 'norank' && !i.exp), 9);
  assert.ok(ITEMS.filter((i) => i.src === 'norank').every((i) => !i.tier && i.type === 'accessory'), 'accessoires V1.2 : sans rang');
  // Valeurs relevées sur les cartes.
  assert.deepEqual([C['rare-003'].dice, C['rare-003'].range, C['rare-003'].hands], [['black', 'blue', 'grey'], 4, 2]);
  assert.deepEqual([C['rare-049'].armor, C['rare-049'].def, C['rare-049'].hp], [1, 3, 16]);
  assert.equal(C['rare-051'].convUp, 'green');
  assert.equal(C['rare-037'].castUp, 'blue');
  assert.equal(C['accessory-008'].hp, 4);
  assert.equal(C['rare-018'].atk, 'any');
  assert.deepEqual(C['loot-020'].bars[0], { cost: { shield: 4 }, gain: '+6 PHYSICAL DMG' });
  for (const i of ITEMS) assert.ok(require('fs').existsSync(i.img.replace(/#.*/, '')), i.img);
});

test('familier tiré d\'une carte : ses icônes comptent (Animism +4 PV, Tatva +1 Mouvement)', () => {
  const ITEMS = require('./items.js'), C = Object.fromEntries(ITEMS.map((i) => [i.id, i]));
  const d = D.sanitizeDeck({ hero: { hp: 10, mov: 3 }, familiar: D.cardToItem(C['familiar-002'], 'familiar') });
  assert.equal(d.familiar.card, 'familiar-002');
  assert.equal(D.deckStats(d, ITEMS).hp, 14);
  assert.deepEqual(D.statSources(d, ITEMS).hp.at(-1), ['Animism', 4]);
  const t = D.sanitizeDeck({ hero: { mov: 3 }, familiar: D.cardToItem(C['familiar-001'], 'familiar') });
  assert.equal(D.deckStats(t, ITEMS).mov, 4);
  // Ancienne fiche : familier saisi à la main, sans carte.
  assert.deepEqual(D.sanitizeDeck({ familiar: { name: 'Chat', note: 'x' } }).familiar, { name: 'Chat', note: 'x', card: '', bonus: { armor: 0, def: 0, hp: 0, mov: 0, conv: null, cast: null } });
});

test('cartes à 2 côtés : le dos est une carte à part (Dweller\'s Long Sword à 2 mains, reliques des baguettes…)', () => {
  const by = (n) => ITEMS.find((i) => i.name === n);
  const dw = by("Dweller's Long Sword (à 2 mains)");
  assert.deepStrictEqual([dw.hands, dw.dice], [2, ['green', 'green']]);
  assert.strictEqual(by('Long Sword (à 2 mains)').hands, 2);
  assert.strictEqual(by('Wand of Coiled Fragments (côté relique)').type, 'relic');
  const cp = by('Chain Pick (côté retourné)');
  assert.deepStrictEqual([cp.dice, cp.range], [['black', 'red', 'green'], 4]);
  for (const n of ['Wand of Missiles (côté relique)', 'Magic Tome (côté retourné)', 'Deflection Core (côté retourné)', 'Wand of Hindsight (côté relique)',
    'Boneshaker, The Monster Beneath (côté retourné)', 'Blue Stone Boomer (côté retourné)', 'Blooming Tome (côté retourné)', 'Radiant Septum Ring (côté retourné)',
    'Chained Grimiore of Perdition (côté retourné)', 'Etched Console (côté retourné)']) assert.ok(by(n), n);
});

test('FINESSE par arme : Dweller\'s Short Sword passe en vert avec Jack of All Blades (case de l\'arme)', () => {
  const d = D.sanitizeDeck({ weapons: [D.cardToItem(card("Dweller's Short Sword"), 'weapons'), D.cardToItem(card("Dweller's Long Sword"), 'weapons')] });
  const f = D.weaponFinesse(d, ITEMS, [{ id: 'jack_all_blades' }]);
  assert.deepEqual(f.dice, [['green'], ['grey']]);
  assert.deepEqual(f.per[0], [{ name: "Dweller's Short Sword", from: 'red', to: 'green', why: 'COMBO : LIGHT par Jack of All Blades' }]);
  // Sans Jack of All Blades : l'autre arme n'est pas LIGHT, la Short Sword reste rouge.
  assert.deepEqual(D.weaponFinesse(d, ITEMS, []).dice[0], ['red']);
});

// Capacités des cartes équipées qui changent une attaque (onglet Attaque) ou une attaque subie (onglet Défense).
// COMBO (p. 89) : « If another Item with (Tag) is also equipped, the listed Ability may be used ».
test('Capacités d\'objets : deux Long Sword, COMBO SWORD +1 et COMBO LONG SWORD éclat +2, appliqués seuls', () => {
  const d = D.sanitizeDeck({ weapons: [D.cardToItem(card('Long Sword'), 'weapons'), D.cardToItem(card('Long Sword'), 'weapons')] });
  const fx = D.itemEffects(d, ITEMS, [], 'atk');
  const auto = fx.filter((e) => e.mode === 'auto' && e.ok);
  assert.equal(auto.length, 4);
  assert.deepEqual(auto.map((e) => e.eff.phys || 0).reduce((a, b) => a + b), 2);
  assert.deepEqual(auto.find((e) => e.eff.sym).eff.sym, { burst: [1, 2, 'phys'] });
});

test('Capacités d\'objets : une Long Sword seule ne remplit pas son COMBO', () => {
  const d = D.sanitizeDeck({ weapons: [D.cardToItem(card('Long Sword'), 'weapons')] });
  const fx = D.itemEffects(d, ITEMS, [], 'atk');
  assert.ok(fx.length >= 2);
  assert.ok(fx.every((e) => !e.ok));
});

test('Capacités d\'objets : EXHAUST de la War Axe = bouton, Marbas Threads selon la tenaille', () => {
  const d = D.sanitizeDeck({ weapons: [D.cardToItem(card('War Axe'), 'weapons')], armor: D.cardToItem(card('Marbas Threads'), 'armor') });
  const fx = D.itemEffects(d, ITEMS, [], 'atk');
  const axe = fx.find((e) => e.card === 'War Axe'), dress = fx.find((e) => e.card === 'Marbas Threads');
  assert.equal(axe.mode, 'tog'); assert.deepEqual(axe.eff.sym, { book: [1, 1, 'phys'] });
  assert.equal(dress.mode, 'auto'); assert.equal(dress.eff.when, 'flank');
});

test('Capacités d\'objets : armures de l\'onglet Défense (réduction, Cuirass)', () => {
  const d = D.sanitizeDeck({ armor: D.cardToItem(card('Ancient Fullplate'), 'armor') });
  const fx = D.itemEffects(d, ITEMS, [], 'def');
  assert.equal(fx.length, 1); assert.equal(fx[0].mode, 'tog'); assert.equal(fx[0].eff.reduce, 4);
  assert.deepEqual(D.itemEffects(d, ITEMS, [], 'atk'), []);
});

test('Capacités d\'objets : bâton dans l\'onglet Sort (jetons Energy, dé de dégâts magiques)', () => {
  const d = D.sanitizeDeck({ weapons: [D.cardToItem(card('The Iridescent'), 'weapons')] });
  const fx = D.itemEffects(d, ITEMS, [], 'spl');
  assert.equal(fx.length, 2);
  assert.deepEqual(D.itemEffect(fx[0], 5), { name: 'The Iridescent', force: 2 });
  assert.deepEqual(D.itemEffect(fx[1], 9), { name: 'The Iridescent', staff: 9 });
  assert.equal(D.itemEffect(fx[1], 0), null);
});

test('aventuriers de l\'histoire : 7 cartes V1.2 cachées (story), Damocles à 6 SP max', () => {
  const st = ADV.filter((a) => a.story);
  assert.deepEqual(st.map((a) => a.name), ['Aisling Dryks', 'Padric Brown', 'Justice Bouchard', 'Damocles Hyde', 'Echo Rehn', "Zafir Al'Kashif", 'Shayliss Arsen']);
  for (const a of st) {
    assert.equal(a.ver, '1.2');
    assert.deepEqual([a.hp, a.def, a.mov, a.sp], [12, 7, 6, 3]);
  }
  const d = D.sanitizeDeck({ hero: D.adventurerToHero(ADV.find((a) => a.id === 'damocles')) });
  assert.equal(d.hero.spMax, 6);
  assert.deepEqual(ADV.find((a) => a.id === 'justice').skills, { presence: 2, lore: 6, agility: 3, perception: 6, strength: 1 });
});

test('aventuriers de l\'histoire : rangés dans l\'ordre où ils rejoignent le groupe (cartes cachées UM)', () => {
  const st = ADV.filter((a) => a.story);
  assert.deepEqual(st.map((a) => a.um), [9, 13, 19, 25, 40, 44, 45]);
  assert.deepEqual(st.map((a) => a.ch), ['2', '2', '3', '3', '4', '4', '4']);
});

// « COMBO: LIGHT — BACKSTAB » (Iridium Dagger, Thief Dagger, Katar…) : BACKSTAB (p. 92) donne +3 dégâts physiques
// en prise en tenaille ; c'est un tag, il ne se cumule pas entre deux armes.
test('Capacités d\'objets : BACKSTAB des dagues, selon la tenaille, une seule fois', () => {
  const two = D.sanitizeDeck({ weapons: [D.cardToItem(card('Iridium Dagger'), 'weapons'), D.cardToItem(card('Thief Dagger'), 'weapons')] });
  const bs = D.itemEffects(two, ITEMS, [], 'atk').filter((e) => /BACKSTAB/.test(e.card));
  assert.equal(bs.length, 1);
  assert.equal(bs[0].ok, true); assert.equal(bs[0].mode, 'auto');
  assert.deepEqual(bs[0].eff, { phys: 3, when: 'flank' });
  assert.deepEqual(D.itemEffect(bs[0], undefined), { name: 'Iridium Dagger (BACKSTAB)', phys: 3, when: 'flank' });
  // Seule, la dague n'a pas d'autre objet LIGHT : COMBO non rempli.
  const one = D.sanitizeDeck({ weapons: [D.cardToItem(card('Iridium Dagger'), 'weapons')] });
  const b1 = D.itemEffects(one, ITEMS, [], 'atk').filter((e) => /BACKSTAB/.test(e.card));
  assert.equal(b1.length, 1); assert.equal(b1[0].ok, false);
});

test("The Joining : −1 PV et Résistance magique en Défense ; The Feasting : −1 PV", () => {
  const d = D.blankDeck();
  const hp = (sel) => D.statSources(d, [], sel).hp;
  assert.deepEqual(hp([{ id: 'the_joining' }, { id: 'the_feasting' }]).slice(-2), [['The Joining', -1], ['The Feasting', -1]]);
  const fx = D.itemEffects(d, [], [{ id: 'the_joining' }], 'def');
  assert.equal(fx.length, 1);
  assert.deepEqual(D.itemEffect(fx[0], true), { name: 'The Joining', resMagic: true });
  assert.equal(D.itemEffects(d, [], [], 'def').length, 0);
});

// Passifs chiffrés des cartes Discipline (texte des cartes V1.2).
test('Aspect +1 Mouvement, Nirvana\'s Mark +2 PV, Physically Perfected +X PV, Ninjutsu +1 Défense', () => {
  const d = D.blankDeck();
  const src = (sel) => D.statSources(d, [], sel.map((id) => ({ id })), DISCIPLINES);
  assert.deepEqual(src(['aspect']).mov, [['Aspect', 1]]);
  assert.deepEqual(src(['nirvanas_mark']).hp, [["Nirvana's Mark", 2]]);
  // X = votre discipline Martial du plus haut niveau (Physically Perfected est elle-même niv. 2).
  assert.deepEqual(src(['physically_perfected']).hp, [['Physically Perfected', 2]]);
  assert.deepEqual(src(['physically_perfected', 'will_to_live']).hp, [['Physically Perfected', 4]]);
  assert.deepEqual(src(['ninjutsu']).def, [['Ninjutsu', 1]]);
  // « If another Ability, other than those on Armor or Cores, passively adds to your Defense, do not Gain this bonus ».
  const w = D.sanitizeDeck({ weapons: [{ name: 'Bouclier', hands: 1, bonus: { def: 1 } }] });
  assert.ok(!D.statSources(w, [], [{ id: 'ninjutsu' }], DISCIPLINES).def.some(([n]) => n === 'Ninjutsu'));
  const a = D.sanitizeDeck({ armor: { name: 'Robe', bonus: { def: 1 } } });
  assert.ok(D.statSources(a, [], [{ id: 'ninjutsu' }], DISCIPLINES).def.some(([n]) => n === 'Ninjutsu'));
  assert.equal(D.deckStats(d, [], [{ id: 'aspect' }], DISCIPLINES).mov, 1);
});

// Emplacements de relique en plus : Seraphim Sidekick (cœur), Quiver et Swashbuckler's Garb (accessoires).
test('Seraphim Sidekick : « may Equip an additional Consumable and Relic » → 4 reliques, 4 consommables', () => {
  const five = ['a', 'b', 'c', 'd', 'e'].map((name) => ({ name }));
  assert.equal(D.sanitizeDeck({ relics: five }).relics.length, 3);
  const s = D.sanitizeDeck({ core: D.cardToItem(card('Seraphim Sidekick'), 'core'), relics: five, consumables: five });
  assert.equal(D.relicLimit(s), 4);
  assert.equal(s.relics.length, 4);
  assert.equal(D.consumableLimit(s), 4);
  assert.deepEqual(D.deckIssues(s, [], DISCIPLINES, ITEMS), []);
  // Rook + Seraphim : 5 consommables.
  const r = D.sanitizeDeck({ hero: D.adventurerToHero(ADV.find((a) => a.id === 'rook')), core: D.cardToItem(card('Seraphim Sidekick'), 'core') });
  assert.equal(D.consumableLimit(r), 5);
});

test('Quiver : 1 relique ARROW hors emplacement, 2 ARROW au plus, du même nom possible', () => {
  const rel = (n) => D.cardToItem(card(n), 'relics');
  const q = D.cardToItem(card('Quiver'), 'accessory');
  const plain = ['Fate Engine', 'Enchanted Piercings', 'Fight Drive'].map(rel);
  // Sans Quiver : 1 ARROW au plus.
  const two = D.sanitizeDeck({ relics: [rel('Barbed Arrows'), rel('Blaque Arrows')] });
  assert.match(D.deckIssues(two, [], DISCIPLINES, ITEMS).join(), /ARROW/);
  // Avec Quiver : 3 reliques + 1 ARROW, sans alerte ; deux fois la même flèche autorisée.
  const ok = D.sanitizeDeck({ accessory: q, relics: plain.concat([rel('Barbed Arrows')]) });
  assert.equal(D.relicLimit(ok), 4);
  assert.deepEqual(D.deckIssues(ok, [], DISCIPLINES, ITEMS), []);
  const same = D.sanitizeDeck({ accessory: q, relics: [rel('Barbed Arrows'), rel('Barbed Arrows')] });
  assert.deepEqual(D.deckIssues(same, [], DISCIPLINES, ITEMS), []);
  // La 4e place est réservée à une ARROW.
  const four = D.sanitizeDeck({ accessory: q, relics: plain.concat([rel('Ring of Blood')]) });
  assert.match(D.deckIssues(four, [], DISCIPLINES, ITEMS).join(), /Quiver/);
  // 3 ARROW : trop, même avec Quiver.
  const three = D.sanitizeDeck({ accessory: q, relics: ['Barbed Arrows', 'Blaque Arrows', 'Ghost Arrows'].map(rel) });
  assert.match(D.deckIssues(three, [], DISCIPLINES, ITEMS).join(), /ARROW/);
});

test("Swashbuckler's Garb : arme à 1 main en relique, texte effacé, Conviction Upgrade de son dé", () => {
  const g = D.cardToItem(card("Swashbuckler's Garb"), 'accessory');
  const ls = card('Long Sword');
  const w = D.cardToItem(ls, 'relics');
  assert.deepEqual([w.bonus.armor, w.bonus.def, w.bonus.hp, w.bonus.mov, w.bonus.conv], [0, 0, 0, 0, 'white']);
  const plain = ['Ring of Blood', 'Markings of Strength', 'Fight Drive'].map((n) => D.cardToItem(card(n), 'relics'));
  const d = D.sanitizeDeck({ accessory: g, relics: plain.concat([w]) });
  assert.equal(D.relicLimit(d), 4);
  assert.deepEqual(D.deckIssues(d, [], DISCIPLINES, ITEMS), []);
  // Amélioration de Conviction comptée ; aucun effet de l'arme (texte effacé).
  assert.ok(D.deckDice(d, ITEMS).convSrc.some(([n, c]) => n === 'Long Sword' && c === 'white'));
  assert.ok(!D.itemEffects(d, ITEMS, [], 'atk').some((e) => e.card === 'Long Sword'));
  // Sans la tenue : arme en relique refusée.
  assert.match(D.deckIssues(D.sanitizeDeck({ relics: [w] }), [], DISCIPLINES, ITEMS).join(), /Swashbuckler/);
  // Arme à 2 mains : refusée.
  const two = ITEMS.find((i) => i.type === 'weapon' && i.hands === 2);
  assert.match(D.deckIssues(D.sanitizeDeck({ accessory: g, relics: [D.cardToItem(two, 'relics')] }), [], DISCIPLINES, ITEMS).join(), /1 main/);
});

// Promo KS 10 pack Resin Kits (cartes 27-44 / 068).
test('KS Resin : les 18 cartes (20 faces) sont au catalogue, avec leur source', () => {
  const ks = ITEMS.filter((i) => i.exp === 'ksr');
  assert.equal(ks.length, 20);
  assert.ok(ks.every((i) => i.img === 'cards/' + i.id + '.jpg'));
  assert.equal(ks.filter((i) => i.src === 'wandering').length, 7);
  assert.deepEqual([card('Void Sword').hands, card('Void Sword (à 2 mains)').hands], [1, 2]);
});

test('KS Resin : Ravishingly Disguised Core donne Défense +4 et Mouvement −1', () => {
  const d = D.sanitizeDeck({ hero: { hp: 10, def: 7, mov: 5 }, core: D.cardToItem(card('Ravishingly Disguised Core'), 'core') });
  assert.deepEqual(D.deckStats(d, ITEMS), { hp: 10, def: 11, armor: 0, mov: 4 });
});

test('KS Resin : Adornments et Cape of the Undying : +1 Armure seulement avec une armure CLOTH', () => {
  const cloth = D.cardToItem(card('Occult Shirt'), 'armor'), plate = D.cardToItem(card('Cuirass'), 'armor');
  const ad = D.cardToItem(card('Adornments of the Dark Divine'), 'relics'), cape = D.cardToItem(card('Cape of the Undying'), 'accessory');
  assert.equal(D.deckStats(D.sanitizeDeck({ armor: cloth, accessory: cape, relics: [ad] }), ITEMS).armor, 2);
  assert.equal(D.deckStats(D.sanitizeDeck({ armor: plate, accessory: cape, relics: [ad] }), ITEMS).armor, 2); // Cuirass seule
  assert.deepEqual(D.statSources(D.sanitizeDeck({ armor: cloth, relics: [ad] }), ITEMS).armor, [['Adornments of the Dark Divine (passif)', 1]]);
});

test('KS Resin : Hair Beads of Ebon Rule : +X PV (X = plus haut niveau de discipline) sans HEAVY', () => {
  const hb = D.cardToItem(card('Hair Beads of Ebon Rule'), 'relics');
  const lvl2 = DISCIPLINES.find((c) => c.lvl === 2), lvl1 = DISCIPLINES.find((c) => c.lvl === 1);
  const sel = [{ id: lvl1.id }, { id: lvl2.id }];
  assert.equal(D.deckStats(D.sanitizeDeck({ relics: [hb] }), ITEMS, sel, DISCIPLINES).hp, 2);
  // Avec une arme HEAVY : rien.
  const sc = D.cardToItem(card('Arsen Heirloom Scythe'), 'weapons');
  assert.equal(D.deckStats(D.sanitizeDeck({ weapons: [sc], relics: [hb] }), ITEMS, sel, DISCIPLINES).hp, 0);
  // Sans discipline : rien.
  assert.equal(D.deckStats(D.sanitizeDeck({ relics: [hb] }), ITEMS, [], DISCIPLINES).hp, 0);
});

test('KS Resin : Minimalist Garb, Minimalist Quiver et Pushle retirent 1 consommable chacun', () => {
  assert.equal(D.consumableLimit(D.sanitizeDeck({ accessory: D.cardToItem(card('Minimalist Garb'), 'accessory') })), 2);
  assert.equal(D.consumableLimit(D.sanitizeDeck({ accessory: D.cardToItem(card('Pushle, Parasitic Clothing'), 'accessory') })), 2);
  const mq = D.cardToItem(card('Minimalist Quiver'), 'relics');
  assert.equal(D.consumableLimit(D.sanitizeDeck({ accessory: D.cardToItem(card('Minimalist Garb'), 'accessory'), relics: [mq] })), 1);
});

test('KS Resin : Minimalist Quiver (relique) agit comme Quiver pour les ARROW, 1 seul QUIVER', () => {
  const rel = (n) => D.cardToItem(card(n), 'relics');
  const mq = rel('Minimalist Quiver');
  const ok = D.sanitizeDeck({ relics: [mq, rel('Fate Engine'), rel('Fight Drive'), rel('Barbed Arrows')] });
  assert.equal(D.relicLimit(ok), 4);
  assert.deepEqual(D.deckIssues(ok, [], DISCIPLINES, ITEMS), []);
  const both = D.sanitizeDeck({ accessory: D.cardToItem(card('Quiver'), 'accessory'), relics: [mq] });
  assert.match(D.deckIssues(both, [], DISCIPLINES, ITEMS).join(), /QUIVER/);
});

// Autres extensions et promos (relevé du 2026-12-14) : images en planches, cartes/x-<code>.jpg#<rang>-<nombre>.
test('extensions : objets de KS1, Lupercalia, Hungry Tide, Shadow Harbinger, Trail of a Princess, Pit Boss, Cave Sickle Queen', () => {
  const n = (e) => ITEMS.filter((i) => i.exp === e && i.type !== 'upgrade').length;
  assert.deepEqual(['ks1', 'lup', 'ht', 'sh', 'tp', 'pb', 'csq'].map(n), [6, 17, 31, 9, 4, 17, 21]);
  const ht = ITEMS.filter((i) => i.exp === 'ht');
  assert.ok(ht.every((i, k) => i.img === 'cards/x-ht.jpg#' + k + '-31'));
  // Pas de nom en double dans le catalogue, sauf les faces retournées et variantes nommées.
  const names = ITEMS.filter((i) => i.type !== 'upgrade').map((i) => i.name);
  const dup = names.filter((x, k) => names.indexOf(x) !== k);
  assert.ok(dup.every((x) => ['Chipped Chitin'].includes(x) || ITEMS.filter((i) => i.name === x).every((i) => !i.exp)), dup.join());
  const sb = card('Stay-Hot Trunks');
  assert.deepEqual([sb.armor, sb.def, sb.hp, sb.mov], [0, 1, 6, 1]);
});

// Passifs des extensions (2026-12-14).
test('HEAVY (p. 93) : −1 Mouvement par objet HEAVY ; Minimalist Garb ignore le premier', () => {
  const sc = D.cardToItem(card('Arsen Heirloom Scythe'), 'weapons'); // HEAVY
  const hero = { hp: 10, def: 7, mov: 5 };
  assert.equal(D.deckStats(D.sanitizeDeck({ hero, weapons: [sc] }), ITEMS).mov, 4);
  assert.deepEqual(D.statSources(D.sanitizeDeck({ hero, weapons: [sc] }), ITEMS).mov.slice(-1), [['HEAVY (p. 93)', -1]]);
  // Garb : +1 Mouvement (icône) et la pénalité du premier HEAVY ignorée.
  const g = D.cardToItem(card('Minimalist Garb'), 'accessory');
  assert.equal(D.deckStats(D.sanitizeDeck({ hero, weapons: [sc], accessory: g }), ITEMS).mov, 6);
  // Deux objets HEAVY : −2.
  const ab = D.cardToItem(card('Animate Breastplate'), 'armor');
  assert.equal(D.deckStats(D.sanitizeDeck({ hero, weapons: [sc], armor: ab }), ITEMS).mov, 3);
});

test('Infused Runestone : COMBO HEAVY, +2 PV par tag HEAVY équipé', () => {
  const rs = D.cardToItem(card('Infused Runestone'), 'core'); // Défense +2, PV +2
  const sc = D.cardToItem(card('Arsen Heirloom Scythe'), 'weapons');
  const ab = D.cardToItem(card('Animate Breastplate'), 'armor'); // PV +2
  assert.equal(D.deckStats(D.sanitizeDeck({ core: rs }), ITEMS).hp, 2);
  assert.equal(D.deckStats(D.sanitizeDeck({ core: rs, weapons: [sc] }), ITEMS).hp, 4);
  assert.equal(D.deckStats(D.sanitizeDeck({ core: rs, weapons: [sc], armor: ab }), ITEMS).hp, 2 + 2 + 4);
});

test('Obscene Rings : Armure imprimée de l\'armure à 0 ; Défense +1 perdue si un autre objet (hors armure et cœur) en donne', () => {
  const ring = D.cardToItem(card('Obscene Rings'), 'accessory'); // Défense +1, PV +2
  const cu = D.cardToItem(card('Cuirass'), 'armor'); // Armure 2
  const dc = D.cardToItem(card('Defensive Core'), 'core'); // Défense +1
  const s = D.deckStats(D.sanitizeDeck({ hero: { def: 7 }, armor: cu, core: dc, accessory: ring }), ITEMS);
  assert.deepEqual([s.armor, s.def], [0, 9]);
  const rel = { name: 'Marque', bonus: { def: 1 } };
  assert.equal(D.deckStats(D.sanitizeDeck({ hero: { def: 7 }, core: dc, accessory: ring, relics: [rel] }), ITEMS).def, 9);
});

test('Byon Byon Bōto Keys et Companion Harness : relique en plus ; sacs plus grands', () => {
  const rel = (n) => D.cardToItem(card(n), 'relics');
  assert.equal(D.relicLimit(D.sanitizeDeck({ relics: [rel('Byon Byon Bōto Keys')] })), 4);
  const h = rel('Companion Harness');
  assert.equal(D.relicLimit(D.sanitizeDeck({ relics: [h] })), 3);
  assert.equal(D.relicLimit(D.sanitizeDeck({ relics: [h], companion: { name: 'Adlet Pup' } })), 4);
  assert.equal(D.packLimit(D.sanitizeDeck({})), 3);
  assert.equal(D.packLimit(D.sanitizeDeck({ relics: [h] })), 5);
  assert.equal(D.packLimit(D.sanitizeDeck({ accessory: D.cardToItem(card('Ye Olde Bag of Holding'), 'accessory') })), 6);
  const six = ['a', 'b', 'c', 'd', 'e', 'f'].map((name) => ({ name }));
  assert.equal(D.sanitizeDeck({ relics: [rel("Hedonist's Potion Bag")], pack: six }).pack.length, 6);
  // Hedonist's Potion Bag : les 3 places en plus seulement pour POTION, ALCOHOL, DRUG ou TOBACCO.
  const d = D.sanitizeDeck({ relics: [rel("Hedonist's Potion Bag")], pack: six });
  assert.match(D.deckIssues(d, [], DISCIPLINES, ITEMS).join(), /Hedonist/);
  const pots = six.slice(0, 3).concat(['Arkallan Beard Oil', "Capital's Curative Cordial", 'Sickle Remedy Applicator'].map((n) => D.cardToItem(card(n), 'pack')));
  assert.deepEqual(D.deckIssues(D.sanitizeDeck({ relics: [rel("Hedonist's Potion Bag")], pack: pots }), [], DISCIPLINES, ITEMS), []);
});

test('onglet Défense : jeton Energy des maillots (+2 Armure), Bodysuit en terrain gênant (+1 Défense), Animate Breastplate', () => {
  const fx = (d) => D.itemEffects(D.sanitizeDeck(d), ITEMS, [], 'def');
  const sw = fx({ armor: D.cardToItem(card('Stay-Hot Trunks'), 'armor') });
  assert.deepEqual(D.itemEffect(sw[0], true), { name: 'Stay-Hot Trunks', armor: 2 });
  const bs = fx({ armor: D.cardToItem(card('Bodysuit of Allurement'), 'armor') });
  assert.deepEqual(D.itemEffect(bs[0], true), { name: 'Bodysuit of Allurement', def: 1 });
  const ab = fx({ armor: D.cardToItem(card('Animate Breastplate'), 'armor') });
  assert.deepEqual(D.itemEffect(ab.find((e) => e.mode === 'amt'), 2), { name: 'Animate Breastplate', armor: -2 });
  assert.equal(fx({ armor: D.cardToItem(card("Naiad's Girdle"), 'armor') }).length, 2);
});

// Coral Extract (côté Coral Loa, HT) : « If you do not have a Conviction Upgrade printed on an equipped Item, Gain
// Conviction Upgrade: X, where X equals a die printed on one of your equipped Weapons ».
test('Coral Extract : amélioration de Conviction = un dé imprimé sur une arme équipée', () => {
  const coral = ITEMS.find((i) => i.id === 'ht-022');
  const sword = D.cardToItem(card('Magic Staff'), 'weapons');
  sword.dice = ['green', 'black'];
  const d = D.sanitizeDeck({ weapons: [sword], consumables: [D.cardToItem(coral, 'consumables')] });
  const x = D.deckDice(d, ITEMS);
  assert.deepEqual(x.conv, ['green', 'purple']);
  assert.deepEqual(x.convSrc, [['Coral Extract (côté retourné)', 'green']]);
  // Sans arme : rien.
  assert.deepEqual(D.deckDice(D.sanitizeDeck({ consumables: [D.cardToItem(coral, 'consumables')] }), ITEMS).conv, ['purple', 'purple']);
  // Avec une amélioration imprimée sur un objet équipé : Coral Extract ne donne rien.
  const d2 = D.sanitizeDeck({ weapons: [sword], core: D.cardToItem(card('Deflection Core'), 'core'), consumables: [D.cardToItem(coral, 'consumables')] });
  assert.deepEqual(D.deckDice(d2, ITEMS).convSrc.map((s) => s[0]), ['Deflection Core']);
});
test("Swashbuckler's Garb : son « X » n'est pas une couleur de dé", () => {
  const d = D.sanitizeDeck({ accessory: D.cardToItem(ITEMS.find((i) => i.id === 'accessory-004'), 'accessory') });
  assert.deepEqual(D.deckDice(d, ITEMS).conv, ['purple', 'purple']);
});
// Passif affiché sur la ligne de l'objet (Collar of Ebon Rule : +1 Armure sans HEAVY).
test('passiveOf : bonus de passif d\'un objet de la fiche', () => {
  const collar = ITEMS.find((i) => i.name === 'Collar of Ebon Rule');
  const d = D.sanitizeDeck({ relics: [D.cardToItem(collar, 'relics')] });
  assert.deepEqual(D.passiveOf(d, ITEMS, [], DISCIPLINES, collar.id), { armor: 1 });
  assert.equal(D.passiveOf(d, ITEMS, [], DISCIPLINES, 'nope'), null);
});
// Famille d'une carte pour le tri du sélecteur : 1er tag qui n'est pas un tag de rang ou de matière.
test('itemFamily : famille de la carte', () => {
  const f = (n) => D.itemFamily(ITEMS.find((i) => i.name === n));
  assert.equal(f('Magic Staff'), 'SPELLCRAFT');
  assert.equal(f('Collar of Ebon Rule'), '');
  assert.equal(D.itemFamily({ tags: 'MONSTER LOOT • MATERIAL • SWORD' }), 'SWORD');
  assert.equal(D.itemFamily({ tags: 'DOUBLE • LIGHT' }), '');
});

// Objets et améliorations qui augmentent la Force d'un sort (« When determining the Force of a Spell, add +1 to the roll »).
test('Sort : Imbued, Runa\'s Poppet, Wand of the Depths et Otherworldly ajoutent de la Force', () => {
  const staff = D.cardToItem(card('Magic Staff'), 'weapons'); staff.upg = ['Imbued'];
  const wand = D.cardToItem(card('Wand of the Depths'), 'weapons');
  const d = D.sanitizeDeck({ weapons: [staff], relics: [D.cardToItem(card("Runa's Poppet"), 'relics')] });
  const fx = D.itemEffects(d, ITEMS, [], 'spl').concat(D.itemEffects(D.sanitizeDeck({ weapons: [wand] }), ITEMS, [], 'spl'));
  const of = (n) => fx.filter((e) => e.card === n);
  assert.deepEqual(D.itemEffect(of('Imbued')[0], true), { name: 'Imbued', force: 1 });
  assert.deepEqual(D.itemEffect(of("Runa's Poppet")[0], true), { name: "Runa's Poppet", force: 1 });
  assert.deepEqual(D.itemEffect(of('Wand of the Depths')[0], true), { name: 'Wand of the Depths', force: 1 });
  assert.equal(D.itemEffect(of('Imbued')[0], false), null);
  // Otherworldly : automatique, +1 Force si le dé d'incantation montre 2 livres.
  const o = D.sanitizeDeck({ weapons: [Object.assign(D.cardToItem(card('Magic Staff'), 'weapons'), { upg: ['Otherworldly'] })] });
  const ow = D.itemEffects(o, ITEMS, [], 'spl').find((e) => e.card === 'Otherworldly');
  assert.deepEqual(D.itemEffect(ow), { name: 'Otherworldly', bookForce: 2 });
});

test('Sort : Wand of Coiled Fragments (COMBO WAND côté arme, sans COMBO côté relique)', () => {
  const wcf = D.cardToItem(card('Wand of Coiled Fragments'), 'weapons');
  const alone = D.itemEffects(D.sanitizeDeck({ weapons: [wcf] }), ITEMS, [], 'spl').find((e) => e.card === 'Wand of Coiled Fragments');
  assert.equal(alone.ok, false);
  const two = D.itemEffects(D.sanitizeDeck({ weapons: [wcf, D.cardToItem(card('Wand of the Depths'), 'weapons')] }), ITEMS, [], 'spl').find((e) => e.card === 'Wand of Coiled Fragments');
  assert.equal(two.ok, true); assert.deepEqual(D.itemEffect(two, true), { name: 'Wand of Coiled Fragments', castChoose: true });
  const rel = D.itemEffects(D.sanitizeDeck({ relics: [D.cardToItem(ITEMS.find((i) => i.id === 'uncommon-049'), 'relics')] }), ITEMS, [], 'spl');
  assert.equal(rel.length, 1); assert.equal(rel[0].ok, true);
});

test('Companion Harness, Byon Byon : la relique en plus reste sur la fiche (la limite se calcule avec les reliques équipées)', () => {
  const rel = (n) => D.cardToItem(card(n), 'relics');
  const more = ['a', 'b', 'c', 'e'].map((name) => ({ name }));
  const pup = { name: 'Adlet Pup' };
  const d = D.sanitizeDeck({ relics: [rel('Companion Harness')].concat(more), companion: pup });
  assert.deepEqual(d.relics.map((r) => r.name), ['Companion Harness', 'a', 'b', 'c']);
  assert.deepEqual(D.deckIssues(d, [], DISCIPLINES, ITEMS), []);
  // La place du sac dans la liste ne compte pas.
  assert.equal(D.sanitizeDeck({ relics: more.slice(0, 3).concat(rel('Companion Harness')), companion: pup }).relics.length, 4);
  // Sans compagnon, pas de relique en plus.
  assert.equal(D.sanitizeDeck({ relics: [rel('Companion Harness')].concat(more) }).relics.length, 3);
  // Pupper Supplies donne le compagnon Adlet Pup.
  assert.equal(D.sanitizeDeck({ relics: [rel('Companion Harness'), rel('Pupper Supplies')].concat(more) }).relics.length, 4);
  assert.equal(D.sanitizeDeck({ relics: [rel('Byon Byon Bōto Keys')].concat(more) }).relics.length, 4);
  // Quiver avec le Harness : l'emplacement réservé à une ARROW reste réservé.
  const q = D.sanitizeDeck({ relics: [rel('Companion Harness')].concat(more), companion: pup, accessory: D.cardToItem(card('Quiver'), 'accessory') });
  assert.equal(q.relics.length, 5);
  assert.match(D.deckIssues(q, [], DISCIPLINES, ITEMS).join(), /Quiver/);
});

const COMP = require('./companions.js');
const comp = (n) => D.companionToSlot(COMP.find((c) => c.name === n));

test('compagnons (p. 71) : 10 cartes, une seule sur la fiche, carte gardée à l\'import', () => {
  assert.equal(COMP.length, 10);
  assert.equal(new Set(COMP.map((c) => c.id)).size, 10);
  assert.equal(COMP.filter((c) => c.ch).length, 4, 'les 4 compagnons du jeu de base ont leur chapitre');
  for (const c of COMP) assert.ok(c.text && c.hid && (c.ch || c.exp), c.name);
  const d = D.sanitizeDeck({ companion: comp('Eli') });
  assert.deepEqual(d.companion, { name: 'Eli', note: '', card: 'comp-eli' });
  assert.deepEqual(D.sanitizeDeck({ companion: { name: 'Tom', note: 'x' } }).companion, { name: 'Tom', note: 'x', card: '' });
  const relics = ['a', 'b', 'c'].map((name) => ({ name }));
  assert.equal(D.relicLimit(D.sanitizeDeck({ relics: [{ name: 'Companion Harness', card: 'pb-001' }].concat(relics), companion: comp('Eli') })), 4);
});

test('Bound Aisling : −2 Mouvement, avec sa source, et esquive interdite', () => {
  const d = D.sanitizeDeck({ hero: { mov: 6 }, companion: comp('Bound Aisling') });
  assert.equal(D.deckStats(d, [], [], DISCIPLINES).mov, 4);
  assert.deepEqual(D.statSources(d, [], [], DISCIPLINES).mov[1], ['Bound Aisling', -2]);
  assert.equal(D.cantDodge(d), true);
  assert.equal(D.cantDodge(D.sanitizeDeck({ companion: comp('Eli') })), false);
  assert.equal(D.cantDodge(D.blankDeck()), false);
  const c = COMP.find((x) => x.name === 'Bound Aisling'); assert.equal(c.mov, -2); assert.ok(c.noDodge);
});

test('compagnons à vérifier : Gage pour Remi seulement, Pupper Supplies amène déjà Adlet Pup', () => {
  const iss = (o) => D.deckIssues(D.sanitizeDeck(o), [], DISCIPLINES).filter((t) => /Gage|Pupper/.test(t)).length;
  assert.equal(iss({ hero: { adv: 'remi', name: 'Remi Moretti' }, companion: comp('Gage') }), 0);
  assert.equal(iss({ hero: { adv: 'rook', name: 'Rook Lars' }, companion: comp('Gage') }), 1);
  assert.equal(iss({ companion: comp('Gage') }), 0);
  const pup = { name: 'Pupper Supplies', card: 'pb-011' };
  assert.equal(iss({ relics: [pup], companion: comp('Eli') }), 1);
  assert.equal(iss({ relics: [pup], companion: comp('Adlet Pup') }), 0);
  assert.equal(iss({ relics: [pup] }), 0);
});

// ---------- Relances du jet d'attaque ----------
const rrOf = (d, sel) => D.itemEffects(D.sanitizeDeck(d), ITEMS, sel || [], 'atk').filter((e) => e.eff && e.eff.reroll);
const byName = (n) => ITEMS.find((i) => i.name === n);
test("relance : deux Short Sword (LIGHT) → chacune relance 1 dé ; seule, COMBO non rempli", () => {
  const w = D.cardToItem(byName('Short Sword'), 'weapons');
  const two = rrOf({ weapons: [w, { ...w }] });
  assert.deepEqual(two.map((e) => [e.ok, e.eff.reroll]), [[true, 'one'], [true, 'one']]);
  assert.notEqual(two[0].id, two[1].id);
  assert.equal(rrOf({ weapons: [w] })[0].ok, false);
  assert.deepEqual(D.itemEffect(two[0], true), { name: 'Short Sword', reroll: 'one' });
  assert.equal(D.itemEffect(two[0], false), null);
});
test("relance : consommable équipé (Demon Voucher) → dés au choix", () => {
  const e = rrOf({ consumables: [D.cardToItem(byName('Demon Voucher'), 'consumables')] });
  assert.deepEqual(e.map((x) => [x.card, x.eff.reroll]), [['Demon Voucher', 'any']]);
});
test("relance : chaque carte de la liste existe et son texte parle bien de re-roll", () => {
  for (const n of Object.keys(D.REROLL_FX.atk).concat(Object.keys(D.REROLL_FX.spl))) { const c = ITEMS.filter((i) => i.name.toLowerCase() === n); assert.ok(c.length, n); for (const x of c) assert.match(x.text, /re-roll/i, n); }
});
test("The Joy Wrecker : jetons dépensés → aucune relance", () => {
  const w = D.cardToItem(byName('The Joy Wrecker'), 'weapons');
  const e = D.itemEffects(D.sanitizeDeck({ weapons: [w] }), ITEMS, [], 'atk').find((x) => x.mode === 'amt');
  assert.deepEqual(D.itemEffect(e, 2), { name: 'The Joy Wrecker', phys: 4, noReroll: true });
});

test("relance d'un sort : Wand of Manipulation, COMBO WAND côté arme, COMBO SPELLCRAFT côté retourné", () => {
  const W = byName('Wand of Manipulation'), Rl = byName('Wand of Manipulation (côté retourné)');
  const f = (d) => D.itemEffects(D.sanitizeDeck(d), ITEMS, [], 'spl').filter((e) => e.eff && e.eff.reroll);
  assert.deepEqual(f({ weapons: [D.cardToItem(W, 'weapons')] }).map((e) => [e.ok, e.eff.reroll]), [[false, 'conv']]);
  const two = f({ weapons: [D.cardToItem(byName('Wand of the Depths'), 'weapons')], relics: [D.cardToItem(Rl, 'relics')] });
  assert.ok(two.some((e) => e.ok && e.eff.reroll === 'conv' && /SPELLCRAFT/.test(e.t)));
});
