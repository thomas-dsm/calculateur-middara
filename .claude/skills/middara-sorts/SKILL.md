---
name: middara-sorts
description: Règles exactes des sorts de Middara (livre de règles V1.2, p. 33, 52-55, 102) pour le calculateur (calc.js computeSpell, castValue, spellWithDisciplines, onglet Sort d'index.html). Utiliser dès qu'il est question de « Cast a SPELL X », de Force, de dé d'incantation, d'amélioration d'incantation ou de Conviction (Casting/Conviction Upgrade), de jet de Conviction, d'Empower d'un sort, de crâne sur un sort, de capacités « FORCE X » ou « FORCE X + DIFFERENCE HIT », de PROTECTION, ou de valeur de Conviction d'une cible, même si l'utilisateur dit seulement « mon sort passe ? ».
---

# Les sorts dans Middara (règles V1.2)

Livre : `E:\ClaudeProjet\calculateur-middara\Rulebook 1p2 Final Version 02-27-23 Optimized.pdf`. Pages V1.2. Les icônes de dés et de symboles disparaissent du texte extrait par `pdftotext` : vérifiez sur la page quand une phrase a un trou.

Même règle que pour l'attaque : citez la phrase anglaise du livre avant de coder, et demandez si le code et le livre divergent.

## Les 4 étapes d'un sort (p. 53, tableau 13 p. 100)

1. **Choose the target(s)** : une figure dans la Sphere of Influence (SOI, portée 4 de base).
2. **Determine the Force** :
   a. **Force Pool** = le dé d'incantation imprimé sur la carte du personnage (en général 1 violet) **ou son amélioration** ;
   b. **Empower** : 1 SP pour ajouter le dé noir ;
   c. **Force = X imprimé (souvent 6) + résultat du dé d'incantation**, + **1 par livre** dépensé sur le dé noir si le sort est Empower.
3. **Conviction Check** de chaque cible : elle lance ses 2 dés de Conviction. **Total ≥ Force : sort résisté.** Total < Force : le sort s'applique.
4. **Resolve** : chaque cible qui a échoué subit l'effet, dans l'ordre des jets.

**Crâne sur le dé noir d'un sort Empower** : le sort échoue, le lanceur subit immédiatement **3 IRREDUCIBLE DMG**, et l'action de sort s'arrête (p. 52, tableau 2 p. 38).

Les dégâts d'un sort sont en général MAGIC DMG : l'armure ne les réduit pas. La Résistance et l'Immunité s'appliquent (voir `middara-effets-tags`). Un allié peut rater volontairement sa Conviction contre un sort allié.

## Améliorations d'incantation et de Conviction (p. 33)

- Une amélioration **remplace** un dé de base ; elle ne s'ajoute pas. Exemple du livre : le Magic Staff remplace le violet d'incantation par un blanc.
- Incantation : **1 amélioration au plus**. Conviction : **2 au plus** (une par dé violet). S'il y en a davantage, le joueur choisit.
- Une arme dont l'amélioration d'incantation montre le dé noir rend ses sorts toujours Empower, sans coût.

## Valeur de Conviction et d'Incantation (p. 102)

Certaines capacités ou IA parlent de « Conviction Value » ou « Casting Value ». Ce n'est pas un jet : on additionne les rangs des meilleurs dés selon ce barème :

| rang | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 |
|---|---|---|---|---|---|---|---|---|
| dé | violet | blanc | orange | sarcelle | rouge | vert | gris | bleu |

Exemple du livre : Conviction orange + rouge = 3 + 5 = **8**. La Casting Value est le rang du seul dé d'incantation.

## Capacités de type sort : « FORCE X » (p. 53, 92)

- Ce n'est **pas** une action et **on ne peut pas les Empower**.
- **FORCE X + DIFFERENCE HIT** : seulement sur une Follow Up. Force = X + (jet d'attaque − Défense de la cible). Exemple p. 55 : FORCE 7 + marge 4 = **11**.
- **FORCE X** sans « + DIFFERENCE HIT » : on n'ajoute rien, pas de dé lancé.
- La cible fait le même jet de Conviction : total ≥ Force, elle résiste.

## PROTECTION (p. 93)

Contre un sort ou une capacité de type sort, une cible avec PROTECTION ajoute le dé noir à sa Conviction : **+1 par bouclier** sur ce dé. (Le symbole est une icône dans le PDF : vérifier p. 93 en cas de doute.)

## Exemple de contrôle (p. 54)

Zeke lance Gore Shot (SPELL 6) avec un Magic Staff (incantation blanche) : il fait 7, Force **13**. L'Animate (Conviction blanc + sarcelle) fait 7 < 13 : le sort passe. 2 MAGIC DMG, puis Zeke s'inflige 2 IRREDUCIBLE pour +2 × son niveau Cruor le plus haut (1) : **4 MAGIC DMG** au total.

## Correspondance avec le calculateur

Corrigé le 2026-12-10 pour suivre la V1.2 :
- `castValue(pool)` renvoie `{ best, skull, books, extra }` : `best` = chiffre du **seul** dé d'incantation (le premier dé non noir ; l'amélioration remplace le violet), `books` = livres du dé noir (0 si crâne), `extra` = dés non noirs en trop, signalés en rouge dans l'interface.
- `computeSpell` : `power = force + castDie + books`, succès si `conviction < power`, crâne = échec et `selfDamage: 3` **irréductibles**.
- La Résistance magique divise les dégâts du sort par deux, arrondi au-dessus (`resMagic`).
- Les sorts lancés par une discipline utilisent Force 6 (`spell` dans le skill `middara-disciplines`) ; `c.castBest` est le chiffre du dé d'incantation.

Toute modification : citer la page, `node --test`, puis l'étape « Livrer » de `middara-disciplines`.
