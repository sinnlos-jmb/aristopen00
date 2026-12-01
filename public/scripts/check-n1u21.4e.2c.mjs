import {test} from 'node:test';
import assert from 'node:assert/strict';
import {questionAffinity,createSessionResearchMemory,relatedResearchTrace} from '../../src/llm/paseoSessionResearch.js';
import {CONCLUSION_VERSION as schema} from '../js/lab/paseoConclusion.js';
const q1='las virtudes se van adquiriendo progresivamente. Hasta llegar a la felicidad se puede decir que hay ergoi (obras) asociadas a la felicidad pero no hay todavía felicidad porque el alma se encuentra en situación de energeia de acuerdo con la virtud completa. Esta bien dicho así? Es compatible esa expresión con la doctrina de aristóteles ?';
const q2='podrías reformular la definición de felicidad, incluyendo una explicación del significado del termino energeia, y la distinción de ergon como obra y como función específica?';
const p1={id:'EN:1:p27',es:'actividad del alma',gr:'ψυχῆς ἐνέργεια'},p2={id:'EN:1:p45',es:'obras',gr:'ἔργων'},p3={id:'EN:1:p4',es:'bien de la ciudad',gr:'ἀγαθόν'};
const revision='r1',catalogRevision='c1',textHash='a'.repeat(64);
const source={...p1,label:'E1'};
const trace={schema:'agora.semantic-dialogue.v1',presentacion:'paseo',sha256:textHash,revision_catalogo:catalogRevision,nucleos:['n04']};
const answer={answer:'La función se ejerce mediante la actividad [E1].',model:'luna',finishReason:'stop',incomplete:false,revision,sources:[source],graphTrace:trace};
function session(){return {requests:new Map([['first',{status:'done',result:structuredClone(answer)}]]),turns:new Map([['first',{question:q1}]])};}
function found(parrafos=[p1,p2]){return {revision,sources:parrafos.map((p,i)=>({...p,label:`E${i+1}`})),graphTrace:{...trace,nucleos:['n14'],semanticContext:{revision_activa:revision,revision_catalogo:catalogRevision,sha256_activo:textHash,parrafos,truncado:false}}};}
function context(question=q1,key='first-book',readings=[p1,p2,p3]){return {shared:false,key,packet:{schema,revision,catalogRevision,textHash,themeId:'felicidad',steps:[{focus:'n04',kind:'inicio',question:'¿Qué constituye el bien humano?'},{focus:'n14',kind:'guiado',question:'¿Qué es principio?'},{focus:'n04',kind:'libre',question}],readings,bibliography:[]}};}
const c={summary:'Síntesis previa',distinctions:['Una distinción'],readings:[p1,p2,p3].map(p=>({id:p.id,reason:'Motivo'})),openQuestions:[],research:[]};
function setup(){const m=createSessionResearchMemory(),s=session();m.remember(s,context(),{conclusion:c,model:'sol'});return {m,s};}
test('las dos preguntas reales son afines sin declararlas equivalentes',()=>{const a=questionAffinity(q1,q2);assert.ok(a.related);assert.ok(a.terms.includes('ergon'));assert.ok(a.terms.includes('energeia'));});
test('rechaza pregunta no relacionada',()=>assert.equal(questionAffinity(q1,'¿Cuál es la mejor estrategia militar?').related,false));
test('recupera respuesta y cuaderno pese a cambio de n04 a n14',()=>{const {m,s}=setup();const a=m.forTurn(s,found(),q2);assert.deepEqual(a.map(x=>x.kind),['respuesta','cuaderno']);assert.ok(a[0].summary.includes('EN:1:p27'));assert.equal(a[1].complete,false);assert.equal(a[1].summary,undefined);});
test('no cruza sesiones',()=>{const {m}=setup();assert.deepEqual(m.forTurn({requests:new Map(),turns:new Map()},found(),q2),[]);});
test('no admite fuentes con texto alterado',()=>{const {m,s}=setup();assert.deepEqual(m.forTurn(s,found([{...p1,es:'alterado'}]),q2),[]);});
test('no admite revisiones distintas ni contexto truncado',()=>{const {m,s}=setup();const f=found();f.graphTrace.semanticContext.truncado=true;assert.deepEqual(m.forTurn(s,f,q2),[]);const g=found();g.revision='r2';assert.deepEqual(m.forTurn(s,g,q2),[]);});
test('Sol recibe investigación anterior con expediente completo',()=>{const {m,s}=setup();const a=m.forConclusion(s,context(q2,'second-book'));assert.equal(a.length,2);assert.equal(a[1].summary,'Síntesis previa');});
test('Sol excluye turno actual y cuaderno idéntico',()=>{const {m,s}=setup();assert.deepEqual(m.forConclusion(s,context(q2,'first-book'),new Set(['first'])),[]);});
test('no altera cierre canónico',()=>{const {m,s}=setup();assert.deepEqual(m.forConclusion(s,{...context(q2,'second'),shared:true}),[]);});
test('descarta respuesta cuyas citas no están disponibles',()=>{const {m,s}=setup();s.requests.get('first').result.answer='Texto [E99]';assert.equal(m.forTurn(s,found(),q2).some(x=>x.kind==='respuesta'),false);});
test('traza no contiene preguntas ni respuestas privadas',()=>{const {m,s}=setup();const t=relatedResearchTrace(m.forTurn(s,found(),q2));assert.equal(t.length,2);assert.ok(t.every(x=>!('summary'in x)&&!('question'in x)));});
test('conclusión inválida no se incorpora',()=>{const m=createSessionResearchMemory(),s=session();assert.throws(()=>m.remember(s,context(),{conclusion:{},model:'sol'}));});
