---
name: middara-des-symboles
description: Dés et symboles de Middara (livre de règles V1.2, p. 30, 52, 71, 102) pour le calculateur (calc.js FACES, readPool, symbolBonus, castValue, sélecteur de dés d'index.html). Utiliser dès qu'on parle des faces d'un dé (blanc, sarcelle, vert, bleu, violet, orange, rouge, gris, noir), des symboles livre, bouclier, éclat ou crâne, de leur valeur, du moment où on peut les dépenser, de relances (re-roll), ou qu'un utilisateur dit « ce dé n'a pas cette face » ou « mon éclat ne compte pas ».
---

# Dés et symboles (règles V1.2)

Livre : `E:\ClaudeProjet\calculateur-middara\Rulebook 1p2 Final Version 02-27-23 Optimized.pdf`, page **102** (« Dice Breakdown »). Les symboles sont des images : `pdftotext` ne les rend pas. Pour vérifier une face, regardez la page elle-même, pas le texte extrait.

## Les chiffres des faces (p. 102, vérifiés sur l'image)

| dé | faces |
|---|---|
| blanc | 2, 3, 4, 5, 6, 7 |
| sarcelle | 3, 4, 5, 6, 7, 8 |
| vert | 4, 5, 6, 7, 8, 9 |
| bleu | 5, 6, 7, 8, 9, 10 |
| violet | 1, 2, 3, 5, 6, 7 |
| orange | 2, 3, 4, 6, 7, 8 |
| rouge | 3, 4, 5, 7, 8, 9 |
| gris | 4, 5, 6, 8, 9, 10 |
| noir | pas de chiffre : 5 faces de symboles et 1 crâne |

Les dés « bouclier » (blanc, sarcelle, vert, bleu) suivent la suite +1 ; les dés « livre » (violet, orange, rouge, gris) sautent un chiffre après la 3e face.

## Les symboles de chaque face

`calc.js` (`FACES`, `famA`, `famB`) code ces symboles ; ils ont été relevés sur la table des dés lors d'une session précédente :

- **blanc, sarcelle, vert, bleu** : faces 1-2 vides ; face 3 : 1 bouclier ; face 4 : 1 bouclier + 1 livre ; face 5 : 2 boucliers + 1 livre ; face 6 : 2 boucliers + 1 livre + 1 éclat.
- **violet, orange, rouge, gris** : faces 1-2 vides ; face 3 : 1 livre ; face 4 : 1 bouclier + 1 livre ; face 5 : 1 bouclier + 2 livres ; face 6 : 1 bouclier + 2 livres + 1 éclat.
- **noir** : 2 boucliers + 2 livres ; 1 bouclier + 3 livres ; 3 boucliers + 1 livre ; 4 boucliers ; 4 livres ; crâne.

Si l'utilisateur conteste une face, ne la corrigez pas de mémoire : demandez une photo du dé ou regardez la p. 102 en grand.

## Les 4 symboles (p. 30, 102)

- **Livre (BOOK), bouclier (SHIELD), éclat (BURST)** : ils se dépensent pour payer les capacités à symboles imprimées sur les armes (et les cartes de combattants). Une capacité qui montre plusieurs symboles les demande tous ; un chiffre dans un symbole (« 3 » dans un livre) veut dire 3 livres.
- **Crâne (SKULL)**, seulement sur le dé noir :
  - attaque Empower : l'attaque rate (p. 52) ;
  - sort Empower : échec, 3 IRREDUCIBLE DMG au lanceur (p. 52) ;
  - esquive : pas de Défense en plus, ni de bonus de capacité (p. 52) ;
  - effet Condemn, jet de compétence d'un combattant Intelligent : voir `middara-effets-tags`.

## Quand dépenser un symbole (p. 26, 30, 47)

- Un symbole se dépense **une seule fois**. Une capacité à symboles sans EXHAUST, FLIP ni limite écrite s'utilise **autant de fois** qu'on a de symboles (exemple p. 45 : Nightingale paie deux capacités différentes avec ses symboles).
- Normalement, les symboles ne se dépensent **que pendant une attaque**, sauf capacité qui dit le contraire.
- Capacité « TO THE ATK ROLL » : à l'étape 5b (avant de savoir si on touche). Capacité « de dégâts » : à l'étape 6b. Une capacité de dégâts ne peut pas servir à toucher.
- Sur une attaque Empower, les symboles du dé noir servent comme les autres.
- Sur un sort Empower, seuls les **livres** du dé noir servent : +1 Force chacun. Sinon un sort n'utilise pas de capacités à symboles.
- Esquive : seuls les **boucliers** du dé noir comptent, +1 Défense chacun.
- **ARCANE** : contre une cible ARCANE, certains symboles de l'attaque « n'existent pas ». Les icônes manquent dans le texte de la p. 92 : vérifiez sur la page avant de coder.

## Relances (p. 71)

- On relance **au moment où** le dé ou le jet est fait, pas à une étape plus tardive.
- Le nouveau résultat doit être gardé. Pas de limite au nombre de relances d'un même dé si plusieurs capacités le permettent.
- Si on renonce à relancer, on ne peut plus le faire une fois l'étape résolue.

## Correspondance avec le calculateur

- `readPool` additionne les chiffres et compte boucliers, livres, éclats, crâne.
- `symbolBonus` convertit chaque symbole selon le réglage du joueur (valeur, vers le jet ou vers les dégâts). C'est une simplification : en jeu, chaque capacité a son propre coût. Quand l'utilisateur décrit une arme, vérifiez que le réglage traduit bien son coût réel (par exemple « 2 boucliers pour +2 » = 1 par bouclier, mais seulement par paires).
- Le dé noir a la valeur 0 dans `FACES.black` : il ne change jamais la somme du jet.
