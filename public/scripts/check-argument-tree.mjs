import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {projectArguments,prepareTreeData} from '../js/lab/argumentTreeData.js';
import {labNavigationContext} from '../js/lab/labNavigation.js';
const read=name=>readFileSync(new URL('../'+name,import.meta.url),'utf8');
const graph=()=>{
 const nodes=new Map(),edges=new Map();
 function add(key,label,props={}){nodes.set(key,{key,label,props})}
 function link(from,type,to){edges.set(edges.size,{from,type,to})}
 add('n','Nucleo',{titulo:'Función',formulacion:'Función humana'});
 add('n2','Nucleo');add('m','Manifestacion');add('e','Evidencia',{tipo:'textual',subunidad:'A'});
 add('f','Ficha');add('g','Ficha');add('h','Ficha');add('s','PasoFicha');
 add('p','Proposicion');add('a','Articulacion');
 link('n','CONTIENE_MANIFESTACION','m');link('m','MANIFIESTA','c');
 link('n','FUNDAMENTADO_EN','e');link('p','FUNDAMENTADO_EN','e');
 link('p','REUTILIZA_MANIFESTACION','m');link('a','CONTIENE_PROPOSICION','p');
 link('g','USA_ARTICULACION','a');link('f','REMITE_A_NUCLEO','n');
 link('f','SE_APOYA_EN','subunidad:A');link('g','CONTIENE_PASO','s');
 link('s','SE_APOYA_EN','subunidad:A');link('h','SE_APOYA_EN','subunidad:B');
 return {nodes,edges};
};
test('Árboles se abre desde Grafos y conceptos sin sustituir el visor anterior',()=>{
 assert.equal(labNavigationContext('/lab/arboles-lectura').group.id,'grafos');
 assert.ok(labNavigationContext('/lab/arboles'));
 const src=read('js/views/lab.js');
 assert.ok(src.includes("opts.exp === 'arboles-lectura'")&&src.includes("id:'arboles-lectura'"));
 assert.match(read('lab/arboles-lectura.html'),/id="forest"/);
});
test('La referencia directa prevalece sobre el pasaje compartido y no se propaga por tema',()=>{
 const {nuclei:n}=projectArguments(graph());
 assert.deepEqual(n.n.fichas.map(f=>[f.id,f.direct]),[['f',true],['g',false]]);
 assert.deepEqual(n.n2.fichas,[]);assert.deepEqual(n.n.concepts,['c']);
});
test('Una proposición reutiliza una manifestación y llega a la ficha por su articulación',()=>{
 const p=projectArguments(graph()).propositions.p;
 assert.deepEqual(p.fichas,['g']);assert.deepEqual(p.concepts,['c']);
 assert.deepEqual(p.links,[{id:'n',shared:['subunidad:A'],reused:['m']}]);
});
test('La app exige la revisión activa y no incluye una segunda copia del libro',()=>{
 const model=JSON.parse(read('lab/arboles-lectura.json'));
 assert.equal(Object.keys(model.data.P).length,52);
 assert.ok(Object.values(model.data.P).every(p=>!p.es&&!p.gr&&p.esLength&&p.grLength));
 assert.throws(()=>prepareTreeData(graph(),model),/revisión/);
 const g={...graph(),revision:model.revision,textHash:model.textHash};
 assert.throws(()=>prepareTreeData(g,model),/párrafo/);
});
