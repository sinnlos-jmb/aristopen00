import {readFileSync,lstatSync} from 'node:fs';
import {join,resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
import {registerHooks} from 'node:module';
import {sha,exige as ok} from '../m22b/evidencias.mjs';
import {sustituir} from '../m22b/proyeccion.mjs';
export const lf=t=>t.replaceAll('\r\n','\n');
const piloto=t=>lf(readFileSync(new URL(t,import.meta.url),'utf8')).trimEnd();
const anterior=piloto('../m26a/piloto.mjs').replace('export function cierreUno(el,data,volver,esc){','function cierreUno(el,data,volver){');
const nuevo=piloto('piloto.mjs').replace('export function cierreUno(el,data,volver,esc,herramientas){','function cierreUno(el,data,volver,herramientas=controlesTamanoLector){');
const patches=[
 ['js/views/labPaseosView.js','8014fe7beda14479278c1bdce6a41d95069998985a9d2f902fe5026bac580851',[[anterior,nuevo]]],
 ['js/lab/argumentTreeView.js','89ffb273a6ffda63eccebc94368c33968e686c0d20674355b81b35113437cd53',[
 ['5 pasos y 37 preguntas abiertas','5 pasos y 40 preguntas abiertas'],
 ['treinta y siete preguntas abiertas','cuarenta preguntas abiertas'],
 ['27 preguntas abiertas · Libro I','29 preguntas abiertas · Libro I'],
 ['veintisiete preguntas sobre los fines','veintinueve preguntas sobre los fines']]]
];
export const clientes=patches.map(t=>t[0]);
export function archivo(root=resolve("public")){
 ok(sha(nuevo)==='7d977b6198fca0fffdc82ba096872ecfe83447f7ecb1724877e1e6e234633b33','Contenido de M2.6b modificado');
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
