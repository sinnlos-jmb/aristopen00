import {readFileSync,lstatSync} from 'node:fs';
import {join,resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
import {registerHooks} from 'node:module';
import {sha,exige as ok} from '../m22b/evidencias.mjs';
import {sustituir} from '../m22b/proyeccion.mjs';
export const lf=t=>t.replaceAll('\r\n','\n');
const bloque=lf(readFileSync(new URL('arbol.txt',import.meta.url),'utf8'));

const marca=' Object.assign(terms,{args});';
const boton="if(n.lemaExterior)action(actionBar,";
const vista=[
 ["if((x.n06||x.n08)&&x.pasaje)","if((x.n06||x.n08||x.n09)&&x.pasaje)"],
 [boton,"if(n.sintagmaFinal)action(actionBar,'κατὰ λόγον',()=>focusItem(n.sintagmaFinal),'branch');\n "+boton]
];
const patches=[
 ['js/lab/argumentTreeData.js','c7af75a3e96054d523722967be7e8d95f2c00fb70d6169465873d0359fdd4ffc',[[marca,bloque+marca]]],
 ['js/lab/argumentTreeView.js','13d383ffee80369e7ea9f01b7a398fcc9227dd6d146dd5fe4423c88ccc2512cb',vista],
 ['../src/labo/edicion-m1.js','74a1a4409a22def7e2d91aaf557f068953364a9d2899618c0ea3e854189bf02a',[['[31,36,47,49,50].includes(d.p)','[31,36,38,41,47,49,50].includes(d.p)']]]
];
export const clientes=patches.slice(0,2).map(p=>p[0]);
export function archivo(root=resolve("public")){
 ok(sha(bloque)==='77ebf2c62a1559fc0a167ba96636e2d1862e01f81eb777a46cf5bbdb3df56908','El ajuste de Árboles fue modificado');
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
