// Ágora · M2.2c · Normalización de evidencias
import {ejecutar,informar} from './m22c/migracion.mjs';
try{
  if(process.argv.length>3)throw Error('Indicá una sola opción');
  const modo=process.argv[2]??'--check';
  console.log('Ágora · M2.2c · evidencias ·',modo);
  await ejecutar(modo);
}catch(e){informar(e)}
