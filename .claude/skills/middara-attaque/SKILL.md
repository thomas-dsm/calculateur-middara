---
name: middara-attaque
description: Règles exactes de l'action d'attaque de Middara (livre de règles V1.2, p. 41-45, 49-52) pour le calculateur de dégâts (calc.js, computeAttack, attackWithDisciplines, onglet Attaque d'index.html). Utiliser dès qu'on touche au calcul d'une attaque ou qu'on en discute : jet de combat, Défense, esquive, Empower, marge, symboles dépensés, armure, perce-armure, dégâts physiques/magiques/irréductibles, dégâts finaux, contre-attaque, Follow Up, flanc, Backstab, malus d'allié ou de terrain gênant, même si l'utilisateur dit seulement « l'attaque calcule mal » ou « combien je fais avec ce jet ».
---

# L'attaque dans Middara (règles V1.2)

Le livre de règles est dans le dossier parent du calculateur : `E:\ClaudeProjet\calculateur-middara\Rulebook 1p2 Final Version 02-27-23 Optimized.pdf`. Les numéros de page ci-dessous, comme ceux de `calc.js`, `calc.test.js` et `docs/`, sont ceux de la **V1.2**.

## La règle qui compte : le livre, pas la mémoire

Une erreur de règle donne un mauvais chiffre en pleine partie. Avant de coder ou de répondre :
1. Relire la page citée (texte : `pdftotext -f 41 -l 41 -layout "<pdf>" -`). **Les icônes (symboles, dés, portée) disparaissent du texte extrait** : si une phrase contient « for each  rolled », regardez la page elle-même pour savoir quel symbole manque.
2. Citer la phrase anglaise du livre dans votre réponse avant d'écrire du code.
3. Si le livre et le code divergent, dites-le à l'utilisateur et demandez avant de changer le comportement.

## Les 8 étapes d'une attaque (p. 41, tableau 11 p. 100)

1. **Choose the target** : une figure à portée et en ligne de vue.
2. **Build the Combat Dice Pool** : dés de toutes les armes équipées. Arme à 1 main = 1 dé, à 2 mains = 2 dés. Un seul dé d'arme → on ajoute 1 violet. Aucune arme → 2 violets. Les dés ajoutés par une capacité (Empower compris) comptent comme dés de combat.
3. **Empower** : 1 SP pour ajouter le dé noir. Une arme dont les dés montrent le noir est toujours Empower, sans coût. Jamais plus d'un Empower par attaque.
4. **Dodge** : la cible paie 1 SP et lance le dé noir ; **+1 Défense par bouclier**. Un crâne n'ajoute rien, et aucun bonus de capacité ne s'applique alors (p. 41, 52). Les combattants Intelligents n'esquivent pas sauf si leur carte le dit.
5. **Roll to Hit** :
   a. lancer la réserve ;
   b. dépenser les symboles et utiliser les capacités qui ajoutent **TO THE ATK ROLL** ;
   c. touché si **total ≥ Défense** de la cible. Sinon raté : aller en 6e.
6. **Determine Damage** :
   a. **la marge** : +1 PHYSICAL DMG par point au-dessus de la Défense (`total − Défense`) ;
   b. dépenser les symboles et utiliser les capacités qui ajoutent des dégâts ;
   c. **Subtract Armor** : on retire l'Armure de la cible aux **dégâts physiques** seulement. `+(X) ARMOR PIERCING` ignore les X premiers points d'armure ; les perce-armure de plusieurs sources **s'additionnent** ;
   d. **Final Damage** = ce qui reste. Les capacités qui parlent de « Final Damage » s'appliquent ici ;
   e. si l'attaque rate **ou** fait 0 dégât final, la cible peut **COUNTER** (2 SP, 1 SP si elle a esquivé avec succès). Un Counter met fin à l'attaque : pas de Follow Up, pas de résolution. Si l'attaque a raté sans Counter, on saute l'étape 7.
7. **Follow Up (FU)** : capacités FU, sur soi ou sur la cible, sans condition de portée. Une FU qui lance une nouvelle action, un sort ou un déplacement met fin à l'attaque. Une FU avec « FORCE X + DIFFERENCE HIT » est une capacité de type sort (voir `middara-sorts`).
8. **Resolve** : les capacités « when Resolving an Attack » s'utilisent ici. Une attaque contrée n'est jamais résolue.

Crâne sur le dé noir pendant une attaque Empower : **l'attaque rate**, quels que soient les chiffres (p. 52).

## Types de dégâts (p. 43)

| type | armure | autres réductions |
|---|---|---|
| PHYSICAL DMG (défaut des attaques) | oui | capacités qui parlent de dégâts physiques |
| MAGIC DMG | non | non réduit par l'armure ni par les capacités « physiques » |
| IRREDUCIBLE DMG | non | rien ne le réduit : ni capacité, ni armure, ni terrain, ni règle spéciale |

La Résistance et l'Immunité s'appliquent au calcul des dégâts finaux : voir `middara-effets-tags`.

## Modificateurs de position (p. 42-43, 50)

- Tirer **à travers** un allié : −1 TO THE ATK ROLL. À travers ou dans un terrain gênant : −1. Les deux se cumulent (−2), mais chacun ne compte qu'une fois, même avec plusieurs alliés ou plusieurs cases gênantes.
- **Flanc** : deux alliés sur des côtés ou coins opposés de la cible, chacun avec une arme équipée → +1 TO THE ATK ROLL pour une attaque de mêlée. Ne se cumule pas. Les armes à distance ne gagnent jamais le flanc.
- **BACKSTAB** : +3 PHYSICAL DMG en flanc, en plus du +1 du flanc.
- Une attaque à distance peut viser une cible adjacente.

## Exemple de contrôle (p. 45)

Nightingale, blanc 7 + orange 6 = 13 contre Défense 9 : marge 4. Elle dépense des symboles pour +2 et +1 : 7 dégâts physiques. Armure 2 de l'Animate, Katar +2 ARMOR PIERCING : armure effective 0. **Dégâts finaux 7.**

Second exemple (p. 55) : Remi, 13 contre Défense 9, marge 4, +7 de symboles = 11 ; Armure 3 sans perce-armure : **8 dégâts finaux**. La FU « FORCE 7 + DIFFERENCE HIT » a une Force de 7 + 4 = 11.

Tout changement de `computeAttack` doit redonner 7 et 8 sur ces deux exemples. Ajoutez-les à `calc.test.js` s'ils n'y sont pas.

## Correspondance avec le calculateur

- `computeAttack` : `total = jet + bonus`, `def = Défense + boucliers d'esquive`, `hit = total ≥ def`, `margin = total − def`, armure effective `max(0, armure − perce)` appliquée aux seuls dégâts physiques, puis magiques, puis Résistance, puis irréductibles. `counter: final === 0`.
- Esquive : l'interface prend la face du dé noir de la cible et compte ses boucliers ; crâne = 0. C'est conforme à la p. 52.
- Résistance (p. 93) : cases `resPhys` / `resMagic` ; les dégâts restants de ce type deviennent la moitié arrondie au-dessus, après l'armure. Les irréductibles ne sont pas réduits. Détails dans `middara-effets-tags`.
- Aucune valeur ne descend sous 0 (p. 71) : jet, dégâts, portée.

## Avant de livrer une modification

1. Citer la règle (page + phrase anglaise).
2. Modifier `calc.js`, puis `node --test` : tout doit passer, y compris les exemples p. 45 et p. 55.
3. Suivre l'étape « Livrer » du skill `middara-disciplines` (fichiers sur le PC, artifact, `docs/design.md`).
