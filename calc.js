// Moteur de calcul Middara (livre de règles V1.2, p. 41-55). Fonctions pures.
(function (root) {
  const T = (typeof globalThis !== 'undefined' && globalThis.T) || ((s) => s);
  const n = (v) => { const x = Number(v); return Number.isFinite(x) ? Math.trunc(x) : 0; };
  const half = (x) => Math.ceil(x / 2); // « cut a number in half, you always round up » (p. 71)

  function computeAttack(i) {
    const total = n(i.roll) + n(i.rollBonus);
    const def = n(i.defense) + n(i.dodgeShields);
    const autoMiss = !!i.skull;
    const hit = !autoMiss && total >= def;
    const margin = hit ? total - def : 0;
    const physical = hit ? margin + n(i.physBonus) : 0;
    const armorEff = Math.max(0, n(i.armor) - n(i.pierce));
    const blocked = Math.min(Math.max(physical, 0), armorEff);
    const magic = hit ? Math.max(0, n(i.magic)) : 0;
    const irreducible = hit ? Math.max(0, n(i.irreducible)) : 0;
    // RESISTANCE : (TYPE) (p. 93) : les dégâts de ce type sont divisés par deux, arrondi au-dessus (p. 71).
    // Les dégâts irréductibles ne sont jamais réduits (p. 43).
    // Réduction des dégâts physiques d'une carte (« Reduce PHYSICAL DMG dealt to you by X ») : après l'armure.
    const reduced = Math.min(Math.max(0, physical - blocked), Math.max(0, n(i.reduce)));
    const physLeft = Math.max(0, physical - blocked - reduced);
    const physFinal = i.resPhys ? half(physLeft) : physLeft;
    const magicFinal = i.resMagic ? half(magic) : magic;
    const resist = physLeft - physFinal + magic - magicFinal;
    const final = hit ? physFinal + magicFinal + irreducible : 0;
    return { hit, autoMiss, total, def, margin, physical, armorEff, blocked, reduced, magic, resist, irreducible, final, counter: final === 0 };
  }

  // Sort (p. 53) : Force = X imprimé + dé d'incantation + 1 par livre du dé noir si le sort est Empower (p. 52).
  // La cible résiste si sa Conviction est ≥ à la Force.
  function computeSpell(i) {
    const power = n(i.force) + n(i.castDie) + Math.max(0, n(i.books));
    const autoFail = !!i.skull;
    // Crâne du dé noir sur un sort : échec et 3 IRREDUCIBLE DMG au lanceur (p. 52, tableau 2 p. 38).
    return { power, success: !autoFail && power > 0 && n(i.conviction) < power, autoFail, selfDamage: autoFail ? 3 : 0 };
  }


  // Faces des dés (livre de règles V1.2, p. 102, « Dice Breakdown »). v = chiffre, puis symboles.
  const F = (v, shield = 0, book = 0, burst = 0, skull = false) => ({ v, shield, book, burst, skull });
  // Blanc, sarcelle, vert, bleu : bouclier en haut, puis livre, 2e bouclier, éclat.
  const famA = (b) => [F(b), F(b + 1), F(b + 2, 1), F(b + 3, 1, 1), F(b + 4, 2, 1), F(b + 5, 2, 1, 1)];
  // Violet, orange, rouge, gris : livre d'abord, saut d'un chiffre, puis 2e livre, éclat.
  const famB = (b) => [F(b), F(b + 1), F(b + 2, 0, 1), F(b + 4, 1, 1), F(b + 5, 1, 2), F(b + 6, 1, 2, 1)];
  const FACES = {
    black: [F(0, 2, 2), F(0, 1, 3), F(0, 3, 1), F(0, 4, 0), F(0, 0, 4), F(0, 0, 0, 0, true)],
    white: famA(2), teal: famA(3), green: famA(4), blue: famA(5),
    purple: famB(1), orange: famB(2), red: famB(3), grey: famB(4),
    // Dés des Actes 2 et 3 (New Rules, p. 60), sur les cartes Epic et Legendary.
    fire: famA(6), yellow: famA(7), sky: famB(5), brown: famB(6)
  };

  function readPool(pool) {
    const r = { sum: 0, shield: 0, book: 0, burst: 0, skull: false };
    for (const d of pool || []) {
      const face = FACES[d && d.c] && FACES[d.c][d.f];
      if (!face) continue;
      r.sum += face.v; r.shield += face.shield; r.book += face.book; r.burst += face.burst;
      if (face.skull) r.skull = true;
    }
    return r;
  }

  // Lancer virtuel : chaque dé tombe sur une de ses 6 faces, toutes également probables.
  // rnd() renvoie un nombre dans [0, 1[ ; par défaut, le hasard cryptographique du navigateur s'il existe.
  const rand = () => {
    const c = typeof globalThis !== 'undefined' && globalThis.crypto;
    if (c && c.getRandomValues) return c.getRandomValues(new Uint32Array(1))[0] / 4294967296;
    return Math.random();
  };
  function rollDie(c, rnd) {
    const f = FACES[c]; if (!f) return null;
    return Math.min(f.length - 1, Math.floor((rnd || rand)() * f.length));
  }
  function rollPool(pool, rnd) {
    return (pool || []).map((d) => ({ ...d, f: FACES[d && d.c] ? rollDie(d.c, rnd) : d.f }));
  }

  function symbolBonus(counts, cfg) {
    const out = { dmg: 0, roll: 0 };
    for (const k of ['shield', 'book', 'burst']) {
      const c = (cfg || {})[k]; if (!c) continue;
      out[c.to === 'roll' ? 'roll' : 'dmg'] += n(counts[k]) * n(c.val);
    }
    return out;
  }

  // Réserve d'incantation (p. 33, 52-53) : UN seul dé d'incantation, le dé imprimé ou son amélioration
  // (l'amélioration remplace le dé, elle ne s'ajoute pas), plus le dé noir si le sort est Empower.
  // best = chiffre du dé d'incantation (le premier dé non noir), books = livres du dé noir (+1 Force chacun),
  // extra = dés non noirs en trop (à signaler au joueur, ils ne comptent pas).
  // choose (Wand of Coiled Fragments) : « roll your Casting die and both of your Conviction dice and choose 1 to use » :
  // on garde le plus haut des dés non noirs ; chosen = sa place parmi eux (0 = le dé d'incantation).
  function castValue(pool, choose) {
    let best = 0, skull = false, books = 0, dice = 0, chosen = 0;
    for (const d of pool || []) {
      if (d && d.c === 'black') {
        const face = FACES.black[d.f];
        if (!face) continue;
        if (face.skull) skull = true;
        books += face.book;
        continue;
      }
      if (!FACES[d && d.c]) continue;
      dice++;
      const face = FACES[d.c][d.f];
      if (choose ? face && (dice === 1 || face.v > best) : dice === 1 && face) { best = face.v; chosen = dice - 1; }
    }
    const r = { best, skull, books: skull ? 0 : books, extra: choose ? 0 : Math.max(0, dice - 1) };
    return choose ? { ...r, chosen } : r;
  }


  // ---------- Disciplines (cartes Discipline, Acte 1) ----------
  // Chaque carte : école, niveau, et ses effets sur le calcul.
  //   p  : passif, appliqué automatiquement (onglet 'atk' ou 'spl')
  //   x  : exhaust, appliqué seulement si activé
  //   amt: valeur à saisir sur la carte {l: libellé, max}
  //   amt2: second compteur, même format (passé en 4e argument b)
  //   spell: la carte lance un sort de Force 6 ; dmg(ctx) = dégâts magiques
  const L = (school, list) => list.map(([id, name, lvl, fx]) => ({ id, name, school, lvl, ...(fx || {}) }));
  const DISCIPLINES = [
    ...L('subterfuge', [
      ['speed_injustice', 'Speed Injustice', 1], ['quick_blow', 'Quick Blow', 2],
      ['cqc', 'C.Q.C.', 2, { tab: 'atk', amt: { l: T('Portée de l\'attaque (1 à 4)'), max: 4, def: 1 }, x: { t: T('+4 / +3 / +2 / +1 dégâts physiques selon la portée 1 à 4'), f: (m, c, a) => { m.phys += [0, 4, 3, 2, 1][Math.min(4, Math.max(0, a))]; } } }],
      ['jack_all_blades', 'Jack of All Blades', 3], ['blade_distortion', 'Blade Distortion', 2, { tab: 'atk', x: { t: T('L\'attaque ne peut pas être esquivée'), f: (m) => { m.ignoreDodge = true; } } }],
      ['overwatch', 'Overwatch', 2], ['friend_over_foe', 'Friend over Foe', 2],
      ['precise_strike', 'Precise Strike', 3, { tab: 'atk', x: { t: T('+5 dégâts irréductibles si le jet dépasse la Défense de 4 ou plus'), f: (m) => { m.margin4 += 5; } } }],
      ['profound_intuition', 'Profound Intuition', 3], ['ninjutsu', 'Ninjutsu', 3], ['fist_of_polaris', 'Fist of Polaris', 4],
      ['false_idol', 'False Idol', 2, { tab: 'atk', x: { t: T('−1 au jet d\'attaque'), f: (m) => { m.roll -= 1; } } }],
      ['down_the_masses', 'Down the Masses', 2], ['rapid_reload', 'Rapid Reload', 3],
      ['brutal_slaughter', 'Brutal Slaughter', 4, { tab: 'atk', amt: { l: T('X : touches réussies ce tour'), max: 9 }, p: { t: T('+X dégâts physiques'), f: (m, c, a) => { m.phys += a; } } }],
      ['trick_shot', 'Trick Shot', 1, { tab: 'atk', x: { t: T('−1 au jet, +3 dégâts physiques'), f: (m) => { m.roll -= 1; m.phys += 3; } } }],
      ['kill_messenger', 'Kill the Messenger', 1, { tab: 'atk', x: { t: T('Un dé tombé sur sa face la plus basse passe sur sa face la plus haute (hors noir)'), f: (m) => { m.killMessenger = true; } } }],
      ['murder_circus', 'Murder Circus', 1],
      ['follow_through', 'Follow Through', 1, { tab: 'atk', amt: { l: T('PA dépensés'), max: 9 }, p: { t: T('+2 dégâts physiques par PA dépensé'), f: (m, c, a) => { m.phys += 2 * a; } }, x: { t: T('L\'attaque ignore l\'armure'), f: (m) => { m.ignoreArmor = true; } } }],
      ['like_the_shadows', 'Like the Shadows', 1], ['shame_of_the_otaku', 'Shame of the Otaku', 1],
      // « After resolving this Attack, roll one of your equipped Combat Dice and deal X PHYSICAL DMG, where X is
      // the number rolled, to your target and each adjacent figure » : dégâts à part, après l'attaque.
      ['blot_out_the_sun', 'Blot out the Sun', 4, { tab: 'atk', amt: { l: T('X : chiffre du dé de combat lancé après l\'attaque'), max: 10, def: 0 }, x: { t: T('Après l\'attaque : X dégâts physiques à la cible et aux figures adjacentes'), f: (m, c, a) => { m.after += a; } } }]
    ]),
    ...L('sanctus', [
      ['zealous_reprisal', 'Zealous Reprisal', 3, { tab: 'spl', amt: { l: T('Résultat de vos dés de combat'), max: 30 }, amt2: { l: T('Cases au-delà de l\'adjacence (0 = adjacente)'), max: 9, def: 0 }, spell: (c, a, b) => Math.max(0, a - b) }],
      ['inspiration', 'Inspiration', 4],
      ['dimension_shift', 'Dimension Shift', 4, { tab: 'spl', amt: { l: T('Résultat d\'un dé de combat'), max: 10 }, spell: (c, a) => a }],
      ['the_only_truth', 'The Only Truth', 4], ['magic_armor', 'Magic Armor', 1], ['mend', 'Mend', 1], ['paradigm_assault', 'Paradigm Assault', 2],
      ['greater_existence', 'Greater Existence', 3],
      ['courage_stifle', 'Courage Stifle', 1, { tab: 'spl', amt: { l: T('Votre valeur d\'armure totale'), max: 20 }, spell: (c, a) => 2 * a }],
      ['ascension', 'Ascension', 2], ['soul_clear', 'Soul Clear', 2], ['proof_of_divinity', 'Proof of Divinity', 2],
      ['fervor', 'Fervor', 2, { tab: 'spl', amt: { l: T('Votre valeur d\'armure totale'), max: 20 }, spell: (c, a) => a }],
      ['font_of_renewal', 'Font of Renewal', 3], ['wings_manifest', 'Wings Manifest', 3], ['from_the_grave', 'From the Grave', 2],
      ['salvation', 'Salvation', 2], ['invincibility', 'Invincibility', 3], ['aspect', 'Aspect', 1], ['intervention', 'Intervention', 1],
      ['guardian_angel', 'Guardian Angel', 1], ['nirvanas_mark', 'Nirvana\'s Mark', 1]
    ]),
    ...L('martial', [
      ['bring_the_wrath', 'Bring the Wrath', 3],
      ['challenge_supreme', 'Challenge Supreme', 4, { tab: 'atk', amt: { l: T('SP supplémentaires dépensés'), max: 9, def: 0 }, x: { t: T('+1 au jet d\'attaque'), f: (m) => { m.roll += 1; } }, p: { t: T('+1 au jet d\'attaque par SP supplémentaire dépensé'), f: (m, c, a) => { m.roll += a; } } }],
      ['nemesis_enforcement', 'Nemesis Enforcement', 3], ['gigas_grip', 'Gigas Grip', 3],
      ['master_of_the_vessel', 'Master of the Vessel', 4, { tab: 'atk', x: { t: T('+1 éclat, et +1 dégât à chaque symbole dont la capacité fait des dégâts'), f: (m, c) => { m.burst += 1; m.symDmg.push({ name: c.name, v: 1 }); } } }],
      ['will_to_live', 'Will to Live', 4], ['relentless_feign', 'Relentless Feign', 3], ['critical_defense', 'Critical Defense', 1],
      ['fortuitous_homicide', 'Fortuitous Homicide', 1], ['blood_rage', 'Blood Rage', 2], ['physically_perfected', 'Physically Perfected', 2],
      ['hammer_helm', 'Hammer Helm', 1, { tab: 'atk', p: { t: T('+1 dégât physique'), f: (m) => { m.phys += 1; } }, x: { t: T('Attaque de mêlée, arme à 2 mains : relancez les dés de votre choix (compté dans les chances)'), f: (m, c) => { m.reroll.push({ name: c.name, k: 'any' }); } } }],
      ['living_bulwark', 'Living Bulwark', 1], ['onslaught', 'Onslaught', 2],
      ['dead_end', 'Dead End', 2, { tab: 'atk', x: { t: T('+X boucliers, X = votre niveau Martial le plus haut'), f: (m, c) => { m.shield += c.lvl.martial; } } }],
      ['promise', 'Promise', 2, { tab: 'atk', amt: { l: T('X : attaques déjà résolues contre la cible ce tour'), max: 9 }, x: { t: T('+X au jet d\'attaque'), f: (m, c, a) => { m.roll += a; } } }],
      ['whirlwind', 'Whirlwind', 2],
      ['mage_breaker', 'Mage Breaker', 2, { tab: 'atk', amt: { l: T('Dé d\'incantation de la cible (résultat)'), max: 10 }, x: { t: T('+ le dé d\'incantation de la cible en dégâts physiques'), f: (m, c, a) => { m.phys += a; } } }],
      ['morbid_envy', 'Morbid Envy', 3, { tab: 'atk', x: { t: T('+X dégâts physiques, X = votre meilleur dé de combat'), f: (m, c) => { m.phys += c.maxDie; } } }],
      ['blade_works', 'Blade Works', 1], ['anticipated_attack', 'Anticipated Attack', 1], ['chains_of_command', 'Chains of Command', 1]
    ]),
    ...L('cruor', [
      ['soul_steal', 'Soul Steal', 2, { tab: 'spl', amt: { l: T('Vos dégâts totaux'), max: 40 }, spell: (c, a) => Math.floor(a / 2) }],
      ['life_grasp', 'Life Grasp', 3, { tab: 'spl', amt: { l: T('S\'infliger 6 pour +6 à la Force (0 ou 1)'), max: 1 }, spell: (c) => Math.max(0, c.power - c.conviction), sf: (m, c, a) => { m.force += 6 * a; m.self += 6 * a; } }],
      ['ineptitude', 'Ineptitude', 4, { tab: 'spl', x: { t: T('−3 au jet de Conviction de la cible'), f: (m) => { m.conv -= 3; } } }],
      ['organic_liquify', 'Organic Liquify', 2, { tab: 'spl', amt: { l: T('Dé de Conviction de la cible relancé (résultat)'), max: 10 }, spell: (c, a) => a }],
      ['wretched_tether', 'Wretched Tether', 3, { tab: 'spl', spell: () => 0 }], ['sinful_privilege', 'Sinful Privilege', 3], ['soul_pact', 'Soul Pact', 3],
      ['abbadons_subtlety', 'Abbadon\'s Subtlety', 4, { tab: 'spl', amt: { l: T('Dégâts de l\'attaque ou du sort précédent'), max: 40 }, spell: (c, a) => a }],
      ['in_secret', 'In Secret', 3], ['he_watches', 'He Watches', 4],
      ['imbued_fear', 'Imbued Fear', 1, { tab: 'atk', x: { t: T('+2 dégâts physiques'), f: (m) => { m.phys += 2; } } }],
      ['oxygen_syphon', 'Oxygen Syphon', 1, { tab: 'spl', spell: () => 0 }], ['to_faust', 'To Faust', 1], ['blood_toll', 'Blood Toll', 2],
      ['root_the_mind', 'Root the Mind', 2, { tab: 'spl', spell: () => 0 }], ['crumbling_time', 'Crumbling Time', 1, { tab: 'spl', spell: () => 0 }],
      ['gore_shot', 'Gore Shot', 1, { tab: 'spl', amt: { l: T('S\'infliger 2 pour +2× niv. Cruor (0 ou 1)'), max: 1 }, spell: (c, a) => 2 + (a ? 2 * c.lvl.cruor : 0), sf: (m, c, a) => { m.self += 2 * a; } }],
      ['corrosive_ideal', 'Corrosive Ideal', 1, { tab: 'spl', spell: () => 0 }],
      ['bring_the_shadows', 'Bring the Shadows', 2, { tab: 'spl', spell: (c) => c.castBest }], ['in_dreams', 'In Dreams', 2],
      ['blood_pact', 'Blood Pact', 2, { tab: 'atk', amt: { l: T('Dégâts irréductibles que vous vous infligez (max 2× niv. Cruor)'), max: 8 }, p: { t: T('+ autant de dégâts physiques'), f: (m, c, a) => { const v = Math.min(a, 2 * c.lvl.cruor); m.phys += v; m.self += v; } } }],
      ['life_tithe', 'Life Tithe', 1]
    ]),
    ...L('assemblage', [
      ['possession', 'Possession', 2], ['conduit_summoning', 'Conduit Summoning', 2], ['resonance', 'Resonance', 3], ['soul_bond', 'Soul Bond', 4],
      ['summoning', 'Summoning', 2], ['helping_hands', 'Helping Hands', 3],
      ['tower_reversed', 'The Tower Reversed', 4, { tab: 'spl', amt: { l: T('Effets déjà sur la cible'), max: 9 }, spell: (c, a) => 3 * a }],
      ['fortune_telling', 'Fortune Telling', 2], ['the_pessimist', 'The Pessimist', 3],
      ['felled_afterlife', 'Felled Afterlife', 4, { tab: 'spl', amt: { l: T('Jetons Énergie sur la carte (0 à 2)'), max: 2 }, p: { t: T('+1 à la Force avec 2 jetons Énergie'), f: (m, c, a) => { if (a >= 2) m.force += 1; } } }],
      ['ruination', 'Ruination', 2, { tab: 'spl', spell: (c) => c.castBest }], ['exalted_summoning', 'Exalted Summoning', 3],
      ['friends_with_benefits', 'Friends with Benefits', 3], ['last_laugh', 'Last Laugh', 1], 
      // « re-roll a roll you made […] LVL 2+: Spell Casting rolls, LVL 3+: Conviction rolls or Attack rolls » : tout le jet, selon le niveau Assemblage le plus haut.
      ['forebode', 'Forebode', 1, { tab: 'atk', tab2: 'spl', x: { t: T('Niveau Assemblage 2 ou plus : relancez votre jet d\'incantation ; 3 ou plus : votre jet d\'attaque (compté dans les chances)'), f: (m, c) => { if (c.lvl.assemblage >= (c.tab === 'spl' ? 2 : 3)) m.reroll.push({ name: c.name, k: 'all' }); } } }],
      ['euthanasia', 'Euthanasia', 1, { tab: 'spl', spell: () => 4 }], ['imposed_paradigm', 'Imposed Paradigm', 2, { tab: 'spl', spell: () => 0 }],
      ['bff', 'BFF', 2], ['banished_knowledge', 'Banished Knowledge', 1], ['familiar', 'Familiar', 1], ['perfect_love', 'Perfect Love', 1],
      ['sanctuary', 'Sanctuary', 1]
    ]),
    // Disciplines de l'histoire (paquet Small Hidden Cards V1.2, cartes 756 à 759) : « ASSEMBLAGE : STORY »,
    // « THEODOTION : STORY ». Sans niveau (LVL 0) : elles ne comptent pas pour les niveaux d'arbre (p. 24).
    // tree : arbre imprimé sur la carte. The Joining (Défense) et les −1 PV sont dans deck.js.
    ...L('story', [
      ['the_infection', 'The Infection', 0, { tree: 'Assemblage' }],
      ['the_joining', 'The Joining', 0, { tree: 'Assemblage' }],
      // « Make a ATK. During this Attack Gain: FU: Deal a PURPLE of PHYSICAL DMG, then HEAL equal to the Damage dealt. »
      ['the_feasting', 'The Feasting', 0, { tree: 'Assemblage', tab: 'atk', amt: { l: T('Dé violet lancé (1 à 7)'), max: 7, def: 0 }, x: { t: T('FU : + un dé violet de dégâts physiques (puis soin égal aux dégâts infligés)'), f: (m, c, a) => { m.phys += a; } } }],
      ['portent_of_brutality', 'Portent of Brutality', 0, { tree: 'Theodotion' }]
    ])
  ];
  const DI = Object.fromEntries(DISCIPLINES.map((d) => [d.id, d]));

  function schoolLevels(sel) {
    const lvl = { subterfuge: 0, sanctus: 0, martial: 0, cruor: 0, assemblage: 0 };
    for (const s of sel || []) { const d = DI[s && s.id]; if (d && d.lvl > lvl[d.school]) lvl[d.school] = d.lvl; }
    return lvl;
  }

  // Additionne les effets des disciplines choisies pour un onglet ('atk' ou 'spl').
  function disciplineMods(sel, tab, ctx) {
    const m = { roll: 0, phys: 0, shield: 0, burst: 0, margin4: 0, ignoreArmor: false, ignoreDodge: false, killMessenger: false, force: 0, conv: 0, self: 0, after: 0, spell: null, symDmg: [], reroll: [], used: [] };
    // Part de chaque carte, pour le détail du calcul : m.by.roll = [{ name, v }], etc.
    const BY = ['roll', 'phys', 'shield', 'burst', 'force', 'conv', 'self'];
    m.by = Object.fromEntries(BY.map((k) => [k, []]));
    const c0 = { ...(ctx || {}), lvl: schoolLevels(sel) };
    for (const s of sel || []) {
      const d = DI[s && s.id];
      if (!d || (d.tab !== tab && d.tab2 !== tab)) continue;
      const c = { ...c0, name: d.name, tab };
      const a = s.amt === undefined || s.amt === null ? (d.amt && d.amt.def) || 0 : n(s.amt);
      const b = s.amt2 === undefined || s.amt2 === null ? (d.amt2 && d.amt2.def) || 0 : n(s.amt2);
      const before = BY.map((k) => m[k]);
      const use = () => { if (!m.used.includes(d.name)) m.used.push(d.name); };
      if (d.p) { d.p.f(m, c, a, b); use(); }
      if (d.x && s.on) { d.x.f(m, c, a, b); use(); }
      if (d.spell && s.on) { m.spell = { d, a, b }; if (d.sf) d.sf(m, c, a, b); use(); }
      BY.forEach((k, i) => { const v = m[k] - before[i]; if (v) m.by[k].push({ name: d.name, v }); });
    }
    return m;
  }

  // ---------- Effets (livre V1.2 p. 95) ----------
  // on : 'self' = sur l'attaquant ou le lanceur, 'target' = sur la cible ; tabs : onglets où l'effet change le calcul.
  // Onglet Défense ('def') : l'attaquant est l'ennemi, la cible est le personnage.
  const EFFECTS = [
    { id: 'darkness', name: 'Darkness', on: 'self', tabs: ['atk', 'def'], t: T('−1 au jet d\'attaque') },
    { id: 'courage', name: 'Courage', on: 'self', tabs: ['atk', 'def'], t: T('+1 bouclier et +1 livre à l\'attaque') },
    // Vow est un jeton d'aptitude (Table 4) : « (Limit 5) », il se cumule (max) ; la règle « 1 of any given type »
    // de la p. 70 ne vise que les Effets. Dans la liste fx, l'id est répété une fois par jeton.
    { id: 'vow', name: T('Vow (jeton)'), on: 'self', tabs: ['atk', 'spl', 'def'], max: 5, t: T('+2 dégâts d\'un type déjà infligé, par jeton') },
    { id: 't_darkness', name: 'Darkness', on: 'target', tabs: ['atk', 'def'], t: T('la cible ne peut pas esquiver') },
    { id: 'barrier', name: 'Barrier', on: 'target', tabs: ['atk', 'def'], t: T('+1 Armure') },
    { id: 'wilt', name: 'Wilt', on: 'target', tabs: ['atk', 'spl', 'def'], t: T('Résistances ignorées ; sans Résistance, +2 dégâts irréductibles') },
    { id: 'nemesis', name: 'Nemesis', on: 'target', tabs: ['atk', 'spl', 'def'], t: T('+2 dégâts d\'un type déjà infligé') },
    // STATUS : se résout au début du tour de la cible, pas pendant l'attaque ; rappel seulement (status: true).
    { id: 'poison', name: 'Poison', on: 'target', tabs: ['atk', 'spl', 'def'], status: true, t: T('début de son tour : 1 dé violet de dégâts irréductibles (1 à 7)') },
    { id: 'condemn', name: 'Condemn', on: 'target', tabs: ['atk', 'spl', 'def'], status: true, t: T('début de son tour : dé noir, vaincue sur le crâne (1 chance sur 6)') }
  ];
  const EF = Object.fromEntries(EFFECTS.map((e) => [e.id, e]));
  // Vow et Nemesis : +2 dégâts « of one type of Damage already being dealt ». Le calculateur prend le type
  // qui donne le plus de dégâts finaux (ordre physique, magique, irréductible en cas d'égalité).
  const TYPES = [['phys', 'physBonus', 'physical'], ['magic', 'magic', 'magic'], ['irr', 'irreducible', 'irreducible']];
  function plusTwo(args, run, cur) {
    let best = null;
    for (const [type, k, out] of TYPES) {
      if (!(cur[out] > 0)) continue;
      const a = { ...args, [k]: n(args[k]) + 2 }, r = run(a);
      if (!best || r.final > best.r.final) best = { type, a, r };
    }
    return best;
  }
  // Nombre de jetons d'un effet dans la liste fx (1 pour un Effet, jusqu'à max pour Vow).
  const fxCount = (list, id) => Math.min((EF[id] && EF[id].max) || 1, (list || []).filter((x) => x === id).length);
  const TYPE_FR = { phys: T('physiques'), magic: T('magiques'), irr: T('irréductibles') };
  // Nemesis (1 jeton) puis Vow (n jetons) : chaque jeton ajoute +2 au type qui donne le plus de dégâts finaux.
  function plusTwoAll(args, run, cur, ok, list, used) {
    for (const id of ['nemesis', 'vow']) {
      const k = fxCount(list, id); if (!k || !ok(cur)) continue;
      const add = {};
      for (let i = 0; i < k; i++) { const b = plusTwo(args, run, cur); if (!b) break; args = b.a; cur = b.r; add[b.type] = (add[b.type] || 0) + 2; }
      const types = Object.keys(add); if (!types.length) continue;
      used.push({ id, n: k, type: types[0], t: types.map((t) => '+ ' + add[t] + ' ' + TYPE_FR[t]).join(', ') });
    }
    return { args, cur };
  }

  // Position au moment de l'attaque : bonus / malus au jet (livre V1.2).
  //   p. 21 « Attacks made through or into Hindering Terrain get -1 TO THE ATK ROLL » (une seule fois) ;
  //   p. 43 « Allies do not block Line of Sight, but give a -1 TO THE ATK ROLL made through them » (une seule fois, cumulable avec Hindering) ;
  //   p. 22 « A figure who is at a higher Elevation than a target they are Attacking Gains +1 to all Attack rolls » ;
  //   p. 50 « Figures making a Attack against a target they are Flanking Gain +1 TO THE ATK ROLL ».
  const SITUATIONS = [
    { id: 'hind', name: T('Terrain gênant (Hindering)'), short: T('Terrain gênant'), v: -1, p: 21 },
    { id: 'ally', name: T('Tir à travers un allié'), short: T('À travers un allié'), v: -1, p: 43 },
    { id: 'high', name: T('Plus haut que la cible (Elevation)'), short: T('Plus haut'), v: 1, p: 22 },
    { id: 'flank', name: T('Prise en tenaille (Flanking)'), short: 'Tenaille', v: 1, p: 50 }
  ];
  const situationRoll = (sit) => SITUATIONS.filter((s) => (sit || []).includes(s.id)).map((s) => ({ id: s.id, name: s.name, v: s.v }));

  function attackWithDisciplines(inp, sel) {
    let pool = (inp.pool || []).map((d) => ({ ...d }));
    const pre = readPool(pool);
    // Kill the Messenger d'abord : il change un dé, et Morbid Envy lit le résultat actuel des dés.
    if (disciplineMods(sel, 'atk', { maxDie: 0 }).killMessenger) {
      // Seul un dé tombé sur sa face la plus basse peut passer sur sa face la plus haute (hors noir).
      let best = null, gain = 0;
      for (const d of pool) {
        if (d.c === 'black' || !FACES[d.c] || d.f !== 0) continue;
        const g = FACES[d.c][5].v - FACES[d.c][0].v;
        if (g > gain) { best = d; gain = g; }
      }
      if (best) best.f = 5;
    }
    let maxDie = 0;
    for (const d of pool) { const f = FACES[d.c] && FACES[d.c][d.f]; if (f && f.v > maxDie) maxDie = f.v; }
    const m = disciplineMods(sel, 'atk', { maxDie });
    const p = readPool(pool);
    // ARCANE sur la cible (p. 92) : « [shield], [book], and [burst] rolled during the Attack roll are considered non-existent ».
    // Seuls les symboles des dés : ceux que donnent une discipline ou Courage restent ; le crâne aussi.
    const arcane = inp.arcane ? { shield: p.shield, book: p.book, burst: p.burst } : null;
    if (arcane) { p.shield = 0; p.book = 0; p.burst = 0; }
    p.shield += m.shield; p.burst += m.burst;
    const fx = new Set((inp.fx || []).filter((id) => EF[id] && EF[id].tabs.includes('atk')));
    const used = [];
    // Courage (p. 95) : « When making an ATK Gain [bouclier] and [livre] ».
    if (fx.has('courage')) { p.shield += 1; p.book += 1; used.push({ id: 'courage', t: T('+1 bouclier, +1 livre') }); }
    const sb = symbolBonus(p, inp.cfg);
    // Master of the Vessel (p. carte) : « increase the Damage dealt by Symbol Abilities by +1 »,
    // soit +1 par symbole obtenu dont la capacité donne des dégâts (pas celles qui donnent un bonus au jet).
    if (m.symDmg.length) {
      let dmgSyms = 0;
      for (const k of ['shield', 'book', 'burst']) { const c = (inp.cfg || {})[k]; if (c && c.to !== 'roll' && n(c.val) > 0) dmgSyms += n(p[k]); }
      for (const e of m.symDmg) { const v = dmgSyms * e.v; if (v) { m.phys += v; m.by.phys.push({ name: e.name, v }); } }
    }
    const dodgeFace = inp.dodge === null || inp.dodge === undefined ? null : FACES.black[inp.dodge];
    // NIMBLE (p. 93) : « During this Dodge, if this figure doesn't roll [crâne], add +1 to the result ».
    // Darkness sur la cible (p. 95) : « You may not DODGE ».
    if (fx.has('t_darkness') && dodgeFace && !dodgeFace.skull && dodgeFace.shield) used.push({ id: 't_darkness', t: T('esquive annulée') });
    const dodge = m.ignoreDodge || fx.has('t_darkness') || !dodgeFace || dodgeFace.skull ? 0 : dodgeFace.shield + (inp.nimble ? 1 : 0);
    // Darkness sur l'attaquant (p. 95) : « You have -1 to Attack rolls ». Barrier sur la cible : « +1 [Armure] ».
    const sit = situationRoll(inp.sit), sitV = sit.reduce((t, s) => t + s.v, 0);
    const dark = fx.has('darkness') ? -1 : 0, barrier = fx.has('barrier') ? 1 : 0;
    if (dark) used.push({ id: 'darkness', t: T('− 1 au jet') });
    if (barrier && !m.ignoreArmor) used.push({ id: 'barrier', t: T('+ 1 Armure') });
    // Capacités des objets équipés (deck.js itemEffects) : chaque carte garde son nom dans le détail.
    // when : 'flank' (Prise en tenaille choisie), 'empower' (dé noir lancé), 'margin2' (écart de plus de 2),
    // 'noblock' (l'armure n'a rien réduit) ; sym : { symbole: [coût, gain, 'phys' | 'magic'] }.
    const its = (inp.items || []).filter((e) => e && (e.when !== 'flank' || (inp.sit || []).includes('flank')) && (e.when !== 'empower' || pool.some((d) => d.c === 'black')));
    const itemsUsed = [], itx = { pierce: 0, magic: 0, irr: 0 };
    for (const e of its.filter((x) => !x.when || x.when === 'flank' || x.when === 'empower')) {
      const t = [];
      if (n(e.roll)) { m.roll += n(e.roll); m.by.roll.push({ name: e.name, v: n(e.roll) }); }
      if (n(e.phys)) { m.phys += n(e.phys); m.by.phys.push({ name: e.name, v: n(e.phys) }); }
      if (n(e.pierce)) { itx.pierce += n(e.pierce); t.push('+ ' + n(e.pierce) + T(' perce-armure')); }
      if (n(e.magic)) { itx.magic += n(e.magic); t.push('+ ' + n(e.magic) + T(' magiques')); }
      if (n(e.irr)) { itx.irr += n(e.irr); t.push('+ ' + n(e.irr) + T(' irréductibles')); }
      if (t.length) itemsUsed.push({ name: e.name, t: t.join(', ') });
    }
    let args = {
      roll: p.sum, rollBonus: n(inp.rollBonus) + sb.roll + m.roll + dark + sitV, skull: p.skull, defense: inp.defense, dodgeShields: dodge,
      armor: m.ignoreArmor ? 0 : n(inp.armor) + barrier, physBonus: n(inp.physBonus) + sb.dmg + m.phys, pierce: n(inp.pierce) + itx.pierce, magic: n(inp.magic) + itx.magic, irreducible: n(inp.irr) + itx.irr, resPhys: !!inp.resPhys, resMagic: !!inp.resMagic
    };
    // Morbid Leather (« exceeds an opponent's Defense by more than 2 ») et Barbed Arrows (« if the damage
    // wasn't reduced by armor ») : décidés sur l'attaque, puis ajoutés aux dégâts physiques.
    const late = its.filter((e) => e.when === 'margin2' || e.when === 'noblock');
    const run = (a) => {
      let r = computeAttack(a), x = a; const iu = [];
      for (const e of late) {
        if (!r.hit || (e.when === 'margin2' ? r.margin <= 2 : r.blocked > 0)) continue;
        x = { ...x, physBonus: n(x.physBonus) + n(e.phys) }; iu.push({ name: e.name, v: n(e.phys) });
      }
      if (iu.length) r = computeAttack(x);
      if (m.margin4 && r.hit && r.margin >= 4) r = computeAttack({ ...x, irreducible: n(x.irreducible) + m.margin4 });
      return { ...r, iu };
    };
    // Capacités de symbole gagnées par un objet (« Your Attacks Gain ✶: +2 PHYSICAL DMG ») : chaque symbole ne se
    // dépense qu'une fois (p. 45) ; on garde, pour ce symbole, la capacité qui donne le plus de dégâts finaux.
    // symCur[k] : capacité retenue pour ce symbole (au départ celle de « Valeur des symboles »).
    const symCur = {}, sbHas = {};
    for (const e of its) for (const [k, o] of Object.entries(e.sym || {})) {
      const c = (inp.cfg || {})[k]; if (c && c.to === 'roll' && n(c.val)) continue;
      const cfgV = c ? n(p[k]) * n(c.val) : 0;
      if (!(k in sbHas)) sbHas[k] = true;
      const now = symCur[k] || { v: cfgV, type: 'phys' };
      const gain = Math.floor(n(p[k]) / Math.max(1, n(o[0]))) * n(o[1]), type = o[2] === 'magic' ? 'magic' : 'phys';
      if (gain <= 0) continue;
      const alt = { ...args, physBonus: args.physBonus - (now.type === 'phys' ? now.v : 0) + (type === 'phys' ? gain : 0), magic: args.magic - (now.type === 'magic' ? now.v : 0) + (type === 'magic' ? gain : 0) };
      if (run(alt).final <= run(args).final) continue;
      args = alt;
      // Détail : on retire la ligne de l'ancienne capacité d'objet, puis on nomme la nouvelle.
      if (now.item) { if (now.type === 'phys') { m.phys -= now.added; m.by.phys = m.by.phys.filter((x) => x !== now.item); } else itemsUsed.splice(itemsUsed.indexOf(now.item), 1); }
      let item, added = 0;
      if (type === 'magic') { item = { name: e.name, t: '+ ' + gain + T(' magiques (symboles)') + (sbHas[k] && cfgV ? T(' au lieu de ') + cfgV + T(' physiques') : '') }; if (sbHas[k]) { sb.dmg -= cfgV; sbHas[k] = false; } itemsUsed.push(item); }
      else { added = gain - (sbHas[k] ? cfgV : 0); m.phys += added; item = { name: e.name, v: added }; m.by.phys.push(item); }
      symCur[k] = { v: gain, type, item, added };
    }
    let atk = run(args);
    const dealt = (r) => r.hit && (r.physical > 0 || r.magic > 0 || r.irreducible > 0);
    // Wilt (p. 95) : « your RESISTANCES are ignored. If you have no Resistances to ignore, add +2 IRREDUCIBLE DMG ».
    if (fx.has('wilt') && dealt(atk)) {
      if (args.resPhys || args.resMagic) { args = { ...args, resPhys: false, resMagic: false }; used.push({ id: 'wilt', t: T('Résistances ignorées') }); }
      else { args = { ...args, irreducible: args.irreducible + 2 }; used.push({ id: 'wilt', t: T('+ 2 irréductibles') }); }
      atk = run(args);
    }
    ({ args, cur: atk } = plusTwoAll(args, run, atk, dealt, inp.fx, used));
    // Dégâts physiques infligés à part après l'attaque (Blot out the Sun) : l'armure de la cible les réduit à
    // nouveau, sans le perce-armure de l'attaque, puis la Résistance physique (moitié, arrondi au-dessus).
    let after = null;
    if (m.after > 0) {
      const blocked = Math.min(m.after, n(inp.armor) + barrier), left = m.after - blocked;
      after = { raw: m.after, blocked, final: inp.resPhys ? half(left) : left };
    }
    for (const e of atk.iu) m.by.phys.push(e);
    return { atk, after, total: atk.final + (after ? after.final : 0), pool: p, sb, m, dodge, arcane, rolled: pre.sum, sit, items: itemsUsed, fx: used.map((e) => ({ ...e, name: EF[e.id].name + (e.n > 1 ? " ×" + e.n : "") })) };
  }

  function spellWithDisciplines(inp, sel) {
    const cv = castValue(inp.castPool, (inp.items || []).some((e) => e && e.castChoose));
    const convRoll = readPool(inp.convPool).sum;
    const m0 = disciplineMods(sel, 'spl', { castBest: cv.best });
    const force = m0.spell ? 6 : n(inp.force);
    const conviction = Math.max(0, convRoll + m0.conv);
    // Objets équipés (deck.js itemEffects, onglet Sort) : force = jetons Energy d'un bâton (+1 au jet de Force chacun) ;
    // staff = dé de dégâts magiques du bâton, infligé « before the target ... makes a Conviction Check, in addition to
    // the effect of the Spell » : il touche même si le sort échoue. Résistance magique : moitié, arrondi au-dessus
    // (p. 93), sauf sous Wilt (« your RESISTANCES are ignored »).
    let staff = null;
    const cd = (inp.castPool || []).filter((d) => d && d.c !== 'black' && FACES[d.c])[cv.chosen || 0], cf = cd && FACES[cd.c][cd.f];
    let booksLeft = cf && !cv.skull ? cf.book : 0;
    for (const e of inp.items || []) {
      if (!e) continue;
      if (n(e.force)) { m0.force += n(e.force); m0.by.force.push({ name: e.name, v: n(e.force) }); }
      if (n(e.staff) > 0) staff = { name: e.name, raw: (staff ? staff.raw : 0) + n(e.staff) };
      // Otherworldly : « spend 2 books on your Casting Die to Gain +1 Force » (le dé d'incantation, pas le noir).
      // Deux Otherworldly (arme à 2 mains) : chacun dépense ses propres livres.
      if (n(e.bookForce) && booksLeft >= n(e.bookForce)) { booksLeft -= n(e.bookForce); m0.force += 1; m0.by.force.push({ name: e.name, v: 1 }); }
    }
    const spell = computeSpell({ force: force + m0.force, castDie: cv.best, books: cv.books, conviction, skull: cv.skull });
    const ctx = { castBest: cv.best, power: spell.power, conviction, lvl: schoolLevels(sel) };
    const base = m0.spell ? m0.spell.d.spell(ctx, m0.spell.a, m0.spell.b) : n(inp.spellDmg);
    const raw = spell.success ? Math.max(0, base) : 0;
    const fx = new Set((inp.fx || []).filter((id) => EF[id] && EF[id].tabs.includes('spl')));
    const used = [];
    // Sort : dégâts magiques (moitié si Résistance magique) + irréductibles venus des effets.
    let a = { magic: raw, irreducible: 0, resMagic: !!inp.resMagic };
    const run = (x) => { const mg = x.resMagic ? half(x.magic) : x.magic; return { magic: x.magic, irreducible: x.irreducible, mg, final: mg + x.irreducible }; };
    let r = run(a);
    if (fx.has('wilt') && raw > 0) {
      if (a.resMagic) { a = { ...a, resMagic: false }; used.push({ id: 'wilt', t: T('Résistance ignorée') }); }
      else { a = { ...a, irreducible: 2 }; used.push({ id: 'wilt', t: T('+ 2 irréductibles') }); }
      r = run(a);
    }
    ({ args: a, cur: r } = plusTwoAll(a, run, r, (x) => x.final > 0, inp.fx, used));
    const damage = r.final;
    if (staff) staff.final = inp.resMagic && !fx.has('wilt') ? half(staff.raw) : staff.raw;
    return { staff, spell, cv, convRoll, conviction, force, damage, magicDmg: r.mg, irr: r.irreducible, resisted: r.magic - r.mg, fx: used.map((e) => ({ ...e, name: EF[e.id].name + (e.n > 1 ? " ×" + e.n : "") })), selfDamage: m0.self + spell.selfDamage, m: m0, spellName: m0.spell ? m0.spell.d.name : null };
  }

  // ---------- Défense : un ennemi attaque le personnage (livre V1.2 p. 41) ----------
  // abilities : capacités de symboles de la carte ennemie (foes.js symAbilities) : cost {shield, book, burst},
  //   eff 'phys' | 'magic' | 'pierce' | 'roll' (les autres, FU..., ne changent pas les dégâts).
  // p. 57 : « Intelligent Combatants will always use Symbol Abilities to deal the maximum amount of Damage possible » ;
  // p. 60 : « the players must spend as many Symbols as they can to cause the most Damage possible ».
  // Chaque symbole ne se dépense qu'une fois (p. 45). On essaie toutes les répartitions : le plus de dégâts finaux,
  // puis, à égalité, le plus de symboles dépensés.
  // Esquive (p. 41, 52) : +1 Défense par bouclier du dé noir ; dodgeUp = boucliers ajoutés par une carte
  // (« if you don't roll a skull, add +1 shield ») ; crâne : rien, bonus compris.
  const EFF = ['phys', 'magic', 'pierce', 'roll'];
  function enemyAttack(inp) {
    const p = readPool(inp.pool);
    const fx = new Set((inp.fx || []).filter((id) => EF[id] && EF[id].tabs.includes('def')));
    const used = [];
    // Courage sur l'ennemi : « When making an ATK Gain [bouclier] and [livre] ».
    if (fx.has('courage')) { p.shield += 1; p.book += 1; used.push({ id: 'courage', t: T('+1 bouclier, +1 livre') }); }
    const dodgeFace = inp.dodge === null || inp.dodge === undefined ? null : FACES.black[inp.dodge];
    const noDodge = fx.has('t_darkness');
    if (noDodge && dodgeFace) used.push({ id: 't_darkness', t: T('esquive impossible') });
    const dodge = noDodge || !dodgeFace || dodgeFace.skull ? 0 : dodgeFace.shield + Math.max(0, n(inp.dodgeUp)) + (inp.nimble ? 1 : 0);
    const sit = situationRoll(inp.sit), sitV = sit.reduce((t, s) => t + s.v, 0);
    const dark = fx.has('darkness') ? -1 : 0, barrier = fx.has('barrier') ? 1 : 0;
    if (dark) used.push({ id: 'darkness', t: T('− 1 au jet') });
    if (barrier) used.push({ id: 'barrier', t: T('+ 1 Armure') });
    // Objets du personnage attaqué : réduction des dégâts physiques, Résistance ; 'dodge' = seulement s'il esquive.
    const items = (inp.items || []).filter((e) => e && (e.when !== 'dodge' || (inp.dodge !== null && inp.dodge !== undefined)));
    // Armure et Défense en plus (jeton Energy des maillots de Hungry Tide, Bodysuit of Allurement en terrain gênant…).
    const iArm = items.reduce((t, e) => t + n(e.armor), 0), iDef = items.reduce((t, e) => t + n(e.def), 0);
    const iRed = items.reduce((t, e) => t + n(e.reduce), 0), iResP = items.some((e) => e.resPhys), iResM = items.some((e) => e.resMagic);
    const cst = (a) => n(a.cost.shield) + n(a.cost.book) + n(a.cost.burst);
    const abs = (inp.abilities || []).filter((a) => a && EFF.includes(a.eff) && a.cost && cst(a) > 0);
    const base = {
      roll: p.sum, rollBonus: n(inp.rollBonus) + dark + sitV, skull: p.skull, defense: iDef ? n(inp.defense) + iDef : inp.defense, dodgeShields: dodge,
      armor: Math.max(0, n(inp.armor) + barrier + iArm), physBonus: n(inp.physBonus), pierce: n(inp.pierce), magic: n(inp.magic), irreducible: n(inp.irr),
      reduce: n(inp.reduce) + iRed, resPhys: !!inp.resPhys || iResP, resMagic: !!inp.resMagic || iResM
    };
    const dealt = (r) => r.hit && (r.physical > 0 || r.magic > 0 || r.irreducible > 0);
    // Effets sur le personnage qui ajoutent des dégâts : Wilt puis Nemesis (p. 95).
    const run = (a) => {
      let r = computeAttack(a), x = a; const u = [];
      if (fx.has('wilt') && dealt(r)) {
        if (x.resPhys || x.resMagic) { x = { ...x, resPhys: false, resMagic: false }; u.push({ id: 'wilt', t: T('Résistances ignorées') }); }
        else { x = { ...x, irreducible: x.irreducible + 2 }; u.push({ id: 'wilt', t: T('+ 2 irréductibles') }); }
        r = computeAttack(x);
      }
      // Nemesis sur vous, Vow sur l'ennemi (« he will spend all Vow tokens he has »).
      ({ cur: r } = plusTwoAll(x, computeAttack, r, dealt, inp.fx, u));
      return { r, u };
    };
    let best = null;
    const times = abs.map(() => 0);
    const left = { shield: p.shield, book: p.book, burst: p.burst };
    const visit = (k) => {
      if (k === abs.length) {
        const sym = { phys: 0, magic: 0, pierce: 0, roll: 0 }; let spent = 0;
        abs.forEach((a, i) => { sym[a.eff] += times[i] * n(a.v); spent += times[i] * cst(a); });
        const a = { ...base, rollBonus: base.rollBonus + sym.roll, physBonus: base.physBonus + sym.phys, magic: base.magic + sym.magic, pierce: base.pierce + sym.pierce };
        const o = run(a);
        if (!best || o.r.final > best.o.r.final || (o.r.final === best.o.r.final && spent > best.spent)) best = { o, sym, spent, times: times.slice() };
        return;
      }
      const c = abs[k].cost; let t = 0;
      for (;;) {
        times[k] = t; visit(k + 1);
        if (left.shield < n(c.shield) || left.book < n(c.book) || left.burst < n(c.burst)) break;
        left.shield -= n(c.shield); left.book -= n(c.book); left.burst -= n(c.burst); t++;
      }
      left.shield += t * n(c.shield); left.book += t * n(c.book); left.burst += t * n(c.burst); times[k] = 0;
    };
    visit(0);
    const spentAb = abs.map((a, i) => ({ ...a, times: best.times[i] })).filter((a) => a.times > 0);
    return { atk: best.o.r, pool: p, sym: best.sym, used: spentAb, dodge, sit, items, fx: used.concat(best.o.u).map((e) => ({ ...e, name: EF[e.id].name + (e.n > 1 ? " ×" + e.n : "") })) };
  }

  // Chances avant le jet : chaque dé tombe sur une de ses 6 faces, toutes aussi probables (p. 102).
  // colors : couleur de chaque dé ; fn(faces) → { hit, dmg } pour une combinaison de faces (indices 0-5).
  // Jusqu'à max combinaisons : on les essaie toutes (exact) ; au-delà, max tirages d'un hasard fixe (même résultat à chaque fois).
  function odds(colors, fn, max) {
    const nd = (colors || []).length; if (!nd) return null;
    const cap = max || 4096, total = Math.pow(6, nd), exact = total <= cap, count = exact ? total : cap;
    let s = 0x9e3779b9; const rnd = () => { s = (s + 0x6d2b79f5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
    let hits = 0, some = 0, sum = 0; const dist = {};
    const faces = new Array(nd);
    for (let k = 0; k < count; k++) {
      if (exact) { let x = k; for (let i = 0; i < nd; i++) { faces[i] = x % 6; x = Math.floor(x / 6); } }
      else for (let i = 0; i < nd; i++) faces[i] = Math.min(5, Math.floor(rnd() * 6));
      const r = fn(faces.slice()) || {}, d = r.hit ? Math.max(0, n(r.dmg)) : 0;
      if (r.hit) hits++; if (d > 0) some++; sum += d; dist[d] = (dist[d] || 0) + 1;
    }
    for (const k of Object.keys(dist)) dist[k] /= count;
    const atLeast = (x) => Object.keys(dist).reduce((t, k) => t + (+k >= x ? dist[k] : 0), 0);
    return { exact, count, pHit: hits / count, pDmg: some / count, mean: sum / count, dist, atLeast };
  }

  // Relances (p. 71) : on relance au moment du jet d'attaque, donc après l'esquive (p. 41) ; le nouveau résultat est
  // gardé ; pas de limite au nombre de relances d'un même dé. rerolls : [{ k }], chacune utilisable une fois :
  //   'one' = 1 dé au choix, 'one-nb' = 1 dé sauf le noir, 'low' = 1 dé tombé sur sa face la plus basse (hors noir),
  //   'black' = le dé noir, 'any' = les dés de votre choix, 'any-nb' = de votre choix sauf le noir, 'all' = tous (Intervention).
  // Sort (nConv = nombre de dés de Conviction, placés après ceux d'incantation) : deux moments (tableau 13). D'abord le jet
  // d'incantation, relancé sans connaître la Conviction ; puis la Conviction de la cible. En plus : 'cast' = le dé
  // d'incantation, 'conv' = toute la Conviction de la cible, 'fig' = des dés au choix d'une seule figure (vous ou la cible).
  // On ne relance que si l'attaque rate, et toujours ce qui donne la meilleure chance de toucher, en comptant les
  // relances qui restent. Les nAtk premiers dés sont ceux de l'attaque ; les suivants (esquive) ne se relancent pas.
  // Résultat : comme odds, calculé exactement, avec base = chance de toucher sans relance ; null au-delà de max combinaisons.
  const RRK = ['low', 'black', 'cast', 'one-nb', 'one', 'all', 'conv', 'any-nb', 'any', 'fig'];
  function oddsReroll(colors, nAtk, fn, rerolls, nConv, max) {
    const nd = (colors || []).length, N = Math.pow(6, nd), rr = (rerolls || []).map((r) => r.k).filter((k) => RRK.includes(k)).sort((a, b) => RRK.indexOf(a) - RRK.indexOf(b));
    if (!nd || !nAtk || !rr.length || N > (max || 46656)) return null;
    const P = Array.from({ length: nd }, (_, i) => Math.pow(6, i)), face = (s, i) => Math.floor(s / P[i]) % 6;
    const hit = new Uint8Array(N), dmg = new Array(N);
    for (let s = 0; s < N; s++) { const r = fn(P.map((_, i) => face(s, i))) || {}; hit[s] = r.hit ? 1 : 0; dmg[s] = r.hit ? Math.max(0, n(r.dmg)) : 0; }
    // Moyenne d'un tableau sur les 6 faces du dé i : valeur attendue si on relance ce dé.
    const avg = (A, i) => { const B = new Float64Array(N); for (let s = 0; s < N; s++) if (face(s, i) === 0) { let t = 0; for (let f = 0; f < 6; f++) t += A[s + f * P[i]]; t /= 6; for (let f = 0; f < 6; f++) B[s + f * P[i]] = t; } return B; };
    const nv = n(nConv), full = (1 << nAtk) - 1, conv = ((1 << nv) - 1) << nAtk, cd = colors.slice(0, nAtk).findIndex((c) => c !== 'black');
    // Moments du jet : dés que l'on peut relancer à chacun.
    const stages = nv ? [full, conv] : [full], nb = colors.slice(0, nAtk).reduce((t, c, i) => t | (c === 'black' ? 0 : 1 << i), 0), solo = (S) => (S & (S - 1)) === 0;
    // Groupes de dés permis par une relance ; 'low' dépend aussi de la face tombée.
    const allowed = (k, S, st) => (st === 1 ? k === 'fig' || (k === 'conv' && S === conv) : k === 'conv' ? false : k === 'fig' ? true : k === 'cast' ? cd >= 0 && S === 1 << cd : k === 'all' ? S === full : k === 'any' ? true : k === 'any-nb' ? !(S & ~nb) : k === 'one' ? solo(S) : k === 'black' ? solo(S) && !(S & nb) : solo(S) && !!(S & nb));
    const memo = {};
    // plan(relances restantes) : chance de toucher de chaque état et meilleur choix (relance j, dés S ; -1 = garder).
    const plan = (left, st) => {
      const key = st + left.join(); if (memo[key]) return memo[key];
      let V = Float64Array.from(hit);
      if (st < stages.length - 1) { V = plan(left, st + 1).V.slice(); for (let i = nAtk; i < nAtk + nv; i++) V = avg(V, i); }
      const J = new Int8Array(N).fill(-1), G = new Uint8Array(N);
      left.forEach((k, j) => {
        if (left.indexOf(k) !== j) return; // deux relances identiques : un seul choix à étudier
        const next = plan(left.filter((_, x) => x !== j), st).V, A = [next];
        for (let S = 1; S <= (full | conv); S++) {
          if (S & ~stages[st]) continue;
          const i = 31 - Math.clz32(S); A[S] = avg(A[S ^ (1 << i)], i);
          if (!allowed(k, S, st)) continue;
          for (let s = 0; s < N; s++) if (A[S][s] > V[s] + 1e-12 && (k !== 'low' || face(s, i) === 0)) { V[s] = A[S][s]; J[s] = j; G[s] = S; }
        }
      });
      return (memo[key] = { V, J, G });
    };
    // Répartition des dégâts : on suit la part de chaque état à travers les relances choisies.
    const dist = {}; let pHit = 0, pDmg = 0, mean = 0, base = 0;
    for (let s = 0; s < N; s++) base += hit[s] / N;
    const flow = (left, W, st) => {
      const { J, G } = plan(left, st), out = {}; let keep = null;
      for (let s = 0; s < N; s++) {
        if (!W[s]) continue;
        if (J[s] < 0 && st < stages.length - 1) { (keep = keep || new Float64Array(N))[s] = W[s]; continue; }
        if (J[s] < 0) { const d = dmg[s]; dist[d] = (dist[d] || 0) + W[s]; if (hit[s]) pHit += W[s]; if (d > 0) pDmg += W[s]; mean += d * W[s]; continue; }
        const g = J[s] + ':' + G[s]; (out[g] = out[g] || new Float64Array(N))[s] = W[s];
      }
      if (keep) flow(left, keep, st + 1);
      const next = {};
      for (const g of Object.keys(out)) {
        const [j, S] = g.split(':').map(Number); let B = out[g];
        for (let i = 0; i < nd; i++) if (S & (1 << i)) B = avg(B, i);
        if (!next[j]) next[j] = B; else for (let s = 0; s < N; s++) next[j][s] += B[s];
      }
      for (const j of Object.keys(next)) flow(left.filter((_, x) => x !== +j), next[j], st);
    };
    flow(rr, new Float64Array(N).fill(1 / N), 0);
    const atLeast = (x) => Object.keys(dist).reduce((t, k) => t + (+k >= x ? dist[k] : 0), 0);
    return { exact: true, count: N, base, pHit, pDmg, mean, dist, atLeast };
  }

  const api = { odds, oddsReroll, computeAttack, computeSpell, FACES, readPool, rollDie, rollPool, symbolBonus, castValue, DISCIPLINES, EFFECTS, SITUATIONS, situationRoll, schoolLevels, disciplineMods, attackWithDisciplines, spellWithDisciplines, enemyAttack };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.MiddaraCalc = api;
})(this);
