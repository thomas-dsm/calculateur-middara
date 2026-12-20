# Calculateur de dégâts Middara — conception

## Pourquoi
Pendant une partie, additionner les dés, les symboles, l'armure, le perce-armure et les effets des disciplines prend du temps et provoque des erreurs. L'appli fait cette addition à partir des faces de dés réellement obtenues.

## Approche retenue
Une page web unique (`index.html` + `calc.js`), sans dépendance :
- en ligne, comme artifact claude.ai (https://claude.ai/artifact/Mfb8Ss49PpGnDVcyDFqUib), épinglable sur l'écran d'accueil Android depuis Chrome ;
- en local, en double-cliquant sur `index.html` : elle fonctionne sans connexion (seules les polices décoratives changent).

L'APK Android natif a été écarté : même résultat pour un simple écran, avec une réinstallation à chaque correction. Le mode hors ligne par service worker n'est pas possible dans un artifact ; la version locale le remplace.

## Règles appliquées (livre de règles V1.2, p. 33, 41-55, 93 et 102)
**Dés**
Chaque dé est saisi par sa couleur puis sa face. Les faces viennent du tableau p. 102 : blanc, sarcelle, vert, bleu, violet, orange, rouge, gris, et le dé noir (symboles seulement, ou crâne). Le jet = somme des chiffres ; les boucliers, livres et éclats sont comptés à part.

**Valeur des symboles**
Pour chaque symbole (bouclier, éclat, livre), le joueur règle combien il vaut et s'il s'ajoute aux dégâts ou au jet, selon les capacités de son arme.

**Attaque**
1. Jet = somme des dés + bonus permanent + bonus de cette attaque + symboles convertis en jet + disciplines.
2. Défense = Défense de la cible + boucliers de son dé noir d'esquive (crâne : +0).
3. Crâne sur un dé noir de l'attaquant : échec automatique.
4. Touché si jet ≥ défense ; sinon échec (contre-attaque possible).
5. Dégâts physiques = (jet − défense) + dégâts physiques en plus + symboles convertis en dégâts + disciplines.
6. Armure effective = max(0, armure − perce-armure). Elle retire au plus les dégâts physiques.
7. On ajoute les dégâts magiques, qui ignorent l'armure.
8. Résistance (p. 93) : la cible peut résister aux dégâts physiques et/ou magiques. Les dégâts de ce type (après armure pour les physiques) sont divisés par deux, arrondi au-dessus (p. 71 : « round up »).
9. Dégâts irréductibles (saisis, ou de discipline comme Precise Strike) ajoutés à la fin : ni l'armure ni la Résistance ne les réduisent (p. 43). Sort : Résistance magique = dégâts du sort divisés par deux, arrondi au-dessus. À 0 ou en cas d'échec, l'appli signale la contre-attaque possible.

**Sort**
- Dé d'incantation (p. 33) : un seul dé, le violet imprimé ou le dé de l'amélioration qui le remplace. Si plusieurs dés non noirs sont saisis, seul le premier compte et l'appli le signale.
- Force (p. 53) = Force du sort + ce dé + 1 par livre du dé noir si le sort est renforcé (Empower, p. 52).
- Conviction de la cible = somme de ses dés de Conviction.
- Le sort réussit si Conviction < Force. Sinon, 0 dégât.
- Crâne du dé noir de renforcement : échec automatique et 3 dégâts irréductibles au lanceur (p. 52).
- Les dégâts magiques ne sont pas réduits par l'armure.

**Disciplines (Acte 1)**
Les 110 cartes Discipline de l'Acte 1 sont listées par école (Subterfuge, Sanctus, Martial, Cruor, Assemblage). 39 ont un effet calculé ; les autres sont sélectionnables mais « sans effet » sur le calcul (déplacement, soin, condition…). Blot out the Sun (Subterfuge niv. 4) : les X dégâts physiques d'après l'attaque sont un calcul à part (armure de la cible sans le perce-armure de l'attaque, puis Résistance), ajouté au total même si l'attaque rate. Pour chaque carte :
- le passif s'applique dès que la carte est choisie ;
- l'exhaust s'applique seulement quand le joueur l'active ;
- une valeur variable (SP, PA, portée, X…) se saisit dans un compteur ;
- une carte qui lance un sort utilise Force 6 et calcule ses dégâts magiques.
Le niveau d'une école est celui de la carte la plus haute choisie dans cette école.
Master of the Vessel (exhaust) : « Gain a ✶. In addition, when determining Damage, increase the Damage dealt by Symbol Abilities by +1 ». Le calculateur ajoute un éclat, puis +1 dégât par symbole obtenu dont la valeur est réglée en dégâts (au-dessus de 0). Les symboles réglés en bonus au jet ne prennent pas le +1. Le récapitulatif montre ce bonus sur une ligne « Master of the Vessel ».
Les effets sont codés à partir du texte exact des cartes (voir le skill `middara-disciplines`).

**Deck (fiche de personnage)**
Chaque page porte la fiche d'un personnage : carte d'aventurier (PV, Défense, Mouvement, dé d'incantation), armes, armure, cœur, accessoire, reliques, consommables, familier, compagnon, sac, or, XP et disciplines (les mêmes que celles de la page). Limites du livre p. 24 (ITEM LIMITS) :
- 2 mains d'armes, 1 amélioration par main (une arme à 2 mains en porte 2, p. 26) ; 1 armure, 1 cœur, 1 accessoire ; 3 reliques ; 3 consommables ; 1 familier ; 1 compagnon ; un sac de 3 objets.
- Passifs qui donnent une stat permanente (relevés dans `items.js`, champ `pass`) : « If you do not have the HEAVY tag, Gain +1 Armor » (aucun objet équipé avec le tag HEAVY), « If your equipped Weapons do not provide an Armor Value, Gain +1 Armor », « COMBO: WARHAMMER, SHIELD — Gain +1 Armor and HEAVY » (COMBO : un autre objet équipé a le tag, p. 89 ; un seul de ces bonus), Organic Clothes (+1 PV par discipline). HEAVY (p. 93) : « Adventurers with HEAVY must incur a -1 to their total Movement Value » ; HEAVY sur 2 objets = −2 (Minimalist Garb ignore le premier). Extensions : Infused Runestone (+2 PV par tag HEAVY, COMBO HEAVY), Obscene Rings (Armure imprimée de l'armure à 0 ; sa Défense ne compte plus si un autre objet hors armure et cœur en donne), Hair Beads of Ebon Rule, Adornments / Cape of the Undying (armure CLOTH). Emplacements : Byon Byon Bōto Keys et Companion Harness (avec un compagnon) +1 relique ; sac +2 (Harness), +3 (Ye Olde Bag of Holding), +3 POTION/ALCOHOL/DRUG/TOBACCO (Hedonist's Potion Bag). Onglet Défense, à cocher : jeton Energy des maillots de Hungry Tide (+2 Armure), Animate Breastplate (−1 Armure par jeton), Bodysuit of Allurement en terrain gênant (+1 Défense), Aftermarket Core (+X Défense). Les autres bonus temporaires restent dans le texte de la carte.
- Dés de Conviction et d'incantation (p. 25, 33) : dés de la carte d'aventurier (Conviction : 2 violets par défaut), remplacés par les « Conviction Upgrade » (2 au plus) et « Casting Upgrade » (1 au plus) des objets équipés ; on garde les meilleures. L'onglet Sort reprend le dé d'incantation et peut prendre les dés de Conviction d'un personnage d'une autre page comme cible.
- Gigas Grip (Martial niv. 3, p. 75) : deux armes à 2 mains de mêlée ou « * » (Melee/Ranged) s'équipent comme des armes à 1 main ; jamais une arme à 2 mains à distance seule. Pour attaquer, 2 dés non noirs au choix parmi les deux armes, + 1 noir si une arme en a (le calculateur prend les 2 plus forts). Les fiches gardent ces armes même sans la discipline : c'est signalé.
- FINESSE (glossaire V1.2 : « If the listed Condition is met, Weapons with this Tag will substitute their printed Combat Die (top-left corner) with the Combat Die specified after FINESSE ») : pour une arme tirée d'une carte, « COMBO: (Tag) — … FINESSE: (dé) » remplace le dé imprimé quand un autre objet équipé a le tag (MELEE / RANGED : une autre arme de ce type). Exemple du livre : Katar (LIGHT) + Long Sword = blanc + orange. Jack of All Blades (Subterfuge niv. 3) : « So long as you have a 1-handed Weapon with LIGHT equipped, your other equipped weapon Gains LIGHT » ; Short Sword + Long Sword donnent alors blanc + orange au lieu de violet + orange. Le récapitulatif du Deck montre la ligne « Dés d'attaque » avec chaque changement et sa raison. FINESSE « paired » (Hand Crossbow, Assassin's Crossbow, Miner's Crossbow, Flintlock, Blue Stone Boomer : « If your paired Weapon doesn't have FINESSE : WHITE, Gain FINESSE : WHITE ») : l'arme prend ce dé seulement s'il y a une seconde arme et que celle-ci n'a pas déjà ce FINESSE appliqué (choix de l'utilisateur : seule, l'arme garde son dé). Avec deux armes à ce texte, seule la première le gagne. Ex. Hand Crossbow + Flintlock = blanc + teal. Le dé après FINESSE s'affiche aussi dans la case de chaque arme du Deck, avec sa raison (`weaponFinesse` de deck.js).
- Capacités des objets équipés (`itemEffects` de deck.js, table `ITEM_FX` relevée sur le texte des cartes) : bloc « Capacités des objets équipés » de l'onglet Attaque et « Vos objets équipés » de l'onglet Défense. Trois sortes : appliquée seule (PASSIVE, COMBO rempli au sens de la p. 89, « When making an Attack, Gain » : Long Sword +1 et ✶ +2, Runed Silver Musket +10 magiques, Blaque Arrows, Septaugint…) ; selon l'attaque, décidée par le moteur (Marbas Threads si « Tenaille » est choisie, Morbid Leather si l'écart dépasse 2, Loche Smasher si un dé noir est lancé, Barbed Arrows si l'armure n'a rien réduit, Too Many Belts si vous esquivez) ; bouton Activer (EXHAUST, PER ENCOUNTER, condition de jeu : War Axe 📖 +1, arbalètes +3 perce-armure, arcs +1 au jet, plaques −4, Cuirass…) ; valeur à saisir (dé de dégâts lancé par Flintlock ou Zanbato, distance du Shotgun, jetons Energy, Unholy Chains). Une capacité de symbole gagnée par un objet (« ✶: +2 PHYSICAL DMG ») remplace celle de « Valeur des symboles » si elle donne plus de dégâts finaux : chaque symbole ne se dépense qu'une fois (p. 45), donc deux Long Sword ne cumulent pas leur ✶. Les boutons et valeurs sont remis à zéro à chaque nouvelle attaque. Le détail nomme chaque carte. Onglet Sort, bloc « Capacités des objets équipés » : bâtons (Magic Staff, Inscribed Casting Rod, The Iridescent, Doomcaster). Jetons Energy défaussés (2 au plus) : +1 au jet de Force chacun. Dé de dégâts magiques (EXHAUST, 1 SP, « Before the target of one of your Spells makes a Conviction Check, in addition to the effect of the Spell ») : valeur saisie, infligée même si le sort échoue ou si le dé noir fait un crâne ; Résistance magique de la cible : moitié, arrondi au-dessus (p. 93), sauf sous Wilt. Non gérés : autres objets de sort (Evil Doll, Chained Grimiore…), effets FU, choix multiples (Blade of Babylon), Balaclava (moitié des dégâts).
- BACKSTAB (p. 92) : « While Flanking, Attackers with this Tag Gain +3 PHYSICAL DMG. This Tag stacks with the bonus from Flanking ». Les dagues et katars « COMBO: LIGHT — BACKSTAB » (Iridium Dagger, Thief Dagger, Katar…) donnent une ligne « Nom (BACKSTAB) » : +3 dégâts physiques quand « Tenaille » est choisie, si un autre objet équipé a LIGHT (ou l'a gagné par Jack of All Blades). C'est un tag : une seule ligne même avec deux armes qui le donnent.
- Une arme de mêlée et une arme à distance seule ne s'équipent pas ensemble (icônes p. 89) ; les armes « * » prennent le type de l'autre.
- Une seule copie d'une relique, équipée ou dans le sac : un doublon est signalé.
- Une discipline de niveau N demande une discipline de niveau N−1 du même arbre : sinon c'est signalé.
- Aventuriers de base (`adventurers.js`, images dans `adventurers/`, relevés depuis Adventurers 1p2 optimized.pdf pour la V1.2 et Adventurers.pdf pour la V1.1) : Remi, Nightingale, Rook, Zeke, au choix dans les deux versions (V1.2 par défaut). La V1.2 change la Défense (9 → 7) et la capacité de Zeke (relance d'esquive seulement sans crâne). Choisir un aventurier remplit la carte d'aventurier de la fiche : PV, Défense, Mouvement, SP par tour et maximum (Stamina Recovery Bar, p. 25), compétences, dés de Conviction et d'incantation ; l'équipement reste. Rook (Grand Physique) peut équiper 4 consommables.
- Aventuriers de l'histoire (V1.2, relevés depuis Hidden Large Cards 1p2 optimized.pdf, p. 73 à 85) : Aisling, Padric, Justice, Damocles (6 SP max), Echo, Zafir, Shayliss, marqués `story`. Ils sont rangés dans l'ordre où ils rejoignent le groupe (numéro de carte cachée UM9 à UM45 : Aisling et Padric au chapitre 2, Padric au 5 s'il n'a pas été recruté, Justice et Damocles au 3, Echo, Zafir et Shayliss au 4), et chaque carte, même cachée, indique son chapitre. Anti-spoiler : dans la fenêtre de choix, ils restent cachés (initiales seules, par exemple « A. D. », sans nom ni image) jusqu'à ce que le joueur touche la carte ; « Tout révéler » / « Tout cacher ». Les cartes révélées sont gardées dans le navigateur (`middara-spoil-adv`). Une recherche ne fait apparaître une carte cachée que par son nom.
- Chaque objet équipé (armes, armure, cœur, accessoire, reliques) a ses bonus Armure, Défense, PV et Mouvement (icônes casque, bouclier rouge, cœur, botte, p. 26-27), modifiables. Stats affichées = carte d'aventurier + bonus de ces objets + améliorations nommées (Bulky, Etherium, Sentient) ; le sac ne compte pas. Le récapitulatif nomme chaque source (`statSources`). Les anciennes fiches (Armure et Défense à part sur l'armure et le cœur) sont converties à l'import.
Cartes d'objets : `items.js` (300 cartes du jeu de base, V1.2, généré depuis les PDF de cartes) et `cards/` (images). Rang = celui du PDF (Mundane, Common, Uncommon, Rare) ; sans rang : les accessoires V1.2 (filtre « Sans rang » ; paquet à part, qui remplace les anciens Too Many Belts, Cloak et Quiver V1.1 : les fiches qui les citaient passent sur la nouvelle carte), le butin de monstres (filtre « Monster Loot »), les objets cachés d'histoire (filtre « Histoire ») et les 4 familiers (case Familier, dont les icônes PV et Mouvement comptent). Les côtés retournés (FLIP) dont les dés ou la portée changent sont des cartes à part « (côté retourné) » ; les cartes Unique sont classées Mundane à Rare d'après leurs dés et leur prix, avec un filtre « Unique ». Les anciennes impressions remplacées par une version V1.2 sont écartées. Choisir une carte remplit la case : mains, dés, perce-armure, symboles, Armure, Défense, PV, Mouvement ; le texte reste lisible sous l'image.
Valeur par symbole reprise d'une carte : « +N PHYSICAL DMG » pour k symboles d'un seul type = N/k par symbole ; « +N TO THE ATK ROLL » = bonus au jet. Les capacités à plusieurs symboles différents, aux dégâts magiques ou FU restent dans le texte de la carte.
Depuis l'onglet Deck, « Calculer une attaque » charge les armes (dés, perce-armure, symboles) et ouvre l'onglet Attaque ; « Calculer un sort » charge le dé d'incantation amélioré et ouvre l'onglet Sort. Les disciplines de la page s'appliquent dans les deux.
Liens avec le calcul : l'onglet Attaque reprend les dés de toutes les armes équipées (« Make an Attack using your equipped Weapon(s) Combat Dice »), la somme de leur perce-armure et, pour chaque symbole, la meilleure valeur des deux armes : un symbole ne se dépense qu'une fois (« Nightingale may only spend each Symbol rolled on the Combat Dice once », exemple d'attaque p. 45) ; l'onglet Sort reprend le dé d'incantation ; la cible peut prendre la Défense et l'Armure du personnage d'une autre page.
Export et import au format JSON (`format: "middara-deck"`, `version: 1`, voir `deck.js`). L'import crée une nouvelle page ; les disciplines sont retrouvées par id ou par nom, les autres sont gardées dans « Autres disciplines ».

### Position (p. 21, 22, 43, 50)
Les anciens compteurs « Bonus / malus permanent » et « de cette attaque » sont remplacés par les causes du livre, en bascules remises à zéro à chaque attaque : terrain gênant (Hindering, p. 21) −1, allié sur la ligne de vue (p. 43) −1, plus haut que la cible (Elevation, p. 22) +1, prise en tenaille (Flanking, p. 50) +1. Hindering et allié ne comptent qu'une fois chacun et se cumulent (−2 au plus). Il reste un compteur « Autre bonus / malus » pour une capacité de carte non gérée ailleurs ; l'ancien bonus permanent d'une page y est reporté au chargement. Darkness est dans les effets.

### Effets (p. 95)
Deux sélecteurs « Effets » : effets sur vous sous les bonus / malus, effets sur la cible dans le cadre Cible (onglets Attaque et Sort). La liste (`pg.fx`) est commune aux deux onglets et gardée d'une attaque à l'autre.
- Darkness sur vous : « You have -1 to Attack rolls » → −1 au jet. Darkness sur la cible : « You may not DODGE » → esquive annulée.
- Courage (vous) : « When making an ATK Gain [bouclier] and [livre] » → +1 bouclier, +1 livre, valorisés selon la valeur des symboles.
- Barrier (cible) : « +1 [Armure] ».
- Wilt (cible) : « your RESISTANCES are ignored. If you have no Resistances to ignore, add +2 IRREDUCIBLE DMG » ; seulement si l'attaque ou le sort fait des dégâts.
- Nemesis (cible) et jeton Vow (vous) : +2 dégâts d'un type déjà infligé ; le calculateur choisit le type qui donne le plus de dégâts finaux.
- Vow est un jeton d'aptitude (Table 4) : « When you deal Damage, deal +2 Damage of the same type. (Limit 5) ». Il se cumule : compteur de 1 à 5 dans la puce de l'effet, +2 par jeton (chaque jeton va au type le plus utile). La règle p. 70 « An Adventurer may not have more than 1 of any given type of Effect Token » ne vise que les Effets (Darkness, Barrier…), et Nemesis est limité à 1 par sa propre règle. Onglet Défense : Vow sur l'ennemi (Damocles, Subjugated Oblation « will spend all Vow tokens »).
- Poison et Condemn (cible, STATUS) : « You are dealt a PURPLE of IRREDUCIBLE DMG » et « Roll a BLACK. If the result is the [crâne], you are Defeated » se résolvent au début du tour de la cible : rappel dans le détail, sans effet sur les dégâts.
Sorts : seuls Wilt, Nemesis et Vow changent le calcul.

### Ennemis (onglet Ennemis)
95 cartes des fichiers « Large Cards » du print and play V1.2, une catégorie par fichier : Combattants intelligents (38), Assemblage (6), Conduits (7), Cartes cachées (44, boss, versions Command et aventuriers déblocables). Relevé dans `tools/ennemis.txt` (lu sur chaque image, recoupé avec la couche de texte des PDF : aucun écart sur PV, Défense, Mouvement, Armure), généré en `enemies.js` par `tools/build_enemies.js` ; logique dans `foes.js` (testée par `foes.test.js`).
- Prendre un ennemi comme cible d'une attaque remplit la Défense, l'Armure et les Résistances ; comme cible d'un sort, ses dés de Conviction (faces à choisir) et la Résistance magique. Le sélecteur se fait en deux temps (Attaque, Sort, Défense) : d'abord le niveau de butin, puis l'ennemi parmi ceux de ce niveau, groupés par catégorie ; le niveau choisi reste en mémoire par onglet. L'ennemi choisi s'affiche avec la miniature de sa carte (touchez pour l'agrandir).
- Résistance (p. 93 : « reduce the Final Damage dealt by half (rounded up) ») : cochée seulement quand la carte la donne sans condition. Sous condition (Grotesque Effigy, Twin Sivani…) ou contre les attaques à distance (Gatekeeper, Blighted Brute) : signalée, à cocher par le joueur.
- Une étoile (*) sur une carte Command, Esper ou Conduit vaut la valeur de l'aventurier invocateur (p. 72) : le champ n'est pas modifié et un avertissement le dit.
- Les variations imprimées (Hive Mind des Cave Sickles, Défense ou Armure qui changent selon une condition) sont dans les notes de la carte : le joueur ajuste.
- Sur les cartes, le dé sombre à contour blanc au-dessus des dés de combat est un dé noir.
- Cartes groupées par niveau de butin (Mundane, Common, Uncommon, Rare, Any), avec un filtre par niveau ; la fiche d'un ennemi propose ses autres niveaux (même nom, figurines 1-3 / 4-6, version Conduit).
- Passifs extraits des PDF par `tools/passifs.py` (`tools/ennemis_passifs.json`) : nom en gras, description avec les mots-clés en gras. Les icônes au milieu du texte ne sont pas reprises (voir l'image).
- Dans les notes, les dés s'écrivent entre crochets (`[wk]`) et s'affichent en carrés de couleur ; la barre de symboles s'affiche avec les icônes bouclier, livre, éclat.

### Défense (onglet Défense)
Un ennemi attaque le personnage de la page (`enemyAttack` de calc.js, mêmes étapes que l'attaque, p. 41).
- Choisir l'ennemi reprend ses dés de combat (faces à choisir) et sa barre de symboles (`symAbilities` de foes.js : S bouclier, K livre, B éclat ; « K+S » = les deux ensemble ; « S(4) » = 4 boucliers). Le bouton « Attaque contre vous » de l'onglet Ennemis fait de même. Un dé étoile (invocation) s'ajoute à la main.
- Symboles : p. 57 « Intelligent Combatants will always use Symbol Abilities to deal the maximum amount of Damage possible » ; p. 60 « the players must spend as many Symbols as they can to cause the most Damage possible ». Le calculateur essaie toutes les répartitions (chaque symbole une fois) : le plus de dégâts finaux, puis le plus de symboles dépensés. Capacités au jet (TO THE ATK ROLL), dégâts physiques, magiques et perce-armure sont comptées ; les FU sont rappelées si des symboles restent.
 Le détail montre une ligne par capacité dépensée (« Symboles 5 × bouclier », + 5), à sa place dans le calcul, comme les sources de l'onglet Attaque.
- Vous : Défense et Armure reprises de la fiche (Deck) à la première ouverture ou avec « Prendre ces valeurs ». Esquive (p. 41, 52) : 1 SP, +1 Défense par bouclier du dé noir, rien sur un crâne ; « Boucliers en plus à l'esquive » pour les cartes « if you don't roll a skull, add +1 shield ». « Réduction des dégâts physiques » (« Reduce PHYSICAL DMG dealt to you by X ») s'applique après l'armure, avant la Résistance.
- Position de l'ennemi (p. 21, 22, 43, 50) et effets propres à l'onglet (`pg.dfx`) : Darkness, Courage et jetons Vow sur l'ennemi ; Darkness (esquive impossible), Barrier, Wilt, Nemesis, Poison et Condemn (rappel) sur vous.
- Résultat : dégâts subis ; à 0 ou en cas d'échec, rappel de COUNTER (p. 49). Les disciplines ne s'affichent pas sur cet onglet.

### Force des sorts : objets et améliorations (onglet Sort)
Texte des cartes : « When determining the Force of a Spell, add +1 to the roll ». Bascule à activer pour ce sort : Imbued (amélioration, EXHAUST), Runa's Poppet (EXHAUST), Wand of the Depths (EXHAUST, cible dans l'eau ; côté relique : COMBO SPELLCRAFT, PER ENCOUNTER), Sea Witch Fetish (vous dans l'eau), Codex of Moonless Tides (cible dans l'eau). Jetons Energy des bâtons : +1 chacun (2 au plus). Otherworldly : « spend 2 books on your Casting Die to Gain +1 Force », compté tout seul sur la face du dé d'incantation (pas le noir, dont les livres donnent déjà +1 chacun avec Empower). Chaque source a sa ligne dans le détail, et les chances avant le jet en tiennent compte.
Non modélisé : Wand of Coiled Fragments (« roll your Casting die and both of your Conviction dice and choose 1 to use »).

### ARCANE (onglet Attaque)
p. 92 « When making an Attack against a figure with Arcane, [shield], [book], and [burst] rolled during the Attack roll are considered non-existent ». Bascule « Cible ARCANE » dans Cible, cochée toute seule quand l'ennemi choisi a le mot-clé (Water Loa). Seuls les symboles des dés sont retirés : ceux d'une discipline ou de Courage restent, le crâne du dé noir rate toujours. Le détail montre les symboles ignorés.

### Chances avant le jet (Attaque, Sort, Défense)
`odds` de calc.js : chaque dé tombe sur une de ses 6 faces, toutes aussi probables (faces p. 102). Le calcul reprend tous les réglages de l'onglet et rejoue le moteur sur chaque combinaison de faces : vos dés (et le dé noir d'esquive de la cible si une face d'esquive est choisie) pour l'attaque ; dé d'incantation, noir d'Empower et dés de Conviction de la cible pour le sort ; dés de l'ennemi et votre dé d'esquive pour la défense. Exact jusqu'à 4 096 combinaisons (6 dés), au-delà 4 096 tirages d'un hasard fixe (même résultat à chaque fois). Affiche : toucher / le sort passe, au moins 1 dégât, dégâts moyens, répartition des dégâts, et la chance de vaincre la cible quand le suivi des dégâts connaît ses PV.

Le bloc se replie (▾ / ▸ devant son titre) ; replié, la ligne de chances de la barre du bas (téléphone) disparaît aussi. Le choix est gardé dans le navigateur (`middara-fold`), pour toutes les pages.

### Suivi des dégâts (simulation d'un tour)
Repliable comme les chances.
Dans le panneau de résultat d'Attaque et de Sort (la cible) et de Défense (vous). « Ajouter ce résultat » additionne les dégâts du calcul en cours ; annuler le dernier, remettre à zéro. PV de départ : ceux de l'ennemi choisi, ou ceux de la fiche pour vous, modifiables. Choisir un autre ennemi remet le suivi à zéro.
- Seuils de la carte (`thresholds` de foes.js) : Gatekeeper « If the Gatekeeper has 20 or more Damage, it Gains +3 » (icône Armure, relevée dans la note de la carte). Dans l'onglet Attaque, l'Armure de la cible monte de 3 dès que le cumul atteint 20, et redescend si on annule. Les seuils « from a single source » (Damocles, Subjugated Oblation) ne sont pas des cumuls : non suivis.

### Deck : passifs et types
- La ligne d'un objet affiche le bonus de son passif quand il s'applique (Collar of Ebon Rule : « passif Armure +1 » sans HEAVY), en plus du bonus imprimé (`passiveOf` de deck.js).
- Coral Extract (côté Coral Loa, HT) : « If you do not have a Conviction Upgrade printed on an equipped Item, Gain Conviction Upgrade: X, where X equals a die printed on one of your equipped Weapons » ; on prend le meilleur dé non noir des armes équipées. Le « X » de Swashbuckler's Garb n'est plus pris pour une couleur.
- Sélecteur de cartes : filtre « Type » = famille de la carte (1er tag hors MONSTER LOOT, MATERIAL, DOUBLE, LIGHT, HEAVY, WANDERING, « … ONLY » : SWORD, SPELLCRAFT, CLOTH, POTION…) ; dans le sac, la sorte d'objet. Avec « Tous les types », les cartes sont rangées par type.

### Glossaire (onglet Glossaire)
108 mots-clés résumés en français d'après le livre V1.2, avec la page : conditions (p. 90), tags (p. 92-94), tags de combattants (p. 91, et Intelligent / Command p. 58), jetons d'effet et de capacité (p. 95), icônes et valeurs (p. 89). Données et recherche dans `glossary.js` (testé par `glossary.test.js`).
- Recherche sans accents ni majuscules, en anglais ou en français ; le mot-clé qui commence par la recherche passe devant, puis ceux qui la contiennent, puis les définitions qui la citent. Le texte trouvé est surligné.
- Filtre par catégorie, gardé dans le navigateur. Tri alphabétique sans tenir compte du préfixe « +(X) ».
- Les icônes lues sur les pages en image : ARCANE annule bouclier, livre et éclat ; INCORPOREAL ignore les dégâts physiques sur 4 livres ou 4 boucliers du dé noir ; NIMBLE +1 sans crâne ; Barrier +1 Armure ; Courage donne un bouclier et un livre sur une attaque (mêlée ou distance).
- Dans le texte, `{shield}`, `{book}`, `{burst}`, `{skull}` deviennent des icônes et `{black}`, `{purple}` des carrés de dé.
- Pas de résultat à droite sur cet onglet : la liste prend toute la largeur.

## Écran
- **Pages** : une page par personnage ou par attaque, nommée, qui garde ses dés, ses réglages et ses disciplines. Au premier lancement, une page « Remi » reprend les exemples du livre.
- Six onglets, **Attaque**, **Sort**, **Défense**, **Deck**, **Ennemis** et **Glossaire**.
- Résultat en gros dans une barre collante en bas, mis à jour en direct, avec « Voir le détail » pour le calcul pas à pas et un rappel des dégâts que le joueur s'inflige.
- **Nouvelle attaque** remet à zéro les faces des dés, l'esquive, le bonus de cette attaque, les dégâts en plus, les dégâts magiques et les exhaust activés. Les dés choisis, la cible, le bonus permanent, la valeur des symboles et les disciplines restent.
- **Langue** : bouton EN / FR en haut à droite (`i18n.js`). Le code écrit ses textes en français dans `T('…')` ; en anglais, `T()` renvoie la traduction de `i18n-en.js` (clé = texte français exact). Le HTML fixe de la page est traduit au chargement, et ce que la page ajoute ensuite passe par le même dictionnaire. Le choix est gardé dans le navigateur ; à la première visite, la langue suit celle du navigateur. Un nouveau texte sans entrée dans `i18n-en.js` reste en français : l'ajouter au dictionnaire en même temps que le texte.
- Tout est enregistré dans le navigateur (localStorage). La version en ligne et la version locale ont chacune leurs propres données.

## Hors périmètre
Tirage aléatoire des dés, catalogue des cartes d'objets (les objets se saisissent à la main), disciplines des actes suivants (à ajouter carte par carte).
- Objet tiré d'une carte : ses réglages (dés, perce-armure, bonus, valeur des symboles) sont repliés sous une ligne de stats ; « modifier » les ouvre. Objet saisi à la main : réglages visibles. Le panneau du récapitulatif défile en entier, avec une barre dorée à droite hors du cadre, au lieu de sortir de l’écran.
- Bonus de la carte : en plus d'Armure, Défense, PV et Mouvement, chaque objet porte son amélioration de Conviction et d'incantation (`bonus.conv`, `bonus.cast`, couleur ou vide ; `null` sur une ancienne fiche = celle de la carte du catalogue). Modifiable sur l'objet, même saisi à la main ; `deckDice` garde les 2 meilleures pour la Conviction et la meilleure pour l'incantation (p. 33).
