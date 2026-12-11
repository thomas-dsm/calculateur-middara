// Aventuriers de base de Middara, relevés à la main depuis les cartes : V1.2 (Adventurers 1p2, version
// actuelle, ids « remi »...) et V1.1 (Adventurers.pdf, ids « remi-v11 »...). Entre les deux, seules la
// Défense (9 → 7) et la capacité de Zeke (« so long as he did not roll [crâne] ») changent.
// sp : SP gagnés par tour (points rouges) ; spMax : total des points (« Stamina Recovery Bar », p. 25).
// conv / cast : dés de Conviction et d'incantation imprimés sur la carte (p. 33).
(function (root) {
  const V11 = [
    {
      id: 'remi', name: 'Remi Moretti', hp: 12, def: 9, mov: 6, sp: 3, spMax: 5,
      skills: { presence: 3, lore: 2, agility: 6, perception: 3, strength: 4 },
      conv: ['purple', 'purple'], cast: 'purple',
      ability: [
        ['Shady Training', 'EXHAUST', 'Move 1 space in any direction (including diagonally).'],
        ['Avian Flight', '', 'Make a MOVE. Remi has FLIGHT for the duration of this movement. This Ability may only be used if Remi has less Damage than half of her total HP.']
      ]
    },
    {
      id: 'nightingale', name: 'Nightingale Arsen', hp: 12, def: 9, mov: 6, sp: 3, spMax: 5,
      skills: { presence: 6, lore: 3, agility: 5, perception: 2, strength: 2 },
      conv: ['purple', 'purple'], cast: 'purple',
      ability: [['Ambitious', 'PER ENCOUNTER', 'All other allies Gain +1 SP. Nightingale Gains +2 SP.']]
    },
    {
      // « Rook may equip an additional Consumable » : 4 consommables au lieu de 3 (deck.js).
      id: 'rook', name: 'Rook Lars', hp: 14, def: 9, mov: 6, sp: 3, spMax: 5,
      skills: { presence: 4, lore: 5, agility: 1, perception: 2, strength: 6 },
      conv: ['purple', 'purple'], cast: 'purple',
      ability: [['Grand Physique', 'PASSIVE', "Rook's unmodified maximum HP is 14. Rook may equip an additional Consumable. Rook ignores the negative to Movement from the first instance of HEAVY he has equipped."]]
    },
    {
      id: 'zeke', name: 'Zeke Jeong', hp: 12, def: 9, mov: 6, sp: 3, spMax: 5,
      skills: { presence: 2, lore: 2, agility: 4, perception: 6, strength: 4 },
      conv: ['purple', 'purple'], cast: 'purple',
      ability: [['Nimble Fighter', 'PASSIVE', 'Once per turn, Zeke may re-roll his Dodge roll.']]
    }
  ];
  const V12_CHANGES = {
    zeke: { ability: [['Nimble Fighter', 'PASSIVE', 'Once per turn, so long as he did not roll a skull, Zeke may re-roll his Dodge roll.']] }
  };
  const ADVENTURERS = V11.map((a) => ({ ...a, def: 7, ...(V12_CHANGES[a.id] || {}), ver: '1.2', img: 'adventurers/' + a.id + '.jpg' }))
    .concat(V11.map((a) => ({ ...a, id: a.id + '-v11', ver: '1.1', img: 'adventurers/' + a.id + '-v11.jpg' })));
  if (typeof module !== 'undefined' && module.exports) module.exports = ADVENTURERS;
  else root.MiddaraAdventurers = ADVENTURERS;
})(this);
