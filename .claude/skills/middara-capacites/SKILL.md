---
name: middara-capacites
description: Règles des capacités et des cartes de Middara (livre de règles V1.2, p. 24-29, 33, 37-38, 47-48, 90, 93) pour le calculateur : conditions EXHAUST, PASSIVE, FLIP, DISCARD, PER ENCOUNTER, STATUS, COMBO, FINESSE, coût en SP, moment où une capacité s'applique, passif d'une carte épuisée, capacités qui lancent une action (ATK, SPELL, MOVE), améliorations d'objets (Master Work, Etherium…), armes à 1 ou 2 mains, DOUBLE. Utiliser avec middara-disciplines dès qu'on ajoute ou corrige l'effet d'une carte (discipline, arme, armure, cœur, relique, amélioration) ou qu'on se demande si deux effets se cumulent ou quand ils s'appliquent.
---

# Capacités et cartes (règles V1.2)

Livre : `E:\ClaudeProjet\calculateur-middara\Rulebook 1p2 Final Version 02-27-23 Optimized.pdf`. Ce skill donne les règles générales ; le skill `middara-disciplines` donne la marche à suivre pour coder une carte Discipline. Lisez les deux.

## Les 4 types de conditions (p. 47)

Une capacité s'utilise quand **toutes** ses conditions sont remplies :
1. **Condition Tags** : EXHAUST, DISCARD, FLIP… ;
2. **coût en SP** (points rouges) ;
3. **conditions écrites** dans le texte (« if you have a 2-handed Weapon equipped », « within SOI »…) ;
4. **symboles** à dépenser : seulement pendant l'étape d'attaque correspondante.

Une capacité qui n'a qu'un coût en SP, sans autre limite, s'utilise **autant de fois que l'on a de SP**.

## Les conditions (p. 90)

| condition | sens | dans `calc.js` |
|---|---|---|
| PASSIVE | toujours en effet, **même si la carte est épuisée** (p. 48). Un passif qui demande un coût (SP…) ne s'applique que si ce coût est payé | `p` |
| EXHAUST | on couche la carte ; elle se redresse à la phase Refresh du tour suivant. Une carte épuisée garde ses autres capacités | `x` (activé par le joueur) |
| FLIP | on retourne la carte ; elle reste retournée jusqu'à « Restore ». **Une discipline retournée ne s'utilise plus du tout** | à traiter comme un exhaust ponctuel |
| DISCARD | on défausse la carte | idem |
| PER ENCOUNTER | une fois par rencontre (jeton Used) | idem |
| STATUS | se produit à la phase Status du tour | rarement chiffré |
| COMBO : (TAG) | utilisable seulement si un **autre** objet équipé porte ce tag | condition à vérifier par le joueur |

**FINESSE : (DIE)** (p. 92) : si la condition est remplie, l'arme **remplace** son dé imprimé par celui indiqué. Exemple p. 45 : Longsword + arme LIGHT → le dé de la Longsword devient orange.

## Quand une capacité s'applique (p. 47)

- « At any time » : à tout moment, au moment le plus utile.
- « When making an Attack » : à n'importe quel moment de l'attaque, **même après avoir vu le jet**. Exemple du livre : Master Work (+1 TO THE ATK ROLL) peut s'épuiser après le jet pour transformer un raté en touche.
- « When determining the Damage of an Attack » : à l'étape 6b de l'attaque.
- Une capacité ne s'utilise que pendant **son** tour et hors d'une autre action, sauf si sa condition dit le contraire.
- Si deux capacités se déclenchent en même temps, on les résout dans l'ordre le plus favorable à la figure dont c'est le tour (p. 70).
- Les effets d'un passif disparaissent si l'objet qui le porte est déséquipé.

## Capacités qui lancent une action (p. 48, 92-93)

- « Make a ATK » avec l'icône mêlée ou distance : il faut une arme équipée qui porte cette icône. C'est une **nouvelle attaque** complète (8 étapes), avec ses propres jets.
- « Cast a SPELL X » : une action de sort (voir `middara-sorts`). Aucune icône d'arme n'est demandée.
- Une capacité qui donne plusieurs actions : le joueur choisit l'ordre ; si une autre action commence ou si l'action est interrompue (Counter), les actions restantes sont perdues.
- « End your turn » : on finit de résoudre, la cible peut encore réagir, puis le tour s'arrête.

## Objets et améliorations (p. 24-29, 89)

- Limites : 2 mains d'armes (+1 amélioration par arme à 1 main, 2 par arme à 2 mains), 1 armure + 1 amélioration, 1 cœur + 1 amélioration, 1 accessoire, 3 reliques, 3 consommables, 1 familier, 1 compagnon.
- Une amélioration s'utilise **indépendamment** de son objet : épuiser l'amélioration n'épuise pas l'arme, et inversement. Ses bonus d'icônes s'ajoutent à ceux de l'objet.
- **DOUBLE** : l'objet s'équipe sur l'une ou l'autre face. À ne pas confondre avec FLIP.
- Mêlée et distance ne se combinent pas, sauf l'icône mêlée/distance qui prend le type de l'autre arme. Deux armes à distance de portées différentes : on prend la plus courte.
- Améliorations de la p. 29 : **Master Work** (EXHAUST : +1 TO THE ATK ROLL), **Refined** (EXHAUST : ignorer un symbole d'une attaque lancée contre vous), **Scrying** (EXHAUST : +1 à un jet de Conviction), **Etherium** (+1 en mouvement, compense HEAVY).
- Le Magic Staff (p. 33) a une amélioration d'incantation blanche ; le Deflection Core une amélioration de Conviction blanche et un FLIP « réussir un jet de Conviction ».

## Disciplines : apprentissage (p. 24, 32)

- 5 arbres : Assemblage, Cruor, Martial, Sanctus, Subterfuge. Pour apprendre un niveau N, il faut au moins une discipline de chaque niveau inférieur du même arbre. On ne peut pas apprendre deux fois la même.
- Coût en XP : celui de la carte, **+1 par autre discipline du même niveau** déjà apprise.
- Le « niveau le plus haut dans un arbre » (utilisé par Gore Shot, Forebode…) est celui de la meilleure carte apprise dans cet arbre : c'est `schoolLevels` dans `calc.js`.

## SP et tour (p. 37-38)

- Phases : début de tour, Status, Refresh (récupérer les SP sauf au 1er tour de la rencontre, redresser les cartes épuisées), Action, fin de tour.
- Actions standard : Move (1 SP, une seule par tour, +2 mouvement par SP en plus), Attack (2 SP), Encounter Action, Re-Equip (1 SP). Capacités standard : Dodge (1 SP), Empower (1 SP), Counter (2 SP, −1 SP après une esquive réussie).
- On finit une action avant d'en commencer une autre.

## Ce que cela change dans le calculateur

- Un passif s'applique dès que la carte est choisie, même si son exhaust est activé : c'est déjà le cas dans `disciplineMods` (`p` puis `x`).
- Une capacité « une seule fois » (EXHAUST, FLIP, DISCARD, PER ENCOUNTER) correspond à un interrupteur ; une capacité payée en SP sans limite peut être utilisée plusieurs fois : utilisez alors un compteur `amt`.
- Une condition écrite que le calculateur ne peut pas vérifier (arme à 2 mains, COMBO, ennemi adjacent) se rappelle dans le texte affiché ; c'est le joueur qui l'active seulement si elle est remplie.
