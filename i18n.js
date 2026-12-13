// Langue de l'interface (français ou anglais).
// Le code écrit ses textes en français et les passe à T() : en anglais, T() renvoie la traduction
// de i18n-en.js (MiddaraEN), sinon le texte d'origine. Le HTML fixe de la page est traduit au chargement.
// Changer de langue enregistre le choix et recharge la page.
(function (root) {
  const KEY = 'middara-lang';
  let lang = 'fr';
  try {
    const saved = root.localStorage && root.localStorage.getItem(KEY);
    if (saved === 'fr' || saved === 'en') lang = saved;
    else if (root.navigator && !/^fr\b/i.test(root.navigator.language || 'fr')) lang = 'en';
  } catch (e) {}
  const dict = () => (lang === 'en' && root.MiddaraEN) || null;
  // Texte du code : traduction exacte, sinon le texte tel quel.
  function T(s) {
    const d = dict();
    if (!d || typeof s !== 'string') return s;
    const v = d[s];
    return typeof v === 'string' ? v : s;
  }
  // Texte du HTML fixe : on garde les espaces autour du texte.
  // En anglais, la typographie française qui reste (assemblages du code) est corrigée : « a : b » → « a: b ».
  const enTypo = (s) => s.replace(/ ([:;!?])(?=\s|$)/g, '$1').replace(/« /g, '“').replace(/ »/g, '”')
    .replace(/\(côté retourné\)/g, '(flipped side)').replace(/\(à 2 mains\)/g, '(2-handed)');
  function trText(s) {
    const d = dict(); if (!d) return s;
    const t = s.trim(); if (!t) return s;
    const v = d[t];
    return enTypo(typeof v === 'string' ? s.replace(t, v) : s);
  }
  const ATTRS = ['placeholder', 'aria-label', 'title', 'alt'];
  function translateDom(node) {
    if (!dict() || !node) return;
    const walker = root.document.createTreeWalker(node, 1 | 4);
    for (let n = node; n; n = walker.nextNode()) {
      if (n.nodeType === 3) {
        const p = n.parentNode && n.parentNode.nodeName;
        if (p !== 'SCRIPT' && p !== 'STYLE') { const v = trText(n.nodeValue); if (v !== n.nodeValue) n.nodeValue = v; }
      } else if (n.nodeType === 1) {
        for (const a of ATTRS) if (n.hasAttribute(a)) { const o = n.getAttribute(a), v = trText(o); if (v !== o) n.setAttribute(a, v); }
      }
    }
  }
  function setLang(l) {
    try { root.localStorage.setItem(KEY, l); } catch (e) {}
    root.location.reload();
  }
  root.MiddaraLang = { get lang() { return lang; }, T, translateDom, setLang };
  root.T = T;
})(typeof window !== 'undefined' ? window : globalThis);
