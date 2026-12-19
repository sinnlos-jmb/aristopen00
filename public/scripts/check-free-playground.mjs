import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {buildFreeGraph} from '../js/lab/freeGraph.js';
import {editions} from '../js/lab/freeSources.js';
import {buildTagTrees} from '../js/lab/tagTreesGraph.js';
import {construirModeloArquitectura} from '../js/lab/architectureModel.js';
import {EDUCATION_PILOT as data} from '../js/bot/educationPilotData.js';
import {buildIntegratedEducation} from '../js/lab/educationIntegrated.js';
import {buildSheetNetwork} from '../js/lab/educationSheetNetwork.js';
import {buildEducationQueryGraph} from '../js/lab/educationCypher.js';
import {buildPropositionPilot} from '../js/lab/propositionPilot.js';
import {buildArgumentPilot} from '../js/lab/argumentPilot.js';
import {buildErgonSheet} from '../js/lab/ergonComparativeSheet.js';
import {buildErgonQueryGraph} from '../js/lab/ergonQueryGraph.js';
import {networkExamples} from '../js/lab/graphExamples.js';
import {structureExample} from '../js/lab/bookContext.js';
import {runGraphQuery} from '../js/lab/graphQuery.js';
import {resultExplorer} from '../js/lab/graphResult.js';
import {prepareFreeQuestion,preferences} from '../js/lab/freeDialogue.js';
import {mountFreeGraph} from '../js/views/labFreePlaygroundView.js';
const load=name=>JSON.parse(readFileSync(new URL('../lab/'+name+'.json',import.meta.url)));
const catalog=load('n1u1935e-nucleos-semanticos'),pilot=load('proposiciones-ergon-piloto');
const proposal=load('n1u1-propuestas-libro-i');
const editorial=Object.fromEntries(Object.entries(editions).map(([k,v])=>[k,load(v)]));
const revision=catalog.revision_catalogo;
const anchorMatches=(s,a)=>s.includes(a);

// Pilotos, arquitectura propuesta y referencias originales. Índices de texto,
// conceptos y momentos registrados reducidos, sin acceso a la base en producción.
export function fixture(){
 const units=new Map(proposal.macrounidades_propuestas.flatMap(m=>m.unit_ids.map(id=>[id,{id,titulo:id,subunidades:[]}])));
 const subs=new Map(),paragraphs=new Map(),passages=new Map();
 function include(uid,id){
  if(subs.has(id))return;
  const s={id,titulo:id};subs.set(id,s);units.get(uid).subunidades.push(s);
 }
 for(const m of proposal.momentos_propuestos_I_V)for(const s of m.sub_ids)include(m.unidad_id,s);
 const evidence=[...catalog.nucleos.flatMap(n=>n.evidencias),...pilot.proposiciones.flatMap(p=>p.evidencias)];
 for(const e of evidence){
  const id=e.parrafo_local;include(e.unidad,e.subunidad);
  if(!paragraphs.has(id))paragraphs.set(id,{number:id,gr:'εἰ δ᾽ ἐστὶν ',es:'Contexto de prueba'});
  paragraphs.get(id).gr+=e.gr_ancla+' ';
  passages.set(e.subunidad,{es:'Texto de prueba',gr:e.gr_ancla,paragraphs:[id]});
 }
 for(const f of editorial.sheets.fichas)for(const p of f.pasos||[])include("confirmacion",p.sub_id);
 for(const f of editorial.bridges.puentes)for(const a of f.apoyos)include("confirmacion",a.sub_id);
 for(const f of editorial.network.fichas)for(const a of f.apoyos)include(f.contextos.unidades.at(-1).id,a.sub_id);
 for(const s of editorial.index.subfichas)for(const id of s.pasajes)include('ergon',id);
 for(const s of data.pasos)for(const id of s.subunidades)include('alma_virtudes',id);
 for(const u of units.values())if(!proposal.momentos_propuestos_I_V.some(m=>m.unidad_id===u.id)){
  if(!u.subunidades.length)include(u.id,'test-'+u.id);
  u.articulacion={momentos:[{id:'I',titulo:u.id,subs:u.subunidades.map(s=>s.id)}]};
 }
 const cs=new Map();
 for(const n of catalog.nucleos)for(const v of n.manifestaciones){
  const id=v.concepto.split(':')[1];
  if(!cs.has(id))cs.set(id,{id,label:id,sentidos:[]});
  const c=cs.get(id);
  if(v.sentido&&!c.sentidos.some(s=>s.id===v.sentido))c.sentidos.push({id:v.sentido});
 }
 const lectura={revision,sha256_texto:catalog.texto.sha256,estatico:{raices:[...cs.values()]},funcional:{categorias:[...cs.values()],aristas:[]},
  tags:{unidades:[...units.values()],faqs:[{id:'educacion',pregunta:data.pregunta,pasajes:[{ref:'1094b10-11'}]}]}};
 const graph=buildTagTrees(lectura),check={graph,paragraphs,issues:[],nodes:new Map(catalog.nucleos.map(n=>[n.id,n])),
  concepts:new Map(graph.nodes.map(n=>[n.uid,n])),transitions:new Map(catalog.transiciones.entries())};
 const structure=construirModeloArquitectura(lectura,proposal);
 const book={id:'I',chapters:[{number:1,paragraphs:[...paragraphs.values()]}]};
 const education=buildIntegratedEducation({data,catalog,lectura,check});
 const base={...buildPropositionPilot({pilot,catalog,lectura,check,passages,anchorMatches}),documentary:{check,passages}};
 const argument=buildArgumentPilot({base,extension:load('articulaciones-ergon-piloto'),documentary:base.documentary,anchorMatches});
 const ergon=buildErgonSheet({data:load('ficha-ergon-comparativa'),argument,base});
 return {corpus:{book,lectura,catalog},check,structure,education,ergon,editorial,readings:[]};
}
const sample=fixture(),g=buildFreeGraph(sample);
const query=q=>runGraphQuery(q,g);
test('catálogo único, cuatro tramos, trece unidades y dieciséis núcleos',()=>{
 assert.equal(g.counts.get('Macrounidad'),4);assert.equal(g.counts.get('Unidad'),13);assert.equal(g.counts.get('Nucleo'),16);
 assert.equal(query(structureExample.query).total,16);
 assert.equal(query('MATCH (m:Momento)-[:CONTIENE_SUBUNIDAD]->(s:Subunidad) RETURN s').total,g.counts.get('Subunidad'));
 for(const m of ['registrado','propuesto'])assert.ok(query("MATCH (m:Momento) WHERE m.origen = '"+m+"' RETURN m").total);
 assert.throws(()=>buildFreeGraph({...sample,structure:{...sample.structure,revision:'otra'}}),/revisiones/);
});
test('galería global con conexiones reales, cinco pasos y cuatro macrounidades',()=>{
 for(const ex of networkExamples.libre){
  const r=query(ex.query);assert.ok(r.nodes.length>2&&r.edges.length>1,ex.title);
  const context=JSON.parse(prepareFreeQuestion(g,{...r,baseNodes:new Set(),baseEdges:new Set()},'¿Qué se sigue?',[]).context);
  assert.equal(context.nodos.length,r.nodes.length);assert.equal(context.aristas.length,r.edges.length);
 }
 const r=query(networkExamples.libre[1].query);
 assert.equal(r.nodes.filter(n=>n.label==='Macrounidad').length,4);
 assert.equal(r.nodes.filter(n=>n.label==='Paso').length,5);
 assert.equal(r.nodes.filter(n=>n.key==='nucleo:n15').length,1);
});
test('las dos fichas incluyen solo la arquitectura pertinente en el catálogo completo',()=>{
 const {structure,education,ergon}=sample;
 const edu=buildEducationQueryGraph(buildSheetNetwork(education),{...education,structure});
 const erg=buildErgonQueryGraph({...ergon,base:{...ergon.base,structure}});
 assert.equal(runGraphQuery(structureExample.query,edu).total,8);
 assert.equal(runGraphQuery(structureExample.query,erg,g.schema).total,2);
 const state={expanded:new Set(),semantic:true};
 assert.equal([...buildErgonQueryGraph({...ergon,base:{...ergon.base,structure}},{scope:'visible',state}).nodes.values()].some(n=>n.label==='Unidad'),false);
});
test('el contexto sigue la expansión y contracción sin filtrar relaciones ocultas',()=>{
 const result=query("MATCH (n:Nucleo) WHERE n.id = 'n15' RETURN n"),model=resultExplorer(g,result);
 function capture(choices=[]){
  const view=model.project();
  const snapshot={nodes:[...view.nodes].map(k=>g.nodes.get(k)),edges:[...view.edges].map(k=>g.edges.get(k)),...model};
  const built=prepareFreeQuestion(g,snapshot,'¿Cómo entender el comparativo?',choices);
  const context=JSON.parse(built.context);
  assert.deepEqual(context.nodos.map(x=>x[0]),[...view.nodes]);
  assert.deepEqual(context.aristas.map(x=>x[3]),[...view.edges]);
  return built;
 }
 const initial=capture();
 model.toggle('nucleo:n15');const expanded=capture(Object.keys(preferences));
 assert.notEqual(initial.context,expanded.context);assert.doesNotMatch(initial.prompt,/Anexo/);
 for(const k of Object.values(preferences))assert.ok(expanded.prompt.includes(k));
 assert.match(expanded.prompt,/Podés omitir/);
 model.toggle('nucleo:n15');assert.deepEqual(capture(),initial);
 assert.throws(()=>prepareFreeQuestion(g,{nodes:[...g.nodes.values()],edges:[...g.edges.values()],...model},'¿Qué?',[]),/excede/);
});
function panelFixture(){
 const doc={createElement(tag){
  return {tag,value:'',ownerDocument:doc,children:[],style:{},events:{},attrs:{},
   get childNodes(){return this.children;},get firstChild(){return this.children[0];},
   prepend(x){x.remove();x.parent=this;this.children.unshift(x);},
   append(...xs){for(const x of xs){x.remove();x.parent=this;this.children.push(x);}},
   replaceChildren(...xs){this.children=[];this.append(...xs);},
   remove(){if(this.parent)this.parent.children=this.parent.children.filter(x=>x!==this);this.parent=null;},
   replaceWith(...xs){const p=this.parent;this.remove();p.append(...xs);},
   setAttribute(k,v){this.attrs[k]=v;},addEventListener(k,fn){this.events[k]=fn;},
   focus(){},find(fn){if(fn(this))return this;for(const x of this.children){const r=x.find(fn);if(r)return r;}},
   querySelector(tag){return this.find(x=>x.tag===tag);}
  };
 }};
 const panel=doc.createElement('details'),old=doc.createElement('textarea');
 panel.append(doc.createElement('summary'),old);
 return {panel,old,click:t=>panel.find(x=>x.tag==='button'&&x.textContent===t).events.click()};
}
test('UI · solo envía con confirmación explícita y conserva la vista enviada',async()=>{
 const {panel,click}=panelFixture(),controller=new AbortController();
 const calls=[];let answer;
 const request=async(url,options)=>{
  calls.push(options);
  assert.equal(url,'/api/llm/bots');
  const schema='agora.bot-lab.v1';
  if(!options.method)return {ok:true,json:async()=>({schema,profiles:[{id:'demo',label:'Prueba',model:'local'}],remaining:1})};
  return new Promise(resolve=>{answer=()=>resolve({ok:true,json:async()=>({schema,requestId:JSON.parse(options.body).requestId,
    format:'texto',status:'valid',remaining:0,raw:'Resultado de prueba'})});});
 };
 const pg=mountFreeGraph(panel,g,controller.signal,{request,load:async()=>{throw Error('Sin lienzo');}});
 const button=t=>panel.find(x=>x.tag==='button'&&x.textContent===t);
 const question=panel.find(x=>x.tag==='textarea'&&x.placeholder);
 question.value='¿Qué evidencia tenemos?';question.events.input();
 assert.equal(calls.length,0);
 assert.equal(button('Enviar pregunta').disabled,true);
 await click('Consultar modelos y cupo');
 click('Bien común y texto');click('Desplegar vecinos');
 const cb=panel.find(x=>x.type==='checkbox'&&x.value==='faqs');
 cb.checked=true;cb.events.change();
 const pending=click('Enviar pregunta');
 await click('Enviar pregunta');assert.equal(calls.length,2);
 const body=JSON.parse(calls[1].body),received=JSON.parse(body.context);
 assert.equal(body.bibliography,false);assert.equal(body.access,'libre');
 assert.match(body.prompt,/Preguntas frecuentes/);assert.doesNotMatch(body.prompt,/Comentaristas/);
 assert.ok(received.nodos.some(n=>n[2]==='E'));assert.ok(received.aristas.some(e=>e[4]==='E'));
 click('Solo coincidencias');answer();await pending;
 assert.ok(panel.find(x=>x.textContent?.includes('vista anterior')));
 assert.equal(button('Enviar pregunta').disabled,true);
 pg.prepare('');assert.ok(panel.find(x=>x.textContent?.includes('Primero ejecutá')));
 controller.abort();pg.destroy();
});

import {buildInterpreterGraph,specs} from '../js/lab/interpreterMaps.js';
import {documents} from '../js/lab/freeSources.js';
import {owensExample} from '../js/lab/graphExamples.js';
import {loadInterpreterBackend,readGraphLiteral} from '../../src/llm/botInterpreters.js';
test('mapas compartidos con el banco, autoría y referencias a otras obras',async()=>{
 const read=file=>readFileSync(new URL('../grafos/textos/js/'+file,import.meta.url),'utf8');
 const readings=documents.map(id=>[id,JSON.parse(read('data/'+id+'.json'))]);
 const maps=specs.map(s=>[s[0],buildInterpreterGraph(s,read(s[1]+'.data.js'),new Map(readings).get(s[2]))]);
 const all=buildFreeGraph({...sample,readings,maps});
 const backend=await loadInterpreterBackend();
 assert.equal(all.counts.get('MapaInterprete'),7);
 assert.equal(all.counts.get('NodoInterprete'),backend.inventory.reduce((sum,m)=>sum+m.nodes,0));
 assert.equal(all.counts.get('Comentario'),288);
 assert.throws(()=>readGraphLiteral('const NODES = [alert(1)];','NODES'));
 const r=runGraphQuery(owensExample.query,all);
 assert.equal(r.edges.length,5);
 const model=resultExplorer(all,r);
 const p=prepareFreeQuestion(all,{...model,nodes:r.nodes,edges:r.edges},'¿Qué función cumple el órgano?',['otras','comentaristas']);
 assert.match(p.context,/lectura_propia/);
 assert.match(p.prompt,/referencia editorial, sin cotejo literal/);
 assert.match(p.prompt,/DA II/);
});
