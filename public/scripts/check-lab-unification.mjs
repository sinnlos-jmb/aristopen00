import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {LAB_GROUPS,LEGACY_LAB,labExperimentHref,renderLabGroups} from '../js/lab/labCatalogGroups.js';
import {labNavigationContext,renderLabNavigation} from '../js/lab/labNavigation.js';
import {createEducationView} from '../js/lab/educationIntegratedLifecycle.js';
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('"','&quot;').replaceAll('<','&lt;');
const oldIds=['arquitectura','arboles','visor-grafos','semantica','orientador','consultas','nucleos','consultas-semanticas','bots','paseos','trayectos-tematicos','trayectos-investigacion','enigma','esfinge','bibliografia','motor','trayectorias','corpus','evaluacion'];
const experiments=Object.fromEntries([...oldIds,'ficha-educacion','labo-buscar','labo-vectorial','labo-recorrido','labo-stream','labo-recorrido-anterior','labo-config','labo-historial','editor','nuevo'].map(id=>[id,{id,title:id}]));
const all=LAB_GROUPS.flatMap(g=>g.items.map(([id])=>id));
const source=p=>readFileSync(new URL(p,import.meta.url),'utf8');
test('todos los experimentos anteriores, ficha nativa y dos marcadores históricos y siete vistas nativas se clasifican una sola vez',()=>{
 assert.equal(new Set(all).size,all.length);for(const id of [...oldIds,'ficha-educacion',...Object.keys(LEGACY_LAB)])assert.ok(all.includes(id),id);
 assert.equal(Object.keys(LEGACY_LAB).length,2);assert.equal(labExperimentHref('ficha-educacion'),'#/lab/ficha-educacion');
});
test('catálogo conserva alias y otros experimentos; los accesos históricos no son rutas falsas',()=>{
 const html=renderLabGroups(experiments,esc);
 for(const id of [...oldIds,'ficha-educacion','labo-buscar','labo-vectorial','labo-recorrido','labo-stream','labo-recorrido-anterior','labo-config','labo-historial','nuevo'])assert.ok(html.includes(`href="#/lab/${id}"`),id);
 assert.ok(!html.includes('href="#/lab/editor"'));assert.ok(html.includes('Otros experimentos'));
 for(const [id,section] of Object.entries(LEGACY_LAB)){assert.ok(html.includes(`href="/labo/#/${section}"`),id);assert.ok(!html.includes(`href="#/lab/${id}"`));}
});
test('navegación contextual de la ficha y consultas conserva enlaces nativos y transitorios',()=>{
 const ctx=labNavigationContext('/lab/ficha-educacion');assert.equal(ctx.group.id,'texto');assert.equal(ctx.active,'ficha-educacion');assert.ok(renderLabNavigation(ctx,esc).includes('data-lab-route="ficha-educacion" aria-current="page"'));
 const query=renderLabNavigation(labNavigationContext('/lab/consultas'),esc);assert.ok(query.includes('href="#/lab/labo-buscar"'));assert.equal(labNavigationContext('/lab/labo-buscar').active,'labo-buscar');assert.equal(labNavigationContext('/lab/editor').active,'trayectorias');assert.equal(labNavigationContext('/lab/labo-config').group.id,'taller');assert.equal(labNavigationContext('/lab/labo-historial').group.id,'taller');
});
test('cableado SPA y URL histórica: misma fábrica sin importación autoejecutable, CSS confinado',()=>{
 const lab=source('../js/views/lab.js'),view=source('../js/lab/educationIntegratedView.js'),entry=source('../js/lab/educationIntegratedEntry.js'),legacy=source('../labo/ficha-educacion.html'),home=source('../index.html');
 assert.ok(lab.includes("'ficha-educacion': {id:'ficha-educacion'"));assert.ok(lab.includes("if (opts.exp === 'ficha-educacion') return import('../lab/educationIntegratedView.js')"));assert.ok(view.includes('export function createEducationIntegratedView()'));assert.ok(!view.includes('document.getElementById'));assert.ok(!view.includes('(async()=>'));assert.ok(entry.includes('createEducationIntegratedView()'));assert.ok(legacy.includes('educationIntegratedEntry.js'));assert.ok(!legacy.includes('id="app"'));assert.ok(home.includes('/labo/ficha-educacion.css'));assert.ok(source('../labo/index.html').includes('href="/#/lab"'));
});
function dom(){const doc={createElement:tag=>({tag,children:[],attrs:{},append(...n){this.children.push(...n)},replaceChildren(...n){this.children=n},setAttribute(k,v){this.attrs[k]=v}})};return doc;}
function parts(view){return view.el.children[0].children;}
test('montaje aislado: datos verificados, sin IDs globales, desmontaje único',async()=>{
 let destroys=0,signal;const view=createEducationView({doc:dom(),load:async s=>{signal=s;return {m:{revision:'r'}}},render(panel){panel.append('contenido');return {destroy(){destroys++}}}});assert.equal(parts(view)[3].hidden,true);await view.ready;assert.equal(parts(view)[3].hidden,false);assert.match(parts(view)[2].textContent,/r · Proyección/);assert.equal(parts(view)[3].children[0],'contenido');view.destroy();view.destroy();assert.equal(destroys,1);assert.equal(signal.aborted,true);assert.deepEqual(parts(view)[3].children,[]);
});
test('salida durante carga aborta y descarta incluso respuesta tardía',async()=>{
 let release,signal,renders=0;const view=createEducationView({doc:dom(),load:s=>{signal=s;return new Promise(r=>release=r)},render(){renders++}});await Promise.resolve();view.destroy();assert.equal(signal.aborted,true);release({m:{revision:'r'}});await view.ready;assert.equal(renders,0);assert.equal(parts(view)[3].hidden,true);
});
test('salida antes de iniciar carga no dispara peticiones',async()=>{let loads=0;const view=createEducationView({doc:dom(),load(){loads++},render(){assert.fail()}});view.destroy();await view.ready;assert.equal(loads,0);});
test('fallo de revisión o render bloquea la vista sin afectar el marco',async()=>{
 for(const scenario of ['load','render']){const view=createEducationView({doc:dom(),load:async()=>{if(scenario==='load')throw Error('revisión incompatible');return {m:{revision:'r'}}},render(panel){panel.append('incompleto');throw Error('render incompleto')}});await view.ready;assert.equal(parts(view)[3].hidden,true);assert.deepEqual(parts(view)[3].children,[]);assert.match(parts(view)[2].textContent,/Experimento bloqueado:/);view.destroy();}
});
test('dos instancias independientes no comparten montaje ni estado',async()=>{const make=r=>createEducationView({doc:dom(),load:async()=>({m:{revision:r}}),render(panel){panel.append(r);return {destroy(){}}}});const a=make('a'),b=make('b');await Promise.all([a.ready,b.ready]);a.destroy();assert.equal(parts(b)[3].children[0],'b');assert.match(parts(b)[2].textContent,/b ·/);b.destroy();});
