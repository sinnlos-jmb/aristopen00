import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {EDUCATION_PILOT as edu} from '../public/js/bot/educationPilotData.js';
import {lectura} from '../m27a51/caso.mjs';
import {resolver,documento} from './notas.mjs';
import {filtrar,proyectarNotas,ejemplosNotas} from './notasLaterales.mjs';
import {graphBuilder} from '../public/js/lab/freeGraph.js';
import {runGraphQuery} from '../public/js/lab/graphQuery.js';
const leer=f=>JSON.parse(readFileSync(new URL(f,import.meta.url),'utf8'));
const ed=leer('./edicion.json'),ctx=[edu,lectura,leer('../m27/edicion.json')];
const d=documento({revision:'pruebas',edicion:ed},ctx);
test('Edición inicial y textos de origen',()=>{
 assert.deepEqual([d.notas.length,d.usos.length,new Set(d.usos.map(u=>u.destino)).size],[15,47,22]);
 for(const [id,v] of Object.entries(edu.notas_laterales))assert.equal(d.notas.find(n=>n.id===id).texto,v.texto);
 assert.ok(d.notas.find(n=>n.id==='fedro.tribunal').texto.includes(lectura.alcance));
});
test('Búsqueda y filtros',()=>{
 assert.equal(filtrar(d,'','δεινοτης')[0].id,'fedro.deinotes');
 assert.equal(filtrar(d,'','φυσις','Hipótesis').length,1);
 assert.equal(filtrar(d,'parrafo:51').length,4);
 assert.equal(filtrar(d,'paso:p4','','',edu.pasos[3].notas_laterales).some(n=>n.id==='proyecto.unisono'),true);
 assert.equal(filtrar(d,'parrafo:1').length,0);
});
test('Una modificación llega a los cinco contextos de la δεινότης',()=>{
 const copia=structuredClone(ed);
 copia.notas.find(n=>n.id==='fedro.deinotes').texto='Ensayo editorial';
 const editado=documento({revision:'otra',edicion:copia},ctx);
 assert.notEqual(d.huella,editado.huella);
 assert.equal(Object.keys(d.destinos).filter(k=>filtrar(editado,k,'ensayo editorial').length).length,5);
 assert.equal(filtrar(d,'','ensayo editorial').length,0);
});
test('Las notas y vínculos heredados conservan su identidad. El resto de las notas se distingue por colección.',()=>{
 const b=graphBuilder('prueba','prueba');
 for(const [k,v] of Object.entries(d.destinos))if(!v.padre&&v.clase!=='Paseo')b.node(k,v.clase,{titulo:v.titulo});
 b.node('nota:otra','Nota',{titulo:'Otra',estado:'abierta'});
 for(const p of edu.pasos)for(const id of p.notas_laterales){
  const k='nota:'+id;
  if(!b.graph.nodes.has(k))b.node(k,'Nota',{id});
  b.link('paso:'+p.id,k,'TIENE_NOTA');
 }
 proyectarNotas(b,d);
 const g=b.finish();
 assert.deepEqual(g.issues,[]);
 assert.equal(g.counts.get('Nota'),16);
 assert.equal([...g.edges.values()].filter(e=>e.type==='TIENE_NOTA'&&e.props.motivo).length,47);
 assert.deepEqual(ejemplosNotas.map(([,q])=>runGraphQuery(q,g).rows.length),[15,3,5,5,3]);
});
for(const [nombre,cambiar] of [
 ['identidad duplicada',v=>v.notas.push(v.notas[0])],
 ['uso duplicado',v=>v.usos.push(v.usos[0])],
 ['destino inexistente',v=>v.usos[0].destino='parrafo:53'],
 ['nota inexistente',v=>v.usos[0].nota='ajena'],
 ['tipo desconocido',v=>v.notas[0].tipo='otro'],
 ['pregunta ausente',v=>delete v.notas.at(-1).pregunta],
 ['hipótesis cerrada',v=>v.notas.at(-1).estado='propuesta'],
 ['nota huérfana',v=>v.usos=v.usos.filter(u=>u.nota!=='proyecto.maximizar')],
 ['pérdida de un uso del piloto',v=>v.usos=v.usos.filter(u=>u.destino!=='paso:p2')]
])test('Se rechaza '+nombre,()=>{const v=structuredClone(ed);cambiar(v);assert.throws(()=>resolver(v,...ctx))});

