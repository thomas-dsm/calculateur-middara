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
  // Aventuriers débloqués par l'histoire (Hidden Large Cards 1p2, p. 73 à 85 du PDF) : V1.2 seulement.
  // um : n° de la carte cachée (ordre d'arrivée dans l'histoire) ; ch : chapitre d'UM1 où l'aventurier rejoint le groupe
  // (Padric : chapitre 2, ou 5 si le groupe ne l'a pas recruté avant). Triés par um.
  // story: true → masqués dans la fenêtre de choix tant que le joueur ne les révèle pas (anti-spoiler).
  const P = ['purple', 'purple'];
  const STORY = [
    {
      id: 'aisling', um: 9, ch: '2', name: 'Aisling Dryks', hp: 12, def: 7, mov: 6, sp: 3, spMax: 5,
      skills: { presence: 6, lore: 4, agility: 3, perception: 2, strength: 3 }, conv: P, cast: 'purple',
      ability: [['Uncertain Revenge', 'PER ENCOUNTER', "During Aisling's Action Phase, when she rolls the skull, she may treat it as blank."]]
    },
    {
      id: 'padric', um: 13, ch: '2', chAlt: '5', name: 'Padric Brown', hp: 12, def: 7, mov: 6, sp: 3, spMax: 5,
      skills: { presence: 2, lore: 3, agility: 2, perception: 5, strength: 6 }, conv: P, cast: 'purple',
      ability: [['Artificer', 'PASSIVE', "When Padric uses a Consumable's DISCARD Ability, make a LORE 10 check. If he succeeds, instead of discarding the Consumable, move it to the Party Stash."]]
    },
    {
      id: 'justice', um: 19, ch: '3', name: 'Justice Bouchard', hp: 12, def: 7, mov: 6, sp: 3, spMax: 5,
      skills: { presence: 2, lore: 6, agility: 3, perception: 6, strength: 1 }, conv: P, cast: 'purple',
      ability: [['Temporal Cavitation', 'PER ENCOUNTER, 2 SP', "All other figures within Justice's SOI are dealt her Casting die worth of MAGIC DMG. Roll separately for each figure affected by this Ability."]]
    },
    {
      id: 'damocles', um: 25, ch: '3', name: 'Damocles Hyde', hp: 12, def: 7, mov: 6, sp: 3, spMax: 6,
      skills: { presence: 6, lore: 3, agility: 3, perception: 2, strength: 4 }, conv: P, cast: 'purple',
      ability: [['Unimaginable Tragedy', 'PASSIVE', 'Damocles has a unmodified maximum Stamina of 6.']]
    },
    {
      id: 'echo', um: 40, ch: '4', name: 'Echo Rehn', hp: 12, def: 7, mov: 6, sp: 3, spMax: 5,
      skills: { presence: 3, lore: 6, agility: 3, perception: 3, strength: 5 }, conv: P, cast: 'purple',
      ability: [['Cracked', 'EXHAUST', 'Echo may deal herself 2 IRREDUCIBLE DMG to Gain +1 SP.']]
    },
    {
      id: 'zafir', um: 44, ch: '4', name: "Zafir Al'Kashif", hp: 12, def: 7, mov: 6, sp: 3, spMax: 5,
      skills: { presence: 4, lore: 6, agility: 3, perception: 3, strength: 2 }, conv: P, cast: 'purple',
      ability: [['Divine Providence', 'EXHAUST', 'When Zafir is dealt 3 or more Damage by an opponent, an ally within SOI may Gain an Intervention token. Adventurers may not exceed 1 Intervention token each.']]
    },
    {
      id: 'shayliss', um: 45, ch: '4', name: 'Shayliss Arsen', hp: 12, def: 7, mov: 6, sp: 3, spMax: 5,
      skills: { presence: 5, lore: 4, agility: 4, perception: 2, strength: 3 }, conv: P, cast: 'purple',
      ability: [['Magical Persona', 'EXHAUST', 'When Shayliss makes a Conviction Check, she may re-roll her roll.']]
    }
  ];
  const ADVENTURERS = V11.map((a) => ({ ...a, def: 7, ...(V12_CHANGES[a.id] || {}), ver: '1.2', img: 'adventurers/' + a.id + '.jpg' }))
    .concat(STORY.slice().sort((x, y) => x.um - y.um).map((a) => ({ ...a, conv: a.conv.slice(), story: true, ver: '1.2', img: 'adventurers/' + a.id + '.jpg' })))
    .concat(V11.map((a) => ({ ...a, id: a.id + '-v11', ver: '1.1', img: 'adventurers/' + a.id + '-v11.jpg' })));
  if (typeof module !== 'undefined' && module.exports) module.exports = ADVENTURERS;
  else root.MiddaraAdventurers = ADVENTURERS;
})(this);
