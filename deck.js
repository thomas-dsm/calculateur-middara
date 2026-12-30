// Fiche de personnage Middara (deck) : limites d'équipement du livre V1.2 p. 24 et 26. Fonctions pures.
(function (root) {
  const T = (typeof globalThis !== 'undefined' && globalThis.T) || ((s) => s);
  const FORMAT = 'middara-deck';
  const VERSION = 1;
  const TIERS = ['', 'mundane', 'common', 'uncommon', 'rare'];
  const PACK_TYPES = ['other', 'weapon', 'armor', 'core', 'accessory', 'relic', 'consumable', 'familiar'];
  // Type d'attaque de l'arme (icônes p. 89) : mêlée, distance, ou « * » qui prend le type de l'arme associée.
  const ATK = ['melee', 'ranged', 'any'];
  const COLORS = ['black', 'white', 'teal', 'green', 'blue', 'purple', 'orange', 'red', 'grey'];
  // ITEM LIMITS (p. 24) : 2 mains d'armes, 3 reliques, 3 consommables, 1 familier, 1 compagnon,
  // 1 armure, 1 cœur, 1 accessoire ; un sac (Pack) de 3 objets en plus.
  const LIMITS = { hands: 2, relics: 3, consumables: 3, pack: 3 };

  const int = (v, max) => { const x = Math.trunc(Number(v)); return Number.isFinite(x) ? Math.min(max || 999, Math.max(0, x)) : 0; };
  const str = (v, max) => (typeof v === 'string' ? v.trim().slice(0, max || 40) : '');
  const obj = (v) => (v && typeof v === 'object' && !Array.isArray(v) ? v : {});
  const arr = (v) => (Array.isArray(v) ? v : []);
  const pick = (v, list) => (list.includes(v) ? v : list[0]);
  const note = (v) => str(v, 200);

  // card : id de la carte du catalogue (items.js) ; bonus : Armure, Défense, PV, Mouvement imprimés sur la carte.
  // extra : anciennes fiches où l'Armure et la Défense de l'armure et du cœur étaient à part.
  // conv / cast : amélioration de Conviction / d'incantation (p. 33) ; null = celle de la carte du catalogue (anciennes fiches).
  const upc = (v) => (v === undefined || v === null ? null : COLORS.includes(v) && v !== 'black' ? v : '');
  // Le Mouvement d'un objet peut être négatif (Ravishingly Disguised Core : −1).
  const sint = (v) => { const x = Math.trunc(Number(v)); return Number.isFinite(x) ? Math.min(99, Math.max(-99, x)) : 0; };
  const bonusOf = (o, extra) => { const b = obj(o.bonus), x = extra || {}; return { armor: int(b.armor) + int(x.armor), def: int(b.def) + int(x.def), hp: int(b.hp), mov: sint(b.mov), conv: upc(b.conv), cast: upc(b.cast) }; };
  const cardId = (v) => str(v);
  const item = (o) => ({ name: str(o.name), tier: pick(o.tier, TIERS), note: note(o.note), card: cardId(o.card), bonus: bonusOf(o) });
  const syms = (o) => { const y = obj(o); return { shield: int(y.shield), burst: int(y.burst), book: int(y.book) }; };
  // Dés de Conviction de la carte d'aventurier : « 2 PURPLE when making a Conviction Check » par défaut (p. 33).
  const convBase = (v) => (Array.isArray(v) ? v.filter((c) => COLORS.includes(c) && c !== 'black').slice(0, 4) : ['purple', 'purple']);
  const SKILLS = ['presence', 'lore', 'agility', 'perception', 'strength'];
  const skillsOf = (v) => { const o = obj(v); return Object.fromEntries(SKILLS.map((k) => [k, int(o[k], 20)])); };
  const clean = {
    // cast : couleur du dé d'incantation imprimé sur la carte d'aventurier (p. 53), '' si aucun.
    // adv : id de l'aventurier de base (adventurers.js) ; sp / spMax : Stamina Recovery Bar (p. 25) ; skills : compétences.
    hero: (o) => ({ adv: str(o.adv), sp: int(o.sp, 9), spMax: int(o.spMax, 9), skills: skillsOf(o.skills), name: str(o.name), hp: int(o.hp), def: int(o.def), mov: int(o.mov), cast: pick(o.cast, [''].concat(COLORS)), conv: convBase(o.conv), note: note(o.note) }),
    armor: (o) => ({ ...item(o), bonus: bonusOf(o, { armor: o.armor, def: o.def }), upg: str(o.upg) }),
    core: (o) => ({ ...item(o), bonus: bonusOf(o, { def: o.def }), upg: str(o.upg) }),
    accessory: item,
    // Familier (p. 24 : 1 au plus) : carte du catalogue possible ; ses icônes comptent comme celles d'un objet équipé.
    familiar: (o) => { const it = item(o); return { name: it.name, note: it.note, card: it.card, bonus: it.bonus }; },
    // Compagnon (p. 71 : 1 au plus, hors limite d'objets) : carte de companions.js possible.
    companion: (o) => ({ name: str(o.name), note: note(o.note), card: cardId(o.card) })
  };

  // Objets qui donnent un emplacement de relique en plus.
  // Seraphim Sidekick (cœur) : « You may Equip an additional Consumable and Relic ».
  // Quiver : « You may Equip an ARROW Item as though it did not take up a Relic Slot. Your Equipped ARROW limit
  //   is increased to 2 and they may be the same named Relic » ; Swashbuckler's Garb : « You can equip a 1-HANDED
  //   weapon as a Relic, it doesn't take up a Relic slot ». Un seul accessoire : jamais les deux à la fois.
  // Minimalist Quiver (relique, promo KS Resin) a le même texte que Quiver pour les ARROW.
  const SERAPHIM = 'rare-053', QUIVER = 'accessory-003', GARB = 'accessory-004', MINI_QUIVER = 'ksr-004';
  const seraphim = (d) => !!(d.core && d.core.card === SERAPHIM);
  const miniQuiver = (d) => arr(d.relics).some((r) => r && r.card === MINI_QUIVER);
  const freeSlot = (d) => (d.accessory && (d.accessory.card === QUIVER || d.accessory.card === GARB) ? d.accessory.card : miniQuiver(d) ? QUIVER : '');
  // « The maximum amount of Consumables you can equip is reduced by 1 » : Minimalist Garb, Minimalist Quiver, Pushle.
  const CONS_MINUS = ['ksr-002', 'ksr-004', 'ksr-015'];
  const consMinus = (d) => [d.accessory].concat(arr(d.relics)).filter((o) => o && CONS_MINUS.includes(o.card)).length;
  // Rook Lars, Grand Physique : « Rook may equip an additional Consumable ».
  const consumableLimit = (d) => LIMITS.consumables + (d.hero && /^rook$/.test(d.hero.adv) ? 1 : 0) + (seraphim(d) ? 1 : 0) - consMinus(d);
  // Byon Byon Bōto Keys : « You may Equip an additional Relic ». Companion Harness : « COMBO: COMPANION — You may equip
  // an additional Relic » (un compagnon nommé sur la fiche, ou Pupper Supplies : « You gain […] Adlet Pup »).
  const BYON = 'tp-004', HARNESS = 'pb-001', BAG_HOLDING = 'pb-012', HEDONIST = 'ksr-011', GARB_MINI = 'ksr-002', RINGS = 'ks1-004';
  const isHarness = (r) => r && r.card === HARNESS;
  const hasRelic = (d, id) => arr(d.relics).some((r) => r && r.card === id);
  const hasCompanion = (d) => !!(d.companion && (d.companion.name || d.companion.card)) || hasRelic(d, 'pb-011');
  const companionToSlot = (c) => ({ name: c.name, note: '', card: c.id });
  // Bound Aisling (Trail of a Princess) : « PASSIVE Gain -2 [Movement] and you can not DODGE or make Jump Checks ».
  const BOUND_AISLING = 'comp-bound-aisling';
  const cantDodge = (d) => !!(d && d.companion && d.companion.card === BOUND_AISLING);
  const relicLimit = (d) => LIMITS.relics + (seraphim(d) ? 1 : 0) + (freeSlot(d) ? 1 : 0) + (hasRelic(d, BYON) ? 1 : 0) + (hasRelic(d, HARNESS) && hasCompanion(d) ? 1 : 0);
  // Sac : Companion Harness « Your Pack size increases by 2 », Ye Olde Bag of Holding « Increase your Pack Size by 3 »,
  // Hedonist's Potion Bag « 3 additional Items in your Pack so long as they contain the POTION, ALCOHOL, DRUG, or TOBACCO Tag ».
  const packLimit = (d) => LIMITS.pack + (hasRelic(d, HARNESS) ? 2 : 0) + (d.accessory && d.accessory.card === BAG_HOLDING ? 3 : 0) + (hasRelic(d, HEDONIST) ? 3 : 0);
  // Carte d'aventurier de base → valeurs de la fiche (la capacité reste lisible sur la carte).
  function adventurerToHero(a) {
    return { adv: a.id, name: a.name, hp: a.hp, def: a.def, mov: a.mov, sp: a.sp, spMax: a.spMax, skills: { ...a.skills }, conv: a.conv.slice(), cast: a.cast, note: '' };
  }
  function blankDeck() { return sanitizeDeck({}); }

  // opts.gigas : le personnage a Gigas Grip (p. 75) ; sans opts, les 2 mains du livre s'appliquent (p. 24).
  function sanitizeDeck(raw, opts) {
    const gigas = !!(opts && opts.gigas);
    const r = obj(raw);
    const d = {};
    for (const k of Object.keys(clean)) d[k] = clean[k](obj(r[k]));
    // Armes : 1 ou 2 mains, 1 amélioration par main (p. 24, 26), dans la limite de 2 mains.
    d.weapons = [];
    let used = 0;
    for (const w of arr(r.weapons).map(obj)) {
      const hands = Number(w.hands) === 2 ? 2 : 1, atk = pick(w.atk, ATK);
      const cost = handCost({ hands, atk }, gigas);
      if (d.weapons.length >= 2 || used + cost > LIMITS.hands) continue;
      used += cost;
      // pierce : perce-armure ; sym / symRoll : dégâts physiques / bonus au jet par symbole. Repris par l'onglet Attaque.
      d.weapons.push({ ...item(w), hands, dice: arr(w.dice).filter((c) => COLORS.includes(c)).slice(0, 8), upg: arr(w.upg).map((u) => str(u)).slice(0, hands), atk, pierce: int(w.pierce), sym: syms(w.sym), symRoll: syms(w.symRoll) });
    }
    // La limite dépend des reliques elles-mêmes (Companion Harness, Byon Byon, Minimalist Quiver) : la recalculer après chaque coupe.
    d.relics = arr(r.relics).map(obj).map(item);
    const countRelics = (d) => d.relics.filter((r) => !isHarness(r)).length;
    while (countRelics(d) > relicLimit(d)) {
      const idx = d.relics.findIndex((r) => !isHarness(r));
      if (idx >= 0) d.relics.splice(idx, 1);
      else break;
    }
    d.consumables = arr(r.consumables).map(obj).map((c) => ({ name: str(c.name), note: note(c.note), card: cardId(c.card) })).slice(0, consumableLimit(d));
    d.pack = arr(r.pack).map(obj).map((p) => ({ name: str(p.name), type: pick(p.type, PACK_TYPES), note: note(p.note), card: cardId(p.card) })).slice(0, packLimit(d));
    d.otherDisc = [...new Set(arr(r.otherDisc).map((s) => str(s)).filter(Boolean))].slice(0, 40);
    d.gold = int(r.gold, 99999);
    d.xp = int(r.xp, 99999);
    return d;
  }

  // Gigas Grip (p. 75) : « may equip 2 (2-Handed) (Melee) or (Melee/Ranged) Weapons as if they were
  // 1 (1-Handed) Weapons » ; jamais une arme à 2 mains à distance seule.
  const gripped = (w, gigas) => gigas && w.hands === 2 && w.atk !== 'ranged';
  const handCost = (w, gigas) => (w.hands === 2 && !gripped(w, gigas) ? 2 : 1);
  // Les fiches gardent les armes tenues grâce à Gigas Grip même sans la discipline : deckIssues le signale.
  const LENIENT = { gigas: true };
  const handsUsed = (d, gigas) => arr(d.weapons).reduce((s, w) => s + handCost(w, gigas), 0);
  const hasGigas = (sel) => arr(sel).some((s) => s && s.id === 'gigas_grip');

  // Valeurs de la carte d'aventurier + icônes des objets équipés (p. 25-27) : chaque objet équipé
  // (armes, armure, cœur, accessoire, reliques) peut donner Armure, Défense, PV et Mouvement. Le sac et les consommables
  // ne comptent pas (« Items in an Adventurer's Pack do not affect », p. 24). Avec le catalogue, les
  // améliorations nommées ajoutent aussi leurs icônes (Bulky, Etherium, Sentient).
  // statSources : pour chaque stat, la liste [source, valeur] (« Carte d'aventurier » puis chaque objet).
  // Objets équipés avec leur carte du catalogue (le sac ne compte pas, p. 24).
  function equipped(d, items) {
    const C = Object.fromEntries(arr(items).map((i) => [i.id, i]));
    return d.weapons.concat([d.armor, d.core, d.accessory, d.familiar], d.relics).map((o) => ({ o, c: C[o.card] && !(d.relics.includes(o) && C[o.card].type === 'weapon') ? C[o.card] : null })).filter((x) => x.o.name || x.c);
  }
  // Bonus de passif d'une carte équipée (Collar of Ebon Rule…), pour l'afficher sur la ligne de l'objet ; null sans passif actif.
  function passiveOf(d, items, sel, catalog, id) {
    const C = Object.fromEntries(arr(items).map((i) => [i.id, i])), c = C[id]; if (!c || !c.pass) return null;
    const src = statSources(d, items, sel, catalog), nm = c.name + T(' (passif)'), out = {};
    for (const k of Object.keys(src)) for (const [n2, v] of src[k]) if (n2 === nm) out[k] = (out[k] || 0) + v;
    return Object.keys(out).length ? out : null;
  }
  // Famille d'une carte (tri du sélecteur) : 1er tag qui ne dit ni le rang, ni la matière, ni le maniement.
  const NOFAM = ['MONSTER LOOT', 'MATERIAL', 'DOUBLE', 'LIGHT', 'HEAVY', 'WANDERING', 'UNIQUE'];
  // Tous les tags imprimés sur la carte (SPELLCRAFT • BLUNT • TOME → les trois), pour le filtre par tag.
  const itemTags = (c) => String((c && c.tags) || '').split(' • ').map((t) => t.trim()).filter((t) => t && t !== '-');
  const itemFamily = (c) => String((c && c.tags) || '').split(' • ').map((t) => t.trim()).find((t) => t && !NOFAM.includes(t) && !/ ONLY$/.test(t)) || '';
  // sel : disciplines choisies (pour Organic Clothes : +X PV, X = nombre de disciplines).
  // catalog : disciplines (calc.js) pour connaître leur niveau (Hair Beads of Ebon Rule).
  function statSources(d, items, sel, catalog) {
    const src = { hp: [], def: [], armor: [], mov: [] };
    const put = (name, v) => { for (const k of Object.keys(src)) if (v[k]) src[k].push([name, v[k]]); };
    put(T("Carte d'aventurier"), { hp: d.hero.hp, def: d.hero.def, mov: d.hero.mov });
    const named = (o, def) => o.name || def;
    d.weapons.forEach((w, i) => put(named(w, T('Arme ') + (i + 1)), w.bonus));
    // Obscene Rings : « Any Armor Value printed on your equipped Armor is reduced to 0 ».
    const rings = d.accessory && d.accessory.card === RINGS;
    put(named(d.armor, T('Armure')), rings ? { ...d.armor.bonus, armor: 0 } : d.armor.bonus); put(named(d.core, T('Cœur')), d.core.bonus); put(named(d.accessory, T('Accessoire')), d.accessory.bonus); put(named(d.familiar, T('Familier')), d.familiar.bonus);
    if (cantDodge(d)) put(named(d.companion, T('Compagnon')), { mov: -2 });
    d.relics.forEach((r, i) => put(named(r, T('Relique ') + (i + 1)), r.bonus));
    const UP = Object.fromEntries(arr(items).filter((i) => i.type === 'upgrade').map((i) => [i.name.toLowerCase(), i]));
    for (const u of d.weapons.flatMap((w) => w.upg).concat(d.armor.upg, d.core.upg)) { const c = UP[u.trim().toLowerCase()]; if (c) put(c.name, c); }
    // Passifs des cartes équipées qui donnent une stat permanente.
    const eq = equipped(d, items), tags = (x) => (x.c ? x.c.tags.split(' • ') : []);
    // COMBO : « If another Item with (Tag) is also equipped, the listed Ability may be used » (p. 89) ;
    // « does not stack with another WARHAMMER » : un seul de ces bonus.
    let comboDone = false;
    const combo = eq.filter((x) => x.c && x.c.pass && x.c.pass.some((p) => p.if === 'combo')).filter((x) => {
      const p = x.c.pass.find((q) => q.if === 'combo');
      const ok = !comboDone && eq.some((y) => y !== x && tags(y).some((t) => p.tags.includes(t)));
      if (ok) comboDone = true; return ok;
    });
    const heavy = eq.some((x) => tags(x).includes('HEAVY')) || combo.length > 0;
    // HEAVY (p. 93) : « Adventurers with HEAVY must incur a -1 to their total Movement Value […] HEAVY on 2 different
    // Items must incur a -2 ». Minimalist Garb : « You ignore the negative to [Movement] from the first instance of HEAVY ».
    const nHeavy = eq.filter((x) => tags(x).includes('HEAVY')).length + combo.filter((x) => !tags(x).includes('HEAVY')).length;
    const weaponArmor = d.weapons.reduce((t, w) => t + w.bonus.armor, 0);
    const nDisc = arr(sel).length + d.otherDisc.length;
    const LV = Object.fromEntries(arr(catalog).map((c) => [c.id, c.lvl || 0]));
    const topLvl = arr(sel).reduce((m, x) => Math.max(m, (x && LV[x.id]) || 0), 0);
    const armorCard = eq.find((x) => x.o === d.armor), cloth = !!armorCard && tags(armorCard).includes('CLOTH');
    for (const x of eq) for (const p of (x.c && x.c.pass) || []) {
      const on = p.if === 'combo' ? combo.includes(x) : p.if === 'noheavy' ? !heavy : p.if === 'noweaponarmor' ? !weaponArmor : p.if === 'cloth' ? cloth : true;
      if (on) put(x.c.name + T(' (passif)'), { armor: p.armor || 0, hp: p.hp === 'disc' ? nDisc : p.hp === 'lvl' ? topLvl : p.hp === 'heavy2' ? 2 * nHeavy : p.hp || 0 });
    }
    const heavyMov = Math.max(0, nHeavy - ((d.accessory && d.accessory.card === GARB_MINI) || (d.hero && /^rook$/.test(d.hero.adv)) ? 1 : 0));
    if (heavyMov) put('HEAVY (p. 93)', { mov: -heavyMov });
    // Passifs chiffrés des cartes Discipline : Aspect « PASSIVE +1 [Movement] », Nirvana's Mark « PASSIVE +2 [Health] »,
    // Physically Perfected « Gain +X [Health]. Where X is equal to your highest LVL MARTIAL Discipline », Ninjutsu
    // « Gain +1 [Defense]. If another Ability, other than those on Armor or Cores, passively adds to your [Defense], do
    // not Gain this bonus ».
    const has = (id) => arr(sel).some((s) => s && s.id === id), DC = Object.fromEntries(arr(catalog).map((c) => [c.id, c]));
    if (has('aspect')) put('Aspect', { mov: 1 });
    if (has('nirvanas_mark')) put("Nirvana's Mark", { hp: 2 });
    if (has('physically_perfected')) put('Physically Perfected', { hp: arr(sel).reduce((m, x) => (x && DC[x.id] && DC[x.id].school === 'martial' ? Math.max(m, DC[x.id].lvl || 0) : m), 0) });
    if (has('ninjutsu')) {
      const keep = [T("Carte d'aventurier"), named(d.armor, T('Armure')), named(d.core, T('Cœur'))];
      if (!src.def.some(([n2, v]) => v > 0 && !keep.includes(n2))) put('Ninjutsu', { def: 1 });
    }
    // Obscene Rings : « If another Ability, other than those on Armor or Cores, passively adds to your Defense, this card
    // does not add its Defense bonus ».
    if (rings) {
      const mine = named(d.accessory, T('Accessoire')), keep = [T("Carte d'aventurier"), named(d.armor, T('Armure')), named(d.core, T('Cœur')), mine];
      if (src.def.some(([n2, v]) => v > 0 && !keep.includes(n2))) src.def = src.def.filter(([n2]) => n2 !== mine);
    }
    // Disciplines de l'histoire : « PASSIVE • -1 [Health] » (The Joining, The Feasting).
    for (const [id, name] of [['the_joining', 'The Joining'], ['the_feasting', 'The Feasting']]) if (arr(sel).some((s) => s && s.id === id)) put(name, { hp: -1 });
    return src;
  }
  function deckStats(d, items, sel, catalog) {
    const src = statSources(d, items, sel, catalog), st = {};
    for (const k of ['hp', 'def', 'armor', 'mov']) st[k] = src[k].reduce((t, x) => t + x[1], 0);
    return st;
  }

  // Objet d'une case de la fiche à partir d'une carte du catalogue (items.js).
  function cardToItem(c, slot) {
    const base = { name: c.name, tier: c.tier || '', note: '', card: c.id };
    const b = { armor: c.armor, def: c.def, hp: c.hp, mov: c.mov, conv: c.convUp || '', cast: c.castUp || '' };
    if (slot === 'weapons') return { ...base, hands: c.hands, atk: c.atk || 'melee', dice: c.dice.slice(), upg: Array(c.hands).fill(''), pierce: c.ap, sym: { ...c.sym }, symRoll: { ...c.symRoll }, bonus: b };
    if (slot === 'armor' || slot === 'core') return { ...base, upg: '', bonus: b };
    if (slot === 'pack') return { name: c.name, type: PACK_TYPES.includes(c.type) ? c.type : 'other', note: '', card: c.id };
    if (slot === 'consumables') return { name: c.name, note: '', card: c.id };
    // Arme portée en relique (Swashbuckler's Garb) : « all the text on the weapon is blank and you Gain a Conviction
    // Upgrade: X. Where X equals the Combat Dice of the weapon » ; on prend son dé de combat (hors noir).
    if (slot === 'relics' && c.type === 'weapon') return { ...base, bonus: { armor: 0, def: 0, hp: 0, mov: 0, conv: c.dice.find((x) => x !== 'black') || '', cast: '' } };
    return { ...base, bonus: b };
  }

  // Ce que l'onglet Attaque reprend des armes équipées : tous leurs dés (« Make an Attack using your
  // equipped Weapon(s) Combat Dice »), la somme du perce-armure (toutes sources), et pour chaque symbole
  // la meilleure valeur des deux armes : « she may only spend each Symbol rolled on the Combat Dice once ».
  // Avec Gigas Grip et une arme tenue ainsi : « choose ... any combination of 2 (non-black) Combat Dice
  // printed across either of your equipped Weapons », + 1 BLACK si une arme en a (p. 75). On propose les
  // 2 dés du plus haut rang (p. 26) ; choice garde tous les dés possibles.
  // FINESSE (glossaire V1.2) : « If the listed Condition is met, Weapons with this Tag will substitute their
  // printed Combat Die (top-left corner) with the Combat Die specified after FINESSE ». Condition COMBO (p. 89) :
  // un autre objet équipé a le tag (MELEE / RANGED : une autre arme de ce type).
  // Jack of All Blades : « So long as you have a 1-handed Weapon with LIGHT equipped, your other equipped
  // weapon Gains LIGHT ». Sans catalogue (items), les dés imprimés restent.
  // Les COMBO passent d'abord, puis les FINESSE « paired » qui regardent ce qu'a l'autre arme.
  function finesseDice(d, items, sel) {
    const out = d.weapons.map((w) => w.dice.slice()), notes = [], per = d.weapons.map(() => []); // per[i] : FINESSE de l'arme i
    if (!items) return { dice: out, notes, per };
    const C = Object.fromEntries(arr(items).map((i) => [i.id, i]));
    const eq = equipped(d, items);
    const tagsOf = (x) => {
      const t = x.c && x.c.tags ? x.c.tags.split(' • ') : [];
      if (d.weapons.includes(x.o)) { if (x.o.atk !== 'ranged') t.push('MELEE'); if (x.o.atk !== 'melee') t.push('RANGED'); }
      return t;
    };
    const has = d.weapons.map(() => new Set()); // FINESSE appliqués à chaque arme
    const gained = new Map();
    if (arr(sel).some((s) => s && s.id === 'jack_all_blades')) {
      const lightW = d.weapons.find((w) => w.hands === 1 && C[w.card] && C[w.card].tags.split(' • ').includes('LIGHT'));
      if (lightW) for (const w of d.weapons) if (w !== lightW) gained.set(w, 'LIGHT');
    }
    d.weapons.forEach((w, i) => {
      const c = C[w.card]; if (!c || !c.text) return;
      for (const m of c.text.matchAll(/COMBO: ([A-Z][A-Z ]*?) — [^.]*?FINESSE: ([A-Z]+)/g)) {
        const tag = m[1], to = m[2].toLowerCase(), k = out[i].findIndex((x) => x !== 'black');
        if (!COLORS.includes(to) || k < 0) continue;
        const by = eq.find((y) => y.o !== w && tagsOf(y).includes(tag));
        const viaJack = !by && d.weapons.find((y) => y !== w && gained.get(y) === tag);
        if (!by && !viaJack) continue;
        notes.push({ name: w.name || c.name, from: out[i][k], to, why: T('COMBO : ') + tag + (viaJack ? T(' par Jack of All Blades') : '') });
        per[i].push(notes[notes.length - 1]);
        out[i][k] = to; has[i].add(to);
        break;
      }
    });
    // « If your paired Weapon doesn't have FINESSE : (dé), Gain FINESSE : (dé) » (Hand Crossbow, Flintlock…) :
    // il faut une seconde arme (choix de l'utilisateur) ; si elle a déjà ce FINESSE (même gagné ainsi), rien.
    if (d.weapons.length === 2) d.weapons.forEach((w, i) => {
      const c = C[w.card], m = c && c.text && c.text.match(/If your paired [Ww]eapon doesn't have FINESSE: ([A-Z]+), Gain FINESSE: \1/);
      if (!m) return;
      const to = m[1].toLowerCase(), k = out[i].findIndex((x) => x !== 'black');
      if (!COLORS.includes(to) || k < 0 || has[1 - i].has(to)) return;
      notes.push({ name: w.name || c.name, from: out[i][k], to, why: T('arme jumelée sans FINESSE : ') + m[1] });
      per[i].push(notes[notes.length - 1]);
      out[i][k] = to; has[i].add(to);
    });
    return { dice: out, notes, per };
  }

  function weaponLoadout(d, gigas, items, sel) {
    const out = { dice: [], pierce: 0, sym: { shield: 0, burst: 0, book: 0 }, symRoll: { shield: 0, burst: 0, book: 0 }, names: [], choice: null, finesse: [] };
    const fin = finesseDice(d, items, sel);
    out.finesse = fin.notes;
    if (d.weapons.some((w) => gripped(w, gigas))) {
      const all = fin.dice.flat();
      out.choice = all.filter((c) => c !== 'black');
      out.dice = out.choice.slice().sort((a, b) => RANK[b] - RANK[a]).slice(0, 2).concat(all.includes('black') ? ['black'] : []);
    }
    for (const [i, w] of d.weapons.entries()) {
      if (!out.choice) out.dice.push(...fin.dice[i]); out.pierce += w.pierce; out.names.push(w.name || T('Arme sans nom'));
      for (const k of ['shield', 'burst', 'book']) { out.sym[k] = Math.max(out.sym[k], w.sym[k]); out.symRoll[k] = Math.max(out.symRoll[k], w.symRoll[k]); }
    }
    // Type de l'attaque (p. 89) : « * » prend le type de l'autre arme ; deux « * » comptent comme mêlée ;
    // une arme « * » seule reste au choix (any).
    const ws = d.weapons;
    out.atk = !ws.length ? '' : ws.some((w) => w.atk === 'ranged') ? 'ranged' : ws.length === 1 && ws[0].atk === 'any' ? 'any' : 'melee';
    return out;
  }

  // ---- Capacités des cartes équipées qui changent une attaque ----
  // Relevées sur le texte des cartes (items.js). mode : 'auto' (PASSIVE, COMBO, « When making an Attack, Gain »),
  // 'tog' (EXHAUST, PER ENCOUNTER ou condition de jeu : à activer pour cette attaque), 'amt' (valeur à saisir :
  // dé de dégâts lancé, distance, jetons). combo : tags dont un AUTRE objet équipé doit avoir l'un (p. 89).
  // eff (onglet Attaque) : roll, phys, pierce, magic, sym { symbole: [coût, gain, type] }, when ;
  // eff (onglet Défense) : reduce, resPhys, resMagic, when ('dodge').
  const LS = (b) => [{ combo: ['SWORD'], t: T('COMBO SWORD : +1 dégât physique'), eff: { phys: 1 } }, { combo: ['LONG SWORD'], t: T('COMBO LONG SWORD : ✶ +') + b + T(' dégâts physiques'), eff: { sym: { burst: [1, b, 'phys'] } } }];
  const AXE = [{ mode: 'tog', t: T('EXHAUST : 📖 +1 dégât physique'), eff: { sym: { book: [1, 1, 'phys'] } } }];
  const BOW = [{ mode: 'tog', t: T('Pas d\'action de mouvement ce tour : +1 au jet'), eff: { roll: 1 } }];
  const DIE = (c, lo, hi) => [{ mode: 'amt', t: T('dé ') + c + T(' de dégâts physiques : valeur obtenue (') + lo + T(' à ') + hi + ')', max: hi, per: { phys: 1 } }];
  const XBOW = [{ mode: 'tog', t: T('EXHAUST : +3 perce-armure'), eff: { pierce: 3 } }];
  const SHOT = (b) => [{ mode: 'amt', t: '+' + b + T(' dégâts physiques, −2 par case entre vous et la cible : nombre de cases'), max: 9, f: (x) => ({ phys: Math.max(0, b - 2 * x) }), def: 0 }];
  const MELEE2 = (k, v) => [{ mode: 'tog', t: T('Attaque ') + k + ' : −' + v + T(' dégâts physiques subis'), eff: { reduce: v } }];
  const IGNORE = (w) => [{ mode: 'tog', t: w + T(' : ignore tous les dégâts physiques de l\'attaque'), eff: { reduce: 999 } }];
  const PLATE = [{ mode: 'tog', t: T('EXHAUST : −4 dégâts physiques subis'), eff: { reduce: 4 } }];
  const SWIM = [{ mode: 'tog', t: T('Jeton Energy sur la carte : +2 Armure'), eff: { armor: 2 } }];
  const RESP = (w) => [{ mode: 'tog', t: w + T(' : RESISTANCE PHYSICAL DMG'), eff: { resPhys: true } }];
  const CLUB = DIE(T('violet'), 1, 7).map((e) => ({ ...e, t: T('Écart inférieur à votre Strength : ') + e.t }));
  const STAFF = (c, lo, hi) => [{ mode: 'amt', t: T('jetons Energy défaussés (2 au plus) : +1 Force chacun'), max: 2, per: { force: 1 } },
    { mode: 'amt', t: T('EXHAUST, 1 SP : dé ') + c + T(' de dégâts magiques avant le test de Conviction, même si le sort échoue : valeur obtenue (') + lo + T(' à ') + hi + ')', max: hi, per: { staff: 1 } }];
  const FORCE1 = (t) => [{ mode: 'tog', t, eff: { force: 1 } }];
  const ITEM_FX = {
    atk: {
      'long sword': LS(2), 'elenian edge': LS(3), "dweller's long sword": LS(4), 'soul blade of perpetuity': LS(5),
      'war axe': AXE, 'top-heavy axe': AXE, 'war axe of svaralfar serenity': AXE, 'edge of madness': AXE,
      'the idolator': [{ mode: 'tog', t: T('EXHAUST : 📖📖 +2 dégâts physiques'), eff: { sym: { book: [2, 2, 'phys'] } } }].concat(SHOT(4)),
      'inscribed shotgun': SHOT(6),
      flintlock: DIE(T('violet'), 1, 7), 'blue stone boomer': DIE(T('violet'), 1, 7), equalizer: DIE(T('violet'), 1, 7),
      zanbato: DIE(T('blanc (EXHAUST)'), 2, 7), 'the bfs': DIE(T('sarcelle (EXHAUST)'), 3, 8), 'zanbato of the damned': DIE(T('vert (EXHAUST)'), 4, 9),
      'oversized club': CLUB, 'soul cleaver': CLUB,
      'privateer crossbow': XBOW, 'repeating crossbow': XBOW,
      // « Adventurers may not use Abilities that re-roll, change, or add to this Attack roll » : pas de relance si on dépense des jetons.
      'the joy wrecker': XBOW.concat([{ mode: 'amt', t: T('jetons Energy dépensés : +2 dégâts physiques chacun'), max: 9, f: (x) => (x ? { phys: 2 * x, noReroll: true } : {}) }]),
      longbow: BOW, "assassin's longbow": BOW, 'cave bow': BOW, 'the subjugator': BOW, "hadrum's lost bow": BOW,
      'bearer of justice': BOW.concat([{ mode: 'tog', t: T('La cible a blessé un allié depuis votre dernier tour : +2 dégâts physiques'), eff: { phys: 2 } }]),
      'ocean cleaver': [{ mode: 'amt', t: T('adversaires adjacents : +1 dégât physique chacun'), max: 8, per: { phys: 1 } }],
      'barbed arrows': [{ mode: 'tog', t: T('EXHAUST : +3 dégâts physiques si l\'armure n\'a rien réduit'), eff: { phys: 3, when: 'noblock' } }],
      'blaque arrows': [{ combo: ['ARCHERY'], t: T('COMBO ARCHERY : +2 perce-armure'), eff: { pierce: 2 } }],
      'loche smasher': [{ t: T('Attaque renforcée (Empower, dé noir) : +1 perce-armure'), eff: { pierce: 1, when: 'empower' } }],
      'hyde signature sledge': [{ mode: 'tog', t: T('Cible sous Paralyze : +3 dégâts physiques'), eff: { phys: 3 } }],
      'marbas threads': [{ t: T('Prise en tenaille (Flanking) : +2 dégâts physiques'), eff: { phys: 2, when: 'flank' } }],
      'morbid leather': [{ t: T('Écart de plus de 2 : +2 dégâts physiques'), eff: { phys: 2, when: 'margin2' } }],
      "virgin's fearful oath": [{ combo: ['MELEE'], t: T('COMBO MELEE : +1 au jet'), eff: { roll: 1 } }],
      'runed switchblade': [{ combo: ['KNIFE'], mode: 'tog', t: T('COMBO KNIFE, aucun autre allié à portée (SOI) : +2 dégâts physiques (+4 si l\'autre arme a BACKSTAB)'), eff: { phys: 2 }, backstab: 4 }],
      'unholy chains': [{ mode: 'amt', t: T('dégâts irréductibles que vous vous infligez avant le jet (0 à 3) : +2 dégâts physiques chacun'), max: 3, per: { phys: 2 }, self: 1 }],
      "bronson's fixer": [{ mode: 'amt', t: T('jetons Energy sur la cible (2 au plus) : +1 dégât physique chacun'), max: 2, per: { phys: 1 } }],
      'the wretched': [{ mode: 'amt', t: T('Attaque de mêlée, jetons dépensés : +1 dégât physique chacun'), max: 3, per: { phys: 1 } }],
      'the septaugint': [{ t: T('+1 dégât magique en infligeant des dégâts'), eff: { magic: 1 } }],
      'runed silver musket': [{ t: T('PASSIVE : +10 dégâts magiques'), eff: { magic: 10 } }],
      otherworldly: [{ t: T('Amélioration : 📖📖 +2 dégâts magiques'), eff: { sym: { book: [2, 2, 'magic'] } } }]
    },
    // Onglet Sort : force (+1 au jet de Force), staff (valeur du dé de dégâts magiques du bâton).
    spl: {
      'magic staff': STAFF(T('blanc'), 2, 7), 'inscribed casting rod': STAFF(T('sarcelle'), 3, 8), 'the iridescent': STAFF(T('vert'), 4, 9), doomcaster: STAFF(T('bleu'), 5, 10),
      // « When determining the Force of a Spell, add +1 to the roll » : à activer quand on l'utilise (EXHAUST) ou si la condition tient.
      imbued: FORCE1(T('Amélioration, EXHAUST : +1 Force')),
      "runa's poppet": FORCE1(T('EXHAUST : +1 Force')),
      'wand of the depths': FORCE1(T('EXHAUST, cible dans l\'eau (Water) : +1 Force')),
      'wand of the depths (côté relique)': [{ combo: ['SPELLCRAFT'], mode: 'tog', t: T('COMBO SPELLCRAFT, PER ENCOUNTER, cible dans l\'eau (Water) : +1 Force'), eff: { force: 1 } }],
      'sea witch fetish': FORCE1(T('Vous êtes dans l\'eau (Water) : +1 Force')),
      'codex of moonless tides': FORCE1(T('Cible dans l\'eau (Water) : +1 Force')),
      // Wand of Coiled Fragments : « roll your Casting die and both of your Conviction dice and choose 1 to use » ;
      // côté arme : COMBO WAND (un autre objet WAND), côté relique : PER ENCOUNTER sans COMBO.
      'wand of coiled fragments': [{ combo: ['WAND'], mode: 'tog', t: T('COMBO WAND, EXHAUST : lancez aussi vos 2 dés de Conviction, le meilleur des 3 sert de dé d\'incantation'), eff: { castChoose: true } }],
      'wand of coiled fragments (côté relique)': [{ mode: 'tog', t: T('PER ENCOUNTER : lancez aussi vos 2 dés de Conviction, le meilleur des 3 sert de dé d\'incantation'), eff: { castChoose: true } }],
      // Otherworldly : « you may spend 2 books on your Casting Die to Gain +1 Force » ; compté tout seul sur la face du dé.
      otherworldly: [{ t: T('Amélioration : 📖📖 sur le dé d\'incantation → +1 Force'), eff: { bookForce: 2 } }]
    },
    def: {
      'bad-ass leather jacket': MELEE2(T('de mêlée'), 2), "perpetrator's catsuit": MELEE2(T('de mêlée'), 2), 'morbid leather': MELEE2(T('de mêlée'), 2), 'reinforced shearling': MELEE2(T('de mêlée'), 2),
      'the problem solver': MELEE2(T('de mêlée'), 1), 'hoodie of deflection': MELEE2(T('à distance'), 2), 'magical leather dress': MELEE2(T('à distance'), 2),
      reinforced: [{ mode: 'tog', t: T('Amélioration, EXHAUST, attaque de mêlée : −2 dégâts physiques subis'), eff: { reduce: 2 } }],
      cuirass: IGNORE('PER ENCOUNTER'), 'barbed breastplate': IGNORE('PER ENCOUNTER'), 'brooding mantle': IGNORE('PER ENCOUNTER'), 'carapace of attunement': IGNORE('PER ENCOUNTER'), 'chipped chitin': IGNORE('FLIP'),
      'ancient fullplate': PLATE, 'angel plate': PLATE, "hater's plate": PLATE, 'plate of superiority': PLATE,
      'too many belts': [{ t: T('Si vous esquivez (Dodge) : −2 dégâts physiques subis'), eff: { reduce: 2, when: 'dodge' } }],
      'hidden piercings of protection': RESP('PER ENCOUNTER'), 'sylphia undergarment': RESP('EXHAUST'), 'hardcore core': RESP('EXHAUST'),
      'apotropaic bracers': [{ t: T('PASSIVE : RESISTANCE MAGIC DMG'), eff: { resMagic: true } }],
      // Maillots de Hungry Tide : « While this card has an Energy token, Gain […] +2 Armor ».
      'stay-hot trunks': SWIM, 'tachyon strand': SWIM, 'prince of waves partysuit': SWIM, 'tbs heartfire-kini': SWIM,
      "naiad's girdle": SWIM.concat(MELEE2(T('de mêlée'), 2)),
      // « For each Energy token on this card, Gain +2 HP and reduce your Total Armor Value by 1 » (Limit 2).
      'animate breastplate': [{ mode: 'amt', max: 2, t: T('Jetons Energy sur la carte (0 à 2) : −1 Armure chacun'), per: { armor: -1 } }].concat(IGNORE('PER ENCOUNTER')),
      'bodysuit of allurement': [{ mode: 'tog', t: T('Sur un terrain gênant (Hindering) : +1 Défense'), eff: { def: 1 } }],
      'aftermarket core': [{ mode: 'amt', max: 7, t: T('EXHAUST : +X Défense (X = 2 + niveau de votre discipline la plus haute)'), per: { def: 1 } }],
      'carapace defender': IGNORE('FLIP'), 'jeong heirloom zanbato': IGNORE('FLIP')
    }
  };
  // Relances du jet d'attaque (texte des cartes ; calc.js oddsReroll) : à activer, elles changent les chances, pas le jet saisi.
  // reroll : 'one' 1 dé, 'one-nb' 1 dé sauf le noir, 'low' 1 dé sur sa face la plus basse, 'black' le dé noir,
  // 'any' les dés de votre choix, 'any-nb' de votre choix sauf le noir. Les cartes limitées à la Conviction ou à l'esquive n'y sont pas.
  const RR = (t, k, combo) => [{ mode: 'tog', t, eff: { reroll: k }, ...(combo ? { combo } : {}) }];
  const RR1 = (tag) => RR('COMBO ' + tag + T(', EXHAUST : relancez 1 dé de combat'), 'one', [tag]);
  const RRC = RR(T('COMBO SHIELD ou BLUNT, EXHAUST, attaque de riposte (Counter) : relancez les dés de votre choix'), 'any', ['SHIELD', 'BLUNT']);
  const RRNB = (w) => RR(w + T(' : relancez les dés de votre choix, sauf le noir'), 'any-nb');
  const RRD = RR(T('DISCARD : relancez les dés de votre choix'), 'any');
  const REROLL_FX = { atk: {
    'short sword': RR1('LIGHT'), 'ocean cleaver': RR1('LIGHT'), "dweller's short sword": RR1('LIGHT'), 'sword of sorrow': RR1('LIGHT'), 'boiling shortblade': RR1('LIGHT'), 'sword of dominions': RR1('SWORD'),
    'morning star': RRC, 'figurehead of rhamsted': RRC, 'ball of the mountain': RRC, "gravedigger's mistress": RRC,
    "assassin's punchdagger": RR(T('EXHAUST, attaque renforcée (Empower) en prise en tenaille (Flanking) : relancez le dé noir'), 'black').map((e) => ({ ...e, eff: { ...e.eff, when: 'flank' } })),
    'arsen heirloom scythe': RR(T('EXHAUST : relancez 1 dé tombé sur sa face la plus basse'), 'low'),
    quiver: RR(T('COMBO ARCHERY, EXHAUST : relancez 1 dé, sauf le noir'), 'one-nb', ['ARCHERY']),
    'enchanted piercings': RR(T('PER ENCOUNTER : relancez les dés de votre choix'), 'any'),
    'wand of hindsight': RR(T('COMBO WAND, EXHAUST : relancez les dés de votre choix, sauf le noir'), 'any-nb', ['WAND']),
    'wand of hindsight (côté relique)': RR(T('COMBO SPELLCRAFT, PER ENCOUNTER : relancez les dés de votre choix, sauf le noir'), 'any-nb', ['SPELLCRAFT']),
    'ubiquitous barrier': RRNB('EXHAUST'), 'blackhand nightgown': RRNB('EXHAUST'), 'etherium couture': RRNB('PER ENCOUNTER'),
    'bottled blessing': RRD, 'demon voucher': RRD, "baphomet's blessing": RRD
  } };
  // Onglet Sort : 'cast' = le dé d'incantation, 'conv' = la Conviction de la cible, 'fig' = les dés au choix d'une figure (vous ou la cible).
  const RRFIG = RR(T('DISCARD : relancez les dés de votre choix, les vôtres ou ceux de la cible'), 'fig');
  const RRCV = (w, combo) => RR(w + T(' : la cible relance sa Conviction'), 'conv', combo);
  REROLL_FX.spl = {
    ...Object.fromEntries(['arsen heirloom scythe', 'enchanted piercings', 'wand of hindsight', 'wand of hindsight (côté relique)', 'ubiquitous barrier', 'blackhand nightgown', 'etherium couture', 'bottled blessing'].map((k) => [k, REROLL_FX.atk[k]])),
    'demon voucher': RRFIG, "baphomet's blessing": RRFIG, 'magical leather dress': RRNB('EXHAUST'),
    'tachyon strand': RR(T('EXHAUST : relancez le dé d\'incantation'), 'cast'),
    'soothsaying mp3 player': RRCV('EXHAUST'),
    'wand of manipulation': RRCV('COMBO WAND, EXHAUST', ['WAND']), 'wand of manipulation (côté retourné)': RRCV('COMBO SPELLCRAFT, PER ENCOUNTER', ['SPELLCRAFT'])
  };
  for (const tab of ['atk', 'spl']) for (const [k, l] of Object.entries(REROLL_FX[tab])) ITEM_FX[tab][k] = (ITEM_FX[tab][k] || []).concat(l);
  const baseName = (s) => String(s || '').replace(/ \(côté retourné\)$/, '').trim().toLowerCase();
  // Capacités des objets équipés pour un onglet ('atk', 'spl' ou 'def') : [{ id, card, t, mode, ok, why, eff, max, per, f }].
  // ok = false : condition COMBO non remplie (montrée, sans effet). Les améliorations nommées comptent aussi.
  function itemEffects(d, items, sel, tab) {
    const FXT = ITEM_FX[tab] || {}, out = [], seen = {};
    const eq = equipped(d, items);
    const tagsOf = (x) => {
      const t = x.c && x.c.tags ? x.c.tags.split(' • ') : [];
      if (d.weapons.includes(x.o)) { if (x.o.atk !== 'ranged') t.push('MELEE'); if (x.o.atk !== 'melee') t.push('RANGED'); }
      return t;
    };
    const src = eq.filter((x) => x.c).map((x) => ({ x, name: x.c.name, key: baseName(x.c.name), id: x.c.id }));
    const ups = d.weapons.flatMap((w) => w.upg).concat(d.armor.upg, d.core.upg).map(baseName).filter(Boolean);
    for (const u of ups) src.push({ x: null, name: u.replace(/\b\w/g, (c) => c.toUpperCase()), key: u, id: 'upg-' + u });
    // Consommables : seulement ceux qui relancent un jet.
    if (tab === 'atk' || tab === 'spl') { const C = Object.fromEntries(arr(items).map((i) => [i.id, i])); for (const o of d.consumables) { const c = C[o.card]; if (c && c.type === 'consumable') src.push({ x: null, name: c.name, key: baseName(c.name), id: c.id }); } }
    // Jack of All Blades : l'autre arme à 1 main gagne LIGHT, ce qui remplit aussi « COMBO: LIGHT ».
    const jackL = arr(sel).some((x) => x && x.id === 'jack_all_blades') && eq.some((y) => d.weapons.includes(y.o) && y.o.hands === 1 && tagsOf(y).includes('LIGHT'));
    const has = (y, tags) => tagsOf(y).some((t) => tags.includes(t)) || (jackL && tags.includes('LIGHT') && d.weapons.includes(y.o));
    for (const s of src) {
      const list = FXT[s.name.toLowerCase()] || FXT[s.key]; if (!list) continue;
      seen[s.id] = (seen[s.id] || 0) + 1;
      list.forEach((e, k) => {
        const by = e.combo ? eq.find((y) => s.x && y !== s.x && has(y, e.combo)) : true;
        let eff = e.eff ? { ...e.eff } : null;
        if (e.backstab && s.x && d.weapons.includes(s.x.o) && eq.some((y) => y !== s.x && d.weapons.includes(y.o) && y.c && /BACKSTAB/.test(y.c.text))) eff = { ...eff, phys: e.backstab };
        out.push({ id: s.id + '#' + seen[s.id] + ':' + k, card: s.name, t: e.t, mode: e.mode || 'auto', ok: !!by, eff, max: e.max, per: e.per, f: e.f, self: e.self });
      });
    }
    // « COMBO: LIGHT — BACKSTAB » (dagues, katars) : BACKSTAB (p. 92) « While Flanking, Attackers with this Tag Gain
    // +3 PHYSICAL DMG. This Tag stacks with the bonus from Flanking ». COMBO (p. 89) : un AUTRE objet équipé a LIGHT
    // (ou l'a gagné par Jack of All Blades). C'est un tag : une seule ligne, même avec deux armes qui le donnent.
    // The Joining (discipline de l'histoire) : « PASSIVE • Gain RESISTANCE : MAGIC DAMAGE ».
    if (tab === 'def' && arr(sel).some((x) => x && x.id === 'the_joining')) out.push({ id: 'disc-the_joining', card: 'The Joining', t: T('PASSIVE : RESISTANCE MAGIC DMG'), mode: 'auto', ok: true, eff: { resMagic: true } });
    if (tab === 'atk') {
      const jack = arr(sel).some((x) => x && x.id === 'jack_all_blades') && eq.some((y) => d.weapons.includes(y.o) && y.o.hands === 1 && tagsOf(y).includes('LIGHT'));
      const light = (y) => tagsOf(y).includes('LIGHT') || (jack && d.weapons.includes(y.o));
      const bs = src.filter((s) => s.x && d.weapons.includes(s.x.o) && /COMBO: LIGHT — BACKSTAB/.test(s.x.c.text || ''))
        .map((s) => ({ s, ok: eq.some((y) => y !== s.x && light(y)) }));
      const b = bs.find((z) => z.ok) || bs[0];
      if (b) out.push({ id: b.s.id + '#bs', card: b.s.name + ' (BACKSTAB)', t: T('COMBO LIGHT — BACKSTAB : en prise en tenaille (Flanking), +3 dégâts physiques (p. 92)'), mode: 'auto', ok: b.ok, eff: { phys: 3, when: 'flank' } });
    }
    return out;
  }
  // Effet d'une capacité avec l'état choisi dans l'onglet (v : true / false ou valeur saisie), pour calc.js.
  function itemEffect(e, v) {
    if (!e.ok) return null;
    if (e.mode === 'tog' && !v) return null;
    if (e.mode === 'amt') {
      const x = Math.max(0, Math.min(e.max || 99, Math.trunc(+v || 0))); if (!x && !e.f) return null;
      const r = e.f ? e.f(x) : Object.fromEntries(Object.entries(e.per).map(([k, m]) => [k, m * x]));
      return { name: e.card, ...r };
    }
    return { name: e.card, ...e.eff };
  }

  // Dés de Conviction et d'incantation (p. 25, 33) : « Conviction and Casting Upgrades will replace the dice
  // used to make these rolls » ; au plus 2 améliorations de Conviction et 1 d'incantation. On garde les meilleures.
  function deckDice(d, items) {
    // L'amélioration notée sur l'objet compte ; sinon (null, ancienne fiche) celle de sa carte.
    const up = (x, k, ck) => (x.o.bonus && x.o.bonus[k] != null ? x.o.bonus[k] : (x.c && x.c[ck]) || '');
    const eq = equipped(d, items);
    // « X » (Swashbuckler's Garb, Coral Extract) n'est pas une couleur : traité à part.
    const best = (k) => eq.map((x) => [x.o.name || x.c.name, up(x, k === 'convUp' ? 'conv' : 'cast', k)]).filter((x) => UPR[x[1]]).sort((a, b) => (UPR[b[1]] || 0) - (UPR[a[1]] || 0));
    const cu = best('convUp').slice(0, 2), ca = best('castUp').slice(0, 1);
    // Coral Extract (Coral Loa, consommable) : « If you do not have a Conviction Upgrade printed on an equipped Item, Gain
    // Conviction Upgrade: X, where X equals a die printed on one of your equipped Weapons » ; on prend le meilleur (hors noir).
    const C = Object.fromEntries(arr(items).map((i) => [i.id, i]));
    const coral = d.consumables.map((o) => C[o.card]).find((c) => c && c.convUp === 'x');
    if (coral && !cu.length) {
      const wd = d.weapons.flatMap((w) => w.dice || []).filter((c) => UPR[c]).sort((a, b) => UPR[b] - UPR[a]);
      if (wd.length) cu.push([coral.name, wd[0]]);
    }
    const conv = d.hero.conv.slice();
    for (const [, c] of cu) { const i = conv.reduce((m, x, j) => ((UPR[x] || 0) < (UPR[conv[m]] || 0) ? j : m), 0); if (conv.length) conv[i] = c; else conv.push(c); }
    conv.sort((a, b) => (UPR[b] || 0) - (UPR[a] || 0));
    return { conv, cast: ca.length ? ca[0][1] : d.hero.cast, convSrc: cu, castSrc: ca };
  }
  const UPR = { purple: 1, white: 2, orange: 3, teal: 3, green: 4, red: 4, grey: 4, blue: 5 };
  const RANK = { white: 1, purple: 1, grey: 1, orange: 2, teal: 2, green: 3, red: 3, blue: 4, black: 0 };
  const SCHOOL = { subterfuge: 'Subterfuge', sanctus: 'Sanctus', martial: 'Martial', cruor: 'Cruor', assemblage: 'Assemblage' };

  // items (catalogue d'objets, facultatif) : contrôle des reliques ARROW et des armes portées en relique.
  function deckIssues(d, sel, catalog, items) {
    const out = [];
    const C = Object.fromEntries(arr(items).map((i) => [i.id, i]));
    const isArrow = (r) => !!(C[r.card] && C[r.card].tags.split(' • ').includes('ARROWS'));
    const isWeapon = (r) => !!(C[r.card] && C[r.card].type === 'weapon');
    const free = freeSlot(d), base = relicLimit(d) - (free ? 1 : 0);
    const arrows = d.relics.filter(isArrow).length, arms = d.relics.filter(isWeapon);
    // « You are limited to having 1 ARROW Item Equipped » (2 avec Quiver).
    const arrowMax = free === QUIVER ? 2 : 1;
    if (miniQuiver(d) && d.accessory && d.accessory.card === QUIVER) out.push(T('Un seul objet QUIVER équipé (Quiver et Minimalist Quiver)'));
    if (arrows > arrowMax) out.push(T('Reliques ARROW : ') + arrows + T(' équipées, ') + arrowMax + T(' au plus') + (free === QUIVER ? ' (Quiver)' : T(' (2 avec Quiver)')));
    if (arms.length && free !== GARB) out.push(T('Une arme ne peut être équipée en relique qu\'avec Swashbuckler\'s Garb'));
    else if (arms.length > 1) out.push(T('Swashbuckler\'s Garb : une seule arme équipée en relique'));
    // Hedonist's Potion Bag : les places en plus du sac ne prennent que POTION, ALCOHOL, DRUG ou TOBACCO.
    if (hasRelic(d, HEDONIST)) {
      const other = packLimit(d) - 3, okTag = (p) => !!(C[p.card] && C[p.card].tags.split(' • ').some((t) => ['POTION', 'ALCOHOL', 'DRUG', 'TOBACCO'].includes(t)));
      if (d.pack.filter((p) => !okTag(p)).length > other) out.push(T("Hedonist's Potion Bag : les 3 places en plus du sac sont pour les objets POTION, ALCOHOL, DRUG ou TOBACCO"));
    }
    if (free === GARB && arms.some((w) => C[w.card].hands !== 1)) out.push(T('Swashbuckler\'s Garb : seule une arme à 1 main peut être équipée en relique'));
    // L'emplacement en plus ne prend qu'une ARROW (Quiver) ou une arme (Swashbuckler's Garb).
    const fits = free === QUIVER ? arrows > 0 : free === GARB ? arms.length > 0 : false;
    if (d.relics.length > base && !fits) out.push(free === QUIVER ? T('Quiver : la relique en plus doit être une ARROW') : T('Swashbuckler\'s Garb : la relique en plus doit être une arme à 1 main'));
    // Gage : « COMPANION : REMI ONLY ». Pupper Supplies fait gagner Adlet Pup, et « limited to having only 1 Companion » (p. 71).
    const cp = d.companion || {};
    if (cp.card === 'comp-gage' && (d.hero.adv || d.hero.name) && d.hero.adv !== 'remi' && !/^remi\b/i.test(d.hero.name)) out.push(T('Gage : compagnon réservé à Remi'));
    if (cp.name && hasRelic(d, 'pb-011') && !/adlet pup/i.test(cp.name)) out.push(T('Un seul compagnon (p. 71) : Pupper Supplies donne déjà Adlet Pup'));
    const gigas = hasGigas(sel), hands = handsUsed(d, gigas);
    if (hands > LIMITS.hands) out.push(T('Armes : ') + hands + T(' mains sur 2') + (handsUsed(d, true) <= LIMITS.hands ? T(' — deux armes à 2 mains demandent Gigas Grip (Martial, p. 75)') : ' (p. 24)'));
    // « Weapons with the Melee Icon may not be paired with Weapons with the Ranged Icon » (p. 89)
    if (d.weapons.some((w) => w.atk === 'melee') && d.weapons.some((w) => w.atk === 'ranged')) out.push(T('Une arme de mêlée et une arme à distance ne peuvent pas être équipées ensemble (p. 89)'));
    // « limited to 1 copy of any given Relic either equipped or in their Pack » (p. 24)
    const seen = new Map();
    // Quiver : les ARROW équipées « may be the same named Relic ».
    for (const r of d.relics.filter((x) => !(free === QUIVER && isArrow(x))).concat(d.pack.filter((p) => p.type === 'relic'))) {
      const k = r.name.trim().toLowerCase(); if (!k) continue;
      if (seen.has(k)) { if (seen.get(k)) { out.push(T('Relique en double : ') + seen.get(k) + T(' (une seule copie, équipée ou dans le sac, p. 24)')); seen.set(k, ''); } }
      else seen.set(k, r.name.trim());
    }
    // « to learn a Discipline of a higher Level (LVL) in a Tree, you must already have learned
    //   a Discipline of the previous LVL in the same Tree » (p. 24)
    const DI = Object.fromEntries(arr(catalog).map((c) => [c.id, c]));
    const have = arr(sel).map((s) => DI[s && s.id]).filter(Boolean);
    for (const c of have) {
      if (c.lvl > 1 && !have.some((o) => o.school === c.school && o.lvl === c.lvl - 1)) {
        out.push(c.name + ' (' + SCHOOL[c.school] + T(' niv. ') + c.lvl + T(') demande une discipline ') + SCHOOL[c.school] + T(' de niveau ') + (c.lvl - 1) + ' (p. 24)');
      }
    }
    return out;
  }

  function exportDeck(name, deck, sel, catalog) {
    const DI = Object.fromEntries(arr(catalog).map((c) => [c.id, c]));
    const disciplines = arr(sel).map((s) => DI[s && s.id]).filter(Boolean).map((c) => ({ id: c.id, name: c.name, school: c.school, lvl: c.lvl }));
    return JSON.stringify({ format: FORMAT, version: VERSION, name: str(name) || deck.hero.name, deck: sanitizeDeck(deck, LENIENT), disciplines }, null, 2);
  }

  function importDeck(text, catalog) {
    let o;
    try { o = JSON.parse(text); } catch (e) { throw new Error(T('Ce fichier n\'est pas du JSON valide.')); }
    o = obj(o);
    if (o.format !== FORMAT) throw new Error(T('Ce JSON n\'est pas une fiche Middara (format « ') + FORMAT + T(' » attendu).'));
    const deck = sanitizeDeck(o.deck, LENIENT);
    const byId = Object.fromEntries(arr(catalog).map((c) => [c.id, c]));
    const byName = Object.fromEntries(arr(catalog).map((c) => [c.name.toLowerCase(), c]));
    const disc = [], unknown = [];
    for (const x of arr(o.disciplines).map(obj)) {
      const c = byId[x.id] || byName[str(x.name).toLowerCase()];
      if (c) { if (!disc.some((s) => s.id === c.id)) disc.push({ id: c.id }); }
      else if (str(x.name)) unknown.push(str(x.name));
    }
    deck.otherDisc = [...new Set(deck.otherDisc.concat(unknown))].slice(0, 40);
    return { name: str(o.name) || deck.hero.name, deck, disc, unknown };
  }

  const api = { REROLL_FX, passiveOf, itemFamily, itemTags, FORMAT, VERSION, TIERS, PACK_TYPES, LIMITS, COLORS, blankDeck, sanitizeDeck, handsUsed, hasGigas, deckStats, statSources, deckDice, adventurerToHero, consumableLimit, relicLimit, hasCompanion, companionToSlot, cantDodge, packLimit, SKILLS, cardToItem, weaponLoadout, weaponFinesse: finesseDice, itemEffects, itemEffect, deckIssues, exportDeck, importDeck };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.MiddaraDeck = api;
})(this);
