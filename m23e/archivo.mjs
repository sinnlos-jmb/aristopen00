import {readFileSync,lstatSync} from 'node:fs';
import {resolve,dirname,join} from 'node:path';
import {pathToFileURL} from 'node:url';
import {sha,exige as ok} from '../m22a/anclas.mjs';
import {sustituir,simularFuente} from '../m22b/proyeccion.mjs';
export const lf=s=>s.replaceAll('\r\n','\n');
export const cliente='js/lab/argumentTreeData.js';
export function archivo(dir=resolve('public')){
 const path=resolve(dir,cliente);
 ok(lstatSync(path).isFile(),'Falta el módulo de Árboles');
 const actual=readFileSync(path,'utf8'),nl=actual.includes('\r\n')?'\r\n':'\n';
 const bloque=lf(readFileSync(new URL('arbol.txt',import.meta.url),'utf8')).trimEnd().replaceAll('\n',nl);
 const marca=' proyectarDuracion(graph,data);';
 const antes=actual.replace(marca+nl+bloque,marca);
 ok(sha(lf(antes))==='dca0d771250778ccfe174fdd20b740ebc2ceb741bf493a67af0b0aa5a2ce5d92','Cambios locales en '+cliente+'. Se conserva el archivo.');
 const despues=antes.replace(marca,()=>marca+nl+bloque);
 ok(antes!==despues&&(actual===antes||actual===despues),'Archivo de Árboles no reconocido');
 const duracion=pathToFileURL(join(dirname(path),'duracionI0727.js')).href;
 return {antes,despues,actual,instalado:actual===despues,
   simular:()=>simularFuente(despues.replace("'./duracionI0727.js'",()=>JSON.stringify(duracion))),
   instalar:()=>sustituir(path,antes,despues),restaurar:()=>sustituir(path,despues,antes)};
}
