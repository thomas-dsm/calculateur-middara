# Calculateur Middara — plan et état

**But :** une page web pour mobile qui calcule les dégâts d'une attaque et la réussite d'un sort dans Middara, à partir des dés réellement lancés et des disciplines du personnage.
**Architecture :** `calc.js` contient des fonctions pures, testées avec `node --test`. `index.html` est l'interface : il charge `calc.js` et redessine le résultat à chaque changement.
**Spec :** `docs/design.md`

## Contraintes globales
- Interface entièrement en français. Les termes du jeu restent en anglais entre parenthèses : Defense, Armor, Armor Piercing, Counter, Force, Conviction. Les noms des disciplines restent en anglais, comme sur les cartes.
- Aucune dépendance (sauf les polices Google, facultatives). Une seule page. Utilisable à 360 px de large.
- Pas de service worker dans un artifact : le hors ligne passe par la copie locale de `index.html`.

## API de `calc.js`
- `computeAttack({roll, rollBonus, skull, defense, dodgeShields, armor, physBonus, pierce, magic, resist, irreducible})` → `{hit, autoMiss, total, def, margin, physical, armorEff, blocked, magic, resist, irreducible, final, counter}`
- `computeSpell({force, castDie, conviction, skull})` → `{power, success, autoFail, selfDamage}`
- `FACES`, `readPool(pool)`, `castValue(pool)` : faces des dés (p. 102 du livre V1.2) et lecture d'un jet `[{c: couleur, f: face}]`
- `symbolBonus(counts, cfg)` : conversion des symboles en dégâts ou en bonus au jet
- `DISCIPLINES`, `schoolLevels(sel)`, `disciplineMods(sel, tab, ctx)` : cartes Discipline et addition de leurs effets
- `attackWithDisciplines(inp, sel)`, `spellWithDisciplines(inp, sel)` : calcul complet utilisé par l'interface

## Étapes réalisées
1. **Moteur de calcul** (`computeAttack`, `computeSpell`) avec les exemples du livre : Remi (V1.2 p. 55) → 8, Nightingale (V1.2 p. 45) → 7, Zeke (V1.2 p. 54) → réussi, et les points de vigilance (perce-armure > armure, résistance > dégâts, jet = défense, crâne, valeurs invalides).
2. **Interface** : onglets Attaque et Sort, résultat collant, détail du calcul, « Nouvelle attaque ».
3. **Dés réels** : saisie couleur + face, faces du tableau p. 102, dé noir (esquive, renforcement, crâne), un seul dé d'incantation (l'amélioration remplace le violet), dés de Conviction.
4. **Valeur des symboles** réglable vers les dégâts ou le jet.
5. **Crâne sur un sort** : échec et 3 dégâts au lanceur.
6. **Pages multiples** enregistrées dans localStorage (clé `middara-calc-v3`, reprise de la v2).
7. **Disciplines de l'Acte 1** : 109 cartes, 38 avec un effet calculé.
8. **Version locale** utilisable hors ligne (`LISEZMOI.md`).

État au 2026-12-10 : 31 tests, tous OK.

## Suite possible
- Disciplines des actes suivants, carte par carte avec le skill `middara-disciplines`.
- Toute nouvelle règle : un test dans `calc.test.js` d'abord, puis le code.
