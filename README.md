# Calculateur Middara

> **Projet de fan, non officiel.** Ce calculateur n'est ni affilié, ni approuvé, ni soutenu par Succubus Publishing, l'éditeur de *Middara: Unintentional Malum*. *Middara*, ses règles, ses textes de cartes et ses illustrations appartiennent à leurs auteurs. Ce projet est gratuit et ne remplace pas le livre de règles : en cas de doute, c'est le livre qui fait foi.

Un calculateur de dégâts pour le jeu de plateau Middara. Il additionne les dés, les symboles, l'armure, le perce-armure, les résistances et les effets des disciplines et des objets, à partir des faces de dés réellement obtenues. Les règles appliquées sont celles du livre de règles V1.2.

## Ce qu'il fait
- **Attaque** : dés colorés saisis face par face, valeur des symboles, disciplines, objets équipés, armure et Résistance de la cible, détail ligne par ligne du calcul.
- **Sort** : dé d'incantation, renforcement (Empower), Force contre Conviction, bonus des bâtons.
- **Défense** : un ennemi attaque votre personnage ; ses symboles sont dépensés automatiquement pour faire le plus de dégâts.
- **Deck** : une fiche par personnage (aventurier, armes, armure, reliques, disciplines…), avec les limites d'équipement du livre, exportable et importable en JSON.
- **Ennemis** : les cartes d'ennemis, à choisir par niveau puis par nom comme cible.
- **Glossaire** : les mots-clés du jeu, avec la page du livre.

Plusieurs pages de calcul peuvent être ouvertes en parallèle, une par personnage.

## Utiliser
Double-cliquez sur `index.html` : la page s'ouvre dans votre navigateur. Elle fonctionne sans connexion ; sans internet, seules les polices décoratives changent.

Vos pages et réglages sont enregistrés dans le navigateur qui ouvre le fichier.

## Proposer une idée ou signaler un bug
Les retours sont les bienvenus ! Passez par l'onglet [**Issues**](https://github.com/thomas-dsm/calculateur-middara/issues) du dépôt :

- **Un bug ou un calcul faux ?** Ouvrez une issue en indiquant l'onglet concerné, les dés obtenus, les cartes en jeu (disciplines, objets, ennemi), le résultat affiché et celui attendu, avec la page du livre de règles si possible. Une capture d'écran aide beaucoup.
- **Une idée de fonctionnalité ?** Ouvrez une issue qui décrit ce que vous aimeriez faire pendant une partie et pourquoi. Une carte ou un effet pas encore géré compte aussi.

Avant d'ouvrir une issue, jetez un œil à celles qui existent déjà : votre idée y est peut-être, et vous pouvez la compléter.

## Pour les contributeurs
Aucune dépendance : du HTML et du JavaScript simples.

- `index.html` : l'interface
- `calc.js` : les règles de calcul (faces des dés, attaques, sorts, défense, disciplines)
- `deck.js` : la fiche de personnage (limites d'équipement, effets des objets, export et import JSON)
- `adventurers.js`, `adventurers/` : les aventuriers de base et leurs cartes
- `items.js`, `cards/` : catalogue et images des cartes d'objets ; `items.js` est régénéré par `tools/build_items.js` depuis `tools/cartes.txt`
- `foes.js`, `enemies.js`, `enemies/` : les ennemis ; `enemies.js` est généré par `node tools/build_enemies.js tools/ennemis.txt enemies.js` (passifs : `py tools/passifs.py <dossier Large Cards> tools/ennemis_passifs.json`)
- `glossary.js` : le glossaire des mots-clés (résumés du livre V1.2, avec la page)
- `tools/` : scripts d'extraction des cartes et des images depuis les PDF
- `docs/` : la conception (`design.md`, avec le détail des règles appliquées) et le plan de départ

Les tests se lancent avec Node.js :

```
node --test
```

## Mentions
Les images de cartes et les textes de règles proviennent du jeu *Middara* et restent la propriété de leurs ayants droit. Ils sont reproduits ici uniquement pour aider les joueurs pendant leurs parties, sans usage commercial. Si vous êtes ayant droit et souhaitez qu'un élément soit retiré, ouvrez une issue.
