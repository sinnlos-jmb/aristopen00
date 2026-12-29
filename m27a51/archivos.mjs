import {readFileSync,lstatSync} from 'node:fs';
import {join} from 'node:path';
import {pathToFileURL} from 'node:url';
import {registerHooks} from 'node:module';
import {exige as ok} from '../m22a/anclas.mjs';
import {sustituir} from '../m22b/proyeccion.mjs';
export const lf=s=>s.replaceAll('\r\n','\n');
const original=lf(readFileSync(new URL('../m27a5/ergonEstudio.js',import.meta.url),'utf8'));
const marca="add(block,'p','Caso nuestro · '+R.fedro);";
ok(original.split(marca).length===2,'Revisá el módulo de M2.7a.5');
const destino=original.replace(marca,`
 const caso=R.lectura_fedro;
 if(!caso)add(block,'p','Caso nuestro · '+R.fedro);
 else{
  add(block,'h3',caso.titulo+' · Caso nuestro');
  for(const parrafo of R.fedro.split('\\n\\n')){
   const p=add(block,'p',parrafo);
   p.style.whiteSpace='pre-line';
  }
  add(block,'p',caso.criterio);
  const nota=detail(block,'Nota nuestra · La virtud completa y el ejercicio del λόγος');
  add(nota,'p',caso.propuesta);
  add(nota,'p',caso.alcance);
  add(nota,'h4','Pasajes para volver a examinar el caso');
  const refs=add(nota,'ul');
  for(const ref of caso.referencias)add(refs,'li',ref);
 }`);
export function archivos(dir){
 const name='js/lab/ergonEstudio.js',path=join(dir,name);
 ok(lstatSync(path).isFile(),'Falta el módulo del érgon');
 const actual=readFileSync(path,'utf8'),eol=s=>actual.includes('\r\n')?s.replaceAll('\n','\r\n'):s;
 const antes=eol(original),despues=eol(destino);
 ok(actual===antes||actual===despues,'El módulo del érgon tiene cambios locales. Se conserva.');
 return {items:[{path,name,actual,antes,despues}],original:actual===antes,activa:actual===despues,
  escribir(rev){
   const valor=rev?antes:despues;
   ok(readFileSync(path,'utf8')===actual,'Cambio concurrente en '+name);
   if(actual!==valor)sustituir(path,actual,valor);
  },
  simular(){
   const url=pathToFileURL(path).href;
   return registerHooks({load(id,ctx,next){
    return id===url?{format:'module',source:despues,shortCircuit:true}:next(id,ctx);
   }});
  }
 };
}
