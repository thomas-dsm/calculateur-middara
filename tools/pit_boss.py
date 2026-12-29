# Cartes ennemis de la bounty The Pit Boss : lignes de tools/ennemis.txt, passifs et images.
# Les PDF 5x6 n'ont pas de couche de texte : relevé fait à l'oeil sur chaque image.
# L'artifact en ligne refuse plus de 512 fichiers : les 43 cartes 5x6 sont en planches de 8 (enemies/x-pb<n>.jpg,
# cartes de 900 x 756) ; les 4 cartes 10x6 (portrait) sont des images à part.
# Usage : py tools/pit_boss.py   puis   node tools/build_enemies.js tools/ennemis.txt enemies.js
import io, json, re, sys
import pymupdf
from PIL import Image
sys.stdout.reconfigure(encoding='utf-8')
APP = 'E:/ClaudeProjet/calculateur-middara/calculateur-middara/'
PDF = 'E:/ClaudeProjet/calculateur-middara/Middara/Bounty Beta Test Print and Play/The Pit Boss/'
IGN = 'ignores the **LOS** effects of Obscuring tokens and the added effects of Miasma tokens'
rows = []  # (page, loot, nom, sous-titre, rôle, type, pv, déf, mvt, arm, dés, conv, cast, rés, immunité, mots-clés, barre, notes, passifs)
def add(*a): rows.append(a)

def loa(pg, loot, hp, df, dice, conv, bar):
    add(pg, loot, 'Earth Loa', 'ITLUM RICH', 'INTELLIGENT', 'LOA VARIATION', hp, df, 4, 5, dice, conv, '-', '', 'DARKNESS, SEDATE', 'HULKING', bar, 'Figurines 1-2',
        [['Imposing', 'The Earth Loa has **HULKING**.'], ['Itlum Animate', 'The Earth Loa has **IMMUNITY: DARKNESS** and **SEDATE** and ' + IGN + '. When the Earth Loa is Defeated roll the **BLACK** [k], if the result is a skull, all adjacent figures are Dealt a **WHITE** [w] of **IRREDUCIBLE DMG**.']])
def sickle(pg, loot, fig, hp, df, dice, conv, bar, force, h):
    add(pg, loot, 'Cave Sickle', 'ITLUM INFUSED', 'INTELLIGENT', 'SICKLE VARIATION SWARM', hp, df, 6, 0, dice, conv, '-', '', 'POISON, SEDATE', '', bar,
        f"Figurines {fig}. Hive Mind, selon le nombre d'autres Cave Sickles dans la SOI : 1 → [{h[0]}] ; 2 → [{h[1]}] ; 3 → [{h[2]}] et +1 Défense ; 4 → [{h[3]}] et +2 Défense. Sans voisin : [{dice}]",
        [['Sickle Anatomy', 'The Cave Sickle has **IMMUNITY: POISON** and movement point cost is not increased by Terrain or allies.'],
         ['Hive Mind', "The Cave Sickle's Combat Dice and Defense change depending on how many other Cave Sickles are within **SOI**."],
         ['Feasted on Itlum', f'The Cave Sickle has **IMMUNITY: SEDATE** and when the Cave Sickle is Defeated roll the **BLACK** [k], if the result is a skull, all adjacent opponents are Inflicted with Sedate **FORCE {force}**.']])
def miasmic(n): return ['Miasmic Evolution', f'The {n} has **ELUSIVE**, **IMMUNITY: DARKNESS**, **POISON** and **SEDATE**, and ' + IGN + '.']
IMM = 'DARKNESS, POISON, SEDATE'
ADJ = 'NIMBLE et EMPOWER seulement si un autre allié de type Adlet est dans sa SOI'
def drudge(pg, loot, fig, hp, df, dice, conv, bar):
    add(pg, loot, 'Adlet Drudge', '', 'INTELLIGENT', 'ADLET SWARM', hp, df, 8, 0, dice, conv, '-', '', IMM, 'ELUSIVE, NIMBLE (cond), EMPOWER (cond)', bar, f'Figurines {fig}. {ADJ}',
        [miasmic('Adlet Drudge'), ['Collective Toil', 'When the Adlet Drudge is Spawned it Gains **1** Itlum Shard token (Limit **3**). If another Adlet Type ally is within **SOI** the Adlet Drudge Gains **NIMBLE** and **EMPOWER**.']])
def overseer(pg, loot, hp, df, dice, conv, force):
    add(pg, loot, 'Adlet Overseer', '', 'INTELLIGENT', 'ADLET ALTERNATE 2', hp, df, 6, 3, dice, conv, '-', '', IMM, 'ELUSIVE, COUNTER', f'K+S +2 PHYSICAL DMG ; B FU: Inflict Wilt, FORCE {force}',
        "Figurines 1-2. Gagne Courage si un autre allié de type Adlet est dans sa SOI (effet à cocher)",
        [miasmic('Adlet Overseer'), ['Toil Bound', 'The first attack each round the Adlet Overseer can **COUNTER** at will with a ranged **6 ATK** and while another Adlet Type ally is within **SOI** the Adlet Overseer Gains Courage. Adlet Drudges within **SOI** Gain **1** additional Itlum Shard token when Gaining Itlum Shard tokens and their Limit increases to **5**.']])
MAGARM = "Son Armure réduit aussi les dégâts magiques (non compté dans le calcul)"
def priest(pg, loot, fig, hp, df, dice, conv, cast, extra=''):
    add(pg, loot, 'Adlet Priest', '', 'INTELLIGENT', 'ADLET ALTERNATE 2 SWARM', hp, df, 6, 2, dice, conv, cast, '', IMM, 'ELUSIVE, SOI 6', '', f'Figurines {fig}. {MAGARM}{extra}',
        [miasmic('Adlet Priest'), ['Preservation Presage', 'The Adlet Priest has an **SOI** of **6**, and at the start of their Activation the Adlet Priest Gains **2** Itlum Shard tokens (Limit **3**). The Armor value for Adlet Priests and Adlet Type allies in their **SOI** reduces **MAGIC DMG** in addition to **PHYSICAL DMG**. When the last Adlet Priest on this card is Defeated, the nearest closed Miasma Geyser is opened.']])
def sage(pg, loot, fig, hp, df, dice, conv, cast, die, dc, force):
    add(pg, loot, 'Adlet Priest', 'COMBUSTION SAGE', 'INTELLIGENT', 'ADLET ALTERNATE 2 VARIATION SWARM', hp, df, 6, 2, dice, conv, cast, '', IMM, 'ELUSIVE, SOI 6, PROTECTION (cond)', '', f'Figurines {fig}. PROTECTION seulement si un autre allié de type Adlet est dans sa SOI',
        [miasmic('Adlet Priest'), ['Combustion Charm', f'The Adlet Priest has an **SOI** of **6**, and while another Adlet Type ally is within **SOI**, the Adlet Priest Gains **PROTECTION**. When the last Adlet Priest on this card is Defeated, all adjacent opponents Inflicted with Sedate are Dealt **2 {die}** [{dc}] of **MAGIC DMG**, **FORCE {force}**, and Adlet Type allies in a space with a Miasma token, or adjacent to an Itlum Deposit, roll a **WHITE** [w] and **HEAL X** where **X** equals the number rolled.']])
SHK = 'Résistance magique tant que {0} est sur sa carte'
def bear(pg, loot, hp, df, dice, conv, cast, burst):
    add(pg, loot, 'Lure Bear', '', 'INTELLIGENT', 'MIMICRY SQUEEZE', hp, df, 4, 6, dice, conv, cast, 'MAGIC (cond)', 'DARKNESS, SEDATE', 'HULKING, COLOSSAL', f'K+S +2 PHYSICAL DMG ; B +{burst} PHYSICAL DMG', 'Figurine 1. ' + SHK.format('Whimsie'),
        [['Miasma Incarnate', 'The Lure Bear has **HULKING**, **COLOSSAL** and **IMMUNITY: DARKNESS** and **SEDATE** and ' + IGN + '. If the Lure Bear is Defeated, any Item Cards on this card are returned to the Adventurer who placed them.'],
         ['Whimsie Tether', 'When the Whimsie is dealt Damage, redistribute it to the Lure Bear. When the Whimsie would **HEAL** or receive an Effect token, the Lure Bear **HEALS** or receives that Effect token instead. The Lure Bear and the Whimsie can draw **LOS** and **SOI** from the spaces either figure occupies.']])
TETH = 'Pas de PV : ses dégâts vont à {0}'
def whimsie(pg, loot, df, dice, conv, cast, heal):
    add(pg, loot, 'Whimsie', '', 'INTELLIGENT', 'TRIVIAL MIMICRY', '-', df, 6, 0, dice, conv, cast, 'PHYSICAL+MAGIC', 'DARKNESS, SEDATE', '', f'K +1 MAGIC DMG ; B FU: HEAL {heal}', 'Figurine 1. ' + TETH.format('Lure Bear'),
        [['Cute Tethered Bunny Thing', 'The Whimsie has **RESISTANCE: PHYSICAL DMG** and **MAGIC DMG**, **IMMUNITY: DARKNESS** and **SEDATE**, and ' + IGN + '. The Lure Bear and Whimsie can draw **LOS** and **SOI** from the spaces either figure occupies. If the Lure Bear is Defeated, the Whimsie is also Defeated.'],
         ['Shackled', "When the Whimsie is Spawned, place its figure on this card. While it is on this card, the Whimsie is untargetable, won't Activate and the Lure Bear Gains **RESISTANCE: MAGIC DMG**. If the Whimsie isn't on this card and hasn't Activated this round, Activate the Whimsie after the Lure Bear."]])
P = 'PHYSICAL DMG'
loa(0, 'Mundane', 20, 8, 'ww', 'ww', f'S +1 {P} ; B +1 {P}')
loa(2, 'Common', 30, 10, 'tt', 'wt', f'S +1 {P} ; B +1 {P}')
H1, H2, H3 = ('wp', 'ww', 'wwk', 'wok'), ('to', 'tt', 'ttk', 'trk'), ('gr', 'gg', 'ggk', 'gyk')
sickle(4, 'Mundane', '1-3', 6, 8, 'pp', 'wp', f'S +1 {P}', 9, H1)
sickle(6, 'Mundane', '4-6', 6, 8, 'pp', 'wp', f'S +1 {P}', 9, H1)
sickle(8, 'Common', '1-3', 12, 10, 'oo', 'wo', f'S +1 {P} ; B +1 {P}', 10, H2)
sickle(10, 'Common', '4-6', 12, 10, 'oo', 'wo', f'S +1 {P} ; B +1 {P}', 10, H2)
for pg, loot, fig, hp, df, dice, conv, b in ((14, 'Uncommon', '1-3', 18, 12, 'gg', 'to', 2), (16, 'Uncommon', '4-6', 18, 12, 'gg', 'to', 2), (18, 'Rare', '1-3', 24, 14, 'bb', 'tr', 2),
        (20, 'Rare', '4-6', 24, 14, 'bb', 'tr', 2), (22, 'Epic', '1-3', 30, 16, 'ff', 'gr', 3), (24, 'Epic', '4-6', 30, 16, 'ff', 'gr', 3)):
    drudge(pg, loot, fig, hp, df, dice, conv, f'S +1 {P} ; B +{b} {P}')
CMD = 'Version Command (3 points rouges sur 5)'
add(26, '', 'Adlet Drudge', '', 'COMMAND CONDUIT', 'ADLET', '*', '*', 8, 0, '**', '**', '*', '', IMM, 'ELUSIVE, NIMBLE (cond), EMPOWER (cond)', 'S* K* B*', CMD + '. NIMBLE et EMPOWER seulement si un autre allié est dans sa SOI',
    [['Miasmic Evolution', 'You have **ELUSIVE**, **IMMUNITY: DARKNESS**, **POISON** and **SEDATE**, and ' + IGN.replace('ignores', 'ignore') + '.'], ['Collective Toil', 'You treat Obstructing Terrain as a gridded space for targeting purposes. If another ally is within **SOI** you Gain **NIMBLE** and **EMPOWER**.']])
loa(28, 'Uncommon', 36, 12, 'gg', 'tt', f'S +1 {P} ; B +2 {P}')
loa(30, 'Legendary', 80, 18, 'jj', 'gb', f'S +2 {P} ; B +3 {P}')
overseer(32, 'Uncommon', 35, 14, 'kgr', 'tr', 12); overseer(34, 'Rare', 50, 15, 'kby', 'gr', 13); overseer(36, 'Epic', 65, 17, 'kfs', 'gy', 14)
add(38, '', 'Adlet Overseer', '', 'COMMAND CONDUIT', 'ADLET', '*', '*', 6, 3, '**', '**', '*', '', IMM, 'ELUSIVE, COUNTER', 'S* K* B* ; B FU: Inflict Wilt, FORCE 9 + X', CMD + '. X = votre discipline du plus haut niveau',
    [miasmic('Adlet Overseer'), ['Command the Weak', 'At the start of your turn if another Ally is within **SOI** you Gain Courage. You can mine Itlum Deposits as an Encounter Action; when you do, Gain **1** Itlum Shard token (Limit **4**).']])
priest(40, 'Uncommon', '1-2', 18, 12, 'rr', 'gr', 'g'); priest(42, 'Uncommon', '3-4', 18, 12, 'rr', 'gr', 'g')
priest(44, 'Rare', '1-2', 24, 14, 'yy', 'gy', 'b'); priest(46, 'Rare', '3-4', 24, 14, 'yy', 'gy', 'b')
COQ = '. Défense 6 imprimée sur la carte (peut-être une coquille : 16 sur la version Combustion Sage)'
priest(48, 'Epic', '1-2', 30, 6, 'ss', 'by', 'f', COQ); priest(50, 'Epic', '3-4', 30, 6, 'ss', 'by', 'f', COQ)
add(52, '', 'Adlet Priest', '', 'COMMAND CONDUIT', 'ADLET', '*', '*', 6, 2, '**', '**', '*', '', IMM, 'ELUSIVE, SOI 6, PROTECTION (cond)', 'S* K* B*', CMD + '. PROTECTION seulement si un allié est dans sa SOI',
    [miasmic('Adlet Priest'), ['Arcane Adlet', 'You have an **SOI** of **6**. While an ally is within your **SOI**, you Gain **PROTECTION**. If you are Defeated, all adjacent opponents are Inflicted with Sedate.']])
sickle(54, 'Uncommon', '1-3', 16, 12, 'rr', 'to', f'S +1 {P} ; B +2 {P}', 11, H3)
sickle(56, 'Uncommon', '4-6', 16, 12, 'rr', 'to', f'S +1 {P} ; B +2 {P}', 11, H3)
sage(58, 'Uncommon', '1-2', 18, 12, 'rr', 'gr', 'g', 'GREEN', 'g', 11); sage(60, 'Uncommon', '3-4', 18, 12, 'rr', 'gr', 'g', 'GREEN', 'g', 11)
sage(62, 'Rare', '1-2', 24, 14, 'yy', 'gy', 'b', 'BLUE', 'b', 12); sage(64, 'Rare', '3-4', 24, 14, 'yy', 'gy', 'b', 'BLUE', 'b', 12)
sage(66, 'Epic', '1-2', 30, 16, 'ss', 'by', 'f', 'FIRE', 'f', 13); sage(68, 'Epic', '3-4', 30, 16, 'ss', 'by', 'f', 'FIRE', 'f', 13)
BB = f'K+S +2 {P} ; B +2 {P}'
add(70, 'Uncommon', 'Eizzof', 'THE LURE BEAR', 'INTELLIGENT BOSS', 'AVARICE 1 SQUEEZE', 200, 14, 4, 6, 'kgy', 'gr', 'g', 'MAGIC (cond)', 'DARKNESS, SEDATE', 'HULKING, COLOSSAL', BB, SHK.format('Ozzir'),
    [['Miasma Incarnate', 'Eizzof has **HULKING**, **COLOSSAL** and **IMMUNITY: DARKNESS** and **SEDATE** and ' + IGN + '. While occupying a space with a Miasma token Eizzof Gains **STATUS: HEAL 4**. If Eizzof is Defeated any Item Cards on this card are returned to the Adventurer who placed them.'],
     ['Whimsie Tether', 'When Ozzir is dealt Damage, redistribute it to Eizzof. When Ozzir would **HEAL** or receive an Effect token, Eizzof **HEALS** or receives that Effect token instead. Eizzof and Ozzir can draw **LOS** and **SOI** from the spaces either figure occupies.']])
add(72, 'Uncommon', 'Ozzir', 'THE WHIMSIE', 'INTELLIGENT BOSS', 'TRIVIAL', '-', 14, 6, 0, 'kgy', 'gr', 'g', 'PHYSICAL+MAGIC', 'DARKNESS, MIASMA', '', 'K +1 MAGIC DMG ; B FU: HEAL 4', TETH.format('Eizzof'),
    [['Cute Tethered Bunny Thing', 'Ozzir has **RESISTANCE: PHYSICAL DMG** and **MAGIC DMG**, **IMMUNITY: DARKNESS** and **MIASMA**, and ' + IGN + '. If Eizzof is Defeated, Ozzir is also Defeated. Eizzof and Ozzir can draw **LOS** and **SOI** from the spaces either figure occupies.'],
     ['Shackled', "When Ozzir is Spawned, place its figure on this card. While Ozzir is on this card, Ozzir is untargetable, won't Activate, and Eizzof Gains **RESISTANCE: MAGIC DMG**. If Ozzir isn't on this card and hasn't Activated this turn, Activate Ozzir after Eizzof."]])
add(74, 'Uncommon', 'Eizzof', 'THE UNBOUND LURE BEAR', 'INTELLIGENT BOSS', 'AVARICE 1 SQUEEZE', 150, 14, 4, 6, 'kgy', 'gr', 'g', '', 'DARKNESS, SEDATE', 'HULKING, COLOSSAL', BB, '',
    [['Miasma Rupture', 'Eizzof has **HULKING**, **COLOSSAL** and **IMMUNITY: DARKNESS** and **SEDATE** and ' + IGN + '. When Eizzof **LEAPS**, if an opponent is **DISPLACED** and a shield rolled when dealing Damage, Inflict Paralyze, **FORCE 13**. If Eizzof is Defeated, any Item Cards on this card are returned to the Adventurer who placed them.']])
bear(76, 'Uncommon', 60, 13, 'kgg', 'tg', 'g', 2); whimsie(78, 'Uncommon', 13, 'kgg', 'tg', 'g', 4)
bear(80, 'Rare', 80, 15, 'kbb', 'gg', 'b', 2); whimsie(82, 'Rare', 15, 'kbb', 'gg', 'b', 4)
bear(84, 'Epic', 100, 17, 'kff', 'gb', 'f', 3); whimsie(86, 'Epic', 15, 'kff', 'gb', 'f', 5)
N5 = len(rows)
def abyssal(pg, name, sub, loot, typ, role, hp, df, mov, dice, conv, cast, force, note, extra=''):
    n = name if name.startswith('The ') else 'The ' + name; m = n.replace('The A', 'the A')
    on = 'card' if extra else 'sheet'
    add(pg, loot, name, sub, role, typ, hp, df, mov, 3, dice, conv, cast, '', 'CONDEMN, DARKNESS, SEDATE', 'COLOSSAL, HULKING, RELENTLESS, NIMBLE (cond), EMPOWER (cond)', f'S +2 {P} ; B FU: Inflict Disease, FORCE {force}', note + ADJ,
        [['Miasma Master', f'{n} has **COLOSSAL**, **HULKING**, **RELENTLESS** and **IMMUNITY: CONDEMN**, **DARKNESS**, **SEDATE**, and {IGN}. While another Adlet Type ally is within **SOI**, they both Gain **EMPOWER** and {m} Gains **NIMBLE**. Any other Adlet that starts its turn adjacent to {m} immediately resolves the Huge Bag passive as if they were on this card.{extra}'],
         ['Huge Bag', f"During its turn, if no figure is on this card, the first non-**COLOSSAL** figure {m} moves onto is **WARPED** onto this {on}. Opponents who start their turn on this card must pass a **Perception 12** or **Strength 12** Check to escape the bag and avoid being tossed by {m}. Pass the Check: place the opponent adjacent to {m} and continue their turn as normal. Fail the Check: place the opponent within {m}'s **SOI** adjacent to the most opponents and deal them and all opponents they are adjacent to a **TEAL** [t] of **PHYSICAL DMG**. Then, end their turn. Allies who start their turn on this card are placed within {m}'s **SOI** adjacent to the most opponents. Then, deal the ally and all opponents adjacent to the ally a **TEAL** [t] of **PHYSICAL DMG**. Allies placed in this way aren't dealt Damage and Adlet Type allies Gain an Itlum Shard token."]])
abyssal(2, 'The Pit Boss', 'THE SAVAGE ABYSSAL ADLET', 'Uncommon', 'ADLET', 'INTELLIGENT BOSS', 300, 14, 8, 'gy', 'gg', 'r', 13, '',
        ' All other Adlet Type allies on the board increase their **SOI** by **2**. In addition, all other Adlet Type allies that start their turn adjacent to The Pit Boss, Gain **1** Itlum Shard token.')
for pg, loot, hp, df, dice, conv, cast, force in ((4, 'Uncommon', 60, 13, 'ry', 'gr', 'r', 12), (6, 'Rare', 80, 15, 'ys', 'gy', 'y', 13), (8, 'Epic', 80, 15, 'sn', 'by', 's', 14)):
    abyssal(pg, 'Abyssal Adlet', '', loot, 'ADLET ALTERNATE 3 SQUEEZE', 'INTELLIGENT', hp, df, 6, dice, conv, cast, force, 'Figurine 1. ')

# Relevé
out = [f'pb-{n:02d} | ' + ' | '.join(str(v) for v in r[1:18]) for n, r in enumerate(rows, 1)]
src = APP + 'tools/ennemis.txt'
keep = [l for l in open(src, encoding='utf-8').read().split('\n') if not re.match(r'pb-\d', l)]
while keep and not keep[-1].strip(): keep.pop()
open(src, 'w', encoding='utf-8', newline='\n').write('\n'.join(keep + out) + '\n')
json.dump({f'pb-{n:02d}': r[18] for n, r in enumerate(rows, 1)}, open(APP + 'tools/ennemis_passifs_pb.json', 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
# Images
def ren(p, w): z = w / p.rect.width; return Image.open(io.BytesIO(p.get_pixmap(matrix=pymupdf.Matrix(z, z), colorspace=pymupdf.csRGB).tobytes('png'))).convert('RGB')
d = pymupdf.open(PDF + 'Large Cards/The Pit Boss 5x6 Cards Final.pdf'); W, H = 900, 756
for k in range(0, N5, 8):
    g = rows[k:min(k + 8, N5)]; sheet = Image.new('RGB', (W, H * len(g)))
    for i, r in enumerate(g): sheet.paste(ren(d[r[0]], W).resize((W, H)), (0, H * i))
    sheet.save(APP + f'enemies/x-pb{k // 8 + 1}.jpg', quality=78, optimize=True)
x = pymupdf.open(PDF + 'X-Large Cards/The Pit Boss 10x6 Cards Final.pdf')
for n in range(N5, len(rows)): ren(x[rows[n][0]], W).save(APP + f'enemies/pb-{n + 1:02d}.jpg', quality=80, optimize=True)
print(len(rows), 'cartes, dont', N5, 'en planches')
