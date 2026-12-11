// Moteur des ennemis (onglet Ennemis) : fonctions pures, testées par foes.test.js.
// Les cartes viennent d'enemies.js (généré par tools/build_enemies.js depuis tools/ennemis.txt).
(function (root) {
  // Une catégorie par fichier de cartes « Large Cards » du print and play V1.2.
  const CATS = [
    ['ic', 'Combattants intelligents', 'Intelligent Combatant Cards'],
    ['as', 'Assemblage', 'Assemblage Command Cards'],
    ['co', 'Conduits', 'Conduit Cards'],
    ['hd', 'Cartes cachées', 'Hidden Large Cards']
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
    if (!isNum(e.def)) vary.push('Défense');
    if (!isNum(e.armor)) vary.push('Armure');
    if (conv.includes('*')) vary.push('Conviction');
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

  function filter(list, cat, q) {
    const s = String(q || '').trim().toLowerCase();
    return list.filter((e) => (cat === 'all' || e.cat === cat)
      && (!s || [e.name, e.sub, e.role, e.type, e.kw, e.loot].join(' ').toLowerCase().includes(s)));
  }

  const label = (e) => e.name + (e.loot ? ' (' + e.loot + ')' : '') + ' · Déf ' + e.def + ' · Arm ' + e.armor;

  const api = { CATS, DIE, parseDice, target, filter, label };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.MiddaraFoes = api;
})(typeof self !== 'undefined' ? self : this);
