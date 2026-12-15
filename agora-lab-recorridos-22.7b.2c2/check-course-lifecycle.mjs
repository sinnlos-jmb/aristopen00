import {test} from 'node:test';
import assert from 'node:assert/strict';
import {COURSE_ROUTES,courseActive,courseHref,createCourseLifetime,createStreamRegistry} from '../labo/js/courseLifecycle.js';

test('tres recorridos, rutas nativas e históricas sin duplicar prefijos',()=>{
 for(const [id,section] of Object.entries(COURSE_ROUTES)){assert.equal(courseHref({native:true},section),'#/lab/'+id);assert.equal(courseHref({},section),'#/'+section);}
 assert.equal(courseHref({native:true},'buscar',{q:'virtud y razón'}),'#/lab/labo-buscar?q=virtud+y+raz%C3%B3n');assert.throws(()=>courseHref({native:true},'desconocida'));
});
test('salir invalida la vista incluso antes de destroy y aborta al destruir',()=>{
 let hash='#/lab/labo-stream';const v=createCourseLifetime('labo-stream',{getHash:()=>hash});assert.ok(v.active());hash='#/chat';assert.equal(v.active(),false);v.destroy();hash='#/lab/labo-stream';assert.ok(v.signal.aborted);assert.equal(v.active(),false);
});
test('una sesión de stream no cancela otra raíz',()=>{
 const reg=createStreamRegistry(),a={},b={};let cancelsA=0,cancelsB=0;const one=reg.begin(a,{}),two=reg.begin(b,{});one.setPlayer({cancel(){cancelsA++}});two.setPlayer({cancel(){cancelsB++}});reg.dispose(a);assert.ok(one.signal.aborted);assert.equal(cancelsA,1);assert.equal(cancelsB,0);assert.ok(two.live());reg.dispose(b);
});
test('reemplazar una sesión descarta la respuesta anterior y libera una sola vez',()=>{
 const reg=createStreamRegistry(),root={};let disposed=0;const old=reg.begin(root,{},()=>disposed++);const next=reg.begin(root,{});assert.ok(old.signal.aborted);assert.equal(old.live(),false);let late=0;old.setPlayer({cancel(){late++}});assert.equal(late,1);assert.ok(next.live());reg.dispose(root);reg.dispose(root);assert.equal(disposed,1);
});
test('abortar la navegación cancela petición, animación y recursos',()=>{
 const reg=createStreamRegistry(),root={},controller=new AbortController();let cancels=0,cleanup=0;const state=reg.begin(root,{signal:controller.signal},()=>cleanup++);state.setPlayer({cancel(){cancels++}});controller.abort();assert.ok(state.signal.aborted);assert.equal(state.live(),false);assert.equal(cancels,1);assert.equal(cleanup,1);reg.dispose(root);assert.equal(cleanup,1);
});
test('una animación finalizada no se cancela de nuevo',()=>{
 const reg=createStreamRegistry(),root={};let finishes=0,cancels=0;const s=reg.begin(root,{});s.setPlayer({finish(){finishes++;s.clearPlayer()},cancel(){cancels++}});s.finish();reg.dispose(root);assert.equal(finishes,1);assert.equal(cancels,0);
});
test('una petición tardía no puede aplicar resultados a otra navegación',async()=>{
 let route='#/lab/labo-stream',release;const app=createCourseLifetime('labo-stream',{getHash:()=>route});const reg=createStreamRegistry(),s=reg.begin({},app);let applied=0;const task=(async()=>{await new Promise(r=>release=r);if(s.live())applied++})();route='#/chat';release();await task;assert.equal(applied,0);app.destroy();
});
test('se respeta el modo histórico y una señal abortada no inicia stream',()=>{
 assert.equal(courseActive({}),true);const c=new AbortController();c.abort();let cleanup=0;const s=createStreamRegistry().begin({},{signal:c.signal},()=>cleanup++);assert.ok(s.signal.aborted);assert.equal(s.live(),false);assert.equal(cleanup,1);
});
