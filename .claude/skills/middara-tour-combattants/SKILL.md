---
name: middara-tour-combattants
description: Tour de jeu, points de vie et cartes de combattants de Middara (livre de règles V1.2, p. 25, 36-38, 44, 49, 56-57, 69, 72, 75) pour le calculateur. Utiliser quand on parle des valeurs d'une cible (Défense, Armure, PV, dés de Conviction, dés de combat d'un combattant), de ce qu'un combattant Intelligent ou Command fait pendant une attaque (esquive, Empower, Counter, symboles), des esprits (Loyal Esper) et icônes d'échelle, des dégâts accumulés, des soins, d'une figure vaincue, ou des phases du tour et des SP.
---

# Tour de jeu et combattants (règles V1.2)

Livre : `E:\ClaudeProjet\calculateur-middara\Rulebook 1p2 Final Version 02-27-23 Optimized.pdf`. Ce skill sert surtout à bien remplir la partie « cible » du calculateur et à expliquer un résultat. Citez la page avant de changer un calcul.

## Ce qu'une carte donne au calculateur

- **Aventurier** (p. 25) : PV, Défense (souvent 7), Mouvement, 5 compétences, dés de Conviction (2 violets de base) et d'incantation (1 violet de base). Armure de base en général 0 ; les objets ajoutent Armure et Défense. « Total Armor Value » = base + bonus d'Armure des objets et effets (p. 89).
- **Combattant** (p. 56-57) : PV, Défense, Mouvement, Armure, dés de combat, dés de Conviction, dé d'incantation (« - » : ne lance jamais de sort), capacités à symboles, tags (IMMUNITY, SWARM…). Ses dés de combat sont imprimés : il n'a pas d'armes.
- Certaines cartes changent selon le niveau de butin (« LOOT LVL ») ou le nombre d'alliés proches (Cave Sickle) : demandez à l'utilisateur quelle carte est sur la table.

## Ce que fait un combattant pendant une attaque

| | Intelligent (IA) | Command (joueur) |
|---|---|---|
| Esquive | jamais, sauf si sa carte le dit (NIMBLE, jetons Dodge) | 1 SP |
| Empower | seulement si une capacité le dit, ou si ses dés montrent le noir | 1 SP |
| Counter | seulement si sa carte le dit | 2 SP |
| Symboles | utilise **toujours** ses capacités à symboles pour faire le plus de dégâts possible | au choix |

Une figure IA qui doit faire un jet de compétence lance le dé noir : tout sauf le crâne réussit (p. 68).

## Icônes d'échelle et esprits (p. 72, 75)

- Un astérisque sur une carte Command (Loyal Esper, Conduit) prend la valeur de l'aventurier : **Défense** = Défense de base de l'aventurier + bonus de Défense de son cœur et de son armure ; **PV** = PV de base + bonus de PV de ses objets et disciplines.
- Si un Loyal Esper subit des dégâts d'un adversaire, son invocateur subit autant d'IRREDUCIBLE DMG (sauf s'il renvoie l'esprit). Un jeton Summon défaussé réduit de 2 des dégâts non irréductibles infligés à l'esprit.

## Dégâts, soins, défaite (p. 44, 69)

- Les dégâts s'accumulent en jetons ; une figure ne peut pas avoir plus de jetons que ses PV maximum. À PV max, elle est vaincue.
- HEAL X retire X jetons ; le surplus est perdu. Déplacer ou redistribuer des jetons sans le mot « Damage » ou « HEAL » n'est ni un soin ni des dégâts.

## Tour et SP (p. 36-38)

- Ordre des tours : la piste d'initiative, mélangée à chaque manche.
- Phases : début, Status (Poison, Condemn, Haste…), Refresh (SP et cartes redressées ; pas de SP au 1er tour d'une rencontre), Action, fin.
- Coûts : Move 1 (une fois par tour), Attack 2, Re-Equip 1, Encounter Action, Dodge 1, Empower 1, Counter 2 (1 après une esquive réussie).
- Terrain (p. 96) : gênant = −1 au jet à travers ou dedans ; eau = pas d'esquive ; boue = +1 SP sur toute action ou capacité qui coûte des SP.

## Utilité pour le calculateur

Quand un résultat surprend l'utilisateur, vérifiez d'abord les valeurs de cible saisies (Défense, Armure, Conviction) contre la carte du combattant ou de l'aventurier, puis l'esquive et l'Empower, avant de suspecter le moteur.
