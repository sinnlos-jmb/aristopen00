import {readFileSync,lstatSync} from 'node:fs';
import {join,resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
import {registerHooks} from 'node:module';
import {sha,exige as ok} from '../m22b/evidencias.mjs';
import {sustituir} from '../m22b/proyeccion.mjs';
export const lf=t=>t.replaceAll('\r\n','\n');
const bloque=lf(readFileSync(new URL('arbol.txt',import.meta.url),'utf8'));

const ref="'n05/alma_virtudes/1102b3-11']";
const aceptar=[[ref,ref.slice(0,-1)+",'n06/modos_vida/1096a5-10']"]];
const marca=' Object.assign(terms,{args});';
const ficha="if(n.kind==='Ficha'&&args.cards[k])action(";
const vista=[
 ["if(x.kind==='Lexema')a.push('El inventario pertenece","if(x.kind==='Lexema'&&!x.n06)a.push('El inventario pertenece"],
 ["const x=X[k];if(x.sub)return k;","const x=X[k];if(x.n06&&x.pasaje)return x.pasaje;if(x.sub)return k;"],
 [ficha,"if(n.reto)action(actionBar,'Mini-enigma',()=>modal(n.reto.pregunta,n.reto.limite+'\\n\\n'+n.reto.respuesta),'ask');\n "+ficha]
];
const patches=[
 ['js/lab/semanticContract.js','344975e56c3d3f581c47461fd3e58ee7d2cf7548a0db43fa3998fedacd467eb6',aceptar],
 ['js/lab/semanticNuclei.js','b0fbc4d8454dabf0ea9c426f95a1182b624d7e173b5f3aaf84010ade40c2c24a',aceptar],
 ['js/lab/argumentTreeData.js','13f12900032555510bdd483f1d001a5b032562dbc17be1c2b2ed5899495c8255',[[marca,bloque+marca]]],
 ['js/lab/argumentTreeView.js','94d5ec34916a7c84d3a1a07ebd55e73b16de751f2b460acd7651896472780cf6',vista],
];
export const clientes=patches.map(p=>p[0]);
export function archivo(root=resolve("public")){
 ok(sha(bloque)==='937af945e3fb4d2414b99e009858b6b384e4b8e2081e5e5416f01ff5319fb917','El ajuste de Árboles fue modificado');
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
