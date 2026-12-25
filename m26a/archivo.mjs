import {readFileSync,lstatSync} from 'node:fs';
import {join,resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
import {registerHooks} from 'node:module';
import {sha,exige as ok} from '../m22b/evidencias.mjs';
import {sustituir} from '../m22b/proyeccion.mjs';
export const lf=t=>t.replaceAll('\r\n','\n');
const piloto=t=>lf(readFileSync(new URL(t,import.meta.url),'utf8')).trimEnd();
const anterior=piloto('../m26/piloto.js'),nuevo=piloto('piloto.mjs').replace('export function cierreUno(el,data,volver,esc){','function cierreUno(el,data,volver){');
const patches=[
 ['js/views/labPaseosView.js','9b1958f05df8cbabb17333eb4e4814e12720d74f458d1a9f53754190912c8508',[
 ['De imitar a decidir · 4 paradas','De obedecer a decidir · 4 paradas'],[anterior,nuevo]]],
 ['js/lab/argumentTreeView.js','062a8688d0bc3b76d7b64a8d2257abf839bd631244354dab14f6aada84c23154',[
 ['5 pasos y 35 preguntas abiertas','5 pasos y 37 preguntas abiertas'],
 ['treinta y cinco preguntas abiertas','treinta y siete preguntas abiertas']]]
];
export const clientes=patches.map(t=>t[0]);
export function archivo(root=resolve("public")){
 ok(sha(nuevo)==='dabb9de38f511dce83be45a8402cb0959de6f9e5e41c03800de8fc0318a5e408','Contenido de M2.6a modificado');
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
