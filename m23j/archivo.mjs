import {readFileSync,lstatSync} from 'node:fs';
import {join,resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
import {registerHooks} from 'node:module';
import {sha,exige as ok} from '../m22b/evidencias.mjs';
import {sustituir} from '../m22b/proyeccion.mjs';
export const lf=t=>t.replaceAll('\r\n','\n');
const bloque=lf(readFileSync(new URL('arbol.txt',import.meta.url),'utf8'));

const marca=' Object.assign(terms,{args});';
const boton="if(n.tenerLogos)action(actionBar,";
const vista=[
 ["'16 puntos del argumento'","sections['Núcleos'].length+' puntos del argumento'"],
 ["5 pasos y 4 preguntas abiertas","5 pasos y 9 preguntas abiertas"],
 ["cuatro preguntas abiertas sobre la razón y la educación del deseo","nueve preguntas abiertas sobre la razón, el deseo, la amistad y la verdad"],
 ["if((x.n06||x.n08||x.n09||x.modoLogos)&&x.pasaje)","if((x.n06||x.n08||x.n09||x.modoLogos||x.amistad)&&x.pasaje)"],
 ["if(x.kind==='Lexema'&&!x.n06&&!x.n08&&!x.modoLogos)","if(x.kind==='Lexema'&&!x.n06&&!x.n08&&!x.modoLogos&&!x.amistad)"],
 [boton,"if(n.amistad)action(actionBar,X[n.amistad].title,()=>focusItem(n.amistad),'branch');\n "+boton]
];
const patches=[
 ['js/lab/argumentTreeData.js','1bb2fdc068d913be14a227210f9c1518aafe0b46ca3cb68a782479ad93bf7cc5',[[marca,bloque+marca]]],
 ['js/lab/argumentTreeView.js','f121bc08226cfd3b03265ddbb162bf0f592803eeb2c79316a2981cc18ca49350',vista],
 ['../src/labo/edicion-m1.js','ca9cb7418bdd670296cb820b44b0dd6cdd786b5648da97bec7598254ce2b1e2e',[['[26,31,36,38,41,47,49,50,51].includes(d.p)','[13,26,31,36,38,41,47,49,50,51].includes(d.p)']]]
];
export const clientes=patches.slice(0,2).map(p=>p[0]);
export function archivo(root=resolve("public")){
 ok(sha(bloque)==='9c1e8639a7be62dec435ab286a05b49c4c48c29065d1fdd5a67d839b6410f900','El ajuste de Árboles fue modificado');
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
