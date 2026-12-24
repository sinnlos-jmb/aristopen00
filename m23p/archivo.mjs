import {readFileSync,lstatSync} from 'node:fs';
import {join,resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
import {registerHooks} from 'node:module';
import {sha,exige as ok} from '../m22b/evidencias.mjs';
import {sustituir} from '../m22b/proyeccion.mjs';
export const lf=t=>t.replaceAll('\r\n','\n');
const bloque=lf(readFileSync(new URL('arbol.txt',import.meta.url),'utf8'));

const marca=' Object.assign(terms,{args});';
const servidor=lf(readFileSync(new URL('catalogo.txt',import.meta.url),'utf8'));
const ancla='  // M2.2b · Las referencias de Árboles siguen el catálogo activo de MariaDB.';
const vista=[
 ['13 preguntas abiertas · Libro I','16 preguntas abiertas · Libro I'],
 ['5 pasos y 20 preguntas abiertas','5 pasos y 23 preguntas abiertas'],
 ['veinte preguntas abiertas sobre la razón, el deseo, la amistad, la verdad, la decisión y la prudencia','veintitrés preguntas abiertas sobre la razón, el deseo, la amistad, la verdad, la decisión, la prudencia y la función humana'],
 ['Caminos del argumento reúne trece preguntas sobre los fines, la decisión, la elección, el pensar y el método de investigación.', 'Caminos del argumento reúne dieciséis preguntas sobre los fines, la decisión, la elección, el pensar, la función y el método de investigación.'],
 ['||D[state.choice]?.decision)', '||D[state.choice]?.decision||D[state.choice]?.funcion)']
];
const patches=[
 ['js/lab/argumentTreeData.js','2bf5fb82c052d06964f6c72709e5c487bdd382fc6f99a90f49aea0a3bc243d2a',[[marca,bloque+marca]]],
 ['js/lab/argumentTreeView.js','9fd95f0b7253ee4f88ae6781b908dd09b7d45b178d467129da8a6f8cbdaa64f9',vista],
 ['../src/labo/edicion-m1.js','c66597102204a38521dd348646741e5148296d868417a1b42160c6fc66ac2cb4',[[ancla,servidor+ancla],['[1,8,10,13,18,22,23,26,31,36,38,40,41,46,47,49,50,51,52].includes(d.p)','[1,8,10,13,18,22,23,25,26,27,28,31,36,38,39,40,41,44,45,46,47,49,50,51,52].includes(d.p)']]]
];
export const clientes=patches.slice(0,2).map(p=>p[0]);
export function archivo(root=resolve("public")){
 ok(sha(bloque)==='f4be49a01f9e91532085cc916a785471c85d96f24f6921297ef8b7370cd6d84b'&&sha(servidor)==='4effa87eb40bf5606c98851bc7fbf0119e0866c4942fc90ae13efe70dead694b','Ajuste de Árboles modificado');
 const archivos=patches.map(([ruta,firma,edits])=>{
  const path=join(root,ruta);
  ok(lstatSync(path).isFile(),'Revisá '+ruta);
  const actual=readFileSync(path,'utf8'),nl=actual.includes('\r\n')?'\r\n':'\n';
  const partes=edits.map(pair=>pair.map(t=>t.replaceAll('\n',nl)));
  const antes=partes.reduce((s,[a,b])=>s.replace(b,()=>a),actual);
  ok(sha(lf(antes))===firma,'Cambio local en '+ruta+'. Se conserva el archivo.');
  const despues=partes.reduce((s,[a,b])=>{
   ok(s.split(a).length===2,'Punto de edición ambiguo en '+ruta);
   return s.replace(a,()=>b);
  },antes);
  ok(antes!==despues&&(actual===antes||actual===despues),'Versión inesperada en '+ruta);
  return {path,actual,antes,despues};
 });
 const estado=destino=>archivos.every(a=>a.actual===a[destino]);
 const aplicar=key=>{
   const hechos=[];
   try{for(const a of archivos)if(a.actual!==a[key]){sustituir(a.path,a.actual,a[key]);hechos.push(a)}}
   catch(e){for(const a of hechos.reverse())sustituir(a.path,a[key],a.actual);throw e}
 };
 return {actual:archivos.map(a=>a.actual),despues:archivos.map(a=>a.despues),antes:archivos.map(a=>a.antes),instalado:estado('despues'),original:estado('antes'),
  instalar:()=>aplicar('despues'),restaurar:()=>aplicar('antes'),

  interceptar(){
   const map=new Map(archivos.map(a=>[pathToFileURL(a.path).href,a.despues]));
   return registerHooks({load(url,ctx,next){return map.has(url)?{format:'module',source:map.get(url),shortCircuit:true}:next(url,ctx)}});
  }};
}
