// Ejercicio de interacción sin navegador, red ni escritura.
import {cierreUno} from './piloto.mjs';
import {exige as ok} from '../m22a/anclas.mjs';
import {ed} from './plan.mjs';
export function probarPaseo(book,pilot){
 const paragraphs=new Map(book.chapters.flatMap(c=>c.paragraphs.map(p=>[p.number,p])));
 const resultado={},red={focus(){},querySelector(){return this}};
 let clic,salio=false;
 const el={
  addEventListener(k,f){clic=f},removeEventListener(){clic=null},
  querySelector(k){return k==='#reflexion'?resultado:red},querySelectorAll(){return []}
 };
 cierreUno(el,{check:{paragraphs},pilot},()=>{salio=true},s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;'));
 const ir=cierre=>clic({target:{closest:()=>({dataset:{cierre}})}});
 const ver=t=>ok(el.innerHTML.includes(t),'Revisar Paseos · '+t);
 ver('De obedecer a decidir');ver('Nuestra primera respuesta');ver('Filón');
 ir('sig');ver('¿Qué vimos hacer al niño?');ver('Los encomios');ver('§45');
 for(const [j,t] of ['El carácter','La obra','La obediencia'].entries()){
  ir('op'+j);ok(resultado.innerHTML.includes('<strong>'+t+'</strong>'),'Revisar respuesta '+t);
 }
 ir('sig');ir('ant');ver('3 de 3');ver('op2" aria-pressed="true"');
 for(const p of [32,51,52]){ir('sig');ver('Ejemplo nuestro · §'+p);ir('op0');ir('op1')}
 for(const h of ed)ver(h.pregunta);
 ver('§13');ir('ir-elogio');ir('ir-verdad');
 ok(red.innerHTML.includes('Honrar la verdad'),'Camino de la obra a la verdad');
 ir('raiz');ir('inicio');ir('salir');ok(salio&&!clic,'Regreso al menú');
}
