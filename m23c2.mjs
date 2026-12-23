// Ágora · M2.3c.2 · ψυχή y n17
import {existsSync} from 'node:fs';
const falta=['m23c2/migracion.mjs','m23c/firmas.mjs','src/labo/snapshot.js','m23b/esquema.mjs','m23a/cambios.mjs','m22c/esquema.mjs','m22b/evidencias.mjs','m22a/anclas.mjs'].find(f=>!existsSync(new URL(f,import.meta.url)));
if(typeof (await import('node:module')).registerHooks!=='function'){console.error('Se necesita Node con registerHooks, por ejemplo Node 24 o 26.');process.exitCode=1}
else if(falta){
  console.error('M2.3c.2 DETENIDA · Falta '+falta+'. Extraé m23c2.mjs y la carpeta m23c2 junto a m23c.mjs en la raíz de aristopen. Conservá las migraciones anteriores.');
  process.exitCode=1;
}else{
const {ejecutar,informar}=await import('./m23c2/migracion.mjs');
try{
  if(process.argv.length>3)throw Error('Indicá una sola opción');
  const modo=process.argv[2]??'--check';
  console.log('Ágora · M2.3c.2 · ψυχή y n17 ·',modo);
  await ejecutar(modo);
}catch(e){informar(e)}
}
