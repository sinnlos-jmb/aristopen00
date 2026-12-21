// Ágora · M2.3a · Anclajes de manifestaciones
import {ejecutar,informar} from './m23a/migracion.mjs';
try{
  if(process.argv.length>3)throw Error('Indicá una sola opción');
  const modo=process.argv[2]??'--check';
  console.log('Ágora · M2.3a · manifestaciones ·',modo);
  await ejecutar(modo);
}catch(e){informar(e)}
