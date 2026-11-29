import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {compileSemanticQuery,runSemanticQuery,buildSemanticContext,SEMANTIC_EXAMPLES} from '../js/lab/semanticQuery.js';
import {continuationChoices,prepareEditorialContinuation,renderContinuationChoices,selectedTransitionQuery} from '../js/lab/semanticContinuations.js';
import {TRANSITION_NOTES} from '../js/lab/semanticReview.js';
import {validateSemanticBody,reconstructSemanticContext,semanticPromptData,resolveSemanticPrevious} from '../../src/llm/semanticDialogue.js';
const hash='a'.repeat(64),revision='activa';
const escape=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);
function fixture(){
 const ids=['n04','n08','n09','n14','n15','n05','n03','n11','n13'];
 const nodes=ids.map((id,i)=>({id,unidad:'u'+i,formulacion:'Formulación '+id,voz:'nuestra',estado:'propuesto',limite:'Límite '+id,evidencias:[{obra:'EN',libro:1,subunidad:'s'+i,parrafo_local:i+1,gr_ancla:'λόγος'}],manifestaciones:[],relaciones:[]}));
 const transiciones=[['n04','n08'],['n04','n09'],['n04','n14'],['n14','n15'],['n05','n03'],['n11','n13'],['n13','n14']].map(([de,a])=>({de,a,pregunta:`¿${de} → ${a}?`,justificacion:'Propuesta <editorial>',voz:'nuestra',estado:'propuesto',tipo:'abre',orientaciones:['principios']}));
 const pilot={nucleos:nodes,transiciones,horizontes_abiertos:[{id:'h',desde:'n14',pregunta:'¿Actividad divina?',referencias:['EN X.7–8'],estado:'pendiente'}],texto:{archivo:'EN_libro1_v8.txt',sha256:hash},revision_catalogo:'histórica',estado:'propuesto'};
 const check={issues:[],nodes:new Map(nodes.map(n=>[n.id,n])),paragraphs:new Map(nodes.map((n,i)=>[i+1,{es:'Texto '+n.id,gr:'λόγος'}])),concepts:new Map()};
 return {pilot,check,options:{revision,textHash:hash,transitionNotes:TRANSITION_NOTES}};
}
function makeTrace(data,query){const r=runSemanticQuery(query,data.pilot,data.check,data.options);return {schema:'agora.semantic-dialogue.v1',consulta:query,sha256:data.options.textHash,revision_catalogo:data.pilot.revision_catalogo,nucleos:[...new Set(r.rows.flatMap(x=>[x.n.id,...(x.s?[x.s.id]:[])]))],filas:r.rows.length,total:r.total,truncado:r.truncado};}
const ev=id=>SEMANTIC_EXAMPLES[2][1].replace('n04',id);
const run=(d,q)=>runSemanticQuery(q,d.pilot,d.check,d.options);
const choices=(d,id)=>continuationChoices(d,makeTrace(d,ev(id)),revision);
test('se conserva la gramática anterior y la variante selecciona un único destino',()=>{
 assert.deepEqual(SEMANTIC_EXAMPLES.map(([_,q])=>compileSemanticQuery(q).kind),['manifestaciones','relaciones','evidencias','continuaciones']);
 assert.deepEqual(compileSemanticQuery(selectedTransitionQuery('n04','n14')),{kind:'continuaciones',id:'n04',target:'n14',limit:12});
 const d=fixture();assert.equal(run(d,SEMANTIC_EXAMPLES[3][1]).total,3);
 const r=run(d,selectedTransitionQuery('n04','n14'));assert.equal(r.total,1);assert.equal(r.rows[0].s.id,'n14');assert.equal(r.rows[0].nota_editorial.movimiento,'Apertura al fin');
});
test('gramática estricta: no admite inversión, escritura, otros predicados ni IDs inyectados',()=>{
 const q=selectedTransitionQuery('n04','n14');
 for(const v of [q.replace('->(s','<-(s'),q+' DELETE n',q.replace('AND s.id','OR s.id'),q.replace('s.id','s.nombre'),q.replace('LIMIT 12','LIMIT 51')])assert.throws(()=>compileSemanticQuery(v));
 assert.throws(()=>selectedTransitionQuery("n04' RETURN *",'n14'));
});
test('no se crean aristas inversas o nuevas; destino desconocido falla',()=>{
 const d=fixture();assert.equal(run(d,selectedTransitionQuery('n14','n04')).total,0);assert.equal(run(d,selectedTransitionQuery('n04','n15')).total,0);assert.throws(()=>run(d,selectedTransitionQuery('n04','n99')));
});
test('clasificación solo desde notas explícitas, no por orientación ni tipo',()=>{
 const d=fixture();const [n]=choices(d,'n04');assert.deepEqual(n.groups.map(g=>g.items.map(x=>x.target.id)),[[],['n14'],['n08','n09']]);
 assert.equal(choices(d,'n05')[0].groups[0].items[0].target.id,'n03');assert.equal(choices(d,'n11')[0].groups[0].items[0].target.id,'n13');
});
test('el turno limita el origen y el horizonte externo no genera consulta',()=>{
 const d=fixture(),trace=makeTrace(d,ev('n14'));const [n]=continuationChoices(d,trace,revision);assert.equal(n.horizons[0].referencias[0],'EN X.7–8');assert.equal(n.groups.flatMap(g=>g.items).length,1);
 const markup=renderContinuationChoices([n],escape);assert.match(markup,/pendientes de elaboración/);assert.match(markup,/EN X.7–8/);assert.equal((markup.match(/data-editorial-to=/g)||[]).length,1);
 assert.throws(()=>prepareEditorialContinuation(d,trace,revision,'n04','n14'));
});
test('selección conserva ambos contextos y la pregunta registrada sin cambiar catálogo',()=>{
 const d=fixture(),before=JSON.stringify(d.pilot);const next=prepareEditorialContinuation(d,makeTrace(d,ev('n04')),revision,'n04','n14');const packet=buildSemanticContext(run(d,next.query),d.check,next.question);
 assert.equal(next.question,'¿n04 → n14?');assert.equal(packet.resultados.length,1);assert.equal(packet.resultados[0].evidencias_destino[0].uid,'n14/e0');assert.deepEqual(packet.parrafos.map(p=>p.id),['EN:1:p1','EN:1:p4']);assert.equal(JSON.stringify(d.pilot),before);
});
test('cambio de revisión, hash, alcance o incidencias bloquean las propuestas',()=>{
 const d=fixture(),t=makeTrace(d,ev('n04'));
 for(const patch of [{sha256:'b'.repeat(64)},{revision_catalogo:'otra'},{nucleos:['n14']},{filas:99},{truncado:true}])assert.throws(()=>continuationChoices(d,{...t,...patch},revision));
 assert.throws(()=>continuationChoices(d,t,'otra'));d.check.issues.push({message:'error'});assert.throws(()=>continuationChoices(d,t,revision));
});
test('una transición duplicada o sin párrafo bilingüe no se puede preparar',()=>{
 const d=fixture(),t=makeTrace(d,ev('n04'));d.pilot.transiciones.push(d.pilot.transiciones[2]);assert.throws(()=>prepareEditorialContinuation(d,t,revision,'n04','n14'));d.pilot.transiciones.pop();d.check.paragraphs.delete(4);assert.throws(()=>prepareEditorialContinuation(d,t,revision,'n04','n14'));
});
test('presentación escapa texto y no inventa controles para horizontes',()=>{
 const d=fixture(),markup=renderContinuationChoices(choices(d,'n04'),escape);assert.match(markup,/&lt;editorial&gt;/);assert.doesNotMatch(markup,/<editorial>/);assert.equal((markup.match(/data-editorial-to=/g)||[]).length,3);
});
const catalogURL=new URL('../lab/n1u1935e-nucleos-semanticos.json',import.meta.url);
test('catálogo instalado: las seis notas corresponden a transiciones únicas; las 22 transiciones conservan su dirección',{skip:!fs.existsSync(catalogURL)},()=>{
 const p=JSON.parse(fs.readFileSync(catalogURL,'utf8')),check={issues:[],nodes:new Map(p.nucleos.map(n=>[n.id,n])),concepts:new Map()};
 for(const key of Object.keys(TRANSITION_NOTES))assert.equal(p.transiciones.filter(t=>`${t.de}/${t.a}`===key).length,1);
 for(const t of p.transiciones){const r=runSemanticQuery(selectedTransitionQuery(t.de,t.a),p,check,{transitionNotes:TRANSITION_NOTES});assert.equal(r.total,1);assert.equal(r.rows[0].transicion.de,t.de);assert.equal(r.rows[0].transicion.a,t.a);assert.equal(r.rows[0].transicion.pregunta,t.pregunta);}
});

test('el módulo real del servidor reconstruye ambos núcleos y no admite historia de otra consulta',()=>{
 const d=fixture(),query=selectedTransitionQuery('n04','n14'),body={question:'¿En qué sentido es un principio?',revision,semanticHash:hash,semanticQuery:query,requestId:'request-01'};
 assert.equal(validateSemanticBody(body).semanticQuery,query);
 let i=0;const built=reconstructSemanticContext(d,body,query,()=>`E${++i}`);assert.deepEqual(built.trace.nucleos,['n04','n14']);assert.equal(built.sources.length,2);
 const payload=JSON.parse(semanticPromptData(built.trace,built.sources));assert.equal(payload.resultados[0].nota_editorial.movimiento,'Apertura al fin');assert.deepEqual(payload.parrafos.map(p=>p.label),['E1','E2']);
 const prev='request-00',session={requests:new Map([[prev,{status:'done',result:{revision,graphTrace:{...built.trace,consulta:ev('n04')}}}]])};
 assert.throws(()=>resolveSemanticPrevious({...body,semanticPreviousId:prev},session,{history:()=>[{question:'otra',answer:'anterior'}]}),e=>e.status===409);
});
