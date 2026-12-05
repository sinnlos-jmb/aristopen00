import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {centeredPan,additionDelta} from '../js/lab/researchWorkspaceLayout.js';
const view=(nodes,edges)=>({nodes:new Set(nodes),edges:new Set(edges)});
test('ampliar el canvas mantiene el mismo punto del mundo en el centro',()=>{
 const before={width:420,height:480},after={width:900,height:480},pan={x:-65,y:126},zoom=.64;
 const result=centeredPan(pan,before,after);
 assert.equal((before.width/2-pan.x)/zoom,(after.width/2-result.x)/zoom);
 assert.equal((before.height/2-pan.y)/zoom,(after.height/2-result.y)/zoom);
 assert.deepEqual(centeredPan(result,after,before),pan);
});
test('geometría vacía o inválida no cambia el pan',()=>{
 assert.equal(centeredPan({x:0,y:0},{width:0,height:10},{width:100,height:10}),null);
 assert.equal(centeredPan({x:NaN,y:0},{width:20,height:10},{width:100,height:10}),null);
 assert.deepEqual(centeredPan({x:1,y:2},{width:100,height:10},{width:100,height:10}),{x:1,y:2});
});
test('incorporación muestra todos los enlaces nuevos, en ambas direcciones registradas',()=>{
 const before=view(['a','b'],['ab']),after=view(['a','b','c'],['ab','ca','bc']);
 const items=new Map([['ca',{source:'c',target:'a'}],['bc',{source:'b',target:'c'}]]);
 assert.deepEqual(additionDelta(before,after,'c',items),{id:'c',incident:['ca','bc'],other:[],removed:[]});
 assert.deepEqual([...before.edges],['ab']);assert.deepEqual([...after.edges],['ab','ca','bc']);
});
test('desplegar mediación señala la arista condensada que desapareció',()=>{
 const before=view(['a','b'],['condensed']),after=view(['a','b','c'],['ac','cb']);
 const items=new Map([['ac',{source:'a',target:'c'}],['cb',{source:'c',target:'b'}]]);
 assert.deepEqual(additionDelta(before,after,'c',items).removed,['condensed']);
});
test('sin conexiones visibles o sin incorporación efectiva',()=>{
 const before=view(['a'],[]),after=view(['a','b'],[]);
 assert.deepEqual(additionDelta(before,after,'b',new Map()),{id:'b',incident:[],other:[],removed:[]});
 assert.equal(additionDelta(before,after,'a',new Map()),null);
 assert.equal(additionDelta(before,after,'c',new Map()),null);
});
test('controles fuera de los paneles; no se llama a sync o fit al redimensionar',()=>{
 const src=readFileSync(new URL('../js/views/labResearchWorkspaceView.js',import.meta.url),'utf8');
 assert.ok(src.indexOf('class="rw-tools rw-panel-tools"')<src.indexOf('class="rw-grid" data-panels'));
 assert.match(src,/aria-controls="rw-left-panel"/);assert.match(src,/aria-controls="rw-right-panel"/);
 const f=src.slice(src.indexOf(' function setPanels('),src.indexOf(' function clearAddition('));
 assert.match(f,/cy\.resize\(\)/);assert.match(f,/centeredPan/);assert.doesNotMatch(f,/\b(?:sync|fit|layout|zoom)\(/);
});
