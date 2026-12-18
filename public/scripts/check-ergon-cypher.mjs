import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {buildPropositionPilot} from '../js/lab/propositionPilot.js';
import {buildArgumentPilot} from '../js/lab/argumentPilot.js';
import {buildErgonSheet,projectErgonSheet,revealErgonNode,checkErgonAnswer,ROOT,describeProposition} from '../js/lab/ergonComparativeSheet.js';
const load=name=>JSON.parse(readFileSync(new URL('../lab/'+name,import.meta.url),'utf8'));
const source=load('proposiciones-ergon-piloto.json'),ext=load('articulaciones-ergon-piloto.json');
const norm=s=>String(s).normalize('NFD').replace(/\p{M}/gu,'').replace(/[^\p{L}\p{N}]/gu,'').toLowerCase();
const anchorMatches=(s,a)=>norm(s).includes(norm(a));
// Fixture sintética: referencias y anclas reales, no instantánea completa del corpus.
function fixture(){
 const pilot=structuredClone(source),extension=structuredClone(ext),revision=pilot.revision_catalogo,sha256=pilot.sha256_texto;
 const evidencias=pilot.proposiciones.slice(1).map(p=>{const {indice_n02,...e}=p.evidencias[0];return {...e,obra:'EN',libro:1};});
 const manifestaciones=[{id:'funcion',concepto:'estatico:ergon_funcion'},{id:'ejercicio',concepto:'estatico:energeia_actividad',sentido:'ejercicio'},{id:'razon',concepto:'estatico:logos',sentido:'razon'}];
 const nucleus={id:'n02',unidad:'ergon',evidencias,manifestaciones};
 const n04={id:'n04',unidad:'ergon',evidencias:[{obra:'EN',libro:1,unidad:'ergon',subunidad:'1098a16-18',parrafo_local:27,gr_ancla:'τὸ ἀνθρώπινον ἀγαθὸν ψυχῆς ἐνέργεια γίνεται κατ᾽ ἀρετήν'},{obra:'EN',libro:1,unidad:'ergon',subunidad:'1098a18-20',parrafo_local:27,gr_ancla:'Ἔτι δ᾽ ἐν βίῳ τελείῳ'}]};
 const catalog={revision_catalogo:revision,texto:{sha256},nucleos:[nucleus,n04]};
 const es=pilot.proposiciones.map(p=>p.evidencias[0]).concat(n04.evidencias),subunidades=es.map(e=>({id:e.subunidad}));
 const momentos=[{id:'II',titulo:'La criba de lo propio',subs:subunidades.slice(0,2).map(s=>s.id)},{id:'III',titulo:'El argumento',subs:subunidades.slice(2,4).map(s=>s.id)},{id:'IV',titulo:'Una vida entera',subs:[subunidades[4].id]}];
 const lectura={revision,sha256_texto:sha256,tags:{unidades:[{id:'ergon',subunidades,articulacion:{momentos}}]}};
 const paragraphs=new Map([[26,{gr:es.slice(0,2).map(x=>x.gr_ancla).join(' '),es:'Párrafo paralelo de prueba'}],[27,{gr:'εἰ δ᾽ ἐστὶν '+es.slice(2).map(x=>x.gr_ancla).join(' '),es:'Párrafo paralelo de prueba'}]]);
 const check={nodes:new Map([['n02',nucleus],['n04',n04]]),paragraphs,concepts:new Map(manifestaciones.map(m=>[m.concepto,{}])),issues:[],graph:{revision,issues:[]}};
 const passages=new Map(es.map(e=>[e.subunidad,{es:'Pasaje de prueba',gr:e.gr_ancla,paragraphs:[e.parrafo_local]}]));
 const base=buildPropositionPilot({pilot,catalog,lectura,check,passages,anchorMatches});
 return {extension,base,documentary:{check,passages},anchorMatches};
}
const catalog=load('ficha-ergon-comparativa.json');
function setup(){const f=fixture();const argument=buildArgumentPilot(f);const base={...f.base,documentary:f.documentary};return {data:structuredClone(catalog),argument,base};}
const build=()=>buildErgonSheet(setup());

import {buildErgonQueryGraph} from '../js/lab/ergonQueryGraph.js';
import {compileErgonQuery,runErgonQuery,ERGON_EXAMPLES} from '../js/lab/ergonCypher.js';
const query=(q,opts)=>runErgonQuery(q,buildErgonQueryGraph(build(),opts));
test('todos los ejemplos se ejecutan sobre las 13 proposiciones y las cinco articulaciones',()=>{for(const ex of ERGON_EXAMPLES){const r=query(ex.query);assert.ok(r.total>0,ex.title);assert.ok(r.nodes.length);assert.equal(r.revision,source.revision_catalogo);}});
test('identidad, procedencia y roles locales sin duplicar la proposición',()=>{const r=query(ERGON_EXAMPLES[2].query);assert.equal(r.total,2);assert.deepEqual(r.rows.map(x=>x['r.rol']).sort(),['contexto','premisa']);assert.equal(r.nodes.filter(n=>n.props.id==='prop.ach89.menor').length,1);});
test('núcleo del sujeto con identidad léxica, no coincidencia textual',()=>{const r=query(ERGON_EXAMPLES[3].query);assert.ok(r.rows.some(x=>x['p.id']==='prop.ergon.p03'));assert.ok(r.rows.every(x=>x['l.lema']==='función'));assert.ok(!r.rows.some(x=>x['p.id']==='prop.ergon.p04'));});
test('sentido inverso recupera fichas sin invertir el significado de relaciones',()=>{const r=query(ERGON_EXAMPLES[4].query);assert.ok(r.rows.some(x=>x['f.id']==='ficha.ergon.gl89'));assert.ok(r.edges.every(e=>['USA_LEXEMA','CONTIENE_PROPOSICION','USA_ARTICULACION'].includes(e.type)));});
test('un camino limitado conserva las dos entradas del nexo, no genera conclusión automática',()=>{const r=query(ERGON_EXAMPLES[5].query+' LIMIT 1');assert.equal(r.total,2);assert.equal(r.rows.length,1);assert.equal(r.truncated,true);assert.deepEqual(r.rows[0].n.desde,['prop.ach89.mayor','prop.ach89.menor']);assert.equal(r.edges.length,2);assert.ok(!r.edges.some(e=>e.from==='prop.ach89.mayor'&&e.to==='prop.ach89.conclusion'));});
test('el argumento abierto no recibe nexos',()=>{const r=query("MATCH (a:Articulacion)-[:CONTIENE_NEXO]->(n:Nexo) WHERE a.id = 'art.ergon.abierto' RETURN n");assert.equal(r.total,0);});
test('fuentes, momentos y anclas preservados',()=>{const r=query(ERGON_EXAMPLES[6].query);assert.deepEqual(r.rows.map(x=>x['m.id']),['III','IV']);assert.ok(r.rows.every(x=>x['e.gr_ancla']));const s=query("MATCH (p:Proposicion)-[:FUNDAMENTADO_EN]->(e:Evidencia)-[:PROCEDE_DE]->(f:Fuente) WHERE p.id = 'prop.gl89.a1' RETURN f.id, e.localizador");assert.equal(s.rows[0]['e.localizador'],'III, A1');});
test('visible consulta exclusivamente el subgrafo desplegado',()=>{const net=build(),state={expanded:new Set([ROOT]),semantic:true};const g=buildErgonQueryGraph(net,{scope:'visible',state});assert.equal(g.nodes.size,4);assert.equal(g.edges.size,3);assert.equal(runErgonQuery(ERGON_EXAMPLES[0].query,g).total,0);state.expanded.add('ficha.ergon.ach89');state.expanded.add('art.ach89.silogismo');assert.equal(runErgonQuery(ERGON_EXAMPLES[5].query,buildErgonQueryGraph(net,{scope:'visible',state})).total,2);state.semantic=false;assert.equal(runErgonQuery(ERGON_EXAMPLES[5].query,buildErgonQueryGraph(net,{scope:'visible',state})).total,0);});
test('rechaza mutaciones, múltiples sentencias, comentarios, funciones, longitudes variables y etiquetas desconocidas',()=>{for(const q of ["CREATE (n:Ficha)","MATCH (n:Ficha) DELETE n", "MATCH (n:Ficha) RETURN n; MATCH (p:Proposicion) RETURN p", "MATCH (n:Ficha) RETURN n // comentario","MATCH (n:Ficha) RETURN count(n)","MATCH (n:Ficha)-[:SUBFICHA*]->(m:Ficha) RETURN m","MATCH (n:Inventada) RETURN n","MATCH (n:Ficha) RETURN n LIMIT 51","MATCH (n:Ficha) RETURN x", "MATCH (n:Ficha) WHERE n.id = 'x' OR n.id = 'y' RETURN n"]){assert.throws(()=>compileErgonQuery(q),undefined,q);}});
test('DISTINCT, AND, relación nombrada y propiedades ausentes',()=>{const r=query("MATCH (a:Articulacion)-[r:CONTIENE_PROPOSICION]->(p:Proposicion) WHERE a.fuenteId = 'bib.achtenberg.1989' AND r.rol = 'premisa' RETURN DISTINCT a.id");assert.equal(r.total,1);assert.equal(query('MATCH (p:Proposicion) RETURN DISTINCT p.inexistente').total,1);});
test('consulta no muta la red ni estado del grafo',()=>{const n=build(),state={expanded:new Set([ROOT]),semantic:true,selected:ROOT,viewport:{zoom:.6,pan:{x:20,y:30}}};const before=structuredClone(state),edges=structuredClone(n.edges);runErgonQuery(ERGON_EXAMPLES[4].query,buildErgonQueryGraph(n,{scope:'catalogo',state}));assert.deepEqual(state,before);assert.deepEqual(n.edges,edges);});
test('negación local y condicional accesibles por las estructuras gramaticales',()=>{const r=query("MATCH (s:Sintagma)-[:NEGADOR]->(o:Ocurrencia)-[:TIENE_LEXEMA]->(l:Lexema) WHERE l.id = 'lex.es.no' RETURN s.texto, o.forma");assert.ok(r.rows.some(x=>x['s.texto']==='no sin razón'));assert.equal(query("MATCH (p:Proposicion) WHERE p.id = 'prop.ergon.p03' RETURN p.modalidad").rows[0]['p.modalidad'],'antecedente_condicional');});
test('todas las aristas tienen extremos reales y tipos autorizados',()=>{const g=buildErgonQueryGraph(build());assert.ok(g.nodes.size>31);for(const e of g.edges.values()){assert.ok(g.nodes.has(e.from)&&g.nodes.has(e.to));assert.ok(e.type);}});

// Dobles mínimos de DOM y Cytoscape; no equivalen a un navegador real.
import {mountErgonCypher} from '../js/lab/ergonCypherView.js';
function dom(){const doc={createElement:tag=>({tag,ownerDocument:doc,children:[],attrs:{},events:{},style:{},append(...xs){this.children.push(...xs);},replaceChildren(...xs){this.children=xs;},setAttribute(k,v){this.attrs[k]=v;},addEventListener(k,f){this.events[k]=f;},focus(){}})};return doc.createElement('root');}
function all(el,fn){if(!el||typeof el!=='object')return [];return [...(fn(el)?[el]:[]),...el.children.flatMap(x=>all(x,fn))];}
const first=(el,fn)=>all(el,fn)[0];
const click=(el,t)=>{const b=first(el,x=>x.tag==='button'&&x.textContent===t);assert.ok(b,t);b.events.click();};
const tick=()=>new Promise(r=>setImmediate(r));
const uiState=()=>({expanded:new Set([ROOT]),selected:ROOT,semantic:true,viewport:{zoom:.7,pan:{x:1,y:2}}});
test('solapa ejecuta, cambia ámbito y conserva consultas en memoria local',()=>{const root=dom(),state=uiState(),session={};const m=mountErgonCypher(root,build(),state,session);click(root,'Ejecutar consulta');assert.ok(first(root,x=>x.tag==='table'));assert.equal(session.history.length,1);const select=first(root,x=>x.tag==='select');select.value='visible';select.events.change();assert.ok(!first(root,x=>x.tag==='table'));click(root,'Ejecutar consulta');assert.ok(first(root,x=>x.textContent?.startsWith('Sin coincidencias')));assert.equal(session.history.length,2);m.destroy();});
test('resultado vuelve a una identidad original únicamente mediante acción explícita',()=>{const root=dom(),state=uiState(),session={query:ERGON_EXAMPLES[2].query};let selected;const m=mountErgonCypher(root,build(),state,session,{reveal:id=>{selected=id;}});click(root,'Ejecutar consulta');assert.equal(selected,undefined);const buttons=all(root,x=>x.tag==='button'&&x.textContent==='Ver en red');assert.ok(buttons.length);buttons[0].events.click();assert.ok(selected);assert.deepEqual(state.viewport,{zoom:.7,pan:{x:1,y:2}});m.destroy();});
test('desmontaje invalida la carga tardía del grafo de resultados',async()=>{const root=dom(),state=uiState();let resolve,calls=0;const m=mountErgonCypher(root,build(),state,{},{load:()=>new Promise(r=>resolve=r)});click(root,'Ejecutar consulta');click(root,'Dibujar resultado');await tick();m.destroy();resolve(()=>{calls++;return {destroy(){}};});await tick();assert.equal(calls,0);});

import {networkExamples} from '../js/lab/graphExamples.js';
test('galería de érgon · premisas, lecturas y usos del lema recuperan redes conectadas',()=>{
 const sizes=networkExamples.ergon.map(ex=>{
  const r=query(ex.query);return [r.nodes.length,r.edges.length];
 });
 assert.deepEqual(sizes,[[4,3],[9,8],[7,6]]);
});
