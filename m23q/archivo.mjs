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
const ref="'n08/confirmacion/1099a31-b6']";
const aceptar=[[ref,ref.slice(0,-1)+",'n13/esbozo_metodo/1098b3-7']"]];
const vista=[
 ['16 preguntas abiertas · Libro I','19 preguntas abiertas · Libro I'],
 ['5 pasos y 23 preguntas abiertas','5 pasos y 28 preguntas abiertas'],
 ['veintitrés preguntas abiertas sobre la razón, el deseo, la amistad, la verdad, la decisión, la prudencia y la función humana','veintiocho preguntas abiertas sobre la razón, el deseo, la amistad, la verdad, la decisión, la prudencia, la función humana y la formación del carácter'],
 ['Caminos del argumento reúne dieciséis preguntas sobre los fines, la decisión, la elección, el pensar, la función y el método de investigación.', 'Caminos del argumento reúne diecinueve preguntas sobre los fines, la decisión, la elección, el pensar, la función, el ejercicio y el acceso a los principios.'],
 ['||D[state.choice]?.funcion)', '||D[state.choice]?.funcion||D[state.choice]?.formacion)']
];
const patches=[
 ['js/lab/semanticContract.js','6ce74ce6876b148c9d1795a84b45b55b614fe36a161513e2d360ea721310293c',aceptar],
 ['js/lab/semanticNuclei.js','efeed7a3ed5825c8e77864fb77f55fbe9bacfcf86a7eee4f9983ad4660bdfd4d',aceptar],
 ['js/lab/argumentTreeData.js','3acaf32043db53d9f29958aba1cfb73a4b9f3cddd1af7c5f7aec6b0f5e02b63f',[[marca,bloque+marca]]],
 ['js/lab/argumentTreeView.js','f7ba83bed5c59b2fe8b65b27b47daf8f865c76e18e210171ceec6408ff30e496',vista],
 ['../src/labo/edicion-m1.js','289015a6f009f4e6b44806b20205a37507a8ab136d7466d427d59d586eb1e183',[[ancla,servidor+ancla],['[1,8,10,13,18,22,23,25,26,27,28,31,36,38,39,40,41,44,45,46,47,49,50,51,52].includes(d.p)','[1,8,9,10,13,18,22,23,25,26,27,28,29,31,32,35,36,38,39,40,41,44,45,46,47,49,50,51,52].includes(d.p)']]]
];
export const clientes=patches.slice(0,4).map(p=>p[0]);
export function archivo(root=resolve("public")){
 ok(sha(bloque)==='be0c6b437e5c9c92578647443db96dd6ac27804135a40122a8f4bae662bcd5cd'&&sha(servidor)==='a9a4e9c2b1862072a1139672f30ca7ad149b462d1559f7f28d5d0f30fdf309f5','Ajuste de Árboles modificado');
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
