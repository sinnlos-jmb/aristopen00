import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {validateBotRequest} from '../js/lab/botLabContract.js';
import {DIALOGUE_LIMIT,prepareDialogue,finishDialogue,dialogueHistory,dialogueExport} from '../js/lab/researchGraphDialogue.js';
const identity={revision:'r',textHash:'h',catalogRevision:'c'};
const a='nucleo:n02',b='nucleo:n04',edge='transicion:n02:n04';
function fixture(ids=[a,b],mode='neutral',text='Un texto filosófico.'){
 const items=new Map([[a,{id:a,label:'Función',kind:'nucleo',formulation:'Función propia',evidence:[{subunidad:'1098a3-8',parrafo_local:26,gr_ancla:'λόγος'}]}],[b,{id:b,label:'Bien humano',kind:'nucleo',formulation:'Virtud completa en una vida entera',evidence:[{subunidad:'1098a16-20',parrafo_local:27,gr_ancla:'λόγος'}]}],[edge,{id:edge,kind:'transicion',source:a,target:b,label:'ejemplo de prueba',justification:'Fundamento de prueba'}]]);
 const visible={nodes:new Set(ids),edges:new Set(ids.length===2?[edge]:[])};
 const args={visible,items,identity,mode,check:{paragraphs:new Map([[26,{es:text,gr:'λόγος'}],[27,{es:'vida entera',gr:'βίος'}]])},pilot:null,pilotEnabled:false};
 const snapshot={...identity,mode,nodeIds:ids.slice(),edgeIds:[...visible.edges],presentation:{visibleEdgeIds:[...visible.edges]},positions:ids.map((id,i)=>({id,x:i,y:i}))};
 return {args,snapshot};
}
function prepare(f=fixture(),turns=[],i=turns.length+1,question='¿Qué significa la función propia?'){
 return prepareDialogue({...f,turns,question,profile:'openai-luna',requestId:'request-'+i});
}
const answer=(built,raw='Una respuesta filosófica.',status='valid')=>({schema:'agora.bot-lab.v1',requestId:built.request.requestId,format:'texto',status,raw,reportedModel:'modelo-de-prueba',usage:{totalTokens:10},latencyMs:120});
test('solicitud compatible con el contrato real del Banco, sin previousId',()=>{
 const built=prepare();assert.deepEqual(validateBotRequest(built.request),built.request);assert.equal(built.request.access,'libre');assert.equal(built.request.previousId,undefined);assert.deepEqual(built.packet.nodes.map(n=>n.id),[a,b]);assert.equal(built.packet.edges.length,1);assert.equal(built.packet.paragraphs.length,2);
});
test('la pregunta siguiente usa el grafo nuevo y conserva la respuesta anterior como antecedente',()=>{
 const first=prepare();const turns=finishDialogue([],first,answer(first));const second=prepare(fixture([a],'potential'),turns);
 assert.deepEqual(second.packet.nodes.map(n=>n.id),[a]);assert.equal(second.packet.edges.length,0);assert.equal(second.packet.mode,'potential');assert.match(second.request.context,/"graphChanged":true/);assert.ok(second.request.context.includes(turns[0].answer));assert.deepEqual(turns[0].snapshot.nodeIds,[a,b]);
});
test('las instantáneas no dependen de las modificaciones posteriores del grafo',()=>{
 const f=fixture();const built=prepare(f);f.snapshot.positions[0].x=999;f.args.visible.nodes.delete(b);f.args.items.get(a).formulation='otra';assert.equal(built.snapshot.positions[0].x,0);assert.equal(built.packet.nodes[0].formulation,'Función propia');assert.equal(built.packet.nodes.length,2);
});
test('admite seis turnos, no el séptimo; el export conserva los originales',()=>{
 let turns=[];for(let i=1;i<=DIALOGUE_LIMIT;i++){const built=prepare(fixture(),turns,i);turns=finishDialogue(turns,built,answer(built));}assert.equal(turns.length,6);assert.throws(()=>prepare(fixture(),turns),/seis preguntas/);const record=dialogueExport(turns);assert.equal(record.turns.length,6);record.turns[0].answer='modificada';assert.notEqual(turns[0].answer,'modificada');
});
test('antecedentes largos: conserva las cinco preguntas, su orden y el límite, sin modificar las respuestas locales',()=>{
 let turns=[];for(let i=1;i<=5;i++){const built=prepare(fixture(),turns,i,`Pregunta ${i} `+'¿'.repeat(900));turns=finishDialogue(turns,built,answer(built,'"\\'.repeat(20000)));}const h=dialogueHistory(turns,'nuevo');assert.ok(h.context.length<=12000);assert.equal(h.truncated,true);assert.ok(h.context.includes('respuesta anterior abreviada'));for(let i=1;i<=5;i++)assert.ok(h.context.includes(`Pregunta ${i}`));assert.equal(turns[0].answer.length,40000);assert.deepEqual(validateBotRequest(prepare(fixture(),turns,6).request).format,'texto');
});
test('expediente largo: retira textos explícitamente pero nunca los nodos ni las relaciones',()=>{
 const built=prepare(fixture([a,b],'neutral','x'.repeat(16000)));assert.equal(built.packet.paragraphs.length,0);assert.equal(built.packet.nodes.length,2);assert.equal(built.packet.edges.length,1);assert.match(built.packet.textCoverage,/Solo referencias/);assert.ok(built.request.prompt.length<=12000);
});
test('si la estructura es demasiado grande, no envía una selección parcial',()=>{
 const f=fixture();f.args.items.get(a).formulation='x'.repeat(15000);assert.throws(()=>prepare(f),/superan 12.000/);
});
test('rechaza selección vacía, instantánea incoherente y pregunta inválida',()=>{
 assert.throws(()=>prepare(fixture([])),/al menos un nodo/);const f=fixture();f.snapshot.mode='active';assert.throws(()=>prepare(f),/instantánea/);assert.throws(()=>prepare(fixture(),[],1,' '),/Escribí una pregunta/);assert.throws(()=>prepare(fixture(),[],1,'x'.repeat(1001)),/1.000/);
});
test('valida identificador, formato y estado; una salida incompleta no se presenta como completa',()=>{
 const built=prepare();assert.throws(()=>finishDialogue([],built,{...answer(built),requestId:'otro'}),/incompatible/);assert.throws(()=>finishDialogue([],built,{...answer(built),status:'error'}),/incompatible/);const turns=finishDialogue([],built,answer(built,'Parcial','incomplete'));assert.equal(turns[0].status,'incomplete');assert.throws(()=>finishDialogue(turns,built,answer(built)),/ya incorporada/);assert.match(prepare(fixture(),turns).request.context,/"status":"incomplete"/);
});
test('integración del diálogo conserva el visor y renueva la indicación al cambiar la orientación',()=>{
 const src=readFileSync(new URL('../js/views/labResearchWorkspaceView.js',import.meta.url),'utf8');assert.match(src,/mountResearchDialogue\(\$\('\[data-explanation\]'\)/);assert.match(src,/dialogue\?\.refresh\(\)/);assert.match(src,/dialogue\?\.destroy\(\)/);const view=readFileSync(new URL('../js/lab/researchGraphDialogueView.js',import.meta.url),'utf8');assert.match(view,/snapshot:capture\(\)/);assert.match(view,/answer\.textContent=t\.answer/);assert.match(view,/downloadJSON\(t\.snapshot/);
});
