import {readFileSync,lstatSync} from 'node:fs';
import {join,resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
import {registerHooks} from 'node:module';
import {sha,exige as ok} from '../m22b/evidencias.mjs';
import {sustituir} from '../m22b/proyeccion.mjs';
export const lf=t=>t.replaceAll('\r\n','\n');
const servidor=lf(readFileSync(new URL('catalogo.txt',import.meta.url),'utf8'));
const ancla='  // M2.2b · Las referencias de Árboles siguen el catálogo activo de MariaDB.';
const vista=[
 ['24 preguntas abiertas · Libro I','27 preguntas abiertas · Libro I'],
 ['5 pasos y 32 preguntas abiertas','5 pasos y 35 preguntas abiertas'],
 ['treinta y dos preguntas abiertas','treinta y cinco preguntas abiertas'],
 ['la función humana, el elogio y la formación del carácter','la función humana, el elogio, el juicio y la formación del carácter'],
 ['Caminos del argumento reúne veinticuatro preguntas','Caminos del argumento reúne veintisiete preguntas'],
 ['Incluye preguntas sobre la duración y continuidad de las actividades','Incluye preguntas sobre el peso de la fortuna, la duración y la continuidad de las actividades'],
 ['||D[state.choice]?.elogio)', '||D[state.choice]?.elogio||D[state.choice]?.juicio)']
];
const datos=[
 ["n.props.ambito==='honor_elogio'","['honor_elogio','juicio_peso'].includes(n.props.ambito)"],
 ["camino:p.entrada,elogio:true,links:[]","camino:p.entrada,elogio:p.ambito==='honor_elogio',juicio:p.ambito==='juicio_peso',links:[]"]
];
const patches=[
 ['js/lab/argumentTreeData.js','1278d8a8c15aca778b6209fe5e0abbc818503002f4e6931964787bf72042b1ce',datos],
 ['js/lab/argumentTreeView.js','f855074d6f6e97dfb6faca95e8a22a3ac97df3fd450caea8df885cf6b90f21a3',vista],
 ['../src/labo/edicion-m1.js','cf84973b9f3305e7e9e860a52a9274a8a90fabf07c54a4fff3a7cb7b5d518dc9',[[ancla,servidor+ancla],
 ['[1,4,8,9,10,13,18,22,23,25,26,27,28,29,31,32,35,36,37,38,39,40,41,44,45,46,47,49,50,51,52].includes(d.p)','[1,3,4,7,8,9,10,13,18,22,23,25,26,27,28,29,31,32,33,35,36,37,38,39,40,41,43,44,45,46,47,49,50,51,52].includes(d.p)']]]
];
export const clientes=patches.slice(0,2).map(p=>p[0]);
export function archivo(root=resolve("public")){
 ok(sha(servidor)==='6bfb3cf4369d23248ab1ef449f296057e71b2787574e192d5744de3cf50453b3','Ajuste de Árboles modificado');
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
