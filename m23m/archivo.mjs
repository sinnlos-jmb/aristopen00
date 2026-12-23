import {readFileSync,lstatSync} from 'node:fs';
import {join,resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
import {registerHooks} from 'node:module';
import {sha,exige as ok} from '../m22b/evidencias.mjs';
import {sustituir} from '../m22b/proyeccion.mjs';
export const lf=t=>t.replaceAll('\r\n','\n');
const bloque=lf(readFileSync(new URL('arbol.txt',import.meta.url),'utf8'));

const marca=' Object.assign(terms,{args});';
const vista=[
 ["4 preguntas abiertas · I.7 §22","8 preguntas abiertas · I.7 §§22–23"],
 ["Caminos del argumento reúne cuatro preguntas sobre los fines y el método de investigación.","Caminos del argumento reúne ocho preguntas sobre los fines, la elección y el método de investigación."]
];
const patches=[
 ['js/lab/argumentTreeData.js','cb54805204bed1236349b9d9e07293269627684535059d23bd52bd58f6f9f95c',[[marca,bloque+marca]]],
 ['js/lab/argumentTreeView.js','866e7c73a59f9daeb19d9fbb35d814300ac0b825517929b9d85f833676433060',vista],
 ['../src/labo/edicion-m1.js','9a42fc3f0091c0d94b762e939580748cf1e79d629bdd8f69abdb734d259acdc1',[['[10,13,22,26,31,36,38,41,47,49,50,51].includes(d.p)','[10,13,22,23,26,31,36,38,41,47,49,50,51].includes(d.p)']]]
];
export const clientes=patches.slice(0,2).map(p=>p[0]);
export function archivo(root=resolve("public")){
 ok(sha(bloque)==='7ec84ccd13563d0bd8d4f801bd299192d6b83cf68f2998b54049b7bea116b952','El ajuste de Árboles fue modificado');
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
