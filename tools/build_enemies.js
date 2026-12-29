// Génère enemies.js depuis tools/ennemis.txt (une ligne par carte ennemi).
// Format : id | loot | name | subtitle | role | type | hp | def | mov | armor | dice | conv | cast | resist | immune | keywords | bar | notes
// Dés : w blanc, p violet, t sarcelle, g vert, b bleu, o orange, r rouge, k noir, y gris, f Fire, j jaune, s Sky, n marron (dés des Actes 2 et 3), * étoile (valeur de l'invocateur).
// Passifs : tools/ennemis_passifs.json (même dossier que le relevé), produit par tools/passifs.py.
// Usage : node tools/build_enemies.js tools/ennemis.txt enemies.js
const fs = require('fs');
const [src, out] = process.argv.slice(2);
const F = ['id', 'loot', 'name', 'sub', 'role', 'type', 'hp', 'def', 'mov', 'armor', 'dice', 'conv', 'cast', 'resist', 'immune', 'kw', 'bar', 'notes'];
// Passifs (nom, description) extraits des PDF par tools/passifs.py.
const path = require('path');
const PJ = path.join(path.dirname(src), 'ennemis_passifs.json');
const PASS = fs.existsSync(PJ) ? JSON.parse(fs.readFileSync(PJ, 'utf8')) : {};
// The Pit Boss : relevé à la main (tools/pit_boss.py).
const PB = path.join(path.dirname(src), 'ennemis_passifs_pb.json');
if (fs.existsSync(PB)) Object.assign(PASS, JSON.parse(fs.readFileSync(PB, 'utf8')));
const val = (v) => (/^\d+$/.test(v) ? +v : v);
const rows = fs.readFileSync(src, 'utf8').split(/\r?\n/).filter((l) => l.trim() && !l.startsWith('#')).map((l, n) => {
  const p = l.split('|').map((s) => s.trim());
  if (p.length !== F.length) throw new Error('ligne ' + (n + 1) + ' : ' + p.length + ' champs au lieu de ' + F.length + ' : ' + l);
  const o = Object.fromEntries(F.map((k, i) => [k, p[i]]));
  for (const k of ['hp', 'def', 'mov', 'armor']) o[k] = val(o[k]);
  if (!/^[wptgbokryfjsn*]*$/.test(o.dice) || !/^[wptgbokryfjsn*]*$/.test(o.conv)) throw new Error(o.id + ' : dés inconnus');
  o.cat = o.id.slice(0, 2);
  o.img = 'enemies/' + o.id + '.jpg';
  // The Pit Boss : 43 cartes 5x6 en planches de 8 (enemies/x-pb<n>.jpg#<rang>-<nombre>), puis 4 cartes 10x6 en images.
  const k = o.cat === 'pb' ? +o.id.slice(3) - 1 : 99;
  if (k < 43) o.img = 'enemies/x-pb' + (Math.floor(k / 8) + 1) + '.jpg#' + (k % 8) + '-' + Math.min(8, 43 - (k - (k % 8)));
  else if (k < 99) o.xl = 1;
  o.pass = PASS[o.id] || [];
  return o;
});
fs.writeFileSync(out, '// Généré par tools/build_enemies.js depuis tools/ennemis.txt : ne pas modifier à la main.\n'
  + '// Cartes ennemis du print and play V1.2 (Large Cards) et de The Pit Boss, une catégorie par fichier.\n'
  + 'var MIDDARA_ENEMIES = ' + JSON.stringify(rows, null, 0).replace(/\},\{/g, '},\n{') + ';\n'
  + 'if (typeof module !== \'undefined\' && module.exports) module.exports = MIDDARA_ENEMIES;\n');
console.log(rows.length + ' cartes écrites dans ' + out);
