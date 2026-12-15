import {test} from 'node:test';
import assert from 'node:assert/strict';
import {searchActive,replaceSearchUrl,nativeSearchHash,retrievalRoute,createRetrievalLifetime} from '../labo/js/searchLifecycle.js';
test('ruta nativa conserva parámetros y distingue instrumentos',()=>{const r=retrievalRoute('#/lab/labo-buscar?q=virtud%20completa&mode=libre');assert.equal(r.section,'buscar');assert.equal(r.query.get('q'),'virtud completa');assert.equal(retrievalRoute('#/lab/labo-vectorial').section,'vectorial');assert.equal(retrievalRoute('#/chat'),null);});
test('hash de búsqueda histórico se traduce sin perder parámetros',()=>{assert.equal(nativeSearchHash('#/buscar?q=ergon'),'#/lab/labo-buscar?q=ergon');assert.throws(()=>nativeSearchHash('#/chat'));});
test('una consulta tardía no reemplaza la ruta de diálogo',async()=>{let hash='#/lab/labo-buscar';let writes=[];const app=createRetrievalLifetime('labo-buscar',{getHash:()=>hash,replace:x=>writes.push(x)});let release;const pending=new Promise(r=>release=r).then(()=>replaceSearchUrl(app,'#/buscar?q=anterior'));hash='#/chat';release();assert.equal(await pending,false);assert.deepEqual(writes,[]);});
test('desmontar y volver a la misma ruta no reactiva la instancia antigua',()=>{const env={getHash:()=> '#/lab/labo-buscar',replace:()=>assert.fail('escritura obsoleta')};const a=createRetrievalLifetime('labo-buscar',env);a.destroy();const b=createRetrievalLifetime('labo-buscar',env);assert.equal(a.signal.aborted,true);assert.equal(searchActive(a),false);assert.equal(replaceSearchUrl(a,'#/buscar'),false);assert.equal(searchActive(b),true);});
test('la vista vectorial no puede escribir la ruta del buscador',()=>{const a=createRetrievalLifetime('labo-vectorial',{getHash:()=> '#/lab/labo-vectorial',replace:()=>assert.fail()});assert.equal(a.active(),true);assert.equal(replaceSearchUrl(a,'#/buscar'),false);});
test('navegación vigente conserva consulta en la URL',()=>{let hash='#/lab/labo-buscar';const a=createRetrievalLifetime('labo-buscar',{getHash:()=>hash,replace:x=>hash=x});assert.equal(replaceSearchUrl(a,'#/buscar?mode=libre&q=logos'),true);assert.equal(hash,'#/lab/labo-buscar?mode=libre&q=logos');assert.equal(a.active(),true);});

// Pruebas del router real, sin navegador; promesas controladas y DOM mínimo.
import {createRouter} from '../js/router.js';
function routerFixture(t,routes){
  const app={child:null,replaceChildren(node){this.child=node;}};const changes=[];
  const globals={location:{hash:'#/lab/labo-buscar?q=virtud'},window:{addEventListener(){}},document:{createElement(){return {};},getElementById(id){assert.equal(id,'app');return app;}}};
  for(const [k,v] of Object.entries(globals)){const old=Object.getOwnPropertyDescriptor(globalThis,k);Object.defineProperty(globalThis,k,{value:v,configurable:true,writable:true});t.after(()=>old?Object.defineProperty(globalThis,k,old):delete globalThis[k]);}
  const router=createRouter({routes,notFound:()=>({el:{textContent:'404'}}),onChange:p=>changes.push(p)});
  return {app,router,changes,go(hash){location.hash=hash;return router.reload();}};
}
test('el router resuelve las rutas nuevas con parámetros, sin perder el hash original',async t=>{
  const view={el:{textContent:'Búsqueda'}};const f=routerFixture(t,{'/lab/labo-buscar':()=>view});await f.router.start();
  assert.equal(f.app.child,view.el);assert.equal(f.router.path(),'/lab/labo-buscar');assert.equal(location.hash,'#/lab/labo-buscar?q=virtud');assert.deepEqual(f.changes,['/lab/labo-buscar']);
  await f.go('#/chat?q=otro');assert.equal(f.app.child.textContent,'404'); // no modifica rutas ajenas al piloto
});
test('un error tardío de una ruta nueva con parámetros no pisa Diálogo',async t=>{
  let reject;const pending=new Promise((_,r)=>reject=r);const dialog={el:{textContent:'Diálogo'}};
  const f=routerFixture(t,{'/lab/labo-buscar':()=>pending,'/chat':()=>dialog});const first=f.router.start();await f.go('#/chat');reject(Error('fallo obsoleto'));await first;assert.equal(f.app.child,dialog.el);assert.deepEqual(f.changes,['/chat']);
});
