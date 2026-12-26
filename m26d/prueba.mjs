// Ejercicio de interacción sin navegador, red ni escritura.
import {cierreUno} from './piloto.mjs';
import {exige as ok} from '../m22a/anclas.mjs';
import {ed as anteriores} from '../m26a/plan.mjs';
import {ed} from '../m26c/plan.mjs';
import {ed as final} from './plan.mjs';
import {ed as segunda} from '../m26b/plan.mjs';
// El simulador no necesita preferencias del navegador.
const controlesTamanoLector=()=>'<button data-reader-font-step="2">A+</button>';
export function probarPaseo(book,pilot){
 const paragraphs=new Map(book.chapters.flatMap(c=>c.paragraphs.map(p=>[p.number,p])));
 const pista={},pasaje={hidden:true},casos=[{},{},{},{},{},{}],resultado={},red={focus(){},querySelector(){return this}};
 let clic,salio=false;
 const el={
  addEventListener(k,f){clic=f},removeEventListener(){clic=null},
  querySelector(k){return k==='#pista51'?pista:k==='#pasaje51'?pasaje:k.startsWith('#respuesta-')?casos[Number(k.at(-1))]:k==='#reflexion'?resultado:red},querySelectorAll(){return []}
 };
 cierreUno(el,{check:{paragraphs},pilot},()=>{salio=true},s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;'),controlesTamanoLector);
 const ir=cierre=>clic({target:{closest:()=>({dataset:{cierre}})}});
 const ver=t=>ok(el.innerHTML.includes(t),'Revisar Paseos · '+t);
 ver('De obedecer a decidir');ver('Nuestra primera respuesta');ver('Fedro');
 ir('sig');ver('¿Qué vimos hacer al niño?');ver('Los encomios');ver('§45');
 for(const [j,t] of ['El carácter','La obra','La obediencia'].entries()){
  ir('op'+j);ok(resultado.innerHTML.includes('<strong>'+t+'</strong>'),'Revisar respuesta '+t);
 }
 ir('sig');ir('ant');ver('3 de 3');ver('op2" aria-pressed="true"');
 ir('sig');ver('Fedro duerme');ver('Fedro en Olimpia');ver('Puede consolidar');ver('De anima II.1');ver('data-reader-font-step');
 for(const p of [11,32,49,1,10,33])ver('Leer EN I.'+paragraphs.get(p).chapter+' · §'+p);
 for(const {id} of segunda)ver(pilot.horizontes_abiertos.find(t=>t.id===id).pregunta);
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
 ir('sig');ver('El último trozo de pan');ver('¿De qué se alegra Fedro?');ver('λόγος · ἀρετή · ἐνέργεια');
 for(const p of [3,4,27,32,33,39,45,50,51])ver('Leer EN I.'+paragraphs.get(p).chapter+' · §'+p);
 for(const {id} of ed)ver(pilot.horizontes_abiertos.find(t=>t.id===id).pregunta);
 for(const n of [2,3]){
  const total=n===2?4:3;
  for(let j=0;j<total;j++){
   ir('caso-'+n+'-'+j);
   ok(casos[n].innerHTML.includes((j+1)+' de '+total),'Alternativa de Fedro '+n+' / '+j);
  }
 }
 ver('id="pasaje51" hidden');
 ir('clave-0');ir('clave-1');ok(pasaje.hidden&&pista.textContent.includes('maestro'),'Pistas del mini-enigma');
 ir('clave-2');ok(!pasaje.hidden,'Enigma abierto');
 ir('ant');ir('sig');ver('caso-2-3" aria-pressed="true"');ver('caso-3-2" aria-pressed="true"');
 ok(!el.innerHTML.includes('id="pasaje51" hidden'),'Conservar el pasaje');
 ir('sig');ver('Ejemplo nuestro · §52');ver('Decidir por lo noble mismo');ver('La piedra en la arena');ver('En el lugar del maestro');
 ver('Al comenzar elegiste <strong>«Fedro, ya eres valiente».</strong>');
 for(const p of [4,9,10,13,23,26,29,32,45,47,50,51,52])ver('Leer EN I.'+paragraphs.get(p).chapter+' · §'+p);
 for(const q of final)ver(pilot.horizontes_abiertos.find(t=>t.id===q.id).pregunta);
 ver('¿Qué relación existe entre la verdad de la razón y la rectitud del deseo?');
 ver('Un indicio de lo divino');ver('τὰ οἰκεῖα');ver('De la palestra a la ciudad');
 for(const n of [4,5])for(let j=0;j<4;j++){
   ir('caso-'+n+'-'+j);ok(casos[n].innerHTML.includes((j+1)+' de 4'),'Escena final '+n+' / '+j)
 }
 for(const j of [0,1,2])ir('releer-'+j);
 ir('ant');ir('sig');ver('caso-4-3" aria-pressed="true"');ver('caso-5-3" aria-pressed="true"');ver('releer-2" aria-pressed="true"');
 ver('¿A quién ha aprendido a escuchar');
 for(const h of anteriores)ver(h.pregunta);
 ver('§13');ir('ir-elogio');ir('ir-verdad');
 ok(red.innerHTML.includes('Honrar la verdad'),'Camino de la obra a la verdad');
 ir('raiz');ir('inicio');ir('salir');ok(salio&&!clic,'Regreso al menú');
}
