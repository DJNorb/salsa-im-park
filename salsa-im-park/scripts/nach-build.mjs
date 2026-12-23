// 1. Kopiert server/htaccess als .htaccess in den fertigen Website-Ordner.
//    (Die Datei liegt bewusst ohne Punkt im Projekt, damit sie beim Hochladen zu GitHub nicht verloren geht.)
// 2. Entfernt Bilder aus _astro/, die auf keiner Seite vorkommen – z. B. Fotos, die aus einer Galerie
//    gelöscht wurden, deren Datei aber noch im Projektordner liegt. So gehen sie nicht mit online.
import { copyFile, readdir, readFile, unlink } from 'node:fs/promises';
import { join } from 'node:path';
const ziel = process.argv[2] || 'dist';
await copyFile('server/htaccess', `${ziel}/.htaccess`);
console.log(`.htaccess nach ${ziel}/ kopiert.`);

const alle = (await readdir(ziel, { recursive: true, withFileTypes: true })).filter((d) => d.isFile()).map((d) => join(d.parentPath ?? d.path, d.name));
const texte = (await Promise.all(alle.filter((p) => /\.(html|css|js|xml|json)$/i.test(p)).map((p) => readFile(p, 'utf8')))).join('\n');
const ordner = join(ziel, '_astro');
let anzahl = 0;
for (const name of await readdir(ordner)) {
  if (/\.(jpe?g|png|webp|avif|gif)$/i.test(name) && !texte.includes(name)) { await unlink(join(ordner, name)); anzahl++; }
}
console.log(`${anzahl} nicht verwendete Bilder entfernt.`);
