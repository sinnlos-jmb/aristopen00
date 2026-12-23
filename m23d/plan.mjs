import {readFileSync} from 'node:fs';
import {sha,exige as ok} from '../m22a/anclas.mjs';
import {proyectar as documentar} from '../m22c/evidencias.repository.mjs';
import {proyectar as manifestar} from '../m23b/manifestaciones.repository.mjs';
export const ed=JSON.parse(readFileSync(new URL('editorial.json',import.meta.url),'utf8'));
export const sub=ed.subunidad;
export const clave='labo.edicion.EN.I.7.27.v1';
export const docs=['texto.EN_libro1_v8','tags.parrafos',clave];
const n10=x=>x.m1.catalogo.nucleos.find(n=>n.id==='n10');
export function lector(x,mod){
 const SUB=Object.fromEntries(x.tags.unidades.flatMap(u=>u.subunidades.map(s=>[s.id,s])));
 const book=mod.parseBook(x.textRaw),lib=mod.buildLibrary([book],{repo:{libroTagueado:()=>book.id},SUB});
 ok(!lib.issues.length&&Object.keys(lib.passages).length===175&&Object.values(lib.passages).every(p=>['gr','es'].every(l=>p[l].length&&p[l].every(r=>r.end>r.start))),'Revisar las anclas bilingües '+JSON.stringify(lib.issues[0]));
 const p=lib.passages[sub];
 ok(p.chapter===9&&['gr','es'].every(l=>p[l].length===1&&p[l][0].paragraph===36),'Pasaje fuera de I.9 §36');
 return {SUB,lib,book,texto:(id,l)=>mod.passageText(book,lib.passages[id],l)};
}
export function proyectar(base,bruto,evidencias,usos,mod){
 const [x,raw,ev,ma]=structuredClone([base,bruto,evidencias,usos]);
 const {SUB,texto}=lector(x,mod),u=SUB[sub],cat=raw.catalogo;
 const gr=texto(sub,'gr'),ini=x.textRaw.indexOf(u.es_ancla.inicio),fin=x.textRaw.indexOf(u.es_ancla.fin,ini);
 ok(ini>=0&&fin>ini&&x.textRaw.split(u.es_ancla.inicio).length===2,'Límite castellano ambiguo');
 const anterior=x.textRaw.slice(ini,fin+u.es_ancla.fin.length);
 ok(anterior.includes('obtiene la mayor nobleza')&&anterior.length<600&&anterior.endsWith('.')&&ed.castellano.startsWith(u.es_ancla.inicio),'Traducción de partida distinta');
 x.textRaw=x.textRaw.replace(anterior,()=>ed.castellano);
 u.es_ancla.fin='según la mejor [causa] (κατὰ τὴν ἀρίστην).';
 const e=ev.evidencias.filter(a=>a.subunidad_id===sub&&a.parrafo_local===36);
 ok(e.length===1&&ev.vinculos.filter(v=>v.evidencia_id===e[0].id).length===1&&ev.vinculos.some(v=>v.nucleo_id==='n10'&&v.evidencia_id===e[0].id&&v.orden===1),'Evidencia n10 no reconocida');
 const fila=e[0];
 ok(gr.startsWith('εἰ δ᾽ ἐστὶν')&&gr.endsWith('κατὰ τὴν ἀρίστην')&&gr.includes(fila.gr_ancla)&&gr.includes('ὡς οἷόν τε κάλλιστα ἔχειν'),'Revisar griego de n10');
 fila.gr_ancla=gr;
 const altas=[];
 function agregar(id,k,concepto,ancla,papel,det,sentido=null,just=null){
   ok(gr.includes(ancla)&&!ma.manifestaciones.some(m=>m.id===id||m.nucleo_id==='n10'&&m.clave_local===k),'Uso duplicado o ancla ausente '+k);
   const orden=ma.manifestaciones.filter(m=>m.nucleo_id==='n10').length;
   const m={id,nucleo_id:'n10',clave_local:k,concepto_id:concepto,sentido_clave:sentido,evidencia_id:fila.id,ancla,expreso:just?0:1,papel_local:papel,determinacion:det,funcion_sintactica:null,justificacion_implicito:just,sentido_candidato:null,orden};
   altas.push(m);ma.manifestaciones.push(m);
 }
 agregar('ma0073','naturaleza','phusis','τὰ κατὰ φύσιν','criterio','Lo que es según la naturaleza abre la comparación con el arte y las causas. Queda abierto el sentido de φύσις.');
 agregar('ma0074','pephuken','phusis','πέφυκεν','predicacion_verbal','«Es por naturaleza». El uso verbal se distingue de la mención nominal. Revisar con πεφυκόσι en II.1.','verbal');
 agregar('ma0075','posibilidad','dunamis','ὡς οἷόν τε','limite_de_lo_posible','¿De qué depende lo que le es posible a cada ser?',null,'Hipótesis nuestra. El giro limita κάλλιστα. La proximidad de δυνατὸν y de ἐνέργεια invita a preguntar por la potencia. El sustantivo δύναμις no aparece aquí.');
 ok(!cat.propuestas_sentidos.some(q=>q.id===ed.candidato.id&&q.concepto===ed.candidato.concepto),'Candidato repetido');
 cat.propuestas_sentidos.push(structuredClone(ed.candidato));
 for(const {vinculos,...q} of ed.interrogantes){
   ok(!cat.horizontes_abiertos.some(h=>h.id===q.id),'Pregunta repetida');
   cat.horizontes_abiertos.push({...q,desde:'n10',estado:'pendiente',voz:'nuestra'});
   for(const a of vinculos)raw.red.aristas.push({de:'horizonte:'+q.id,a,rel:'REMITE_A',props:{voz:'nuestra',estado:'propuesto'}});
 }
 raw.texto=raw.catalogo.texto.sha256=sha(x.textRaw);
 raw.baseEditada=sha({...x,m1:undefined});
 x.m1=documentar(manifestar(raw,ma),ev,x.tags.unidades);
 const nuevo=lector(x,mod);
 for(const id of Object.keys(SUB))for(const l of ['gr','es']){
  if(id!==sub||l==='gr')ok(nuevo.texto(id,l)===texto(id,l),'Cambió otro pasaje '+id+' '+l);
 }
 const norm=s=>mod.normalizeWithOffsets(s).value;
 ok(norm(nuevo.texto(sub,'es'))===norm(ed.castellano)&&n10(x).evidencias[1].gr_ancla===gr,'No coincide la nueva lectura');
 return {x,altas,fila,ancla:JSON.stringify(u.es_ancla),documentos:[x.textRaw,x.tags.parrafos,raw].map(v=>JSON.stringify(v))};
}
