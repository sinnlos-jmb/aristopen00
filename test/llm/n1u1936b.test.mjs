import test from 'node:test';
import assert from 'node:assert/strict';
import {createLLMGateway} from '../../src/llm/gateway.js';
import {createSessionStore} from '../../src/llm/session.js';
import {AUDIT_MARKER} from '../../src/llm/sections.js';
import {SEMANTIC_EXAMPLES} from '../../public/js/lab/semanticQuery.js';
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
const req=(cookie='',body={})=>({headers:{host:'localhost:3000',cookie},body,protocol:'http',get(k){return this.headers[k.toLowerCase()];}});
function res(){return {headers:{},data:null,statusCode:200,status(n){this.statusCode=n;return this;},setHeader(k,v){this.headers[k.toLowerCase()]=v;return this;},set(k,v){return this.setHeader(k,v);},json(v){this.data=v;return this;}};}
async function setup(outputs){
 const f=fixture(),calls=[],records=[];
 const gw=createLLMGateway({apiKey:'fake',model:'fake',sessions:createSessionStore(),audit:{enabled:true,record:async event=>{records.push(event);return true;}},service:{obtener:async()=>({sourceHash:'activa'})},semanticLoader:async()=>f.data,fetchImpl:async(_url,options)=>{calls.push(JSON.parse(options.body));const content=outputs.shift();if(content===undefined)throw Error('Llamada inesperada');return {ok:true,json:async()=>({choices:[{message:{content},finish_reason:'stop'}],usage:{prompt_tokens:10,completion_tokens:5}})};}});
 const s=res();await gw.session(req(),s);const cookie=s.headers['set-cookie'].split(';')[0];
 return {gw,calls,records,body:{...f.body,mode:'semantica',requestId:'request_36b'},cookie};
}
const response='Explicación apoyada en [E1].\n'+AUDIT_MARKER+'\nRevisión interna.';
test('diálogo manual: una llamada, contexto servidor, cita válida y traza auditada',async()=>{
 const f=await setup([response]);const r=res();await f.gw.chat(req(f.cookie,{...f.body,packet:{inventado:'NO ENVIAR'}}),r);
 assert.equal(r.statusCode,200);assert.equal(f.calls.length,1);assert.match(f.calls[0].messages[1].content,/EN:1:p51/);assert.doesNotMatch(f.calls[0].messages[1].content,/NO ENVIAR/);
 assert.equal(r.data.remaining,5);assert.equal(r.data.graphTrace.consulta,query);assert.equal(r.data.graphTrace.semanticContext,undefined);assert.equal(r.data.editorialAudit,undefined);assert.equal(f.records[0].editorialAudit,'Revisión interna.');assert.equal(f.records[0].graphTrace.semanticContext,undefined);
});
test('automático: dos llamadas y un crédito de sesión; tokens acumulados',async()=>{
 const f=await setup([JSON.stringify({consulta:query}),response]);delete f.body.semanticQuery;const r=res();await f.gw.chat(req(f.cookie,f.body),r);
 assert.equal(r.statusCode,200);assert.equal(f.calls.length,2);assert.equal(r.data.remaining,5);assert.equal(r.data.graphTrace.modo,'automatico');assert.equal(r.data.usage.promptTokens,20);assert.equal(r.data.usage.completionTokens,10);
});
test('plan inválido impide generación, revisión falsa impide incluso planificar',async()=>{
 const f=await setup(['{"consulta":"DELETE n"}']);delete f.body.semanticQuery;let r=res();await f.gw.chat(req(f.cookie,f.body),r);assert.equal(r.statusCode,422);assert.equal(f.calls.length,1);
 r=res();await f.gw.chat(req(f.cookie,{...f.body,requestId:'request_36b2',revision:'otra'}),r);assert.equal(r.statusCode,409);assert.equal(f.calls.length,1);
});
test('cita inventada no se muestra como respuesta válida',async()=>{
 const f=await setup(['Explicación [E999].']);const r=res();await f.gw.chat(req(f.cookie,f.body),r);assert.equal(r.statusCode,422);assert.equal(r.data.answer,undefined);assert.equal(f.calls.length,1);
});
