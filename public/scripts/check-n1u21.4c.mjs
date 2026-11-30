import test from 'node:test';
import assert from 'node:assert/strict';
import {curationPacket,validateCuration,curatedVisibility,CURATION_VERSION} from '../js/lab/paseoCuration.js';
import {buildPaseoExploration,visiblePaseoExploration,fundamentalPath} from '../js/lab/paseoExploration.js';
import {buildPaseoGraph} from '../js/lab/paseoGraph.js';
import {startPaseo,nextPaseoStep,editorialPaseo} from '../js/lab/paseos.js';
import {TRANSITION_NOTES} from '../js/lab/semanticReview.js';
import {reconstructCurationGraph,validateCurationRequest,generateCuration,createCurationHandler,curationProfile} from '../../src/llm/paseoCuration.js';
const revision='rev',hash='a'.repeat(64);
const fid='ficha:faq.lab.felicidad',erg='ficha:faq.lab.ergon',alma='ficha:faq.lab.alma';
const support='apoyo:paso-1:faq.lab.felicidad',edge='ficha-arista:r1';
const ok={sheets:[{id:fid,reason:'Aclara el fin elegido por sí mismo.'},{id:erg,reason:'Permite pasar de la forma del fin a su contenido.'}],edgeIds:[support,edge]};
function fixture(){
 const ns=['n06','n02','n03','n04'].map((id,i)=>({id,unidad:'u',formulacion:`Formulación ${id}`,limite:`Límite ${id}`,funcion_argumentativa:'distincion',voz:'nuestra',estado:'propuesto',manifestaciones:[{id:'x',concepto:'estatico:eudaimonia',sentido:'fin',ancla:'λόγος',papel_local:'fin',determinacion:'Elegible por sí',expreso:true,evidencia:0}],relaciones:[],evidencias:[{obra:'EN',libro:1,unidad:'u',subunidad:`sub${i}`,parrafo_local:i+1,gr_ancla:'λόγος'}]}));
 const ts=[['n06','n02','¿Cuál es nuestra actividad propia?'],['n02','n03','¿Qué significa realizarla bien?'],['n03','n04','¿Qué constituye el bien humano?']].map(([de,a,pregunta])=>({de,a,pregunta,tipo:'abre',justificacion:'Propuesta',voz:'nuestra',estado:'propuesto',orientaciones:[]}));
 const concepts=['eudaimonia','phusis','theion'].map(id=>({uid:'estatico:'+id,label:id,tree:'estatico',tipo:'concepto_estatico',source:{}}));
 const raw={revision,nodes:concepts,edges:[{uid:'a1',desde:'estatico:eudaimonia',hacia:'estatico:phusis',tipo:'jerarquia',rel:'especie',voz:'nuestra'}],issues:[],asociaciones:[],identidades:[],remisiones:[]};
 const data={pilot:{nucleos:ns,transiciones:ts,revision_catalogo:revision,texto:{archivo:'EN.txt',sha256:hash},familias_relacion:{}},check:{issues:[],nodes:new Map(ns.map(n=>[n.id,n])),concepts:new Map(concepts.map(n=>[n.uid,n])),paragraphs:new Map(ns.map((n,i)=>[i+1,{es:'Pasaje '+n.id,gr:'λόγος'}])),graph:raw},options:{revision,textHash:hash,contractIssues:[],graphIssues:[],transitionNotes:TRANSITION_NOTES}};
 const lectura={revision,tags:{unidades:[{id:'u',subunidades:['sub0','sub1','sub2','sub3','other'].map(id=>({id}))}]}};
 const f=(id,sub)=>({id,titulo:id,introduccion:['Introducción '+id],referencias:[],pasos:sub?[{sub_id:sub}]:[]});const fuente={revision};
 const files=[{fuente,fichas:[f('proemio')]},{fuente,puentes:[]},{fuente,fichas:[f('faq.lab.felicidad','sub0'),f('faq.lab.ergon','other'),f('faq.lab.alma')],red:{estado:'relaciones_editoriales_propuestas',relaciones:[{id:'r1',desde:'faq.lab.felicidad',hacia:'faq.lab.ergon',nombre:'pide determinación',explicacion:'Justificación'},{id:'r2',desde:'faq.lab.ergon',hacia:'faq.lab.alma',nombre:'motiva',explicacion:'Justificación'}]}}];
 const history=[editorialPaseo(data,startPaseo(data,'fines'))];history.push(editorialPaseo(data,nextPaseoStep(data,history.at(-1),history,'n02')));
 const graph=buildPaseoGraph(data,'fines',history),model=buildPaseoExploration(graph,data,lectura,files),packet=curationPacket(graph,model);
 const body={themeId:'fines',revision,semanticHash:hash,steps:graph.nodes.map(n=>({kind:n.kind,focus:n.focus,question:n.question}))};
 return {data,lectura,files,graph,model,packet,body};
}
test('candidatos: apoyos exactos y segundo salto, sin tercer salto ni conceptos',()=>{const {packet}=fixture();assert.deepEqual(packet.sheets.map(n=>n.id),[erg,fid]);assert.deepEqual(packet.edges.map(e=>e.id),[support,edge]);assert.ok(!packet.sheets.some(n=>n.id===alma));});
test('el servidor reconstruye el mismo paquete a partir del camino',()=>{const f=fixture(),g=reconstructCurationGraph(f.data,validateCurationRequest(f.body));assert.deepEqual(curationPacket(g,buildPaseoExploration(g,f.data,f.lectura,f.files)),f.packet);});
test('no admite pasos alterados, campos de contexto aportados por el cliente ni camino vacío',()=>{const f=fixture();assert.throws(()=>validateCurationRequest({...f.body,packet:f.packet}));assert.throws(()=>validateCurationRequest({...f.body,steps:[]}));const b=structuredClone(f.body);b.steps[1].question='Inventada';assert.throws(()=>reconstructCurationGraph(f.data,b),/recorrido/);});
test('selección válida y vacía',()=>{const {packet}=fixture();assert.deepEqual(validateCuration(packet,ok),ok);assert.deepEqual(validateCuration(packet,{sheets:[],edgeIds:[]}),{sheets:[],edgeIds:[]});});
test('rechaza identificadores ajenos, aristas inventadas, duplicados y nodos desconectados',()=>{const {packet}=fixture();for(const x of [{...ok,edgeIds:[support,'inventada']},{...ok,sheets:[...ok.sheets,{id:alma,reason:'x'}]},{...ok,edgeIds:[edge]},{...ok,edgeIds:[support,support,edge]},{...ok,sheets:[...ok.sheets,ok.sheets[0]]},{...ok,sheets:[{id:fid,reason:''}]},{...ok,extra:'x'}])assert.throws(()=>validateCuration(packet,x));});
test('grafo curado conserva todos los pasos y aristas originales; no modifica la expansión editorial',()=>{const {model}=fixture(),editorial=new Map([['rama',[support]]]),opened=new Map();const curated=curatedVisibility(model,opened,ok);assert.ok(curated.nodes.has(erg)&&curated.nodes.has(fid));assert.ok(curated.nodes.has('paso-2')&&curated.edges.has('enlace-1'));assert.deepEqual([...visiblePaseoExploration(model,editorial).nodes],['paso-1','paso-2',fid]);assert.equal(opened.size,0);});
test('camino explícito a phusis separado de la selección',()=>{const {model}=fixture(),p=fundamentalPath(model,'paso-1','phusis');assert.equal(p.status,'encontrado');const opened=new Map([['horizonte:phusis',p.edges]]);assert.ok(curatedVisibility(model,opened,ok).nodes.has(p.target));opened.clear();assert.ok(!curatedVisibility(model,opened,ok).nodes.has(p.target));assert.ok(curatedVisibility(model,opened,ok).nodes.has(fid));});
const profile={provider:'openai',id:'openai-luna',model:'gpt-6-luna',url:'https://api.openai.com/v1/responses',apiKey:'secret',maxTokens:1000,timeoutMs:1000,reasoningEffort:'low'};
function response(selection=ok){return {ok:true,json:async()=>({status:'completed',model:'gpt-6-luna',output:[{type:'reasoning',content:[{type:'output_text',text:'INTERNAL'}]},{type:'message',role:'assistant',content:[{type:'output_text',text:JSON.stringify(selection)}]}],usage:{input_tokens:200,output_tokens:100}})};}
test('Responses API, sin historial remoto y con límite configurado',async()=>{const {packet}=fixture();const r=await generateCuration(packet,profile,async(url,opts)=>{assert.equal(url,profile.url);const b=JSON.parse(opts.body);assert.equal(b.model,profile.model);assert.equal(b.max_output_tokens,1000);assert.equal(b.reasoning.effort,'low');assert.equal(b.store,false);assert.deepEqual(JSON.parse(b.input[1].content),packet);return response();});assert.deepEqual(r.selection,ok);assert.equal(r.usage.prompt_tokens,200);assert.ok(!JSON.stringify(r).includes('secret'));});
test('respuesta inválida, truncada o fallo HTTP no se publica',async()=>{const {packet}=fixture();for(const fn of [async()=>response({...ok,edgeIds:['falsa']}),async()=>({ok:false,status:429}),async()=>({ok:true,json:async()=>({status:'incomplete',incomplete_details:{reason:'max_output_tokens'},output:[]})})])await assert.rejects(generateCuration(packet,profile,fn));});
test('perfil Luna configurable sin exponer clave y sin sustituir por otro proveedor',()=>{const p={select:id=>{assert.equal(id,'openai-luna');return profile;}};assert.equal(curationProfile({OPENAI_CURATION_MAX_TOKENS:'2000'},p).maxTokens,2000);assert.throws(()=>curationProfile({AGORA_PASEO_CURATION_ENABLED:'0'},p));assert.throws(()=>curationProfile({}, {select:()=>({...profile,provider:'dit'})}));});
function handler(f,fetchImpl,{limit=1,verify=()=>{},packet=f.packet,allowed=true}={}){
 const s={used:0,pending:0,requests:new Map(),turns:new Map()};let rate=0;
 const sessions={open:()=>s,summary:()=>({remaining:limit-s.used-s.pending}),reserve:(_,id)=>{if(s.used+s.pending>=limit)return {status:'exhausted'};s.pending++;s.requests.set(id,{});return {status:'ok'};},finish:(_,id,result)=>{s.pending--;s.requests.delete(id);if(result){s.used++;s.turns.set(id,result);}}};
 const curate=createCurationHandler({sessions,providers:{select:()=>profile},providerEnv:{},fetchImpl,getService:async()=>({obtener:async()=>({sourceHash:revision,lectura:f.lectura})}),semanticLoader:async()=>f.data,verifySemanticData:verify,publicDir:'.',allowedRequest:()=>allowed,requireRate:()=>rate++,json:(_,status,body)=>({status,body}),loadPacket:async()=>packet});
 return {call:(body=f.body)=>curate({body},{}),s,rate:()=>rate};
}
test('una generación válida consume un cupo; repetición recupera sin llamada aun sin cupo',async()=>{const f=fixture();let calls=0;const h=handler(f,async()=>{calls++;return response();});const a=await h.call(),b=await h.call();assert.equal(a.status,200);assert.equal(a.body.schema,CURATION_VERSION);assert.equal(a.body.remaining,0);assert.equal(b.body.reused,true);assert.equal(a.body.contextHash,b.body.contextHash);assert.equal(calls,1);assert.equal(h.s.turns.size,0);assert.equal(h.s.requests.size,0);});
test('fallo del modelo libera cupo, no cachea; nuevo intento funciona',async()=>{const f=fixture();let calls=0;const h=handler(f,async()=>++calls===1?response({...ok,edgeIds:['falsa']}):response());assert.equal((await h.call()).status,422);assert.equal(h.s.used,0);assert.equal(h.s.pending,0);assert.equal((await h.call()).status,200);assert.equal(calls,2);});
test('sin cupo, revisión incompatible, origen inválido o sin candidatos no llama a OpenAI',async()=>{const f=fixture();let calls=0;const fn=async()=>{calls++;return response();};assert.equal((await handler(f,fn,{limit:0}).call()).status,429);assert.equal((await handler(f,fn,{verify:()=>{throw Object.assign(Error('stale'),{status:409});}}).call()).status,409);assert.equal((await handler(f,fn,{allowed:false}).call()).status,403);const a=await handler(f,fn,{packet:{...f.packet,sheets:[],edges:[]}}).call();assert.equal(a.body.noCandidates,true);assert.equal(a.body.remaining,1);assert.equal(calls,0);});
test('evita duplicados simultáneos de la misma selección',async()=>{const f=fixture();let release,entered;const pending=new Promise(r=>release=r),started=new Promise(r=>entered=r);let calls=0;const h=handler(f,async()=>{calls++;entered();await pending;return response();});const first=h.call();await started;const second=await h.call();assert.equal(second.status,409);release();assert.equal((await first).status,200);assert.equal(calls,1);});

// Regresión 21.4c.1: el servicio real devuelve sourceHash fuera de lectura.
// No inyectar loadPacket: leer los tres catálogos y reconstruir el expediente.
import {mkdtemp,mkdir,writeFile,rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import path from 'node:path';
async function serviceShapeTest(run,{conflict=false,loaderError=false}={}){
 const f=fixture(),dir=await mkdtemp(path.join(tmpdir(),'agora-curation-'));
 try{
  await mkdir(path.join(dir,'lab'));
  await Promise.all(['n1u5-fichas-explicativas.json','n1u6-puentes-explicativos.json','n1u7-fichas-red-piloto.json'].map((name,i)=>writeFile(path.join(dir,'lab',name),JSON.stringify(f.files[i]))));
  const {revision:removed,...lectura}=f.lectura;
  if(conflict)lectura.revision='revision-distinta';
  const raw={sourceHash:revision,lectura};let calls=0,loaded=0;
  const s={used:0,pending:0,requests:new Map(),turns:new Map()};
  const sessions={open:()=>s,summary:()=>({remaining:6-s.used-s.pending,used:s.used,pending:s.pending}),reserve:(_,id)=>{s.pending++;s.requests.set(id,{});return {status:'ok'};},finish:(_,id,result)=>{s.pending--;s.requests.delete(id);if(result){s.used++;s.turns.set(id,result);}}};
  const curate=createCurationHandler({sessions,providers:{select:()=>profile},providerEnv:{},fetchImpl:async()=>{calls++;return response();},getService:async()=>({obtener:async()=>raw}),semanticLoader:async corpus=>{loaded++;if(loaderError)throw Error('dato sensible de prueba'); // buildTagTrees lee lectura.revision, no sourceHash.
   return {...f.data,check:{...f.data.check,graph:{...f.data.check.graph,revision:String(corpus.lectura.revision??'')}}};},verifySemanticData:(data,body)=>{assert.equal(data.options.revision,body.revision);assert.equal(data.options.textHash,body.semanticHash);},publicDir:dir,allowedRequest:()=>true,requireRate:()=>{},json:(_,status,body)=>({status,body})});
  await run({call:()=>curate({body:f.body},{}),raw,s,calls:()=>calls,loaded:()=>loaded});
 }finally{await rm(dir,{recursive:true,force:true});}
}
test('21.4c.1: forma real del servicio sin lectura.revision, expediente y caché funcionan',async()=>serviceShapeTest(async h=>{const a=await h.call();assert.equal(a.status,200,JSON.stringify(a.body));assert.deepEqual(a.body.selection,ok);assert.equal(h.calls(),1);assert.equal(h.s.used,1);assert.equal(h.raw.lectura.revision,undefined);const b=await h.call();assert.equal(b.body.reused,true);assert.equal(h.calls(),1);}));
test('21.4c.1: revisión contradictoria no se sobrescribe silenciosamente',async()=>serviceShapeTest(async h=>{const a=await h.call();assert.equal(a.status,409);assert.equal(h.loaded(),0);assert.equal(h.calls(),0);assert.equal(h.s.used,0);assert.equal(h.raw.lectura.revision,'revision-distinta');},{conflict:true}));
test('21.4c.1: error inesperado identifica etapa sin exponer mensajes internos',async()=>serviceShapeTest(async h=>{const a=await h.call();assert.equal(a.status,502);assert.equal(a.body.etapa,'catalogo');assert.ok(!JSON.stringify(a.body).includes('dato sensible'));assert.equal(h.calls(),0);assert.equal(h.s.pending,0);},{loaderError:true}));
