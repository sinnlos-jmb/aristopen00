import test from 'node:test';
import assert from 'node:assert/strict';
import { SEMANTIC_EXAMPLES } from '../js/lab/semanticQuery.js';
import {validateSemanticBody,verifySemanticData,planningMessagesForSemantic,parseSemanticPlan,reconstructSemanticContext,publicSemanticTrace,semanticPromptData,validateSemanticCitations} from '../../src/llm/semanticDialogue.js';
const query=SEMANTIC_EXAMPLES[0][1].replace('LIMIT 20','LIMIT 12');
const hash='a'.repeat(64);
function fixture(){
 const ev={obra:'EN',libro:1,unidad:'alma_virtudes',subunidad:'1102b31-33',parrafo_local:51,gr_ancla:'λόγου'};
 const m={id:'razon',concepto:'estatico:logos',sentido:'razon',evidencia:0,expreso:true,determinacion:'Razón'};
 const n={id:'n16',unidad:'alma_virtudes',formulacion:'La razón y el deseo',voz:'nuestra',estado:'propuesto',limite:'La palabra no garantiza virtud.',evidencias:[ev],manifestaciones:[m,{...m,id:'palabra',sentido:null,sentido_candidato:'lenguaje',expreso:false}],relaciones:[]};
 const pilot={nucleos:[n],transiciones:[],familias_relacion:{},revision_catalogo:'historica',texto:{archivo:'EN_libro1_v8.txt',sha256:hash},estado:'propuesto',incremento:'N1-U.19.3.5e',propuestas_sentidos:[{concepto:'estatico:logos',id:'lenguaje',estado:'propuesto'}]};
 const check={issues:[],nodes:new Map([[n.id,n]]),concepts:new Map([['estatico:logos',{uid:'estatico:logos',id:'logos',label:'Lógos'}]]),paragraphs:new Map([[51,{gr:'λόγου',es:'Razón'}]])};
 const options={revision:'activa',textHash:hash,contractIssues:[],graphIssues:[]};
 const body={question:'¿Qué relación hay entre razón y deseo?',revision:'activa',semanticHash:hash,semanticQuery:query};
 return {data:{pilot,check,options},body};
}
const built=(f=fixture(),q=query)=>reconstructSemanticContext(f.data,f.body,q,()=> 'E1');
test('solicitud solo contiene identificadores: se ignora el expediente del cliente',()=>{const {body}=fixture();assert.deepEqual(validateSemanticBody({...body,packet:{fake:true},sources:['invencion']}),{semanticQuery:query,semanticHash:hash});});
test('rechaza consulta de escritura, hash inválido, historial y fuentes del cliente',()=>{const {body}=fixture();for(const extra of [{semanticQuery:'DELETE n'},{semanticHash:'xyz'},{historyIds:['otro-turno']},{sourceIds:['otra-cita']},{revision:''}])assert.throws(()=>validateSemanticBody({...body,...extra}));});
test('modo automático no necesita patrón previo',()=>{const {body}=fixture();delete body.semanticQuery;assert.equal(validateSemanticBody(body).semanticQuery,undefined);});
test('planificador limitado: JSON exacto, patrón válido y máximo doce filas',()=>{assert.equal(parseSemanticPlan(JSON.stringify({consulta:query})),query);for(const plan of ['texto','{"consulta":null}','{"consulta":"DELETE n"}',JSON.stringify({consulta:query.replace('LIMIT 12','LIMIT 50')}),JSON.stringify({consulta:query,extra:true})])assert.throws(()=>parseSemanticPlan(plan));});
test('planificador solo recibe identificadores y formulaciones de catálogo',()=>{const f=fixture();const msgs=planningMessagesForSemantic(f.body.question,f.data);const u=JSON.parse(msgs[1].content);assert.equal(u.conceptos[0].uid,'estatico:logos');assert.equal(u.nucleos[0].id,'n16');assert.equal(u.parrafos,undefined);});
test('revisión, hash e incidencias bloquean antes de reconstruir',()=>{const f=fixture();for(const extra of [{revision:'otra'},{semanticHash:'b'.repeat(64)}])assert.throws(()=>verifySemanticData(f.data,{...f.body,...extra}),{status:409});f.data.check.issues.push({id:'n16'});assert.throws(()=>built(f),{status:409});});
test('reconstrucción deduplica texto y conserva propuesta y límites',()=>{const f=fixture(),old=JSON.stringify(f.data.pilot);const r=built(f);assert.equal(r.sources.length,1);assert.equal(r.sources[0].id,'EN:1:p51');assert.equal(r.sources[0].label,'E1');const packet=JSON.parse(semanticPromptData(r.trace,r.sources));assert.equal(packet.resultados[1].m.sentido_candidato,'lenguaje');assert.equal(packet.resultados[1].m.sentido,null);assert.equal(packet.resultados[0].n.limite,'La palabra no garantiza virtud.');assert.equal(packet.parrafos[0].label,'E1');assert.equal(JSON.stringify(f.data.pilot),old);});
test('sin resultados o ID inventado no se construye contexto',()=>{assert.throws(()=>built(fixture(),query.replace('estatico:logos','estatico:ausente')),{status:422});const f=fixture();f.data.pilot.nucleos[0].manifestaciones=[];assert.throws(()=>built(f),{status:422});});
test('auditoría conserva traza sin copiar el expediente completo',()=>{const r=built();const p=publicSemanticTrace(r.trace);assert.equal(p.consulta,query);assert.equal(p.semanticContext,undefined);assert.equal(p.filas,2);assert.equal(publicSemanticTrace({state:'grafo'}).state,'grafo');});
test('referencias de respuesta limitadas a etiquetas suministradas',()=>{const r=built();assert.doesNotThrow(()=>validateSemanticCitations('Lectura [E1].',r.sources));assert.throws(()=>validateSemanticCitations('Sin citas.',r.sources));assert.throws(()=>validateSemanticCitations('[E1] [E99]',r.sources));});
