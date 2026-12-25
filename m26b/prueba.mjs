// Ejercicio de interacción sin navegador, red ni escritura.
import {cierreUno} from './piloto.mjs';
import {exige as ok} from '../m22a/anclas.mjs';
import {ed as anteriores} from '../m26a/plan.mjs';
import {ed} from './plan.mjs';
import {controlesTamanoLector} from '../public/js/reader/fontPreferences.js';
export function probarPaseo(book,pilot){
 const paragraphs=new Map(book.chapters.flatMap(c=>c.paragraphs.map(p=>[p.number,p])));
 const casos=[{},{}],resultado={},red={focus(){},querySelector(){return this}};
 let clic,salio=false;
 const el={
  addEventListener(k,f){clic=f},removeEventListener(){clic=null},
  querySelector(k){return k.startsWith('#respuesta-')?casos[Number(k.at(-1))]:k==='#reflexion'?resultado:red},querySelectorAll(){return []}
 };
 cierreUno(el,{check:{paragraphs},pilot},()=>{salio=true},s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;'),controlesTamanoLector);
 const ir=cierre=>clic({target:{closest:()=>({dataset:{cierre}})}});
 const ver=t=>ok(el.innerHTML.includes(t),'Revisar Paseos · '+t);
 ver('De obedecer a decidir');ver('Nuestra primera respuesta');ver('Filón');
 ir('sig');ver('¿Qué vimos hacer al niño?');ver('Los encomios');ver('§45');
 for(const [j,t] of ['El carácter','La obra','La obediencia'].entries()){
  ir('op'+j);ok(resultado.innerHTML.includes('<strong>'+t+'</strong>'),'Revisar respuesta '+t);
 }
 ir('sig');ir('ant');ver('3 de 3');ver('op2" aria-pressed="true"');
 ir('sig');ver('Filón duerme');ver('Filón en Olimpia');ver('Puede consolidar');ver('De anima II.1');ver('data-reader-font-step');
 for(const p of [11,32,49,1,10,33])ver('Leer EN I.'+paragraphs.get(p).chapter+' · §'+p);
 for(const {id} of ed)ver(pilot.horizontes_abiertos.find(t=>t.id===id).pregunta);
 ver('3fr) minmax(0,2fr)');ver('18px) - 1pt');
 const dobles=el.innerHTML.split('<div class="lectura26b">').slice(1);
 ok(dobles.length>=6&&dobles.every(t=>t.startsWith('<p lang="es">')&&t.includes('</p><p lang="grc">')),'Orden bilingüe');
 for(const n of [0,1])for(const j of [0,1,2]){
  ir('caso-'+n+'-'+j);
  ok(casos[n].innerHTML.includes((j+1)+' de 3'),'Exploración de la escena '+n);
 }
 ir('sig');ir('ant');
 for(const n of [0,1])ver('caso-'+n+'-2" aria-pressed="true"');
 ir('ir-ejercicio');ir('ir-disposicion');ok(red.innerHTML.includes('Disposición · ἕξις'),'Nodo de disposición');ir('raiz');
 for(const p of [51,52]){ir('sig');ver('Ejemplo nuestro · §'+p);ir('op0');ir('op1')}
 for(const h of anteriores)ver(h.pregunta);
 ver('§13');ir('ir-elogio');ir('ir-verdad');
 ok(red.innerHTML.includes('Honrar la verdad'),'Camino de la obra a la verdad');
 ir('raiz');ir('inicio');ir('salir');ok(salio&&!clic,'Regreso al menú');
}
