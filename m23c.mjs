// Ágora · M2.3c.1 · EN I.7 §27
import {existsSync} from 'node:fs';
const falta=['m23c/migracion.mjs','m23b/esquema.mjs','m23a/cambios.mjs','m22c/esquema.mjs','m22b/evidencias.mjs','m22a/anclas.mjs'].find(f=>!existsSync(new URL(f,import.meta.url)));
if(falta){
  console.error('M2.3c.1 DETENIDA · Falta '+falta+'. Extraé m23c.mjs y la carpeta m23c junto a m23b.mjs en la raíz de aristopen. Conservá las migraciones anteriores.');
  process.exitCode=1;
}else{
const {ejecutar,informar}=await import('./m23c/migracion.mjs');
try{
  if(process.argv.length>3)throw Error('Indicá una sola opción');
  const modo=process.argv[2]??'--check';
  console.log('Ágora · M2.3c.1 · n04 · γίνεται y ἐνέργεια ·',modo);
  await ejecutar(modo);
}catch(e){informar(e)}
}
