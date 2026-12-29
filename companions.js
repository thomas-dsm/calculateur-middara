// Compagnons de Middara (Companion, p. 71), relevés à la main depuis les paquets de petites cartes cachées.
// « An Adventurer is limited to having only 1 Companion equipped. » Hors limite d'objets, jamais dans le sac.
// Toutes ces cartes viennent d'un paquet caché : l'interface les masque tant que le joueur ne les a pas révélées.
// hid : numéro de carte cachée ; ch : chapitre d'UM1 où on la gagne ; exp : extension ; only : aventurier imposé.
// Images : une planche cards/x-comp.jpg (tools/companions.py), dans l'ordre de cette liste.
(function (root) {
  const LIST = [
    { id: 'comp-gage', name: 'Gage', hid: 'UM10', ch: '2', only: 'remi', tags: 'COMPANION : REMI ONLY',
      text: 'EXHAUST: Before rolling for a Dodge, if the Attack misses, Gain +1 SP.' },
    { id: 'comp-ursy', name: 'Ursy', hid: 'UM43', ch: '4',
      text: 'EXHAUST: At any time, until end of turn, Attacks made against you that are through Hindering Terrain get -2 to the roll instead of -1. In addition, Spells targeting you through Hindering Terrain are at -1 Force.' },
    { id: 'comp-brea', name: 'Brea MacArthur', hid: 'UM44', ch: '4',
      text: 'EXHAUST: When determining the Force of a Spell or making a Conviction Check, add +1 to the roll.' },
    { id: 'comp-ezra', name: 'Ezra Wulf', hid: 'UM44', ch: '4',
      text: 'FLIP: THROW: PURPLE. Flipped side — PASSIVE: You may spend 1 SP to un-flip this card.' },
    { id: 'comp-sienna', name: 'Sienna', hid: 'SH2', exp: 'sh',
      text: 'PER ENCOUNTER: Place the Sienna token on an unoccupied space within SOI. EXHAUST: When Casting a Spell or using a THROW Ability, you may target a figure on or adjacent to the space the Sienna token occupies, ignoring LOS, Range and SOI.' },
    { id: 'comp-eli', name: 'Eli', hid: 'SH11', exp: 'sh',
      text: 'EXHAUST: When making an Attack, you may spend 3 (Shield) or 3 (Book) to Gain a (Burst).' },
    { id: 'comp-bound-aisling', name: 'Bound Aisling', hid: 'TP4', exp: 'tp', mov: -2, noDodge: true,
      text: 'PASSIVE: Gain -2 Movement and you can not DODGE or make Jump Checks.' },
    { id: 'comp-royal-sickling', name: 'Domesticated Royal Sickling', hid: 'CQ13', exp: 'csq',
      text: 'EXHAUST: 2 SP: A figure within SOI is Inflicted with Poison. When you use this Ability, roll the BLACK die. If a skull is rolled, FLIP this card.' },
    { id: 'comp-whimsie', name: 'Unbound Whimsie', hid: 'PB13', exp: 'pb',
      text: 'PASSIVE: When activating a Loot token, draw a Combatant Loot Card as well. EXHAUST: RE-EQUIP to transfer Items with another ally within SOI.' },
    { id: 'comp-adlet-pup', name: 'Adlet Pup', hid: 'PB15', exp: 'pb',
      text: 'EXHAUST: Make a Melee ATK using your equipped Combat Dice, this Attack may only use the Symbols below. (Shield) +1 PHYSICAL DMG. (Burst) FU: Inflict Sedate, FORCE 9 + DIFFERENCE HIT. COMBO: RANGED — The Attack is a Ranged 4 ATK instead.' }
  ];
  const COMPANIONS = LIST.map((c, i) => ({ exp: '', ch: '', only: '', mov: 0, noDodge: false, tags: 'COMPANION', ...c, img: 'cards/x-comp.jpg#' + i + '-' + LIST.length }));
  if (typeof module !== 'undefined' && module.exports) module.exports = COMPANIONS;
  else root.MiddaraCompanions = COMPANIONS;
})(this);
