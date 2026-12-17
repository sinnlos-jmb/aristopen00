// Genera una copia del parche verificado en la raíz; no modifica código.
import {readFileSync,writeFileSync,existsSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {execFileSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import path from 'node:path';
const root=process.cwd(),dir=path.dirname(fileURLToPath(import.meta.url));
const expected={
 'public/js/views/labErgonSheetView.js':'8cee2180d82d962397f9037a55579d229a6ee5e2',
 'public/js/lab/ergonComparativeSheet.js':'3b6ab4db648826a1be6d76299cb043ee9a1db1ab',
 'public/js/lab/cytoscapeLoader.js':'79aab95ece224e604e7c7e87737db2a148e7f7a2',
 'public/js/lab/propositionGrammar.js':'daeab48326307004e0348c5681fa038aed6bf59e',
 'public/js/lab/propositionPilot.js':'412c67d95f4b714045297e1844ef35c1250e9dc5',
 'public/js/lab/argumentPilot.js':'bde61bd091ffb7da0f3d8061012ce4f9d4890a94',
 'public/lab/proposiciones-ergon-piloto.json':'02382b9028b988a3b30630e4ab4d6f2136d8bbba',
 'public/lab/articulaciones-ergon-piloto.json':'aaa8e71583a2b6eabcb90addabbbe2d34a612aec',
 'public/lab/ficha-ergon-comparativa.json':'5786d6f386e6c05fdaeb82594786f2045943b368',
 'public/scripts/check-argument-pilot.mjs':'cc48d10e21328f2bd6afb106e987833a706e2538',
 'public/scripts/check-proposition-pilot.mjs':'1731fc883afc3a051420a0625948dacb7f8333a9',
 'public/scripts/check-ergon-comparative-sheet.mjs':'9d8113f16665dca02f3cafc2d40d461d99ab2860'
};
const blob=b=>createHash('sha1').update('blob '+b.length+'\0').update(b).digest('hex');
for(const [file,sha] of Object.entries(expected)){
 const b=readFileSync(path.join(root,file));const normalized=Buffer.from(b.toString('utf8').replace(/\r\n/g,'\n'));
 if(blob(b)!==sha&&blob(normalized)!==sha)throw Error('Versión incompatible: '+file+'; no se ha modificado nada.');
}
for(const file of ['public/js/lab/ergonQueryGraph.js','public/js/lab/ergonCypher.js','public/js/lab/ergonCypherView.js','public/scripts/check-ergon-cypher.mjs'])if(existsSync(path.join(root,file)))throw Error('Archivo nuevo ya existe: '+file);
const filename='agora-cypher-22.7b.4a.patch',origin=path.join(dir,filename),dest=path.join(root,filename),patch=readFileSync(origin);
execFileSync('git',['apply','--check',origin],{cwd:root,stdio:'inherit'});
if(existsSync(dest)&&!readFileSync(dest).equals(patch))throw Error('Ya existe un parche distinto en la raíz: '+filename);
if(!existsSync(dest))writeFileSync(dest,patch,{flag:'wx'});
console.log(`${Object.keys(expected).length} hashes verificados. git apply --check OK. Parche preparado: ${dest}`);
console.log('No se aplicó el parche. Ejecutá git apply '+filename+' cuando quieras instalarlo.');
