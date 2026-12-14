// Glossaire (onglet Glossaire) : mots-clés du livre de règles V1.2, résumés en français.
// Sources : p. 89 (icônes), 90 (conditions), 91 (combattants), 92-94 (tags), 95 (jetons), 58 (Intelligent / Command).
// Dans le texte, {shield} {book} {burst} {skull} deviennent des icônes et {black} {purple} des carrés de dé.
(function (root) {
  const T = (typeof globalThis !== 'undefined' && globalThis.T) || ((s) => s);
  const CATS = [
    ['cond', 'Conditions', 'Condition Tags'],
    ['tag', T('Mots-clés'), 'Tags'],
    ['foe', T('Combattants'), 'Combatant Tags'],
    ['eff', T('Effets'), 'Effect Tokens'],
    ['tok', T('Jetons'), 'Ability Tokens'],
    ['ico', T('Icônes et valeurs'), 'Icons'],
    ['ter', T('Terrains'), 'Terrain Types']
  ];

  // [mot-clé, nom français, catégorie, page, définition]
  const RAW = [
    // ---- Conditions (p. 90)
    [T('COMBO : (TAG)'), 'combinaison', 'cond', 90, T('La capacité ne peut servir que si un autre objet équipé porte le tag indiqué (par exemple COMBO : SWORD).')],
    ['DISCARD', 'défausser', 'cond', 90, T('Pour utiliser la capacité qui suit, le joueur défausse cette carte.')],
    ['EXHAUST', 'épuiser', 'cond', 90, T('Pour utiliser la capacité qui suit, le joueur épuise (tourne) cette carte.')],
    ['FLIP', 'retourner', 'cond', 90, T('Pour utiliser la capacité qui suit, le joueur retourne cette carte.')],
    ['PASSIVE', 'passif', 'cond', 90, T('La capacité est toujours active : son bonus ou son malus s\'applique en permanence.')],
    ['PER ENCOUNTER', 'une fois par rencontre', 'cond', 90, T('Une seule utilisation par rencontre. Posez un jeton « Used » sur la capacité pour s\'en souvenir.')],
    ['STATUS', 'statut', 'cond', 90, T('La capacité ou l\'effet se déclenche pendant la phase de statut (Status Phase) de la figure.')],

    // ---- Tags (p. 92-94)
    ['+(X) ARMOR PIERCING', 'perce-armure', 'tag', 92, T("Nombre de points d'Armure que l'arme ignore à l'étape « soustraire l'armure » (Subtract Armor) d'une attaque. Plusieurs sources s'additionnent (p. 41).")],
    ['+(X) PHYSICAL DMG', 'dégâts physiques', 'tag', 92, T('Dégâts physiques : l\'Armure les réduit. Voir les types de dégâts p. 43.')],
    ['+(X) MAGIC DMG', 'dégâts magiques', 'tag', 92, T('Dégâts magiques : ils ignorent l\'Armure. Voir les types de dégâts p. 43.')],
    ['+(X) IRREDUCIBLE DMG', 'dégâts irréductibles', 'tag', 92, T('Dégâts irréductibles : ni l\'Armure ni la Résistance ne les réduisent. Voir les types de dégâts p. 43.')],
    ['+(X) TO THE ATK ROLL', 'bonus au jet d\'attaque', 'tag', 92, T('Modifie le jet d\'attaque à l\'étape « jet pour toucher » (Roll to Hit).')],
    ['ARCANE', 'arcanique', 'tag', 92, T('Quand on attaque une figure ARCANE, les {shield}, {book} et {burst} obtenus au jet d\'attaque sont considérés comme inexistants.')],
    ['ATK', 'attaque', 'tag', 92, T('Faire une action d\'attaque avec les dés de combat des armes équipées qui portent l\'icône indiquée (mêlée, distance, ou les deux). Un combattant utilise ses propres dés de combat.')],
    ['BACKSTAB', 'coup dans le dos', 'tag', 92, T('En prenant à revers (Flanking), l\'attaquant gagne +3 dégâts physiques, en plus du bonus normal de la prise à revers. Voir p. 50.')],
    ['COLOSSAL', 'colossal', 'tag', 92, T('La figure ignore l\'élévation et les autres figures pour tracer sa ligne de vue, et ceux qui la ciblent les ignorent aussi.')],
    ['COMMAND (X)', 'commander', 'tag', 92, T('Déplace la cible de X cases au plus, dans n\'importe quelle direction orthogonale. La cible ne provoque pas d\'attaque d\'opportunité (Break Attack) de la figure qui utilise la capacité. Voir p. 40.')],
    ['COUNTER', 'contre-attaque', 'tag', 92, T('La figure peut attaquer à son tour pendant l\'étape « la cible contre-attaque-t-elle ? » d\'une attaque faite contre elle. Voir l\'étape 6e p. 41.')],
    ['CRUSH', 'écraser', 'tag', 92, T('En se déplaçant (ou déplacée) par une capacité, la figure traite toutes les cases comme libres. Ensuite, elle déplace (DISPLACE) les figures sous son socle et inflige aux adversaires déplacés un dé {purple} de dégâts irréductibles.')],
    ['DISPLACE', 'écarter', 'tag', 92, T("Les figures qui se trouvent sous le socle d'une figure sont posées sur la case libre la plus proche de la figure qui les a écartées. Ce n'est pas un mouvement : cela ignore HEAVY et HULKING et ne provoque pas d'attaque d'opportunité (Break Attack). Si la case est un terrain dangereux (Dangerous Terrain), la figure peut aussitôt sauter (Jump) vers la case libre non dangereuse la plus proche.")],
    ['DODGE', 'esquive', 'tag', 92, T("Permet d'utiliser la capacité d'esquive (Dodge). Voir p. 52 : on lance le dé {black}, chaque {shield} ajoute +1 à la Défense.")],
    ['DOUBLE', 'double face', 'tag', 92, T('L\'objet peut être équipé sur l\'une ou l\'autre face de la carte. Voir p. 27.')],
    ['ELUSIVE', 'insaisissable', 'tag', 92, T("Lors d'un mouvement volontaire (pas poussée, tirée, etc.), la figure ne provoque jamais d'attaque d'opportunité (Break Attack) des adversaires qui lui étaient adjacents au début de l'action de mouvement ou de la capacité qui lui donne un mouvement libre (Free Movement). Si elle est poussée, tirée ou déplacée par la capacité d'un adversaire, elle provoque quand même les attaques d'opportunité des figures adjacentes.")],
    ['EMPOWER', 'renforcer', 'tag', 92, T("À l'étape « renforcer » (Empower) d'une attaque ou d'un sort, la figure renforce l'attaque ou le sort en ajoutant le dé {black}. Voir p. 52 (sur un sort, chaque {book} du noir donne +1 Force).")],
    ['FAMILIAR', 'familier', 'tag', 92, T('Type de carte obtenu avec la discipline Familiar de l\'arbre ASSEMBLAGE. Voir p. 76.')],
    [T('FINESSE : (DIE)'), 'finesse', 'tag', 92, T('Si la condition indiquée est remplie, l\'arme remplace son dé de combat imprimé (en haut à gauche) par le dé indiqué après FINESSE.')],
    ['FLIGHT', 'vol', 'tag', 92, T('La figure ignore les effets de tout terrain qu\'elle occupe. En se déplaçant, elle ignore les autres figures et ne provoque d\'attaque d\'opportunité (Break Attack) que des adversaires qui lui étaient adjacents au début de l\'action de mouvement ou de la capacité qui lui donne FLIGHT. Elle n\'ignore pas le terrain infranchissable (Obstructing Terrain) et ne peut pas finir son mouvement sur une case occupée par une autre figure. Elle peut tracer sa ligne de vue et se déplacer à travers tout changement d\'élévation sans pénalité.')],
    ['FORCE (X)', 'force', 'tag', 92, T('La cible doit réussir un test de Conviction contre la Force X, sinon elle subit l\'effet. Voir les capacités de type sort p. 53.')],
    ['FORCE (X) + DIFFERENCE HIT', 'force + écart', 'tag', 92, T('Sur une attaque : la cible doit réussir un test de Conviction contre la Force X, augmentée de l\'écart entre le jet d\'attaque et sa Défense. Voir p. 53.')],
    ['FOLLOW UP (FU)', 'enchaînement', 'tag', 92, T('La capacité s\'utilise à l\'étape « enchaînement » (Follow Up) d\'une attaque faite par la figure. Voir p. 41.')],
    ['GIGAS GRIP', 'prise de géant', 'tag', 92, T('Règle spéciale : voir Gigas Grip p. 78.')],
    ['HEAL (X)', 'soigner', 'tag', 92, T('Retirer X jetons Dégâts.')],
    ['HEAVY', 'lourd', 'tag', 93, T("La figure peut réduire de 1 les mouvements que lui imposent les courants (Currents), les effets et les capacités. Le mouvement libre donné par vos propres disciplines n'est donc réduit par HEAVY que si vous le voulez. En revanche, un aventurier HEAVY subit −1 à sa valeur de Mouvement totale et −1 en Agilité. Le tag se cumule par source : HEAVY sur 2 objets différents donne −2 en Mouvement.")],
    ['HULKING', 'massif', 'tag', 93, T('La figure ne peut jamais être déplacée par les capacités adverses ni par les courants.')],
    [T('IMMUNITY : (TYPE)'), 'immunité', 'tag', 93, T('Immunité à un effet : la figure ne peut pas le gagner, et le perd aussitôt si elle l\'avait. Immunité à un type de dégâts : les dégâts finaux de ce type, d\'une attaque ou d\'un sort, tombent à 0.')],
    ['INCORPOREAL', 'intangible', 'tag', 93, T('Quand la figure devrait subir des dégâts physiques, elle lance le dé {black}. Sur 4 {book} ou 4 {shield}, elle ignore tous les dégâts physiques.')],
    ['ITEM UPGRADES', 'améliorations d\'objet', 'tag', 93, T("Améliorations des armes, cœurs (Cores) et armures, achetées pendant la phase Boutique et entraînement (Shop and Train). Elles demandent des matériaux (MATERIAL) avant d'être en vente ; on les trouve en tirant la carte Monster Loot dans le paquet de butin après avoir vaincu des adversaires. Voir p. 28.")],
    ['LEAP (X)', 'bond', 'tag', 93, T("La figure se déplace de X cases au plus, en ligne droite orthogonale. Elle ne provoque d'attaque d'opportunité que des adversaires adjacents au début de ce mouvement. Pendant ce mouvement, elle ignore les autres figures et tout terrain sauf l'infranchissable (Obstructing). Elle peut entrer sur des cases occupées par des figures de même taille de socle ou plus petites : elle les écarte (DISPLACE), et chaque figure écartée ainsi subit un dé {purple} de dégâts irréductibles.")],
    ['LIGHT', 'léger', 'tag', 93, T('Certaines conditions et disciplines exigent ce tag pour utiliser leur capacité.')],
    ['LIMIT (X)', 'limite', 'tag', 93, T('Nombre maximum de jetons que la capacité permet d\'avoir.')],
    ['LVL (X)', 'niveau de discipline', 'tag', 93, T('Chaque carte Discipline a un niveau. Voir les arbres de disciplines p. 32.')],
    ['MATERIAL', 'matériau', 'tag', 93, T('Trouvé en tirant la carte Monster Loot après avoir vaincu des combattants. Sert à débloquer les améliorations d\'objet. Voir p. 28.')],
    ['MOVE', 'déplacement', 'tag', 93, T('Faire une action de mouvement avec la valeur de Mouvement de la figure.')],
    ['NIMBLE', 'agile', 'tag', 93, T('La première fois de chaque tour que la figure peut esquiver une attaque, elle esquive (DODGE). Pendant cette esquive, si elle n\'obtient pas le {skull}, elle ajoute +1 au résultat.')],
    ['PROTECTION', 'protection', 'tag', 93, T('Contre un sort ou une capacité de type sort, la figure ajoute le dé {black} à ses dés de Conviction. Chaque {shield} du noir donne +1 à son test de Conviction.')],
    ['PROVOKE (X)', 'provocation', 'tag', 93, T('Toute figure qui quitte une case à portée X d\'une figure PROVOKE provoque une attaque d\'opportunité depuis cette case.')],
    ['PULL (X)', 'tirer', 'tag', 93, T('Déplace la cible de X cases au plus vers la figure qui utilise la capacité, sans attaque d\'opportunité de cette figure. Voir p. 40.')],
    ['PUSH (X)', 'pousser', 'tag', 93, T('Déplace la cible de X cases au plus en l\'éloignant de la figure qui utilise la capacité, sans attaque d\'opportunité de cette figure. Voir p. 40.')],
    ['REACH (X)', 'allonge', 'tag', 93, T('Les attaques de mêlée peuvent se faire à portée X. Elles restent des attaques de mêlée. Voir p. 50.')],
    ['REDIRECT', 'rediriger', 'tag', 93, T('Donne une capacité qui change la cible prévue d\'une attaque ou d\'une capacité. Voir p. 70.')],
    ['RELENTLESS', 'implacable', 'tag', 93, T('La figure a CRUSH. En plus, en se déplaçant par une capacité, elle écarte (DISPLACE) tous les adversaires traversés, qui subissent les dégâts de CRUSH (un dé {purple} irréductible). Une seule fois par figure et par mouvement.')],
    [T('RESISTANCE : (TYPE)'), 'résistance', 'tag', 93, T('En calculant les dégâts finaux d\'une attaque ou d\'un sort, les dégâts du type indiqué sont divisés par deux, arrondi au-dessus (7 → 4). S\'applique après l\'Armure.')],
    ['SHIELD', 'bouclier', 'tag', 93, T('Arme qui ajoute de l\'Armure. Sa portée est celle de l\'arme dans l\'autre main. Avec deux boucliers, la portée est la mêlée.')],
    ['SOI', 'sphère d\'influence', 'tag', 93, T('Sphère d\'influence (Sphere of Influence). Voir p. 43.')],
    ['SP', 'points d\'endurance', 'tag', 93, T('Points d\'endurance (Stamina Points), dépensés pour les actions et capacités qui ont un coût. Voir p. 38.')],
    ['SPELL (X)', 'sort', 'tag', 93, T('Faire une action de sort : Force = X + le jet du dé d\'incantation (Casting Upgrade) du lanceur. L\'effet du sort est écrit avec ce tag. Voir p. 53.')],
    ['SQUEEZE', 'se faufiler', 'tag', 94, T("Très grande figure, assez intelligente pour contourner les obstacles. Pendant une action de mouvement, elle peut payer 1 SP de plus pour compter tout ce mouvement comme si elle n'occupait qu'une case, et passer ainsi par des cases d'une case de large. Seulement là où c'est le terrain infranchissable (Obstructing) qui l'empêcherait de tenir. Elle ne peut pas finir volontairement son mouvement sur une case où elle ne tient pas. Si quelque chose l'y fait finir son tour : terminez l'action et toutes les capacités en cours, placez-la sur la case légale la plus proche par laquelle elle est passée pendant ce mouvement (éventuellement sa case de départ), et elle subit 6 dégâts irréductibles.")],
    ['SUMMONER X', 'invocateur', 'tag', 94, T('Tag utilisé par les Esper adverses pour fixer leurs valeurs de Force. Voir p. 76.')],
    ['SWAP', 'échanger', 'tag', 94, T("La figure qui utilise la capacité et sa cible sont retirées du plateau, puis chacune est posée sur la case qu'occupait l'autre. Pas d'attaque d'opportunité.")],
    ['SYMBIOTIC', 'symbiotique', 'tag', 94, T("Une seule figure jouée avec 2 cartes de combattant ou plus (dans un ou plusieurs groupes). Ces combattants utilisent la même figure : même ligne de vue, mêmes ciblages, mêmes règles. Quand elle provoque une attaque d'opportunité, tous peuvent la faire. Un test de compétence qui en concerne plusieurs (un saut, par exemple) est fait par tous. Pour la cibler, on choisit l'un d'eux ; une capacité qui vise plusieurs cases adjacentes occupées par la figure peut viser un autre de ces combattants par case en plus, et une capacité sur toute la SOI ou toute une portée les touche tous. La figure ne quitte la rencontre que quand tous sont vaincus.")],
    [T('THROW : (DIE)'), 'lancer', 'tag', 94, T('Ce n\'est pas une attaque : on lance le dé indiqué et on inflige ce résultat en dégâts physiques à un adversaire à portée 4 et en ligne de vue. Pas d\'esquive possible, mais l\'Armure réduit ces dégâts.')],
    ['UNSTOPPABLE', 'inarrêtable', 'tag', 94, T('En se déplaçant, la figure traite le terrain infranchissable comme des cases normales, et le remplace par du terrain gênant (Hindering).')],
    ['WARP', 'téléporter', 'tag', 94, T('Les cibles sont retirées et reposées à l\'endroit indiqué par la capacité (case du plateau ou élément hors plateau). Pas d\'attaque d\'opportunité.')],
    ['WANDERING', 'errant', 'tag', 94, T("Objet impossible à acheter : on ne peut que le trouver. Quand vous tirez la carte Unique Loot pendant le butin, mélangez cet objet dans le paquet Unique Loot comme une option, quel que soit le niveau de butin. Il se vend comme un objet de votre niveau de butin actuel. Le nombre d'exemplaires est limité, car ils sont uniques. Aucun objet Wandering dans la boîte de base.")],
    ['WEAPON TAGS', 'tags d\'arme', 'tag', 94, T('Catégories d\'armes : SWORD, WARHAMMER, TOME, SPELLCRAFT, BLUNT, ARCHERY… Elles servent aux autres tags, comme COMBO ou une RESISTANCE.')],
    ['ASSEMBLAGE · CRUOR · MARTIAL · SANCTUS · SUBTERFUGE', 'arbres de disciplines', 'tag', 92, T('Les cinq arbres de disciplines. Voir p. 32.')],

    // ---- Combattants (p. 91, 58)
    ['ALTERNATE, VARIATION, LOOT LVL', 'variantes et niveau de butin', 'foe', 91, T('Le combattant a des règles particulières sur quand et comment il apparaît (Spawn). Voir p. 79.')],
    ['AVARICE (X)', 'avarice', 'foe', 91, T('Le combattant vaincu donne X cartes de butin (Combatant Loot) en plus. AVARICE 1 donne 2 cartes au lieu d\'une.')],
    ['BOSS', 'boss', 'foe', 91, T("Adversaire particulièrement fort, affronté lors de rencontres spéciales, en mode Aventure comme en mode Crawl. Ses cartes sont dans les paquets cachés (Hidden) et sont révélées quand une règle spéciale de rencontre le demande. Certains boss donnent un butin de monstre (Monster Loot) spécial une fois vaincus ; une règle spéciale explique alors comment le gagner. Sauf mention contraire, un boss donne le butin de combattant normal ; si vous tirez la carte Monster Loot, tirez-en une autre.")],
    [T('COMMAND (carte)'), 'combattant commandé', 'foe', 58, T("Combattant toujours allié des aventuriers et contrôlé par eux, utilisé seulement quand une règle spéciale, une mécanique d'aventure ou une capacité le demande. Ses règles sont sur sa carte : il n'équipe pas d'objets, n'apprend pas de disciplines et ne gagne pas d'XP. Il utilise les mêmes actions et capacités standard et les mêmes conditions (Condition Tags) que les aventuriers. Un objet qu'il gagne va sur sa carte ; à la fin de la rencontre, les joueurs choisissent quel aventurier le récupère. Plusieurs combattants d'une même carte d'initiative jouent dans l'ordre choisi par les joueurs. Vaincu, il quitte le plateau.")],
    ['CONDUIT', 'conduit', 'foe', 91, T('Carte utilisée par un aventurier avec la discipline Conduit Summoning : il contrôle ce combattant.')],
    ['FRAGILE', 'fragile', 'foe', 91, T('Les PV totaux de cet Esper allié (LOYAL ESPER) sont divisés par deux.')],
    ['GILDED', 'doré', 'foe', 91, T('Le combattant donne toujours sa carte Monster Loot au lieu d\'une carte Combatant Loot.')],
    ['INTELLIGENT', 'combattant intelligent', 'foe', 58, T("Combattant joué par le jeu, avec sa propre carte d'initiative, qui suit les mêmes règles d'actions et de capacités que les aventuriers, mais avec ses propres phases de tour. Ses règles sont sur sa carte : il n'équipe pas d'objets, n'apprend pas de disciplines et ne gagne pas d'XP. Il n'utilise ni SP ni conditions (Condition Tags) : ses étapes d'IA (AI Steps) disent ce qu'il fait. Chaque combattant d'une même carte d'initiative joue un tour séparé, dans l'ordre de ses numéros d'activation (p. 56).")],
    ['LOYAL ESPER', 'Esper allié', 'foe', 91, T('Combattant invoqué par un aventurier avec la discipline Summoning ; cet aventurier le contrôle. Voir p. 75.')],
    ['OPPOSING ESPER', 'Esper adverse', 'foe', 91, T('Combattant invoqué par un invocateur ennemi, ou présent dès la mise en place. Voir p. 76.')],
    ['SWARM', 'essaim', 'foe', 91, T('Quand un combattant SWARM est vaincu, on ne tire pas de butin, sauf si c\'était le dernier de son groupe et que sa carte d\'initiative est retirée : les aventuriers gagnent alors une carte Combatant Loot.')],
    ['TRIVIAL', 'insignifiant', 'foe', 91, T('Vaincu, ce combattant ne donne aucun butin.')],
    ['TYPE (X)', 'type', 'foe', 91, T('Famille thématique du combattant (par exemple SICKLE, BLIGHT). D\'autres capacités y font référence. Voir p. 82.')],

    // ---- Effets (p. 95)
    ['Condemn', 'condamnation · effet négatif', 'eff', 95, T('STATUS : lancer le dé {black}. Sur le {skull}, vous êtes vaincu.')],
    ['Darkness', 'ténèbres · effet négatif', 'eff', 95, T('PASSIVE : −1 aux jets d\'attaque. Vous ne pouvez pas esquiver (DODGE).')],
    ['Disease', 'maladie · effet négatif', 'eff', 95, T('PASSIVE : vous ne pouvez pas avoir d\'effets positifs, ni retirer de jetons Dégâts ou d\'autres jetons d\'effet.')],
    ['Paralyze', 'paralysie · effet négatif', 'eff', 95, T('PASSIVE : terminez votre action ou capacité. Plus d\'actions ni de capacités, sauf passives et de statut ; Push, Pull et Command vous affectent toujours. Défaussez le jeton à la fin de votre prochain tour, puis gagnez IMMUNITY : Paralyze jusqu\'à la fin de la rencontre. Ne bloque pas ce que donnent les règles spéciales de rencontre.')],
    ['Poison', 'poison · effet négatif', 'eff', 95, T('STATUS : vous subissez un dé {purple} de dégâts irréductibles.')],
    ['Wilt', 'flétrissure · effet négatif', 'eff', 95, T('PASSIVE : quand une attaque ou un sort vous inflige des dégâts, vos Résistances sont ignorées. Si vous n\'en avez aucune, l\'attaque ou le sort gagne +2 dégâts irréductibles.')],
    ['Barrier', 'barrière · effet positif', 'eff', 95, T('PASSIVE : +1 Armure.')],
    ['Courage', 'courage · effet positif', 'eff', 95, T('PASSIVE : quand vous faites une attaque (ATK, mêlée ou distance), gagnez un {shield} et un {book}. Défaussez cet effet si vous ratez une attaque.')],
    ['Haste', 'hâte · effet positif', 'eff', 95, T('STATUS : gagnez +1 SP.')],
    ['Nemesis', 'Némésis · effet spécial', 'eff', 95, T('Toutes les attaques et tous les sorts contre la figure marquée gagnent +2 dégâts d\'un type déjà infligé. Un seul jeton Nemesis par figure ; en poser un autre retire l\'ancien.')],
    ['Tether', 'lien · effet spécial', 'eff', 95, T("Chaque fois que vous subissez des dégâts, la figure liée (Tethered) subit autant de dégâts magiques ; chaque fois que vous soignez (HEAL), elle soigne autant. Ces dégâts ou soins ne se propagent pas par un autre lien. Un seul jeton Tether posé à la fois : en poser un autre oblige à retirer l'ancien. Vous ne pouvez pas lier une figure qui vous a déjà liée.")],

    // ---- Jetons de capacité (p. 95)
    ['Dodge', 'jeton esquive', 'tok', 95, T('DISCARD : esquivez (DODGE). Limite 3. Les combattants intelligents les utilisent quand on les attaque.')],
    ['Heal', 'jeton soin', 'tok', 95, T('DISCARD : dépensez 1 SP, une figure dans votre SOI soigne 6. Limite 4.')],
    ['Intervention', 'jeton intervention', 'tok', 95, T('DISCARD : relancez tous les dés que vous venez de lancer. Limite 1.')],
    ['Vow', 'jeton serment', 'tok', 95, T('DISCARD : quand vous infligez des dégâts, infligez +2 dégâts du même type. Limite 5.')],
    ['Summon', 'jeton invocation', 'tok', 95, T('DISCARD : sert à payer d\'autres capacités d\'un invocateur.')],
    ['Energy', 'jeton énergie', 'tok', 95, T('Aucun effet propre : les cartes qui les utilisent disent quand et comment.')],

    // ---- Icônes et valeurs (p. 89)
    ['Combat Dice', 'dés de combat', 'ico', 89, T("Les dés qu'un aventurier ou un combattant lance pour ses actions ou ses capacités.")],
    ['Melee', 'icône mêlée', 'ico', 89, T('L\'objet ne vise que des cibles adjacentes, sauf avec REACH. Une arme de mêlée ne s\'équipe qu\'avec d\'autres armes de mêlée.')],
    ['Ranged', 'icône distance', 'ico', 89, T("L'objet attaque des cibles jusqu'à la portée indiquée sur l'icône. Une arme à distance ne s'équipe qu'avec d'autres armes à distance. Avec deux armes à distance de portées différentes, on n'attaque qu'à la plus petite des deux.")],
    ['Melee/Ranged', 'icône mêlée ou distance', 'ico', 89, T("L'arme peut avoir l'icône mêlée ou distance. Elle s'équipe avec une arme de mêlée ou à distance et prend la portée (y compris ce qui l'augmente, comme REACH) et le type de l'arme avec laquelle elle est associée. Si les deux armes équipées ont cette icône, elles comptent comme des armes de mêlée. Une capacité avec cette icône vaut pour la mêlée et la distance : elle s'utilise avec une arme de l'un ou l'autre type.")],
    ['1-Hand', 'une main', 'ico', 89, T("Un joueur équipe au plus 2 mains d'armes. L'arme prend une main et peut aller avec une autre arme à une main. Elle peut recevoir 1 amélioration d'objet (Item Upgrade). Une arme de mêlée ne va jamais avec une arme à distance.")],
    ['2-Hand', 'deux mains', 'ico', 89, T("L'arme prend les deux mains et ne va avec aucune autre arme. Elle peut recevoir 2 améliorations d'objet. Si un aventurier a une combinaison d'armes illégale, il termine aussitôt l'action ou la capacité en cours, puis défausse des armes ou les range dans son sac (Pack) jusqu'à ce que la combinaison soit légale.")],
    ['Health (HP)', 'points de vie', 'ico', 89, T('Dégâts qu\'une figure peut subir avant d\'être vaincue.')],
    ['Defense', 'Défense', 'ico', 89, T('Difficulté à toucher la figure quand on l\'attaque.')],
    ['Armor', 'Armure', 'ico', 89, T("Dégâts physiques retirés chaque fois que la figure subit des dégâts, quelle qu'en soit la source ; c'est aussi l'étape « soustraire l'armure » d'une attaque (p. 41). Objets, disciplines et effets donnent de l'Armure. L'Armure totale = valeur de base de la carte d'aventurier (souvent 0) + effets et objets équipés qui en donnent.")],
    ['Movement', 'Mouvement', 'ico', 89, T('Points de mouvement reçus lors d\'une action de mouvement.')],
    ['Presence · Lore · Agility · Perception · Strength', 'compétences', 'ico', 89, T('Présence (se faire remarquer), Savoir (connaissances), Agilité (réflexes, athlétisme), Perception (attention à l\'entourage), Force physique (muscle).')],
    ['Scaling (*)', 'valeur variable', 'ico', 89, T('Une étoile à la place d\'un nombre, d\'une icône ou d\'un dé : le combattant prend la valeur de la carte d\'un aventurier. Voir p. 72.')],

    // ---- Extension The Cave Sickle Queen (Bounty Book BE1 : p. 8, 9, 43)
    ['ALTERNATE (X)', 'variante (X)', 'foe', 8, T("Combattant assez fort pour remplacer plusieurs combattants de base. Il n'entre dans les apparitions possibles (Possible Spawns) que si l'on doit faire apparaître au moins X combattants de base ; il en remplace alors X. Exemple : pour 3 Cave Sickles, un Cave Sickle Defender (ALTERNATE 2) en remplace 2, puis on tire pour le dernier. Au premier passage du Bounty, on ignore ALTERNATE et VARIATION."), 'csq'],
    [T('ALTERNATE et VARIATION organiques'), 'variante de règle', 'foe', 9, T("Variante facultative : au lieu de mélanger les cartes ALTERNATE et VARIATION avec le combattant de base, lancez 2 dés blancs. 4-7 : VARIATION ; 8-11 : combattant de base ; 12-14 : ALTERNATE. Tirez alors une carte du tag obtenu pour ce combattant. Aussi dans The Pit Boss (p. 7)."), 'csq'],
    ['Latched · LATCH', 'agrippé · jeton (Bounty)', 'tok', 43, T("Une figure qui s'agrippe (LATCH) quitte le plateau et se pose sur sa cible avec un jeton Latched. La cible ne peut plus esquiver (DODGE) et divise par deux le Mouvement imprimé sur sa carte. La figure agrippée occupe la case de sa cible : contre une attaque, sa Défense est la plus haute des deux ; un sort qui la vise vise aussi sa cible (les deux font le test de Conviction). Pour s'en libérer : action de rencontre, test de Force 10, puis posez la figure agrippée à 4 cases au plus comme avec PUSH 4. Le jeton part aussi si la figure agrippée est vaincue, ou avec Refresh ou Restore."), 'csq'],
    ['Sickle Egg', 'œuf de Sickle · jeton (Bounty)', 'tok', 43, T("Compte comme une figure : Défense 8, Conviction 2 dés {purple}, IMMUNITY : EFFECTS. Détruit par une attaque ou un sort qui inflige 4 dégâts ou plus en une action. Ne bouge jamais. Si un combattant de type Sickle est sur le plateau, sa Défense et sa Conviction valent les plus hautes de ces cartes. Les Sickles peuvent partager sa case ; il ne peut alors pas être ciblé. Éclosion : en début de manche, s'il y a moins de 6 Sicklings, lancez le dé {black} ; sur le {skull}, retournez jusqu'à 3 œufs (les plus proches des aventuriers) et faites apparaître les combattants indiqués. Un œuf attaqué mais pas détruit éclot aussi. Ne donne pas de butin."), 'csq'],
    ['Unusual Sickle Egg', 'œuf étrange · jeton (Bounty)', 'tok', 43, T('Jeton de rencontre posé seulement par les diagrammes. Ses règles sont dans les rencontres qui l\'utilisent.'), 'csq'],
    ['Bug Creep', 'grouillement d\'insectes · terrain', 'ter', 43, T("Terrain spécial. Pendant un test de Conviction, les combattants de type Sickle et Insect qui s'y trouvent gagnent +1 en Défense et +1 au jet ; toutes les autres figures ont −1 en Défense et −1 au jet. Remplace tout terrain sauf l'infranchissable. Certains combattants en posent, même hors de ce Bounty."), 'csq'],

    // ---- Extension The Pit Boss (Bounty Book BE2 : p. 7, 48, 49)
    ['Sedate', 'sédation · effet négatif', 'eff', 49, T('PASSIVE : pendant une action de mouvement (MOVE), vous ne gagnez que la moitié de vos points de Mouvement (arrondi au-dessus). Les bonus de Mouvement ajoutés à cette action sont aussi divisés par deux (arrondi au-dessus).'), 'pb'],
    ['CARRY (X)', 'porter', 'tag', 49, T("Pendant un MOVE, la figure peut téléporter (WARP) sur sa carte jusqu'à X alliés adjacents. À la fin du mouvement, ils sont posés sur des cases libres adjacentes. Si la figure est vaincue en les portant, ou si un allié ne peut pas être posé, cet allié est vaincu."), 'pb'],
    ['MIMICRY', 'mimétisme', 'foe', 49, T("Menace cachée, qui apparaît par le texte caché d'un jeton de butin ou une règle spéciale de rencontre. Vaincue, elle donne un objet Wandering au hasard (sinon 2 consommables au hasard du niveau de butin de la rencontre) au lieu de la carte Combatant Loot."), 'pb'],
    ['Mimicry Loot', 'butin mimétique · jeton (Bounty)', 'tok', 48, T("Mélangé avec les jetons Random Loot (Unintentional Malum Acte 1). Révélé : remplacez-le par un autre jeton Random Loot, puis faites apparaître un combattant MIMICRY sur une case libre adjacente. Un seul par rencontre."), 'pb'],
    ['Obscuring', 'jeton masquant', 'tok', 48, T("Débris, nuages… On ne trace la ligne de vue que jusque dans sa case, pas à travers. Quitter sa case ne provoque pas d'attaque d'opportunité. Il ne bouge pas, ne subit pas de dégâts, ignore les courants et les capacités qui ne le nomment pas. Il s'ajoute au terrain (case non infranchissable). Un jeton du même type ne peut pas y être posé ; d'un autre type, il remplace l'ancien."), 'pb'],
    ['Miasma', 'miasme · jeton (Bounty)', 'tok', 48, T("Jeton masquant (Obscuring). En plus, on ne trace la SOI que jusque dans sa case, pas à travers. Une figure qui y entre, y finit son tour ou s'y trouve quand on y pose du Miasma subit 1 dégât irréductible, puis fait un test de Lore + Presence 15 : si elle le rate, elle a Sedate."), 'pb'],
    ['Itlum Shard', 'éclat d\'Itlum · jeton (Bounty)', 'tok', 48, T('Jeton de suivi des combattants de type Adlet et des Conduits. Leurs cartes disent quand en gagner et quand les utiliser.'), 'pb'],
    ['Ladder', 'échelle · jeton (Bounty)', 'tok', 48, T("Permet de changer d'élévation pendant une action de mouvement : si l'échelle est sur la case de départ ou d'arrivée, dépensez autant de points de Mouvement en plus que l'écart d'élévation. Pas avec un mouvement libre. Se pose sur une case qui a une case adjacente d'élévation différente ; ne bloque pas la ligne de vue et partage la case. Retirée si le terrain lui inflige des dégâts."), 'pb'],
    ['AUGMENTED TERRAIN', 'terrain augmenté', 'ter', 7, T("Jeton de terrain suivi d'un type entre parenthèses, par exemple Miasma Geyser (Obstructing Terrain) : il fonctionne comme ce type, avec des règles en plus. Une figure qui ignore ce terrain n'ignore que les règles en plus, pas le type entre parenthèses."), 'pb'],
    ['Itlum Deposit', 'gisement d\'Itlum · terrain', 'ter', 49, T("Terrain infranchissable. Chaque fois qu'un Adlet le mine (MINE), lancez le dé {black} : sur le {skull}, le gisement est vide et un Miasma Geyser apparaît à côté de l'Adlet. S'il y a déjà 4 geysers, le gisement explose : il devient infranchissable et les figures adjacentes subissent un dé blanc de dégâts irréductibles."), 'pb'],
    ['Miasma Geyser', 'geyser de miasme · terrain', 'ter', 49, T("Terrain infranchissable. Posé ouvert : il met du Miasma sur toutes les cases adjacentes, puis 1 de plus à chaque fin de manche. Action de rencontre : test de Force 10 adjacent pour le fermer ; en cas d'échec, les figures adjacentes subissent un dé blanc de dégâts irréductibles et ont Sedate. Fermé, il retire le Miasma adjacent, puis le reste au début de la manche suivante, et devient un simple terrain infranchissable. Limite 4."), 'pb'],
    // ---- Terrains et règles du livre de base, puis mots-clés des extensions (Hungry Tide, Shadow Harbinger).
    ["Normal Terrain", "terrain normal", "ter", 21, T("Aucun effet spécial. Tous les autres types de terrain peuvent le remplacer.")],
    ["Hindering Terrain", "terrain gênant", "ter", 21, T("Les attaques faites à travers ou vers ce terrain ont −1 au jet d'attaque (une seule fois, mais cumulable avec le −1 des cases occupées par des alliés). Quitter une case Hindering coûte 2 points de Mouvement.")],
    ["Water Terrain", "terrain d'eau", "ter", 21, T("Une figure dans l'eau ne peut pas esquiver (DODGE). Quitter une case d'eau coûte 2 points de Mouvement. Les jetons Water posés par une capacité n'ont pas de courant (Current).")],
    ["Muck Terrain", "boue", "ter", 21, T("Une figure dans la boue dépense 1 SP de plus pour chaque action ou capacité qui coûte au moins 1 SP.")],
    ["Obstructing Terrain", "terrain bloquant", "ter", 21, T("On ne peut ni traverser ni entrer dans une case Obstructing, et la ligne de vue ne passe pas au travers. Seules les capacités qui le disent (par exemple UNSTOPPABLE) le contournent.")],
    ["Dangerous Terrain", "terrain mortel", "ter", 21, T("Une figure qui finit son tour ou son mouvement dans une case Dangerous, ou qui la quitte, est vaincue (Defeated). Les jetons déplacés dedans sont défaussés.")],
    ["Special Terrain", "terrain spécial", "ter", 21, T("Ses effets dépendent de la rencontre : ils sont donnés dans les règles spéciales de la rencontre (Special Encounter Rules).")],
    ["UNIQUE", "unique", "tag", 27, T("Version unique d'un objet, avec sa propre histoire. Elle ne s'obtient qu'en récompense (Unique Loot) et quitte l'aventure une fois vendue.")],
    ["Conviction Upgrade · Casting Upgrade", "amélioration de Conviction · d'incantation", "tag", 33, T("Remplacent les dés de ces jets : au plus 2 améliorations du test de Conviction (2 dés {purple} par défaut) et 1 du jet d'incantation (1 dé {purple} par défaut). On garde les meilleures.")],
    ["Break Attack", "attaque de rupture", "cond", 42, T("Une figure qui quitte une case adjacente à un adversaire provoque une Break Attack : une attaque gratuite (0 SP) contre elle, qui n'arrête pas son mouvement. Une figure ne fait qu'une Break Attack par tour.")],
    ["RE-EQUIP", "rééquiper", "cond", 46, T("Action à 1 SP : équiper des objets du sac (Pack) ou y en ranger, et prendre des objets ou des compagnons à un aventurier adjacent (jamais en donner). Autant de changements qu'on veut pour 1 SP.")],
    ["Spell-Like Ability", "capacité semblable à un sort", "tag", 53, T("Toute capacité avec FORCE (X). Chaque cible fait un test de Conviction contre la Force et subit l'effet si elle échoue. Ce n'est pas une action et on ne peut pas l'EMPOWER.")],
    ["Jump Check", "test de saut", "tag", 68, T("Sauter par-dessus des cases : test d'Agility 10, +2 de difficulté par case après la première. En cas d'échec (sauf si un allié vous rattrape par un test de Perception), la figure tombe sur la première case survolée et s'arrête ; si c'est un terrain Dangerous, elle est vaincue.")],
    ["Underwater Terrain", "terrain sous-marin", "ter", 5, T("Eau profonde, en plus des effets du Water Terrain. Un aventurier qui y finit son tour dépense 1 SP ou subit 5 dégâts irréductibles ; avec une armure équipée, 1 SP de plus pour attaquer, se déplacer, faire une Encounter Action ou rééquiper. Les figures y ont −2 de portée (RANGE, minimum 1), −1 aux jets d'attaque et ne peuvent pas lancer (THROW)."), "ht"],
    ["Underwater Weapons", "armes sous-marines", "tag", 5, T("Trident, Hand Crossbow, Crossbow, Harpoon et arcs (Bows) : sous l'eau, pas de SP en plus pour attaquer, pas de perte de portée, pas de −1 aux jets d'attaque, et THROW possible."), "ht"],
    ["SWIMSUIT", "maillot de bain", "tag", 5, T("Avec un objet SWIMSUIT équipé, l'aventurier ne paie pas le SP en plus (dû à l'armure) pour se déplacer, faire une Encounter Action ou rééquiper en terrain sous-marin."), "ht"],
    ["BRIGHT", "lumineux", "tag", 5, T("Sous l'eau, un aventurier IMMUNITY à Darkness ou avec un objet BRIGHT équipé n'a pas le −1 aux jets d'attaque. Idem pour un aventurier qui attaque une cible dans la SOI d'un allié qui porte un objet BRIGHT."), "ht"],
    ["MINION", "sbire", "foe", 74, T("Pas de valeur de PV : le combattant est vaincu s'il subit 4 dégâts ou plus d'une seule attaque, d'un sort ou d'une capacité ; il ignore tous les dégâts de 3 ou moins."), "ht"],
    ["SWALLOWED", "avalé", "cond", 74, T("La figure avalée est WARP sur la carte du combattant qui l'a avalée, subit un dé {purple} de dégâts irréductibles au début de son tour et ne peut que tenter de s'échapper (Encounter Action : Agility 12 ou Strength 12). Si elle réussit, l'avaleur subit un dé {purple} de dégâts irréductibles et elle est WARP à côté de lui."), "ht"],
    ["Burn", "brûlure", "eff", 74, T("STATUS : la figure subit 3 dégâts irréductibles. Entrer, finir son tour ou être dans un Water Terrain retire Burn ; une figure dans l'eau ne peut pas l'avoir. Burn et Frozen s'annulent."), "ht"],
    ["Bleed", "saignement", "eff", 74, T("PASSIVE : avant chaque action ou capacité standard, la figure subit 1 dégât irréductible. Pendant sa phase de statut, un aventurier peut dépenser 1 SP pour défausser Bleed. Un combattant INTELLIGENT agit même si Bleed l'achève."), "ht"],
    ["Unaware", "inattentif · jeton", "tok", 91, T("Un combattant avec ce jeton passe son tour (ni action ni capacité). On le retire quand il est ciblé par une capacité, un sort ou une attaque, quand il subit des dégâts, ou s'il commence son tour avec une ligne de vue sur un adversaire."), "sh"],
    ["Smoldering Gas", "gaz fumant · jeton", "tok", 91, T("Jeton Obscuring dangereux : une figure qui y entre, y finit son tour ou s'y trouve subit 1 dégât irréductible et l'effet Choked."), "sh"],
    ["Mounted Weapon", "arme montée · jeton", "tok", 90, T("Un aventurier sur le jeton ou à côté, avec ligne de vue, dépense 1 SP pour tirer s'il est chargé (profil dans les règles spéciales de la rencontre). Après le tir, jeton Used = déchargé ; recharger coûte 1 SP. Détruit s'il subit des dégâts ; saboté avec Lore ou Perception 12."), "sh"],
    ["HP and Attribute tokens", "jetons PV et attributs", "tok", 5, T("Posés sur la carte d'un combattant : +X HP augmente ses PV maximum ; +X DEFENSE, MOVEMENT ou ARMOR s'ajoute à la valeur imprimée."), "sh"],
    // ---- Tags d'objets sans définition dans les livres : résumés d'après les cartes qui les portent ou y renvoient.
    ["POTION", "potion", 'tag', 0, T("Tag de consommable (potions, élixirs). Pas de règle propre : Hedonist's Potion Bag accepte 3 objets de plus dans le sac s'ils ont le tag POTION, ALCOHOL, DRUG ou TOBACCO."), 'cartes'],
    ["ALCOHOL", "alcool", 'tag', 0, T("Tag de consommable (M.F. Fortitude, Capital's Curative Cordial…). Pas de règle propre : compte pour Hedonist's Potion Bag (3 places de plus dans le sac)."), 'cartes'],
    ["DRUG", "drogue", 'tag', 0, T("Tag de consommable (Pep Em' Up Pops, applicateurs de Sickle…). Pas de règle propre : compte pour Hedonist's Potion Bag (3 places de plus dans le sac)."), 'cartes'],
    ["TOBACCO", "tabac", 'tag', 0, T("Tag de consommable (Puff Brand Classy Tobacky). Pas de règle propre : compte pour Hedonist's Potion Bag (3 places de plus dans le sac)."), 'cartes'],
    ["FOOD", "nourriture", 'tag', 0, T("Tag de consommable (Best Rice Balls in Elenia, Lustful Apple). Aucune carte n'y renvoie pour l'instant."), 'cartes'],
    ["SYRINGE", "seringue", 'tag', 0, T("Tag des applicateurs de Sickle (The Cave Sickle Queen), qui sont aussi DRUG. Pas de règle propre."), 'cartes'],
    ["EXPLOSIVE", "explosif", 'tag', 0, T("Tag des consommables qu'on lance ou qui explosent (Magic Frag, Dynamite, Miasma Bomb, Stone Mines, Tossable Bug Bomb). Pas de règle propre : l'effet est sur la carte."), 'cartes'],
    ["CLOTH", "tissu", 'tag', 0, T("Armure en tissu (Occult Shirt, Hoodie of Deflection, Marbas Threads…). Adornments of the Dark Divine et Cape of the Undying donnent +1 Armure si l'armure équipée a ce tag (compté par le calculateur)."), 'cartes'],
    ["QUIVER", "carquois", 'tag', 0, T("Quiver et Minimalist Quiver : on n'équipe qu'un objet QUIVER. Il permet d'équiper une ARROW sans prendre d'emplacement de relique et porte la limite d'ARROW équipées à 2 (la même relique deux fois possible)."), 'cartes'],
    ["ARROW · ARROWS", "flèches", 'tag', 0, T("Reliques de flèches (tags AMMO et ARROWS). On n'équipe qu'un objet ARROW, 2 avec un QUIVER. Crossbow et Privateer Crossbow épuisent une ARROW équipée pour se redresser."), 'cartes'],
    ["HARNESS", "harnais", 'tag', 0, T("Companion Harness (The Pit Boss) : on n'équipe qu'un objet HARNESS."), 'cartes'],
    ["BAG", "sac", 'tag', 0, T("Sacs qui agrandissent le Pack : Hedonist's Potion Bag (+3 places pour POTION, ALCOHOL, DRUG, TOBACCO) et Ye Olde Bag of Holding (+3 places ; les consommables du sac comptent comme équipés ; ne se range pas dans le sac)."), 'cartes'],
    ["INSTRUMENT", "instrument", 'tag', 0, T("Flûtes de Lupercalia. Leur côté relique a « COMBO : INSTRUMENT » : l'effet PER ENCOUNTER demande un autre objet INSTRUMENT équipé."), 'cartes'],
    ["TATTOO", "tatouage", 'tag', 0, T("Tag de Runes of the Dark Divine (relique WANDERING). Pas de règle propre."), 'cartes'],
    ["NON-BOSS", "non-boss", 'tag', 0, T("Figure ou adversaire sans le tag BOSS (p. 91). Les cartes s'en servent pour exclure les boss d'un effet (Casualty Engine, Dream Catcher, Earth Loa Crystal, Stone Mines…)."), 'cartes']
  ];

  // Livres des extensions (Bounty Books, Adventure Books) : la page renvoie à ce livre, pas au livre de règles.
  const SRC = { csq: 'The Cave Sickle Queen', pb: 'The Pit Boss', ht: 'Hungry Tide', sh: 'Shadow Harbinger', cartes: T("d'après les cartes") };
  const ENTRIES = RAW.map(([k, fr, cat, p, txt, src], i) => (src ? { id: 'g' + i, k, fr, cat, p, txt, src } : { id: 'g' + i, k, fr, cat, p, txt }));

  // Retire accents et casse pour chercher « resistance » comme « Résistance ».
  const norm = (s) => String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();

  // Filtre par catégorie ('all' ou une clé de CATS) et par texte. Les mots-clés qui commencent
  // par la recherche passent devant, puis ceux qui la contiennent, puis les définitions.
  const sk = (e) => norm(e.k).replace(/^\+\(x\)\s*/, '');
  function filter(list, q, cat) {
    const n = norm(q).trim();
    const pool = list.filter((e) => !cat || cat === 'all' || e.cat === cat);
    if (!n) return pool.slice().sort((a, b) => sk(a).localeCompare(sk(b)));
    const rank = (e) => {
      const k = sk(e), f = norm(e.fr);
      if (k.startsWith(n) || f.startsWith(n)) return 0;
      if (k.includes(n) || f.includes(n)) return 1;
      if (norm(e.txt).includes(n) || (e.src && norm(SRC[e.src]).includes(n))) return 2;
      return -1;
    };
    return pool.map((e) => [rank(e), e]).filter(([r]) => r >= 0).sort((a, b) => a[0] - b[0] || sk(a[1]).localeCompare(sk(b[1]))).map(([, e]) => e);
  }

  // Mots-clés à reconnaître dans le texte de l'application (gras + définition au survol).
  // « +(X) ARMOR PIERCING » → ARMOR PIERCING ; « PUSH (X) » → PUSH ; « A · B » → A et B. Casse exacte, mot entier,
  // pluriel en s accepté (HEALS, ATKS). Le premier mot-clé du glossaire qui donne un terme le garde.
  function termsOf(k) {
    return String(k).split(/ · |, /).map((s) => s.replace(/^\+\(X\)\s*/, '').replace(/\s*:\s*\(.*$/, '').replace(/\s*\([^)]*\)/g, '').replace(/ \+ .*$/, '').replace(/ X$/, '').trim())
      .filter((s) => s.length >= 2 && !/\b(et|de|des|du)\b/.test(s));
  }
  function matcher(entries) {
    const by = new Map();
    for (const e of entries) for (const t of termsOf(e.k)) if (!by.has(t)) by.set(t, e);
    const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\  const api = { CATS, SRC, ENTRIES, filter, norm };');
    const alt = [...by.keys()].sort((a, b) => b.length - a.length).map(esc).join('|');
    return { by, re: new RegExp('(?<![A-Za-z0-9\\-])(' + alt + ')(?:s|S)?(?![A-Za-z0-9\\-])', 'g') };
  }
  function findTerms(s, m) {
    const out = []; m.re.lastIndex = 0; let x;
    while ((x = m.re.exec(s))) out.push({ i: x.index, j: x.index + x[0].length, e: m.by.get(x[1]) });
    return out;
  }

  const api = { CATS, SRC, ENTRIES, filter, norm, termsOf, matcher, findTerms };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.MiddaraGloss = api;
})(typeof self !== 'undefined' ? self : this);
