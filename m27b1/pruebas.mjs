// Pruebas sin red ni conexión a MariaDB. Usa una red mínima de control.
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {archivos,paquete} from './archivos.mjs';
import {ampliar,ampliarNotas,validar,temas,ficha} from './plan.mjs';
import {C,E,U,L,don,cierre} from './contenido.mjs';
import {fedro,lectura} from '../m27a51/caso.mjs';
const hook=archivos('public').simular();
const {EDUCATION_PILOT:edu}=await import('../public/js/bot/educationPilotData.js');
const {documento}=await import('../src/labo/notas-m27b.mjs');
const {graphBuilder}=await import('../public/js/lab/freeGraph.js');
const {filtrar,proyectarNotas,ejemplosNotas}=await import('../public/js/lab/notasLaterales.js');
const {runGraphQuery}=await import('../public/js/lab/graphQuery.js');
hook.deregister();
const base=JSON.parse(paquete('../m27b/edicion.json'));
const e=ampliarNotas(base,base);
const ids=new Set(temas.flatMap(t=>[...(t.previa?[t.id]:[]),...(t.otros||[]).map(k=>'h_'+k)]));
for(const t of temas)if(!t.previa)ids.delete(t.id);
while(ids.size<129)ids.add('anterior_'+ids.size);
const h=Array.from(ids,id=>({id,pregunta:'Pregunta previa '+id,estado:'pendiente',referencias:['Libro I']}));
const doc={catalogo:{ergon_revisado:{fedro,lectura_fedro:lectura},formacion_deseo:{dificultad:temas[1].pregunta},horizontes_abiertos:h},red:{nodos:['oc.logos.unisono','oc.juicio.oyente','oc.honor.politica','oc.formacion.elogio','oc.juicio.ejemplar'].map(id=>({id})),aristas:[]}};
const c=ampliar(structuredClone(doc)).catalogo;
const d=documento({revision:'pruebas',edicion:e},[edu,lectura,JSON.parse(paquete('../m27/edicion.json')),c]);
test('Doce altas y dos variantes de lectura, sin modificar preguntas anteriores',()=>{
 assert.equal(c.horizontes_abiertos.length,141);
 assert.deepEqual(c.horizontes_abiertos.slice(0,129),h);
 assert.deepEqual(validar(c,e),d.estudio51);
 assert.deepEqual(d.estudio51.preguntas.filter(p=>p.previa).map(p=>p.orden),[6,11]);
 assert.equal(new Set(d.estudio51.preguntas.map(p=>p.id)).size,14);
 assert.equal(d.estudio51.estado,'abierta');
});
test('Cuatro notas desde ambos contextos y voces editoriales diferenciadas',()=>{
 assert.deepEqual([d.notas.length,d.usos.length],[15,48]);
 for(const k of [ficha,'parrafo:51'])assert.equal(filtrar(d,k).length,4);
 const texto=id=>d.notas.find(n=>n.id===id).texto;
 assert.match(texto(C),/escena y la pregunta pedagógica son nuestras/);
 assert.match(texto(E),/leyes justas, tribunales imparciales y ciudadanos virtuosos/);
 assert.match(texto(L),/σκοπὸς/);
 assert.equal(filtrar(d,'parrafo:51','Lýkeios')[0].id,U);
 assert.deepEqual(d.estudio51.paralelo.map(x=>x[0]),['ὁμοφωνεῖν','συμφωνεῖν','ὁμολόγως']);
});
test('El don queda en borrador y se conserva el final abierto',()=>{
 assert.equal(d.estudio51.don.estado,'borrador');
 assert.equal(d.estudio51.don.enigma,don.enigma);
 assert.match(don.pan,/pan/);assert.match(don.tribunal,/Fedro/);
 assert.ok(c.ergon_revisado.fedro.endsWith(cierre));
 assert.deepEqual(c.ergon_revisado.lectura_fedro,lectura);
});
test('Los seis ejemplos Cypher y el enlace de cada nota con su pregunta',()=>{
 const b=graphBuilder('prueba','prueba');
 for(const [k,v] of Object.entries(d.destinos))if(!v.padre&&v.clase!=='Paseo')b.node(k,v.clase,{titulo:v.titulo});
 for(const q of c.horizontes_abiertos)b.node('horizonte:'+q.id,'Interrogante',{...q});
 proyectarNotas(b,d);
 const g=b.finish();
 assert.deepEqual(g.issues,[]);
 const result=ejemplosNotas.map(([,q])=>runGraphQuery(q,g));
 assert.deepEqual(result.map(r=>r.total),[14,15,4,5,5,3]);
 for(const t of temas)assert.ok(result[0].rows.some(r=>r['h.id']===t.id&&r['r.orden']===t.orden&&r['r.formulacion']===t.pregunta));
 assert.equal(runGraphQuery("MATCH (n:Nota)-[r:ABRE_PREGUNTA]->(h:Interrogante) WHERE r.estudio = 'I.13 §51' RETURN n, r, h LIMIT 20",g).total,14);
});
test('Edición local, duplicados y pérdidas de anclas',()=>{
 const edit=structuredClone(base);edit.notas.find(n=>n.id===U).texto+=' Cambio local';
 assert.throws(()=>ampliarNotas(edit,base),/edición local/);
 const dupe=structuredClone(doc);dupe.catalogo.horizontes_abiertos.at(-1).pregunta=temas[1].pregunta;
 assert.throws(()=>ampliar(dupe),/ya registrado/);
 const incompleta=structuredClone(e);incompleta.usos=incompleta.usos.filter(u=>u.nota!==U||u.destino!==ficha);
 assert.throws(()=>validar(c,incompleta),/unísono/);
});
