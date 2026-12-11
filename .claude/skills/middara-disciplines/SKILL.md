---
name: middara-disciplines
description: Ajoute, corrige ou vérifie une carte Discipline de Middara (Subterfuge, Sanctus, Martial, Cruor, Assemblage) dans le calculateur de dégâts (calc.js, tableau DISCIPLINES). Utiliser dès que l'utilisateur envoie une photo ou le texte d'une carte Discipline, signale qu'une discipline calcule mal (« tu t'es trompé sur Challenge Supreme »), demande d'ajouter des disciplines d'un nouvel acte, ou parle d'exhaust, de passif, de SP ou de niveau d'école dans le calculateur, même sans dire « discipline ».
---

# Disciplines Middara dans le calculateur

Le calculateur vit dans `calc.js` (moteur, testé avec `node --test`) et `index.html` (interface). Chaque carte Discipline est une entrée du tableau `DISCIPLINES`, regroupée par école avec `L('école', [...])`.

## La règle qui compte : la carte, rien que la carte

L'utilisateur joue avec ces cartes à la table. Un effet inventé, oublié ou fusionné donne un mauvais résultat en pleine partie, et il ne fait plus confiance au calculateur. C'est déjà arrivé : sur Challenge Supreme, l'exhaust « +1 au jet » a été retiré à tort parce que le message de l'utilisateur était mal compris, alors que la carte l'affichait clairement. Donc :

1. **Lire la carte elle-même** (photo ou texte exact). Si vous ne l'avez pas, demandez une photo avant de coder. Ne vous fiez pas à votre mémoire du jeu ni à une reformulation.
2. **Recopier le texte de la carte** en anglais, bloc par bloc, dans votre réponse avant d'écrire du code. Cela rend toute erreur de lecture visible.
3. **Un bloc de la carte = un champ.** `EXHAUST` → `x` (ou `spell` si l'exhaust lance un sort). `PASSIVE` → `p`. Ne fusionnez pas deux blocs, n'en supprimez pas, n'en ajoutez pas.
4. **Une valeur variable** (« for each SP », « X = … », un résultat de dé) → un compteur `amt` avec `def: 0`, sauf si la carte donne une autre valeur de départ. 0 doit donner +0.
5. **Un effet qui ne change pas les chiffres** (déplacement, soin, condition, pioche) → pas de `p`/`x` : la carte reste « sans effet » dans le calculateur. Dites-le à l'utilisateur.
6. **Si une partie est ambiguë**, ou si une réclamation de l'utilisateur contredit la carte, montrez le texte et demandez plutôt que de deviner.

## Format d'une entrée

```js
['id_en_snake_case', 'Nom Exact', niveau, { tab: 'atk' | 'spl', amt?, x?, p?, spell?, sf? }]
```

- `tab` : `'atk'` si la carte agit sur une attaque, `'spl'` sur un sort.
- `amt: { l: 'libellé en français', max: N, def: 0 }` : le compteur passé en `a` aux fonctions.
- `x: { t: 'texte affiché', f: (m, c, a) => { ... } }` : exhaust, appliqué seulement si activé.
- `p: { t: '…', f: (m, c, a) => { ... } }` : passif, toujours appliqué quand la carte est choisie.
- `spell: (c, a) => dégâts` : la carte lance un sort de Force 6 ; renvoie les dégâts magiques. `sf(m, c, a)` ajoute ses effets annexes (Force, dégâts subis).

L'interface affiche l'exhaust puis le passif en dessous, comme sur les cartes.

Champs de `m` que `f` peut modifier :

| champ | effet |
|---|---|
| `roll` | bonus/malus au jet d'attaque |
| `phys` | dégâts physiques en plus (réduits par l'armure) |
| `shield`, `burst` | symboles en plus (valorisés selon les réglages) |
| `margin4` | dégâts irréductibles si le jet dépasse la Défense de 4+ |
| `ignoreArmor`, `ignoreDodge`, `killMessenger` | interrupteurs |
| `force`, `conv` | Force du sort, Conviction de la cible |
| `self` | dégâts que le joueur s'inflige (affichés en rappel) |

Contexte `c` : `c.lvl.<école>` (niveau le plus haut de l'école), `c.maxDie` (attaque), `c.castBest`, `c.power`, `c.conviction` (sorts).

Si un effet a besoin d'un champ qui n'existe pas, ajoutez-le dans `disciplineMods` et appliquez-le dans `attackWithDisciplines` ou `spellWithDisciplines`, puis affichez-le dans le détail du calcul de `index.html`.

## Étapes

1. Recopier le texte de la carte (voir plus haut).
2. Écrire ou corriger l'entrée dans `calc.js`.
3. Vérifier ce que fait la carte : `node .claude/skills/middara-disciplines/scripts/check.js <id>`. Le script affiche ses textes et l'effet sans activation, avec exhaust, et avec le compteur à 0, 1 et 2. Comparez chaque ligne au texte de la carte.
4. Ajouter un test dans `calc.test.js` qui couvre : carte choisie mais non activée, exhaust activé, et le compteur s'il y en a un (0 puis une autre valeur).
5. `node --test` : tout doit passer.
6. Livrer :
   - enregistrer `calc.js`, `calc.test.js` et, si besoin, `index.html` dans le dossier du calculateur sur le PC de l'utilisateur (`E:\ClaudeProjet\calculateur-middara\calculateur-middara\`) ;
   - republier la version en ligne (artifact `Mfb8Ss49PpGnDVcyDFqUib`) avec `index.html` et `calc.js`, pour que la page épinglée sur le téléphone soit à jour ;
   - si le nombre de cartes avec un effet calculé change, le corriger dans `docs/design.md`.
7. Répondre en français : le texte de la carte, ce que fait maintenant le calculateur, et la ou les parties de la carte qui ne sont pas calculées.
