import {test} from 'node:test';
import assert from 'node:assert/strict';
import {allocateSheetPositions,captureSheetViewport,restoreSheetViewport} from '../js/lab/educationSheetViewport.js';
import {projectSheetNetwork} from '../js/lab/educationSheetNetwork.js';
const edge=(source,target)=>({id:`${source}/${target}`,kind:'composicion',source,target});
const edges=[edge('root','a'),edge('root','b'),edge('a','shared'),edge('b','shared'),edge('shared','n')];
const network={root:'root',branches:new Map(['root','a','b','shared'].map(s=>[s,edges.filter(e=>e.source===s)])),edges:new Map(edges.map(e=>[e.id,e]))};
const view=(...ids)=>projectSheetNetwork(network,new Set(ids));
test('agregar nodos no mueve los existentes y preserva el arrastre manual',()=>{
 const p=allocateSheetPositions(network,view('root'),new Map());p.set('a',{x:43,y:220});const before=structuredClone(p);
 allocateSheetPositions(network,view('root','a'),p);for(const [id,pos] of before)assert.deepEqual(p.get(id),pos);assert.ok(p.has('shared'));assert.equal(p.get('shared').y,345);
});
test('retraer, reabrir y compartir una rama recupera las mismas posiciones',()=>{
 const p=allocateSheetPositions(network,view('root','a','b','shared'),new Map());const before=structuredClone(p);
 allocateSheetPositions(network,view('root','b','shared'),p);allocateSheetPositions(network,view('root'),p);allocateSheetPositions(network,view('root','a','shared'),p);assert.deepEqual(p,before);
});
test('nodos nuevos no ocupan posiciones reservadas, incluso si están ocultos',()=>{
 const p=allocateSheetPositions(network,view('root','a','b','shared'),new Map());const values=[...p.values()];for(let i=0;i<values.length;i++)for(let j=i+1;j<values.length;j++)assert.ok(Math.abs(values[i].x-values[j].x)>=195||Math.abs(values[i].y-values[j].y)>=90);
});
function fakeCy(){let z=.42,pan={x:18,y:-29};let calls=0;return {nodes:()=>[{id:()=> 'a',position:()=>({x:91,y:42})}],zoom:()=>z,pan:()=>pan,viewport(v){calls++;z=v.zoom;pan=v.pan;},calls:()=>calls};}
test('conservar cámara y posiciones; no ejecutar una modificación si ya coincide',()=>{const cy=fakeCy(),state={positions:new Map()};captureSheetViewport(cy,state);assert.deepEqual(state.viewport,{zoom:.42,pan:{x:18,y:-29}});assert.deepEqual(state.positions.get('a'),{x:91,y:42});restoreSheetViewport(cy,state.viewport);assert.equal(cy.calls(),0);});
test('reapertura del visor recupera exactamente cámara anterior',()=>{const cy=fakeCy(),state={positions:new Map()};captureSheetViewport(cy,state);const newCy=fakeCy();newCy.viewport({zoom:1,pan:{x:0,y:0}});restoreSheetViewport(newCy,state.viewport);assert.equal(newCy.zoom(),.42);assert.deepEqual(newCy.pan(),{x:18,y:-29});});

// Prueba de integración de la vista con dobles DOM/Cytoscape, no navegador real.
import {mountSheetNetwork} from '../js/lab/educationSheetNetworkView.js';
function dom(){
 const doc={createElement:tag=>({tag,ownerDocument:doc,children:[],attrs:{},events:{},append(...children){this.children.push(...children);},replaceChildren(...children){this.children=children;},setAttribute(k,v){this.attrs[k]=v;},addEventListener(k,f){this.events[k]=f;}})};
 return doc.createElement('root');
}
function find(root,match){if(typeof root!=='object'||root===null)return;return match(root)?root:root.children.map(x=>find(x,match)).find(Boolean);}
function cyDouble(){
 let zoom=1,pan={x:0,y:0},fits=0;const items=new Map();
 const collection=values=>Object.assign(values,{filter(fn){return collection(Array.prototype.filter.call(this,fn));},remove(){for(const e of this)items.delete(e.id());}});
 return {nodes:()=>collection([...items.values()].filter(e=>e.group==='nodes')),edges:()=>collection([...items.values()].filter(e=>e.group==='edges')),getElementById:id=>items.get(id)||{length:0},add(spec){let pos=spec.position||{x:0,y:0};const e={length:1,group:spec.group,id:()=>spec.data.id,position(v){if(v)pos=v;return pos;},data(k,v){if(v!==undefined)spec.data[k]=v;return spec.data[k];},toggleClass(){}};items.set(e.id(),e);return e;},batch:fn=>fn(),on(){},fit(){fits++;zoom=.6;pan={x:100,y:100};},fits:()=>fits,zoom:()=>zoom,pan:()=>pan,viewport(v){zoom=v.zoom;pan=v.pan;},destroy(){}};
}
const click=(root,label)=>{const b=find(root,x=>x.tag==='button'&&(x.textContent===label||x.attrs['aria-label']===label));assert.ok(b,`No se encontró ${label}`);b.events.click();};
const ready=()=>new Promise(resolve=>setImmediate(resolve));
const uiNetwork={...network,nodes:new Map(['root','a','b','shared','n'].map(id=>[id,{id,kind:'ficha',label:id}]))};
test('vista: expandir, retraer, restablecer y mostrar ramas no ajustan cámara; centrar sí',async()=>{
 const root=dom(),cy=cyDouble(),state={expanded:new Set(['root']),selected:'root',semantic:true};const mounted=mountSheetNetwork(root,uiNetwork,state,{inspect(){},load:async()=>options=>{assert.deepEqual(options.layout,{name:'preset',fit:false});return cy;}});await ready();assert.equal(cy.fits(),1);cy.viewport({zoom:.87,pan:{x:35,y:-90}});cy.getElementById('a').position({x:60,y:222});
 click(root,'Desplegar a');assert.equal(cy.getElementById('shared').length,1);click(root,'Retraer a');click(root,'Expandir subfichas');click(root,'Restablecer');assert.equal(cy.fits(),1);assert.equal(cy.zoom(),.87);assert.deepEqual(cy.pan(),{x:35,y:-90});assert.deepEqual(cy.getElementById('a').position(),{x:60,y:222});click(root,'Centrar grafo');assert.equal(cy.fits(),2);mounted.destroy();
});
test('vista: volver desde una lectura recupera cámara y posiciones sin fit nuevo',async()=>{
 const state={expanded:new Set(['root']),selected:'root',semantic:true},cy=cyDouble();const one=mountSheetNetwork(dom(),uiNetwork,state,{inspect(){},load:async()=>()=>cy});await ready();cy.viewport({zoom:.31,pan:{x:13,y:47}});cy.getElementById('a').position({x:-18,y:99});one.destroy();const other=cyDouble();const two=mountSheetNetwork(dom(),uiNetwork,state,{inspect(){},load:async()=>()=>other});await ready();assert.equal(other.fits(),0);assert.equal(other.zoom(),.31);assert.deepEqual(other.pan(),{x:13,y:47});assert.deepEqual(other.getElementById('a').position(),{x:-18,y:99});two.destroy();
});
