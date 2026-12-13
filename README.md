# Calculateur Middara

Calculateur de dégâts pour le jeu de plateau Middara : attaques, sorts, dés colorés, valeur des symboles, disciplines, plusieurs pages de calcul et une fiche (deck) par personnage, exportable en JSON.

## Utiliser
Double-cliquez sur `index.html` : la page s'ouvre dans votre navigateur. Elle fonctionne sans connexion. Sans internet, seules les polices décoratives changent.

Vos pages et réglages sont enregistrés dans le navigateur qui ouvre le fichier. Ils sont séparés de ceux de la version en ligne.

## Fichiers
- `index.html` : l'interface
- `calc.js` : les règles de calcul (faces des dés, attaques, sorts, disciplines)
- `deck.js` : la fiche de personnage (limites d'équipement, export et import JSON)
- `adventurers.js`, `adventurers/` : les aventuriers de base et leurs cartes
- `tools/` : `cartes.txt` (relevé des cartes d'objets), `build_items.js` (régénère `items.js`), `extract.py` et `adv12.py` (images depuis les PDF)
- `foes.js`, `enemies.js`, `enemies/` : les ennemis (4 catégories, une par fichier Large Cards) ; `enemies.js` est généré par `node tools/build_enemies.js tools/ennemis.txt enemies.js` (passifs : `py tools/passifs.py <dossier Large Cards> tools/ennemis_passifs.json`)
- `items.js`, `cards/` : catalogue et images des cartes d'objets (images du jeu : à ne pas diffuser publiquement)
- `glossary.js` : le glossaire des mots-clés (résumés du livre V1.2, avec la page)
- `calc.test.js`, `deck.test.js`, `foes.test.js`, `glossary.test.js` : les tests, lancés avec `node --test` (nécessite Node.js)
- `docs/` : la conception et le plan de départ
