// Affiche ce que le calculateur fait d'une discipline.
// Usage : node check.js <id> [chemin/vers/calc.js]
const path = require('path');
const id = process.argv[2];
const calcPath = path.resolve(process.argv[3] || 'calc.js');
const M = require(calcPath);
const d = M.DISCIPLINES.find((x) => x.id === id);
if (!d) {
  const near = M.DISCIPLINES.filter((x) => x.id.includes(id || '') || x.name.toLowerCase().includes((id || '').toLowerCase()));
  console.log('Discipline introuvable : ' + id + (near.length ? '\nProches : ' + near.map((x) => x.id).join(', ') : ''));
  process.exit(1);
}
console.log(d.name + ' (' + d.school + ', niv. ' + d.lvl + ', onglet ' + (d.tab || 'aucun') + ')');
if (d.x) console.log('  EXHAUST : ' + d.x.t);
if (d.spell) console.log('  EXHAUST : lance un sort de Force 6');
if (d.p) console.log('  PASSIF  : ' + d.p.t);
if (d.amt) console.log('  Compteur : ' + d.amt.l + ' (0 à ' + d.amt.max + ', départ ' + (d.amt.def || 0) + ')');
if (!d.tab) { console.log('  Sans effet sur le calcul.'); process.exit(0); }

const keys = ['roll', 'phys', 'shield', 'burst', 'margin4', 'ignoreArmor', 'ignoreDodge', 'killMessenger', 'force', 'conv', 'self'];
const fmt = (m) => keys.filter((k) => m[k]).map((k) => k + '=' + m[k]).join(' ') || '(rien)';
const ctx = { maxDie: 7, castBest: 5 };
const amts = d.amt ? [0, 1, 2].filter((v) => v <= d.amt.max) : [undefined];
for (const on of [false, true]) for (const a of amts) {
  const m = M.disciplineMods([{ id, on, amt: a }], d.tab, ctx);
  let line = (on ? 'activée  ' : 'non activée') + (a === undefined ? '' : ', compteur ' + a) + ' → ' + fmt(m);
  if (m.spell) line += ' | dégâts du sort (Force 13, Conviction 5) : ' + d.spell({ ...ctx, power: 13, conviction: 5, lvl: M.schoolLevels([{ id }]) }, a || 0);
  console.log('  ' + line);
}
console.log('  (niveaux d\'école pris = ceux de cette seule carte ; dé max 7, dé d\'incantation 5)');
