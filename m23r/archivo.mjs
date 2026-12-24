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
 ['19 preguntas abiertas · Libro I','24 preguntas abiertas · Libro I'],
 ['5 pasos y 28 preguntas abiertas','5 pasos y 32 preguntas abiertas'],
 ['veintiocho preguntas abiertas sobre la razón, el deseo, la amistad, la verdad, la decisión, la prudencia, la función humana y la formación del carácter','treinta y dos preguntas abiertas sobre la razón, el deseo, la amistad, la verdad, la decisión, la prudencia, la función humana, el elogio y la formación del carácter'],
 ['Caminos del argumento reúne diecinueve preguntas sobre los fines, la decisión, la elección, el pensar, la función, el ejercicio y el acceso a los principios.', 'Caminos del argumento reúne veinticuatro preguntas sobre los fines, la decisión, la elección, el pensar, la función, el ejercicio, el acceso a los principios y la dignidad de la felicidad.'],
 ['Incluye un interrogante, una examinación y un enigma abierto.','Incluye preguntas sobre la duración y continuidad de las actividades, una examinación y un enigma abierto.'],
 ['||D[state.choice]?.formacion)', '||D[state.choice]?.formacion||D[state.choice]?.elogio)']
];
const patches=[
 ['js/lab/argumentTreeData.js','7056a73f49a0f560b5626e20cd1071da56a171ad2eebc233bb48d851d341167a',[[marca,bloque+marca]]],
 ['js/lab/argumentTreeView.js','5b86fc04945a0d01a49cc1e35fc6521b30d50bd9c95aab37eb3db8719b504de7',vista],
 ['../src/labo/edicion-m1.js','eb7c42ff008606435d4962c715b0536434ca9b00e21a2dde37e85f661cfe0be7',[[ancla,servidor+ancla],['P[q.number].esLength=q.es.length;', '{P[q.number].esLength=q.es.length;P[q.number].grLength=q.gr.length;}'],['[1,8,9,10,13,18,22,23,25,26,27,28,29,31,32,35,36,38,39,40,41,44,45,46,47,49,50,51,52].includes(d.p)','[1,4,8,9,10,13,18,22,23,25,26,27,28,29,31,32,35,36,37,38,39,40,41,44,45,46,47,49,50,51,52].includes(d.p)']]]
];
export const clientes=patches.slice(0,2).map(p=>p[0]);
export function archivo(root=resolve("public")){
 ok(sha(bloque)==='c34dea9e4b4d7a698c26eef1fb2ffb92063411419b9e3604b8450ac6cf7cf02d'&&sha(servidor)==='1fc4deeca6c50876921bbbce0f0d7d6d4f6d38d85a7649349510f86cd058b749','Ajuste de Árboles modificado');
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
