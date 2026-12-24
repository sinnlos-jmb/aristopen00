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
 ['8 preguntas abiertas · I.7 §§22–23','10 preguntas abiertas · Libro I'],
 ['5 pasos y 14 preguntas abiertas','5 pasos y 17 preguntas abiertas'],
 ['Caminos del argumento · I.7','Caminos del argumento · Libro I'],
 ['catorce preguntas abiertas sobre la razón, el deseo, la amistad, la verdad y la elección de una vida','diecisiete preguntas abiertas sobre la razón, el deseo, la amistad, la verdad, la elección de una vida y la prudencia'],
 ['Caminos del argumento reúne ocho preguntas sobre los fines, la elección y el método de investigación.','Caminos del argumento reúne diez preguntas sobre los fines, la elección, el pensar y el método de investigación.'],
 ["['Felicidad y tiempo','Caminos del argumento'].includes(state.group)","(['Felicidad y tiempo','Caminos del argumento'].includes(state.group)||D[state.choice]?.prudencia)"]
];
const patches=[
 ['js/lab/argumentTreeData.js','7b7ef948e60d4d77f65e80709371a397289a0493516723468b00684e0ec5d126',[[marca,bloque+marca]]],
 ['js/lab/argumentTreeView.js','af51fce93cf5a186e11df65190cab9e5b311909d3afea5ba1a91900782fe27c5',vista],
 ['../src/labo/edicion-m1.js','b1f1b518478fee8632bf4ba43de586c07cb945bedda1d722f59c7e2c5c2f3a60',[[ancla,servidor+ancla],['[10,13,22,23,26,31,36,38,41,47,49,50,51].includes(d.p)','[10,13,18,22,23,26,31,36,38,40,41,47,49,50,51,52].includes(d.p)']]]
];
export const clientes=patches.slice(0,2).map(p=>p[0]);
export function archivo(root=resolve("public")){
 ok(sha(bloque)==='0abcf4512b89944205faadb84d138e6efe3eb9e08fd8f3c3709f605a9e0c7b2d'&&sha(servidor)==='c821e56ca82b79bc18a9f35283cd2138beb7d47244b120fc53cf4573ed8497d0','El ajuste de Árboles fue modificado');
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
