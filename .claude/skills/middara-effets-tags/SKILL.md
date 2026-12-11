---
name: middara-effets-tags
description: Effets, jetons et mots-clés (tags) de Middara qui changent les chiffres d'une attaque ou d'un sort (livre de règles V1.2, p. 70-71, 89, 92-95) pour le calculateur (calc.js computeAttack, computeSpell, champs Armure, Perce-armure, Résistance). Utiliser dès qu'il est question de RESISTANCE, IMMUNITY, ARMOR PIERCING, INCORPOREAL, ARCANE, BACKSTAB, THROW, PROTECTION, HEAVY, des effets Darkness, Wilt, Poison, Condemn, Paralyze, Disease, Barrier, Courage, Haste, des jetons Vow, Intervention, Dodge, Heal, Nemesis, Tether, d'arrondis ou de valeurs négatives, même si l'utilisateur dit seulement « la cible résiste » ou « j'ai un jeton ».
---

# Effets et mots-clés (règles V1.2)

Livre : `E:\ClaudeProjet\calculateur-middara\Rulebook 1p2 Final Version 02-27-23 Optimized.pdf`. Les tableaux d'effets sont p. 95, les tags p. 92-94. **Les icônes manquent dans le texte extrait** (par exemple « Barrier : +1 [icône] ») : vérifiez l'image de la page avant de coder un effet qui contient une icône.

Citez la phrase anglaise avant de coder, et demandez à l'utilisateur quand le livre et le code divergent.

## Deux règles générales (p. 71)

- **Aucune valeur ne passe sous 0** : jet d'attaque, dégâts, portée… Une réduction qui ferait −2 donne 0.
- **Toute moitié s'arrondit au supérieur** (dégâts, or, tout le reste).

## Mots-clés qui changent les dégâts

| tag | règle (page) | effet sur le calcul |
|---|---|---|
| +(X) ARMOR PIERCING | ignore les X premiers points d'armure ; plusieurs sources s'additionnent (p. 41, 92) | armure effective = max(0, armure − perce) |
| RESISTANCE : (TYPE) | « reduce the Final Damage dealt by half (rounded up) » pour ce type de dégâts (p. 93) | dégâts finaux de ce type divisés par 2 : il reste ⌈dégâts / 2⌉ (7 → 4). C'est la lecture codée dans `calc.js` (`half`) |
| IMMUNITY : (TYPE) | immunité à un effet : on ne peut pas le gagner. Immunité à un type de dégâts : dégâts finaux de l'attaque ou du sort ramenés à 0 (p. 93) | 0 |
| INCORPOREAL | quand la figure subirait des PHYSICAL DMG, elle lance le dé noir ; sur la face à 4 boucliers ou à 4 livres, elle ignore tous les dégâts physiques (p. 93) | interrupteur « dégâts physiques annulés » |
| ARCANE | contre une cible ARCANE, certains symboles du jet d'attaque « n'existent pas » (p. 92 ; icônes à lire sur la page) | ces symboles ne se dépensent pas |
| BACKSTAB | +3 PHYSICAL DMG en flanc, en plus du +1 au jet du flanc (p. 92) | +3 dégâts physiques |
| THROW : (DIE) | ce n'est pas une attaque : on lance le dé et on inflige ce chiffre en PHYSICAL DMG, portée 4. Pas d'esquive ; **l'armure réduit** (p. 94) | hors du calcul d'attaque |
| PROTECTION | contre un sort ou une capacité de type sort : dé noir ajouté à la Conviction, +1 par symbole (voir `middara-sorts`) | Conviction + n |
| HEAVY | −1 mouvement et −1 Agilité par source (p. 93) | aucun |

La Résistance et l'Immunité s'appliquent « when Calculating Final Damage from an Attack or SPELL », donc **après** l'armure.

## Effets négatifs (p. 95)

| effet | règle |
|---|---|
| Darkness | PASSIVE : **−1 aux jets d'attaque** ; pas d'esquive |
| Wilt | PASSIVE : quand vous subissez des dégâts d'une attaque ou d'un sort, vos RESISTANCES sont ignorées ; si vous n'en avez aucune, l'attaque ou le sort gagne **+2 IRREDUCIBLE DMG** |
| Poison | STATUS : vous subissez un dé violet d'IRREDUCIBLE DMG |
| Condemn | STATUS : lancer le dé noir ; sur le crâne, vous êtes vaincu |
| Paralyze | PASSIVE : plus d'actions ni de capacités (sauf passives et Status) ; défausse à la fin du tour suivant, puis IMMUNITY : Paralyze pour la rencontre |
| Disease | PASSIVE : pas d'effets positifs, on ne retire ni dégâts ni jetons d'effet |

## Effets positifs (p. 95)

| effet | règle |
|---|---|
| Barrier | PASSIVE : +1 (icône, d'après l'image de la p. 95 : l'Armure ; à confirmer en grand avant de coder) |
| Courage | PASSIVE : pour une ATK (icône), gagner deux symboles ou bonus (icônes illisibles dans le texte) ; défausser l'effet si vous ratez une attaque. **Lire la p. 95 en grand ou demander à l'utilisateur avant de coder** |
| Haste | STATUS : +1 SP |

Une figure ne peut avoir qu'**un seul jeton de chaque effet** (pas deux Barrier), mais plusieurs effets différents (p. 70).

## Jetons de capacité et effets spéciaux (p. 95)

| jeton | règle |
|---|---|
| Vow | DISCARD : quand vous infligez des dégâts, **+2 dégâts du même type** (limite 5 jetons) |
| Intervention | DISCARD : relancer tous les dés que vous venez de lancer (limite 1) |
| Dodge | DISCARD : DODGE (limite 3) |
| Heal | DISCARD : 1 SP, une figure dans la SOI soigne 6 (limite 4) |
| Nemesis | toutes les attaques et tous les sorts contre la figure marquée gagnent **+2 dégâts d'un type déjà infligé** ; un seul jeton par figure |
| Tether | les dégâts subis par la figure sont aussi infligés en MAGIC DMG à la figure liée ; idem pour les soins |

Vow et Nemesis s'ajoutent aux dégâts : « du même type » veut dire que +2 physiques passent par l'armure et +2 magiques non. Indiquez au joueur quel type il choisit.

## Écarts connus avec le calculateur

- **Résistance : corrigée le 2026-12-10.** `computeAttack` reçoit `resPhys` / `resMagic` (cases Physique et Magique d'`index.html`) : les dégâts restants de ce type deviennent `half(x)` = moitié arrondie au-dessus (7 → 4), après l'armure. Les irréductibles ne sont jamais réduits. `spellWithDisciplines` applique la Résistance magique aux dégâts d'un sort (`resisted`). Ne revenez pas à une soustraction.
- Darkness, Wilt, Nemesis, Vow, Barrier n'ont pas de champ dédié : l'utilisateur les saisit dans les bonus. Si on les ajoute, suivez ce tableau et ajoutez un test par effet dans `calc.test.js`.
