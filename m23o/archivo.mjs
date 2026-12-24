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
 ['10 preguntas abiertas · Libro I','13 preguntas abiertas · Libro I'],
 ['5 pasos y 17 preguntas abiertas','5 pasos y 20 preguntas abiertas'],
 ['diecisiete preguntas abiertas sobre la razón, el deseo, la amistad, la verdad, la elección de una vida y la prudencia','veinte preguntas abiertas sobre la razón, el deseo, la amistad, la verdad, la decisión y la prudencia'],
 ['Caminos del argumento reúne diez preguntas sobre los fines, la elección, el pensar y el método de investigación.','Caminos del argumento reúne trece preguntas sobre los fines, la decisión, la elección, el pensar y el método de investigación. La estrella identifica preguntas destacadas.'],
 ['||D[state.choice]?.prudencia)', '||D[state.choice]?.prudencia||D[state.choice]?.decision)']
];
const patches=[
 ['js/lab/argumentTreeData.js','9a642ad4dfd5ff6c5444fa3781b5fe95c2a1fd17074f4f07d36f25c34384e5df',[[marca,bloque+marca]]],
 ['js/lab/argumentTreeView.js','f32e58182e1941ece613b110878e64d9e3d6cffc2d96f7a8853430bcbba60652',vista],
 ['../src/labo/edicion-m1.js','f59bf11722af1ee07159caecbb8aea053b08d385e49207d968946430e7fc737f',[[ancla,servidor+ancla],['[10,13,18,22,23,26,31,36,38,40,41,47,49,50,51,52].includes(d.p)','[1,8,10,13,18,22,23,26,31,36,38,40,41,46,47,49,50,51,52].includes(d.p)']]]
];
export const clientes=patches.slice(0,2).map(p=>p[0]);
export function archivo(root=resolve("public")){
 ok(sha(bloque)==='3c931bf330e552bc12504970d7aafff911c45f31b3d02908a07a9bacb43aa1e0'&&sha(servidor)==='53d6a5a198c2ba73550223c02e53d03d5d771351fe9ba0ae62dce21c2637c0d1','Ajuste de Árboles modificado');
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
