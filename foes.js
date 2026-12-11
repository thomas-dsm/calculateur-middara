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

  // Niveaux de butin (LOOT LVL) dans l'ordre du jeu ; « Any » = invocation, vide = sans niveau imprimé.
  const LEVELS = [['Mundane', 'Mundane'], ['Common', 'Common'], ['Uncommon', 'Uncommon'], ['Rare', 'Rare'], ['Any', 'Tout niveau (Any)'], ['', 'Sans niveau']];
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

  const label = (e) => e.name + (e.loot ? ' (' + e.loot + ')' : '') + ' · Déf ' + e.def + ' · Arm ' + e.armor;

  const api = { CATS, DIE, LEVELS, parseDice, target, filter, byLevel, levels, rich, label };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.MiddaraFoes = api;
})(typeof self !== 'undefined' ? self : this);
