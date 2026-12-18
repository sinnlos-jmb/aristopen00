import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {EDUCATION_PILOT as data} from '../js/bot/educationPilotData.js';
import {buildIntegratedEducation} from '../js/lab/educationIntegrated.js';
import {buildSheetNetwork,ROOT,SHEETS,projectSheetNetwork} from '../js/lab/educationSheetNetwork.js';
import {buildEducationQueryGraph,revealEducationNode,EDUCATION_EXAMPLES} from '../js/lab/educationCypher.js';
import {buildVisibleQueryGraph,visibleExamples} from '../js/lab/visibleGraphCypher.js';
import {runGraphQuery} from '../js/lab/graphQuery.js';
import {selectionQuery} from '../js/lab/graphPlayground.js';

// Pasos y núcleos del piloto. Índices de lectura y etiquetas mínimos para la prueba.
const catalog=JSON.parse(readFileSync(new URL('../lab/n1u1935e-nucleos-semanticos.json',import.meta.url)));
const revision=catalog.revision_catalogo,textHash=catalog.texto.sha256;
const nodes=new Map(catalog.nucleos.map(n=>[n.id,n]));
const concepts=new Map(catalog.nucleos.flatMap(n=>n.manifestaciones.map(v=>[v.concepto,{label:v.concepto}])));
const check={nodes,concepts,paragraphs:new Map(),transitions:new Map(catalog.transiciones.entries()),graph:{revision}};
const subunidades=[...new Set(data.pasos.flatMap(p=>p.subunidades))].map(id=>({id}));
const lectura={revision,sha256_texto:textHash,tags:{faqs:[{id:'faq',pregunta:data.pregunta}],unidades:[{id:'u',subunidades}]}};
const m=buildIntegratedEducation({data,catalog,lectura,check});
const net=buildSheetNetwork(m),full=buildEducationQueryGraph(net,m);
const query=(s,g=full)=>runGraphQuery(s,g);
const active=state=>buildEducationQueryGraph(net,m,{scope:'visible',state});
const [nature,desire,law,listener]=SHEETS.map(s=>s.id);

test('Educación · los cinco ejemplos producen caminos con extremos y procedencia',()=>{
 for(const {query:q} of EDUCATION_EXAMPLES){
  const r=query(q);assert.ok(r.total>0,q);assert.equal(r.revision,revision);assert.equal(r.textHash,textHash);
  for(const path of r.paths)assert.equal(path.nodes.length,path.edges.length+1);
 }
 for(const e of full.edges.values())assert.ok(full.nodes.has(e.from)&&full.nodes.has(e.to));
 assert.equal(query('MATCH (n:Nucleo) RETURN n').total,8);
 assert.equal(query('MATCH (p:Paso) RETURN p').total,5);
 assert.ok(query('MATCH (s:Subunidad) RETURN s').total>=subunidades.length);
});
test('Formación del oyente tiene dos padres y una sola identidad',()=>{
 assert.equal(query(EDUCATION_EXAMPLES[0].query).total,2);
 const q="MATCH (a)-[:SUBFICHA]->(s) WHERE s.id = '"+listener+"' RETURN DISTINCT s";
 assert.equal(query(q).total,1);
});
test('n15 conserva ambos usos y una única identidad',()=>{
 const r=query(EDUCATION_EXAMPLES[1].query);
 assert.deepEqual(r.rows.map(row=>[row['p.id'],row['r.rol']]),[['p1','referencia'],['p5','antecedente']]);
 assert.equal(r.nodes.filter(n=>n.label==='Nucleo').length,1);
});
test('el grafo visible respeta ramas y filtros sin agregar material del catálogo',()=>{
 const state={expanded:new Set([ROOT,law]),semantic:true};
 const g=active(state),v=projectSheetNetwork(net,state.expanded);
 assert.deepEqual(new Set(g.nodes.keys()),v.nodes);assert.deepEqual(new Set(g.edges.keys()),v.edges);
 assert.equal(query(EDUCATION_EXAMPLES[1].query,g).total,0);
 assert.equal(query(EDUCATION_EXAMPLES[2].query,g).rows[0]['r.roles'].length,2);
 state.expanded=new Set(net.branches.keys());state.semantic=false;
 assert.equal(query(EDUCATION_EXAMPLES[4].query,active(state)).total,0);
 state.semantic=true;assert.ok(query(EDUCATION_EXAMPLES[4].query,active(state)).total>0);
});
test('revelar una identidad usa la rama ya abierta y conserva la cámara',()=>{
 const state={expanded:new Set([ROOT,desire]),viewport:{zoom:.6,pan:{x:3,y:4}}};
 assert.ok(revealEducationNode(net,state,listener));assert.ok(!state.expanded.has(nature));
 assert.ok(revealEducationNode(net,state,'nucleo:n13'));assert.ok(active(state).nodes.has('nucleo:n13'));
 assert.ok(!revealEducationNode(net,state,'paso:p1'));assert.equal(state.selected,'nucleo:n13');
 assert.deepEqual(state.viewport,{zoom:.6,pan:{x:3,y:4}});
});

function fixture(origin='paseos'){
 const paseo=origin==='paseos',items=new Map(),visible={nodes:new Set(),edges:new Set()};
 const put=(set,id,x)=>{set.add(id);items.set(id,{id,label:id,...x});};
 const n=(id,kind,props)=>put(visible.nodes,id,{kind,...props});
 const e=(id,kind,source,target)=>put(visible.edges,id,{kind,source,target});
 for(const [index,id] of ['a','b'].entries())n(id,paseo?'guiado':'nucleo',{index:paseo?index:undefined,focus:'n15',private:'omitir'});
 n('f','ficha');n('c','concepto');n('p','faq-parte');
 e("e'1",paseo?'guiado':'transicion','a','b');e('doc','documental','a','c');e('part','faq-visual','f','p');
 items.set('oculto',{id:'oculto',kind:'ficha'});
 return {origin,items,visible,identity:{revision,textHash},added:new Set(['doc']),perspective:'editorial'};
}
for(const origin of ['paseos','investigacion'])test(origin+' · tutoriales y selección recuperan las identidades visibles',()=>{
 const f=fixture(origin),g=buildVisibleQueryGraph(f);
 for(const ex of visibleExamples(origin))assert.ok(query(ex.query,g).total>0,ex.title);
 assert.equal(query(selectionQuery(g,'a'),g).total,1);
 assert.equal(query(selectionQuery(g,"e'1"),g).edges[0].key,"e'1");
 assert.equal(selectionQuery(g,'oculto'),null);
 assert.ok(!JSON.stringify(query('MATCH (n) RETURN n',g)).includes('omitir'));
 assert.equal(query('MATCH (a)<-[r]-(b) RETURN a, r, b LIMIT 1',g).edges.length,1);
 assert.equal(g.edges.get('doc').props.adicional,true);
 assert.equal(query('MATCH (a)-[r]->(b) RETURN r',g).total,3);
 f.visible.edges.delete('part');f.visible.nodes.delete('p');
 assert.equal(query(visibleExamples(origin)[4].query,buildVisibleQueryGraph(f)).total,0);
 assert.equal(g.nodes.size,5);
});
test('las preguntas de un mismo núcleo conservan sus números de paso',()=>{
 const g=buildVisibleQueryGraph(fixture());
 assert.deepEqual(query("MATCH (p:Paso) WHERE p.nucleo = 'n15' RETURN p.paso",g).rows,[{'p.paso':1},{'p.paso':2}]);
});
test('una arista sin extremo visible se rechaza',()=>{
 const f=fixture();f.visible.nodes.delete('c');assert.throws(()=>buildVisibleQueryGraph(f),/extremos/);
});
test('el esquema es local y el patrón abierto mantiene los límites de solo lectura',()=>{
 for(const q of ['MATCH (n:Proposicion) RETURN n','MATCH (a)-[:GUIADO]->(b) RETURN b','MATCH (a)-[r]->(b) DELETE b','MATCH (a) RETURN a LIMIT 51','MATCH (n) RETURN n; CREATE (b)','MATCH (a)-[r*]->(b) RETURN b'])assert.throws(()=>query(q));
 assert.equal(query('MATCH (a)-[r]->(b) RETURN r LIMIT 1').truncated,true);
});

import {mountVisiblePlayground} from '../js/lab/visibleGraphCypher.js';
function panelFixture(){
 const doc={createElement(tag){
  return {tag,ownerDocument:doc,children:[],style:{},events:{},attrs:{},
   get childNodes(){return this.children;},get firstChild(){return this.children[0];},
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
const tick=()=>new Promise(resolve=>setImmediate(resolve));
test('cada modo conserva su consulta y los cambios de red descartan la vista previa',async()=>{
 const {panel,old,click}=panelFixture(),f=fixture();
 let destroyed=0,selected='a',calls=0,options;
 const load=async()=>opts=>{calls++;options=opts;return {destroy(){destroyed++;}};};
 const view=mountVisiblePlayground(panel,{...f,snapshot:()=>f,selected:()=>selected,reveal:id=>{selected=id;},load});
 const editor=panel.find(x=>x.tag==='textarea'&&x!==old);
 old.value='consulta anterior';click('Consultar selección');click('Ejecutar consulta');
 assert.ok(panel.querySelector('table'));click('Dibujar resultado');await tick();
 assert.equal(calls,1);assert.equal(options.elements.length,1);
 click('Catálogo semántico');assert.equal(old.parent.hidden,false);
 click('Grafo visible');assert.equal(old.parent.hidden,true);assert.equal(old.value,'consulta anterior');
 view.refresh();assert.equal(destroyed,1);assert.ok(!panel.querySelector('table'));
 selected="e'1";click('Consultar selección');click('Ejecutar consulta');click('Dibujar resultado');await tick();
 assert.equal(options.elements.length,3);assert.equal(options.elements.at(-1).data.source,options.elements[0].data.id);
 editor.events.input();assert.equal(destroyed,2);assert.ok(!panel.querySelector('table'));
 view.destroy();assert.equal(panel.children.length,2);assert.equal(old.parent,panel);
});
test('una carga pendiente no dibuja resultados de una proyección caducada',async()=>{
 const {panel,click}=panelFixture(),f=fixture('investigacion');
 let resolve,calls=0;
 const view=mountVisiblePlayground(panel,{...f,snapshot:()=>f,load:()=>new Promise(r=>resolve=r)});
 click('Ejecutar consulta');click('Dibujar resultado');await tick();view.refresh();
 resolve(()=>{calls++;});await tick();assert.equal(calls,0);view.destroy();
});
test('DISTINCT conserva relaciones paralelas y agrupa propiedades iguales',()=>{
 const g=buildVisibleQueryGraph(fixture());
 const edge=g.edges.get('doc');g.edges.set('otra',{...edge,key:'otra'});
 assert.equal(query('MATCH (a)-[r:DOCUMENTAL]->(b) RETURN DISTINCT r',g).total,2);
 assert.equal(query('MATCH (a)-[r:DOCUMENTAL]->(b) RETURN DISTINCT r.clase',g).total,1);
});

test('n13 y n15 incluyen también los fundamentos sin manifestación asociada',()=>{
 for(const id of ['n13','n15']){
  const r=query("MATCH (n:Nucleo)-[:FUNDAMENTADO_EN]->(e:Evidencia) WHERE n.id = '"+id+"' RETURN e.id");
  assert.equal(r.total,nodes.get(id).evidencias.length);
  assert.equal(r.total,4);
 }
});

import {networkExamples} from '../js/lab/graphExamples.js';
import {mountResultGraph,resultExplorer,resultPositions} from '../js/lab/graphResult.js';
test('galería de Educación · cada ejemplo recupera una red y separa posiciones',()=>{
 const sizes=networkExamples.educacion.map(ex=>{
  const r=query(ex.query),positions=resultPositions(r);
  assert.equal(new Set([...positions.values()].map(p=>JSON.stringify(p))).size,r.nodes.length);
  return [r.nodes.length,r.edges.length];
 });
 assert.deepEqual(sizes,[[5,5],[6,5],[5,4],[17,14]]);
});
test('desplegar n15 conserva su fila y permite retraer la exploración',()=>{
 const r=query("MATCH (n:Nucleo) WHERE n.id = 'n15' RETURN n");
 const model=resultExplorer(full,r),key=r.nodes[0].key;
 const before=JSON.stringify(r),base=model.project(),expanded=model.toggle(key);
 assert.equal(base.nodes.size,1);assert.equal(base.edges.size,0);
 assert.equal(expanded.nodes.size,11);
 for(const k of expanded.edges){
  const e=full.edges.get(k);
  assert.ok(expanded.nodes.has(e.from)&&expanded.nodes.has(e.to));
 }
 assert.deepEqual(model.toggle(key),base);assert.equal(JSON.stringify(r),before);
});
test('conserva vecinos compartidos y descarta ramas inaccesibles',()=>{
 const r=query("MATCH (p:Paso)-[r:REMITE_A_NUCLEO]->(n:Nucleo) WHERE n.id = 'n15' RETURN p.id");
 const model=resultExplorer(full,r),first='paso:p1',second='paso:p5';
 model.toggle(first);model.toggle(second);
 assert.ok(model.toggle(first).nodes.has(law));
 assert.ok(!model.toggle(second).nodes.has(law));
 const next=model.toggle('nucleo:n15');
 const child=[...next.nodes].find(k=>full.nodes.get(k).label==='Manifestacion');
 model.toggle(child);model.toggle('nucleo:n15');
 assert.ok(!model.open.has(child));assert.equal(model.project().nodes.size,3);
});
test('la exploración respeta la proyección visible incluso con una sola raíz',()=>{
 const g=active({expanded:new Set(),semantic:false}),r=query('MATCH (f:Ficha) RETURN f',g);
 assert.equal(resultExplorer(g,r).toggle(ROOT).nodes.size,1);
});
test('la galería compartida recorre las conexiones disponibles de Paseos e Investigación',()=>{
 for(const origin of ['paseos','investigacion']){
  const f=fixture(origin);
  f.items.set('segundo',{id:'segundo',kind:'documental',source:'b',target:'c'});
  f.visible.edges.add('segundo');
  const g=buildVisibleQueryGraph(f);
  for(const example of networkExamples.visible)assert.ok(query(example.query,g).edges.length>=2);
 }
});
test('el dibujo automático reacciona al tamaño disponible y no se vuelve a encuadrar al expandir',async()=>{
 const {panel,click}=panelFixture(),r=query(networkExamples.educacion[1].query);
 let fit=0,draws=0,canvas,added,events={};
 const view=mountResultGraph(panel,r,full,{auto:true,load:async()=>opts=>{
  draws++;canvas=opts.container;canvas.clientWidth=0;canvas.clientHeight=400;
  return {on:(ev,...args)=>events[ev]=args.at(-1),fit(){fit++;},batch:fn=>fn(),add:els=>added=els,destroy(){}};
 }});
 await tick();assert.equal(draws,1);assert.equal(fit,0);
 canvas.clientWidth=680;
 const details=panel.find(n=>n.className==='result-view');details.events.toggle();
 assert.equal(fit,1);
 click('Desplegar vecinos');assert.ok(added.length>0);assert.ok(added.every(el=>el.classes==='context'));
 assert.equal(fit,1);assert.equal(draws,1);view.destroy();
});
test('un error del visor deja disponible el inspector de relaciones',async()=>{
 const {panel,click}=panelFixture();
 const view=mountResultGraph(panel,query(networkExamples.educacion[0].query),full,{auto:true,load:()=>Promise.reject(Error('offline'))});
 await tick();assert.ok(panel.find(n=>n.textContent?.includes('offline')));
 const picker=panel.querySelector('select'),n=picker.children.length;
 click('Desplegar vecinos');assert.ok(picker.children.length>n);
 view.destroy();
});
