import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {articulationPilot,projectArticulation,modalEmphasis,pilotLegends,explanationPrompt,graphSignature,PILOT_EDGE} from '../js/lab/researchArticulation.js';
import {workspaceSelection,workspaceVisible} from '../js/lab/researchWorkspace.js';
const ids=['nucleo:n02','nucleo:n03','nucleo:n04'];
const node=(id,i)=>({id,kind:'nucleo',label:id,formulation:'Formulación '+i,evidence:[{subunidad:'ref'+i,parrafo_local:i,gr_ancla:'λόγος'}]});
const edge=(id,source,target,label,kind='transicion')=>({id,source,target,label,kind,justification:'Fundamento registrado'});
const nodes=new Map(ids.map((id,i)=>[id,node(id,i)]));
const edges=new Map([edge('transicion:n02:n03',ids[0],ids[1],'precisa'),edge('transicion:n03:n04',ids[1],ids[2],'fundamenta parcialmente'),edge('apoyo',ids[0],ids[2],'Apoyo compartido','apoyo')].map(e=>[e.id,e]));
const model={nodes,edges},pilot=articulationPilot(model),items=new Map([...nodes,...edges,[pilot.id,pilot]]),identity={revision:'r',textHash:'h',catalogRevision:'c'},check={paragraphs:new Map(ids.map((id,i)=>[i,{es:'texto '+i,gr:'λόγος'}]))};
const view=(selection,options={enabled:true,documentary:false})=>projectArticulation(workspaceVisible(model,workspaceSelection(model,selection)),items,pilot,options);
const args=(visible,mode='neutral')=>({visible,items,identity,mode,check,pilot});
test('proyección exige las dos transiciones exactas y sus direcciones',()=>{assert.equal(pilot.id,PILOT_EDGE);const broken=new Map(edges);broken.set('transicion:n02:n03',{...broken.get('transicion:n02:n03'),source:ids[1],target:ids[0]});assert.equal(articulationPilot({...model,edges:broken}),null);});
test('recorte compacto: arista visual, no arista canónica ni apoyo genérico',()=>{const v=view([ids[0],ids[2]]);assert.deepEqual([...v.edges],[PILOT_EDGE]);assert.equal(model.edges.has(PILOT_EDGE),false);});
test('desplegar mediación muestra dos relaciones existentes sin duplicar la arista',()=>{const v=view(ids);assert.deepEqual([...v.edges],['transicion:n02:n03','transicion:n03:n04']);});
test('quitar extremo no deja arista colgante; leyendas advierten ausencia',()=>{const v=view([ids[0]]);assert.equal(v.edges.size,0);assert.match(pilotLegends(v,pilot,'neutral')[2].text,/no está visible/);});
test('filtro documental reversible y proyección desactivable',()=>{assert.deepEqual([...view([ids[0],ids[2]],{enabled:false,documentary:true}).edges],['apoyo']);});
test('modalidades solo resaltan: no mutan identidades',()=>{assert.equal(modalEmphasis(ids[2],'active'),true);assert.equal(modalEmphasis(ids[2],'potential'),false);assert.equal(modalEmphasis(ids[0],'potential'),true);assert.equal(modalEmphasis(ids[0],'neutral'),false);assert.notEqual(graphSignature(view(ids),'active'),graphSignature(view(ids),'neutral'));});
test('expediente incluye exactamente selección, direcciones y mediación condensada',()=>{const v=view([ids[0],ids[2]]);const {packet}=explanationPrompt(args(v));assert.deepEqual(packet.nodes.map(n=>n.id),[ids[0],ids[2]]);assert.equal(packet.edges[0].source,ids[0]);assert.equal(packet.edges[0].target,ids[2]);assert.equal(packet.mediations[0].id,ids[1]);assert.equal(packet.paragraphs.length,3);});
test('selección modificada no envía nodos eliminados ni aristas ausentes',()=>{const {packet}=explanationPrompt(args(view([ids[0]])));assert.deepEqual(packet.nodes.map(n=>n.id),[ids[0]]);assert.equal(packet.edges.length,0);assert.equal(packet.mediations.length,0);});
test('contexto largo retira solo párrafos y lo declara, no topología',()=>{const big={paragraphs:new Map(ids.map((id,i)=>[i,{es:'x'.repeat(13000),gr:'λόγος'}]))};const {packet}=explanationPrompt({...args(view(ids)),check:big});assert.equal(packet.paragraphs.length,0);assert.equal(packet.nodes.length,3);assert.equal(packet.edges.length,2);assert.match(packet.textCoverage,/Solo referencias/);});
test('no envía selección vacía o estructura demasiado larga',()=>{assert.throws(()=>explanationPrompt(args(view([]))),/al menos un nodo/);const large=new Map(items);large.set(ids[0],{...items.get(ids[0]),formulation:'x'.repeat(15000)});assert.throws(()=>explanationPrompt({...args(view([ids[0]])),items:large}),/supera el límite/);});

// Regresión de integración: el callback de carga no debe ocultar el piloto de la vista.
test('la inicialización conserva el recorte en el estado exterior de la vista',()=>{
 const source=readFileSync(new URL('../js/views/labResearchWorkspaceView.js',import.meta.url),'utf8');
 const signature=/\.then\(\(\[([A-Za-z_$][\w$]*),\{lectura,book\},sheetFiles,proemioRelations,cytoscape\]\)=>\{/u.exec(source);
 assert.ok(signature,'No se localizó el callback de carga');
 assert.notEqual(signature[1],'pilot','El catálogo no puede ocultar el piloto del visor');
 const assignment='pilot=articulationPilot(model);if(pilot)items.set(pilot.id,pilot);';
 assert.ok(source.includes(assignment));
 // Ejecutar la asignación real bajo la misma estructura de ámbitos léxicos.
 const initialize=Function('articulationPilot','model','items','catalogValue',`let pilot=null; const load=([${signature[1]}])=>{${assignment}}; load([catalogValue]); return pilot;`);
 const output=new Map();assert.equal(initialize(articulationPilot,model,output,{}).id,PILOT_EDGE);assert.equal(output.get(PILOT_EDGE).id,PILOT_EDGE);
});
