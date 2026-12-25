import {readFileSync,lstatSync} from 'node:fs';
import {join,resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
import {registerHooks} from 'node:module';
import {sha,exige as ok} from '../m22b/evidencias.mjs';
import {sustituir} from '../m22b/proyeccion.mjs';
export const lf=t=>t.replaceAll('\r\n','\n');
const piloto=t=>lf(readFileSync(new URL(t,import.meta.url),'utf8')).trimEnd();
const vista=t=>piloto(t).replace('export function cierreUno(el,data,volver,esc,herramientas){','function cierreUno(el,data,volver,herramientas=controlesTamanoLector){');
const anterior=vista('../m26b/piloto.mjs'),nuevo=vista('piloto.mjs');
const patches=[
 ['js/views/labPaseosView.js','62b405e8cc4ecda5f3d60193352176dbee3754aedef2210d2ce4b1d45a379e2d',[[anterior,nuevo]]],
 ['js/lab/argumentTreeView.js','49603e37ec428bbe1a840ad71f981c3dc9928fcdf76194f9460625ef141086cc',[
 ['5 pasos y 40 preguntas abiertas','5 pasos y 44 preguntas abiertas'],
 ['cuarenta preguntas abiertas','cuarenta y cuatro preguntas abiertas'],
 ['29 preguntas abiertas · Libro I','33 preguntas abiertas · Libro I'],
 ['veintinueve preguntas sobre los fines','treinta y tres preguntas sobre los fines']]]
];
export const clientes=patches.map(t=>t[0]);
export function archivo(root=resolve("public")){
 ok(sha(nuevo)==='6341426b0a52d81778fdc80d373ee8e21d178269c7a2b0d857c7dcb0a63e1bc1','Contenido de M2.6c modificado');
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
