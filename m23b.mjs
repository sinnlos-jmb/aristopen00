// Ágora · M2.3b · Manifestaciones y relaciones contextuales
import {ejecutar,informar} from './m23b/migracion.mjs';
try{
  if(process.argv.length>3)throw Error('Indicá una sola opción');
  const modo=process.argv[2]??'--check';
  console.log('Ágora · M2.3b · manifestaciones ·',modo);
  await ejecutar(modo);
}catch(e){informar(e)}
