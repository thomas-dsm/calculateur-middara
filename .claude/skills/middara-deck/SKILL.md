---
name: middara-deck
description: Onglet Deck du calculateur Middara (deck.js, items.js, adventurers.js, partie Deck d'index.html) : fiche de personnage, aventuriers V1.2/V1.1, catalogue des 183 cartes d'objets avec images, bonus de stats des objets et de leurs passifs, mains et Gigas Grip, dés de Conviction et d'incantation, récapitulatif, export/import JSON, boutons « Calculer une attaque / un sort ». Utiliser dès qu'on ajoute ou corrige une carte d'objet ou un aventurier, qu'on relit un PDF de cartes, ou qu'on touche au Deck.
---

# Onglet Deck (constructeur de personnage)

Projet : `E:\ClaudeProjet\calculateur-middara\calculateur-middara\`. PDF des cartes et livre de règles : dossier parent. Lire aussi `middara-capacites` (COMBO, PASSIVE, mains) et `docs/design.md` (règles déjà appliquées).

## Fichiers

- `deck.js` (`MiddaraDeck`) : moteur pur, testé par `deck.test.js` (`node --test`, 77 tests au 2026-12-11).
  - `sanitizeDeck(raw, {gigas})` : normalise toute fiche (anciens formats compris). Limites `LIMITS` : 2 mains, 3 reliques, 3 consommables (4 pour Rook, `consumableLimit`), 3 sac.
  - `statSources` / `deckStats` : PV, Défense, Armure, Mouvement avec leurs sources (carte d'aventurier, `bonus` de chaque objet, améliorations, passifs `pass`).
  - `bonus` d'un objet : armor, def, hp, mov, et conv / cast (amélioration de dé ; `null` = celle de la carte, pour les anciennes fiches).
  - `weaponLoadout` : dés et symboles des armes ; `deckDice` : dés de Conviction (max 2 améliorations) et d'incantation (1) après améliorations (p. 33).
  - `deckIssues` : mains > 2, mêlée + distance seule (p. 89), relique en double, niveau de discipline.
  - `cardToItem`, `adventurerToHero`, `exportDeck` / `importDeck` (mode permissif `{gigas: true}`).
- `items.js` : **généré**, ne pas modifier à la main. `cards/*.jpg` : 300 images (accessoires V1.2, Rare, Monster Loot `src: 'loot'`, objets cachés `src: 'story'`, familiers ; relevés par `tools/extract12.py`). Les anciens ids mundane-025 à 027 sont redirigés (`ALIAS` de deck.js).
- `adventurers.js` : 4 aventuriers de base × 2 versions, plus 7 aventuriers de l'histoire V1.2 (`story: true`, cachés par l'anti-spoiler de la fenêtre de choix, `spoilOk` / localStorage `middara-spoil-adv`). Ids `remi`… = V1.2 (Défense 7), `remi-v11`… = V1.1 (Défense 9). Seules la Défense et la capacité de Zeke diffèrent. `ver` sert au filtre de la fenêtre de choix. Images `adventurers/<id>.jpg`.
- `index.html` : `SAN(d)` = sanitize avec Gigas Grip ; `GG()` ; fenêtres `#cardOv` (choix de carte / d'aventurier, `picking.adv`, filtre `#ovTier`) et `#zoomOv` ; `advBox`, `dsq(c)` (petit carré de couleur d'un dé) ; récapitulatif dans `#sum` (lignes `li(..., 'wrap')` pour les listes d'objets).

## Ajouter ou corriger une carte d'objet

1. Relevé dans `tools/cartes.txt`, une ligne par carte :
   `id | name | type | cost | hands | dice | armor | def | ap | tags | bar | text`.
   - Dés : w white, p purple, t teal, g green, b blue, o orange, r red, k black, y grey.
   - Barre : `2S:+2P 1B:+1P` (S bouclier, B éclat, K livre ; P physique, M magique).
   - Marqueurs en tête du texte : `[RANGE n]` (arme à distance), `[ANY]` (mêlée/distance « * »), `[HP+n]`, `[MV+n]`, `[TIER x]`.
2. Régénérer : `node tools/build_items.js tools/cartes.txt x items.js` (le `x` = ne pas recopier les images). Les images se tirent des PDF avec `tools/extract.py <dossier>` (pymupdf + pillow).
3. Bonus ou passifs non lisibles par le générateur : les coder dans `build_items.js` (champs `convUp`, `castUp`, `pass` : `{armor, if: 'noheavy'|'noweaponarmor'|'combo', tags, heavy}` ou `{hp: 'disc'}`), puis un test dans `deck.test.js`.
4. Toujours vérifier sur l'image de la carte : des relevés « ranged » se sont révélés être de la mêlée, et des portées manquaient. Distance = portée > 0.

## Ajouter un aventurier

Rendre la page avec `tools/adv12.py <pdf> <dossier>` (le PDF V1.2 a une couche de texte ; le V1.1 n'en a pas : lire l'image). Carte p. 25 : points rouges = SP gagnés par tour, total des points = SP max. Images 640 px de large, ratio 919/769.

## Règles appliquées (pages du livre V1.2)

- p. 24 limites d'objets ; p. 33 Conviction (2 violets par défaut, 2 améliorations max) et incantation (1 violet, 1 amélioration), l'amélioration **remplace** le dé.
- p. 45 chaque symbole ne sert qu'une fois : on garde la meilleure valeur par symbole.
- p. 75 Gigas Grip : deux armes 2 mains Mêlée ou Mêlée/Distance comptent pour 1 main (jamais Distance seule) ; attaque = 2 dés non noirs choisis parmi les deux armes, +1 noir si l'une en a.
- p. 89 icônes d'arme : mêlée ne s'associe pas à distance seule ; « * » prend le type de l'autre arme ; COMBO = un autre objet équipé a le tag.
- Non modélisé : pénalité de Mouvement de HEAVY (donc la règle de Rook qui l'ignore).

## Pièges connus

- Bash heredoc + JS : les `\'` et `\` disparaissent. Écrire les scripts d'édition avec l'outil Write, puis vérifier que le script de la page se parse : `node -e "...new Function(script)"`.
- Après une modification : `node --test`, contrôle dans le navigateur à 400 px (aucun débordement : `scrollWidth`, et aussi les enfants qui dépassent de leur parent), puis republier l'artifact `Mfb8Ss49PpGnDVcyDFqUib` avec `publish_files` (lister tout nouveau fichier : images, js).
- Images des cartes : illustrations protégées du jeu, usage privé entre joueurs.
