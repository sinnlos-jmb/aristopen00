import {test} from 'node:test';
import assert from 'node:assert/strict';
import {LOCAL_ROUTES,createLocalToolsLifetime,localToolActive,createLocalOperationGate,savedSearchHref} from '../labo/js/localToolsLifecycle.js';
const defer=()=>{let resolve,reject;const promise=new Promise((a,b)=>{resolve=a;reject=b;});return {promise,resolve,reject};};
const corpus={criterionById:new Map([['known',{}]])},sources={paragraphs:{},notes:{}};
test('rutas nativas exactas y cancelación irreversible al desmontar',()=>{
 for(const id of Object.keys(LOCAL_ROUTES)){let hash='#/lab/'+id;const life=createLocalToolsLifetime(id,{getHash:()=>hash});assert.equal(life.active(),true);hash='#/chat';assert.equal(life.active(),false);life.destroy();hash='#/lab/'+id;assert.equal(life.active(),false);assert.equal(life.signal.aborted,true);}
 assert.throws(()=>createLocalToolsLifetime('unknown'));
});
test('ruta histórica y señal de cancelación',()=>{
 assert.equal(localToolActive({},'historial',()=> '#/historial'),true);assert.equal(localToolActive({},'historial',()=> '#/buscar'),false);assert.equal(localToolActive({},'config',()=> '#/config?x=1'),true);
 const c=new AbortController();c.abort();assert.equal(localToolActive({signal:c.signal,active:()=>true},'historial'),false);
});
test('repetir búsqueda conserva consulta, alcance, criterios existentes y fuentes',()=>{
 const row={query:'virtud & razón',config:{scope:'all'},criteria:[{id:'known'},{id:'missing'}],sources:['notes','paragraphs','missing']};
 const h=savedSearchHref(row,corpus,sources,{native:true});assert.ok(h.startsWith('#/lab/labo-buscar?'));const q=new URLSearchParams(h.split('?')[1]);assert.equal(q.get('q'),row.query);assert.equal(q.get('scope'),'all');assert.equal(q.get('mode'),'libre');assert.equal(q.get('c'),'known');assert.equal(q.get('src'),'notes,paragraphs');assert.ok(savedSearchHref(row,corpus,sources).startsWith('#/buscar?'));
});
test('repetir consulta guiada conserva JSON del constructor y fuentes válidas',()=>{
 const builder={intent:'definir',slots:['known',null,null]};const h=savedSearchHref({builder,sources:['invalid']},corpus,sources,{native:true});const q=new URLSearchParams(h.split('?')[1]);assert.deepEqual(JSON.parse(q.get('qb')),builder);assert.equal(q.has('q'),false);assert.equal(q.get('src'),'paragraphs');assert.equal(q.get('scope'),'en1');
});
test('operación simultánea no se ejecuta y los controles se restituyen',async()=>{
 const d=defer(),busy=[];const gate=createLocalOperationGate(()=>true,{onBusy:x=>busy.push(x)});let calls=0;const task=gate.run(async()=>{calls++;await d.promise;});assert.equal(gate.busy,true);assert.equal(await gate.run(()=>calls++),false);d.resolve();await task;assert.equal(calls,1);assert.deepEqual(busy,[true,false]);assert.equal(gate.busy,false);
});
test('salida durante lectura de archivo impide iniciar importación',async()=>{
 const d=defer();let active=true,writes=0;const gate=createLocalOperationGate(()=>active);const task=gate.run(async live=>{await d.promise;if(live())writes++;});active=false;d.resolve();await task;assert.equal(writes,0);assert.equal(await gate.run(()=>writes++),false);
});
test('transacción iniciada puede completar, pero no notifica ni refresca una vista obsoleta',async()=>{
 let active=true,writes=0,refreshes=0;const d=defer(),busy=[];const gate=createLocalOperationGate(()=>active,{onBusy:x=>busy.push(x)});const t=gate.run(async live=>{await d.promise;writes++;if(live())refreshes++;});active=false;d.resolve();await t;assert.equal(writes,1);assert.equal(refreshes,0);assert.deepEqual(busy,[true]);
});
test('errores visibles solo en la instancia vigente y liberación del bloqueo',async()=>{
 let active=true;const seen=[];const gate=createLocalOperationGate(()=>active,{onError:e=>seen.push(e.message)});assert.equal(await gate.run(()=>{throw Error('vigente')}),false);assert.equal(gate.busy,false);const d=defer();const t=gate.run(()=>d.promise);active=false;d.reject(Error('obsoleto'));await t;assert.deepEqual(seen,['vigente']);assert.equal(gate.busy,false);
});
