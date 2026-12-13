// Moteur des ennemis (onglet Ennemis) : fonctions pures, testées par foes.test.js.
// Les cartes viennent d'enemies.js (généré par tools/build_enemies.js depuis tools/ennemis.txt).
(function (root) {
  const T = (typeof globalThis !== 'undefined' && globalThis.T) || ((s) => s);
  // Une catégorie par fichier de cartes « Large Cards » du print and play V1.2.
  const CATS = [
    ['ic', T('Combattants intelligents'), 'Intelligent Combatant Cards'],
    ['as', 'Assemblage', 'Assemblage Command Cards'],
    ['co', T('Conduits'), 'Conduit Cards'],
    ['hd', T('Cartes cachées'), 'Hidden Large Cards']
  ];
  const DIE = { w: 'white', p: 'purple', t: 'teal', g: 'green', b: 'blue', o: 'orange', r: 'red', k: 'black', y: 'grey', '*': '*' };
  const parseDice = (s) => String(s || '').split('').map((c) => DIE[c]).filter(Boolean);
  const isNum = (v) => typeof v === 'number' && Number.isFinite(v);

  // Valeurs d'une carte utilisées comme cible. Une étoile (*) = valeur de l'aventurier qui l'a invoquée (p. 72) : laissée vide.
  // Résistance (p. 93) : cochée seulement si la carte la donne sans condition.
  function target(e) {
    const res = String(e.resist || '').toUpperCase();
    const resCond = /\(COND\)/.test(res);
    const conv = parseDice(e.conv);
    const vary = [];
    if (!isNum(e.def)) vary.push(T('Défense'));
    if (!isNum(e.armor)) vary.push(T('Armure'));
    if (conv.includes('*')) vary.push(T('Conviction'));
    return {
      defense: isNum(e.def) ? e.def : null,
      armor: isNum(e.armor) ? e.armor : null,
      resPhys: !resCond && /PHYSICAL/.test(res),
      resMagic: !resCond && /MAGIC/.test(res),
      resCond,
      resOther: !!res && !/PHYSICAL|MAGIC/.test(res),
      conv: conv.includes('*') ? [] : conv,
      vary
    };
  }

  // Niveaux de butin (LOOT LVL) dans l'ordre du jeu ; « Any » = invocation, vide = sans niveau imprimé.
  const LEVELS = [['Mundane', 'Mundane'], ['Common', 'Common'], ['Uncommon', 'Uncommon'], ['Rare', 'Rare'], ['Any', T('Tout niveau (Any)')], ['', T('Sans niveau')]];
  const lvl = (e) => { const i = LEVELS.findIndex((l) => l[0] === (e.loot || '')); return i < 0 ? LEVELS.length : i; };

  function filter(list, cat, q, level) {
    const s = String(q || '').trim().toLowerCase();
    return list.filter((e) => (cat === 'all' || e.cat === cat)
      && (level === undefined || level === 'all' || (e.loot || '') === level)
      && (!s || [e.name, e.sub, e.role, e.type, e.kw, e.loot, (e.pass || []).map((p) => p.join(' ')).join(' ')].join(' ').toLowerCase().includes(s)));
  }
  // Groupes [niveau, cartes] dans l'ordre des niveaux, sans groupe vide.
  const byLevel = (list) => LEVELS.map(([k]) => [k, list.filter((e) => (e.loot || '') === k)]).filter(([, l]) => l.length);
  // Toutes les cartes du même ennemi (même nom), du niveau le plus bas au plus haut.
  const levels = (list, e) => list.filter((o) => o.name === e.name).sort((a, b) => lvl(a) - lvl(b));

  // Texte de carte en HTML : échappé, **gras**, dés entre crochets [wk] rendus par sq(couleur).
  const escH = (v) => String(v).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
  const rich = (t, sq) => escH(t || '').replace(/\*\*(.+?)\*\*/g, '<b>$1</b>').replace(/\[([wptgbokry*]+)\]/g, (m, d) => parseDice(d).map(sq).join(''));

  const label = (e) => e.name + (e.loot ? ' (' + e.loot + ')' : '') + T(' · Déf ') + e.def + T(' · Arm ') + e.armor;

  // Barre de symboles d'une carte (« S +1 PHYSICAL DMG ; K+S +2 PHYSICAL DMG ; S(4) +8 ... ») : S bouclier, K livre, B éclat,
  // (n) = nombre de symboles imprimé sur l'icône. Effet : phys, magic, pierce (ARMOR PIERCING), roll (TO THE ATK ROLL),
  // other (FU, symboles étoilés : rappel seulement).
  const SYMK = { S: 'shield', K: 'book', B: 'burst' };
  function symAbilities(bar) {
    return String(bar || '').split(/\s*;\s*/).filter(Boolean).map((x) => {
      const m = x.match(/^((?:[SKB](?:\*|\(\d\))?[+ ]?)+?)(?:\s+(.+))?$/);
      const cost = { shield: 0, book: 0, burst: 0 };
      if (!m) return { cost, eff: 'other', v: 0, t: x };
      const toks = m[1].replace(/[+ ]/g, '').match(/[SKB](\*|\(\d\))?/g);
      let star = false;
      for (const t of toks) { if (t[1] === '*') star = true; cost[SYMK[t[0]]] += t[1] === '(' ? +t[2] : 1; }
      const e = String(m[2] || '').trim(), v = (e.match(/^\+(\d+)/) || [])[1];
      const eff = star || !v ? 'other' : /PHYSICAL DMG$/.test(e) ? 'phys' : /MAGIC DMG$/.test(e) ? 'magic' : /ARMOR PIERCING$/.test(e) ? 'pierce' : /TO THE ATK ROLL$/.test(e) ? 'roll' : 'other';
      return { cost, eff, v: eff === 'other' ? 0 : +v, t: e || x };
    });
  }

  // Mots-clés (tags) cités par une carte : ligne Mots-clés, Immunité, Résistance et texte des passifs.
  // Renvoie les entrées du glossaire (glossary.js) dans l'ordre d'apparition, sans doublon.
  // Tags et tags de combattant : en majuscules dans le texte. Effets (Poison...) : sans tenir compte de la casse.
  const TAG_SKIP = new Set(['ATK', 'MOVE', 'SP', 'LVL', 'TYPE', 'ITEM UPGRADES', 'WEAPON TAGS', 'BOSS', 'INTELLIGENT']);
  function tags(e, entries) {
    const src = [e.kw, e.immune && 'IMMUNITY: ' + e.immune, e.resist && 'RESISTANCE: ' + e.resist]
      .concat((e.pass || []).map((p) => p.join(' '))).filter(Boolean).join(' \n ').replace(/\*\*/g, '');
    const found = [], seen = new Set();
    for (const g of entries || []) {
      if (!['tag', 'foe', 'eff'].includes(g.cat) || /[·,]/.test(g.k)) continue;
      const names = [String(g.k).replace(/^\+\(X\)\s*/, '').split(/\s*[:(]/)[0].replace(/\s+X$/, '').trim()];
      const ab = String(g.k).match(/\((FU)\)/); if (ab) names.push(ab[1]);
      if (!names[0] || TAG_SKIP.has(names[0]) || seen.has(names[0].toUpperCase())) continue;
      let at = -1;
      for (const n of names) {
        const re = new RegExp('(^|[^A-Za-z])' + n.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '(?![A-Za-z])', g.cat === 'eff' ? 'i' : '');
        const m = re.exec(src); if (m && (at < 0 || m.index < at)) at = m.index;
      }
      if (at >= 0) { seen.add(names[0].toUpperCase()); found.push([at, g]); }
    }
    return found.sort((a, b) => a[0] - b[0]).map(([, g]) => g);
  }

  const api = { CATS, DIE, LEVELS, parseDice, target, filter, byLevel, levels, rich, label, symAbilities, tags };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.MiddaraFoes = api;
})(typeof self !== 'undefined' ? self : this);
