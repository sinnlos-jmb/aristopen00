import {test} from 'node:test';
import assert from 'node:assert/strict';
import {render,historyCard} from '../labo/js/views/historial.js';
const defer=()=>{let resolve;const promise=new Promise(r=>resolve=r);return {promise,resolve};};
const row={id:1,query:'virtud',createdAt:'2026-12-14T12:00:00.000Z',sources:['paragraphs'],criteria:[],results:[],selectedIds:[]};
const app=()=>({native:true,active:()=>true,notify(){},corpus:{criterionById:new Map()}});
function root(){
 const el=()=>({disabled:false,value:'',files:[],events:{},addEventListener(type,fn){this.events[type]=fn;},click(){}});
 const r={html:'',ids:{},del:null,get innerHTML(){return this.html},set innerHTML(v){this.html=v;this.ids=Object.fromEntries(['#export-history','#import-history','#clear-history','#import-file'].map(id=>[id,el()]));this.del=el();this.del.dataset={delete:'1'};},querySelector(id){return this.ids[id]},querySelectorAll(sel){return sel==='[data-delete]'?[this.del]:[...Object.values(this.ids),this.del];}};return r;
}
test('lectura tardía de IndexedDB no escribe en el DOM abandonado',async()=>{
 let active=true;const d=defer(),r=root();const t=render(r,{...app(),active:()=>active},{listInteractions:()=>d.promise});active=false;d.resolve([row]);await t;assert.equal(r.innerHTML,'');
});
test('enlace nativo e histórico y escape de datos importados',()=>{
 const a=app(),evil={...row,query:'<script>alert(1)</script>',id:'" onmouseover="evil',evaluation:{rating:'" onclick="evil',comment:'<img src=x>'}};
 const html=historyCard(evil,a.corpus,true);assert.match(html,/href="#\/lab\/labo-buscar\?/);assert.ok(html.includes('&lt;script&gt;'));assert.ok(html.includes('&lt;img'));assert.ok(!html.includes('<script>'));assert.ok(!html.includes('" onclick="evil'));assert.ok(!html.includes('" onmouseover="evil'));assert.match(historyCard(row,a.corpus),/href="#\/buscar\?/);
});
test('importación: abandonar durante file.text() impide escribir',async()=>{
 let active=true,writes=0;const d=defer(),r=root();await render(r,{...app(),active:()=>active},{listInteractions:async()=>[row],importInteractions:async()=>++writes});
 r.ids['#import-file'].files=[{text:()=>d.promise}];const t=r.ids['#import-file'].events.change();active=false;d.resolve('{"interactions":[]}');await t;assert.equal(writes,0);
});
test('importación vigente notifica y relee; bloquea un borrado paralelo',async()=>{
 const r=root(),d=defer();let writes=0,lists=0,deletes=0;const notices=[];
 const io={listInteractions:async()=>{lists++;return [row]},importInteractions:async()=>{writes++;return 1},deleteInteraction:async()=>deletes++};
 await render(r,{...app(),notify:x=>notices.push(x)},io);r.ids['#import-file'].files=[{text:()=>d.promise}];const task=r.ids['#import-file'].events.change();assert.equal(r.del.disabled,true);assert.equal(await r.del.events.click(),false);d.resolve('{}');await task;assert.equal(writes,1);assert.equal(deletes,0);assert.equal(lists,2);assert.match(notices[0],/1 consulta importada/);
});
test('segundo render invalida lectura anterior aunque comparta raíz',async()=>{
 const r=root(),d=defer(),a=app();const first=render(r,a,{listInteractions:()=>d.promise});await render(r,a,{listInteractions:async()=>[{...row,query:'nuevo'}]});d.resolve([{...row,query:'antiguo'}]);await first;assert.match(r.innerHTML,/nuevo/);assert.doesNotMatch(r.innerHTML,/antiguo/);
});
