import {readFileSync,lstatSync} from 'node:fs';
import {resolve} from 'node:path';
import {sha,exige as ok} from '../m22a/anclas.mjs';
import {sustituir,simularFuente} from '../m22b/proyeccion.mjs';
export const lf=s=>s.replaceAll('\r\n','\n');
export function archivo(){
 const path=resolve('src/labo/edicion-m1.js');
 ok(lstatSync(path).isFile(),'Falta el módulo de edición');
 const actual=readFileSync(path,'utf8'),nl=actual.includes('\r\n')?'\r\n':'\n';
 const bloque=lf(readFileSync(new URL('arbol.txt',import.meta.url),'utf8')).trimEnd().replaceAll('\n',nl)+nl;
 const marca='  // M2.2b · Las referencias';
 const antes=actual.replace(bloque+marca,marca);
 ok(sha(lf(antes))==='c2272261c56b842160838b7b619c61a4c0d725dcbe2d25d3310c13e59dbbb495','Cambios en src/labo/edicion-m1.js. Se conserva el archivo.');
 const despues=antes.replace(marca,()=>bloque+marca);
 ok(antes!==despues&&(actual===antes||actual===despues),'Archivo de edición no reconocido');
 return {antes,despues,actual,instalado:actual===despues,
   simular:()=>simularFuente(despues),
   instalar:()=>sustituir(path,antes,despues),restaurar:()=>sustituir(path,despues,antes)};
}
