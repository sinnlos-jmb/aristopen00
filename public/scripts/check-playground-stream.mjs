import {test} from 'node:test';
import assert from 'node:assert/strict';
import {EventEmitter} from 'node:events';
import {createBotLabHandlers} from '../../src/llm/botLab.js';
import {createSessionStore} from '../../src/llm/session.js';
import {paseoProviderOptions} from '../../src/llm/paseoProviders.js';
import {normalizeOpenAIResponse} from '../../src/llm/openaiResponses.js';
import {readDialogue} from '../js/lab/playgroundStream.js';

const encode=s=>new TextEncoder().encode(s);
const event=data=>'data: '+JSON.stringify(data)+'\r\n\r\n';
const part=(content,finish_reason=null)=>event({choices:[{delta:{content,reasoning_content:'interno'},finish_reason}]});
const sse=data=>new Response(data,{headers:{'Content-Type':'text/event-stream; charset=utf-8'}});
const submit=(n,extra={})=>({profile:'demo',role:'investigador',format:'texto',length:'libre',requestId:'pregunta'+n,
 ...(n>1?{previousId:'pregunta'+(n-1)}:{}),context:'grafo '+n,prompt:'consulta '+n,...extra});

function fixture(fetcher,{provider='dit',limit=10}={}){
 const sessions=createSessionStore({limit});
 const profile={provider,id:'demo',model:'modelo',timeoutMs:3000,maxTokens:2000,temperature:0.4,reasoningEffort:'low'};
 const calls=[];
 const {botRun}=createBotLabHandlers({sessions,providers:{list:()=>[profile],select:id=>({...profile,id})},
  options:paseoProviderOptions,normalize:normalizeOpenAIResponse,allowedRequest:()=>true,requireRate:()=>{},
  json:(res,status,data)=>Object.assign(res,{status,data}),providerEnv:{AGORA_BOT_LAB_ENABLED:'1'},
  fetchImpl:async(_,options)=>{
   const body=JSON.parse(options.body);calls.push(body);
   return fetcher?fetcher(options,body):sse(part('respuesta '+calls.length,'stop')+'data: [DONE]\n\n');
  }});
 let cookie;
 function run(body,playground=true,other=false){
  const res=Object.assign(new EventEmitter(),{events:[],setHeader(k,v){if(k==='Set-Cookie'&&!other)cookie=v.split(';')[0];},
   write(line){this.events.push(JSON.parse(line));},end(){this.writableEnded=true;}});
  res.done=botRun({headers:{cookie:other?'':cookie},body},res,{playground}).then(()=>{
   const last=res.events.at(-1);
   return res.data||last?.result||last;
  });
  return res;
 }
 return {calls,run};
}
test('Cinco turnos, vistas sucesivas, aislamiento, repetición y cupo compartido',async()=>{
 const {run,calls}=fixture(undefined,{limit:6});
 for(let n=1;n<=5;n++){
  const r=await run(submit(n)).done;
  assert.equal(r.historyTurns,n-1);assert.equal(r.remaining,6-n);
  assert.equal(calls[n-1].stream,true);
  const m=calls[n-1].messages;
  assert.ok(m[0].content.startsWith('grafo '+n));
  assert.equal(m.length,2*n);
  for(let j=1;j<n;j++){
   assert.deepEqual(m[2*j-1],{role:'user',content:'consulta '+j});
   assert.deepEqual(m[2*j],{role:'assistant',content:'respuesta '+j});
  }
  if(n===1){
   for(const args of [[submit(2),true,true],[submit(2,{profile:'otro'})],[submit(2),false]]){
    const blocked=run(...args);await blocked.done;assert.equal(blocked.status,409);
   }
  }
 }
 assert.match((await run(submit(6)).done).error,/cinco/);
 assert.match((await run(submit(7,{previousId:'pregunta1'})).done).error,/continuación/);
 assert.equal((await run(submit(5)).done).replay,true);
 assert.equal(calls.length,5);
 const fresh=await run(submit(1,{requestId:'reinicio1'})).done;
 assert.equal(fresh.remaining,0);assert.equal(fresh.historyTurns,0);
 const full=run(submit(1,{requestId:'reinicio2'}));await full.done;assert.equal(full.status,429);
});
test('El primer fragmento llega antes del cierre, con griego fragmentado y sin razonamiento',async()=>{
 let upstream;
 const {run}=fixture(()=>sse(new ReadableStream({start(c){upstream=c;}})),{provider:'nvidia'});
 const stream=run(submit(1));
 await new Promise(resolve=>setImmediate(resolve));
 for(const byte of encode(': ping\r\n\r\n'+part('λόγος')))upstream.enqueue(Uint8Array.of(byte));
 await new Promise(resolve=>setImmediate(resolve));
 assert.deepEqual(stream.events,[{type:'delta',text:'λόγος'}]);
 assert.ok(!stream.writableEnded);
 upstream.enqueue(encode(part(' y razón','stop')));upstream.close();
 assert.equal((await stream.done).raw,'λόγος y razón');
 assert.ok(stream.writableEnded);
});
test('Responses directo conserva store=false y solo emite texto público',async()=>{
 const response={status:'completed',output:[{role:'assistant',type:'message',content:[{type:'output_text',text:'Érgon'}]}]};
 const {run,calls}=fixture(()=>sse(event({type:'response.reasoning_summary_text.delta',delta:'interno'})+
  event({type:'response.output_text.delta',delta:'Érgon'})+event({type:'response.completed',response})),{provider:'openai'});
 const out=run(submit(1));assert.equal((await out.done).raw,'Érgon');
 assert.equal(calls[0].store,false);assert.equal(calls[0].stream,true);
 assert.deepEqual(out.events.map(e=>e.type),['delta','done']);
 assert.ok(!JSON.stringify(out.events).includes('interno'));
});
test('Corte sin fin y reintento manual no incorporan el fragmento al historial',async()=>{
 let n=0;
 const {run,calls}=fixture(()=>sse(++n===2?part('parcial'):part('completa','stop')));
 await run(submit(1)).done;
 const cut=await run(submit(2)).done;
 assert.equal(cut.type,'error');assert.equal(cut.remaining,9);
 const ok=await run(submit(2,{requestId:'reintento'})).done;
 assert.equal(ok.historyTurns,1);assert.equal(calls.length,3);
 assert.ok(!JSON.stringify(calls[2]).includes('parcial'));
});
test('Al salir se cancela la generación y se libera la reserva',async()=>{
 let aborted=false;
 const {run}=fixture(({signal})=>new Promise((resolve,reject)=>{
  signal.addEventListener('abort',()=>{aborted=true;reject(signal.reason);});
 }),{limit:1});
 const x=run(submit(1));x.emit('close');
 assert.equal((await x.done).remaining,1);assert.ok(aborted);
});
test('JSON de respaldo sin reenvío y dos repreguntas en el banco original',async()=>{
 const {run,calls}=fixture(()=>Response.json({choices:[{finish_reason:'stop',message:{content:'Una respuesta'}}]}));
 assert.equal((await run(submit(1,{requestId:'otroinicio'})).done).transport,'json');
 for(let i=1;i<=3;i++)assert.equal((await run(submit(i,{context:'fijo'}),false).done).status,'valid');
 assert.match((await run(submit(4,{context:'fijo'}),false).done).error,/dos repreguntas/);
 assert.deepEqual(calls.map(c=>c.stream),[true,false,false,false]);
});
test('El cliente distingue datos fragmentados de una conexión sin cierre',async()=>{
 const feed=s=>new Response(new ReadableStream({start(c){
  for(const byte of encode(s))c.enqueue(Uint8Array.of(byte));c.close();
 }}),{headers:{'Content-Type':'application/x-ndjson'}});
 const line=JSON.stringify({type:'delta',text:'¿Qué?\nλόγος'})+'\n';
 const texts=[];
 const r=await readDialogue(feed(line+JSON.stringify({type:'done',result:{raw:'final'}})),s=>texts.push(s));
 assert.equal(r.raw,'final');assert.deepEqual(texts,['¿Qué?\nλόγος']);
 await assert.rejects(readDialogue(feed(line),()=>{}),/conexión/);
});

test('Apoyos opcionales por turno y abreviación del historial largo',async()=>{
 const {PLAYGROUND_GUIDANCE}=await import('../js/lab/botLabContract.js');
 const {run,calls}=fixture(()=>sse(part('x'.repeat(39000),'stop')));
 const prompt=['Pregunta inicial',PLAYGROUND_GUIDANCE,'anexo previo'].join('\n\n');
 await run(submit(1,{prompt})).done;
 const next=await run(submit(2)).done;
 assert.equal(next.historyTurns,1);
 assert.equal(calls[1].messages[1].content,'Pregunta inicial');
 assert.match(calls[1].messages[2].content,/abreviado/);
 assert.ok(calls[1].messages[2].content.length<=5000);
});
test('Un límite de salida consume un turno y permite pedir que continúe',async()=>{
 const {run,calls}=fixture(()=>sse(part('texto visible','length')));
 const first=await run(submit(1)).done;
 assert.equal(first.status,'incomplete');assert.equal(first.remaining,9);
 assert.equal((await run(submit(2)).done).historyTurns,1);
 assert.match(calls[1].messages[2].content,/Respuesta incompleta/);
});
