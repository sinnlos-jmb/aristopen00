import {readFileSync,lstatSync} from 'node:fs';
import {join,resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
import {registerHooks} from 'node:module';
import {sha,exige as ok} from '../m22b/evidencias.mjs';
import {sustituir} from '../m22b/proyeccion.mjs';
export const lf=t=>t.replaceAll('\r\n','\n');
const bloque=lf(readFileSync(new URL('arbol.txt',import.meta.url),'utf8'));

const marca=' Object.assign(terms,{args});';
const boton="if(n.amistad)action(actionBar,";
const vista=[
 ["X[id].kind==='Ocurrencia'&&(!filter||filter.test(id))","X[id].kind==='Ocurrencia'&&!X[id].muchos&&(!filter||filter.test(id))"],
 ["5 pasos y 9 preguntas abiertas","5 pasos y 14 preguntas abiertas"],
 ["nueve preguntas abiertas sobre la razón, el deseo, la amistad y la verdad","catorce preguntas abiertas sobre la razón, el deseo, la amistad, la verdad y la elección de una vida"],
 ["if((x.n06||x.n08||x.n09||x.modoLogos||x.amistad)&&x.pasaje)","if((x.n06||x.n08||x.n09||x.modoLogos||x.amistad||x.muchos)&&x.pasaje)"],
 ["if(x.kind==='Lexema'&&!x.n06&&!x.n08&&!x.modoLogos&&!x.amistad)","if(x.kind==='Lexema'&&!x.n06&&!x.n08&&!x.modoLogos&&!x.amistad&&!x.muchos)"],
 [boton,"if(n.muchos)action(actionBar,X[n.muchos].title,()=>focusItem(n.muchos),'branch');\n "+boton]
];
const patches=[
 ['js/lab/argumentTreeData.js','e600c26160ed4b760d34a42453423b8de05216abbc9a66fe5d942f022039c0ed',[[marca,bloque+marca]]],
 ['js/lab/argumentTreeView.js','3a4b1fd8d0b597d3a5554376a03867f873256c5f449125390565db0edbd7cea6',vista],
 ['../src/labo/edicion-m1.js','94522b6179d107463aaa8d7e1b29d25331a5f63691e1daf0041e04a3dad07fe4',[['[13,26,31,36,38,41,47,49,50,51].includes(d.p)','[10,13,26,31,36,38,41,47,49,50,51].includes(d.p)']]]
];
export const clientes=patches.slice(0,2).map(p=>p[0]);
export function archivo(root=resolve("public")){
 ok(sha(bloque)==='d26c7fa05f7548fa612872d82d1eee34f3f1210a99d8dcac0d392ff6c86977ee','El ajuste de Árboles fue modificado');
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
