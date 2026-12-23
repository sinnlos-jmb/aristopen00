import {readFileSync,lstatSync} from 'node:fs';
import {join,resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
import {registerHooks} from 'node:module';
import {sha,exige as ok} from '../m22b/evidencias.mjs';
import {sustituir} from '../m22b/proyeccion.mjs';
export const lf=t=>t.replaceAll('\r\n','\n');
const bloque=lf(readFileSync(new URL('arbol.txt',import.meta.url),'utf8'));

const marca=' Object.assign(terms,{args});';
const boton="if(n.sintagmaFinal)action(actionBar,";
const vista=[
 ["'Eje piloto · 5 pasos'","'5 pasos y 4 preguntas abiertas'"],
 ["'Formación humana':'Pasos del eje'","'Formación humana':'Pasos y preguntas'"],
 ["Cada paso permite examinar una pregunta y seguir sus fundamentos.","Después de los cinco pasos podés explorar cuatro preguntas abiertas sobre la razón y la educación del deseo."],
 ["if((x.n06||x.n08||x.n09)&&x.pasaje)","if((x.n06||x.n08||x.n09||x.modoLogos)&&x.pasaje)"],
 ["if(x.kind==='Lexema'&&!x.n06&&!x.n08)","if(x.kind==='Lexema'&&!x.n06&&!x.n08&&!x.modoLogos)"],
 [boton,"if(n.tenerLogos)action(actionBar,'λόγον ἔχειν',()=>focusItem(n.tenerLogos),'branch');\n "+boton]
];
const patches=[
 ['js/lab/argumentTreeData.js','962e2e5fa5bf8aa8d5c8647d9464c55c24ce89532380696adfd2d8dc90352b45',[[marca,bloque+marca]]],
 ['js/lab/argumentTreeView.js','b173706f705a8abac1ca90fec76c3bb2bc1831d8e42ece7067622eb5afbbbf04',vista],
 ['../src/labo/edicion-m1.js','f51b14ed6e5321d398593d9f36658136bf3ed18b932f53780d3a93e7eced9b34',[['[31,36,38,41,47,49,50].includes(d.p)','[26,31,36,38,41,47,49,50,51].includes(d.p)']]]
];
export const clientes=patches.slice(0,2).map(p=>p[0]);
export function archivo(root=resolve("public")){
 ok(sha(bloque)==='dc0c3a5d74dd4c22f217895d615c60c3b865338b5858ad850bd8af6da84cd768','El ajuste de Árboles fue modificado');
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
