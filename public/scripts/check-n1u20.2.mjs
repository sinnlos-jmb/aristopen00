import test from 'node:test';
import assert from 'node:assert/strict';
import { LAB_GROUPS } from '../js/lab/labCatalogGroups.js';
import { labNavigationContext, renderLabNavigation } from '../js/lab/labNavigation.js';
const esc = x => String(x).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;');
test('cada acceso de portada encuentra su propio grupo y destino',()=>{
 for(const group of LAB_GROUPS) for(const [id] of group.items){
   const c=labNavigationContext('/lab/'+id);assert.equal(c.group,group);assert.equal(c.active,id);
 }
});
test('editor conserva alias y Taller no duplica sus pestañas internas',()=>{
 const c=labNavigationContext('/lab/editor');assert.equal(c.active,'trayectorias');assert.equal(c.group.id,'taller');assert.deepEqual(c.items,[]);
 for(const id of ['motor','trayectorias','corpus'])assert.deepEqual(labNavigationContext('/lab/'+id).items,[]);
});
test('sin navegación contextual en portada, rutas públicas o desconocidas',()=>{
 for(const p of ['/','/lab','/chat','/fichas','/grafos','/reading','/lab/inexistente','/lab/nucleos/otro','/lab/toString'])assert.equal(labNavigationContext(p),null,p);
});
test('las pestañas contienen sólo enlaces del grupo y una página activa',()=>{
 for(const group of LAB_GROUPS.filter(g=>g.items.length>1&&g.id!=='taller')) for(const [id] of group.items){
   const html=renderLabNavigation(labNavigationContext('/lab/'+id),esc);
   assert.deepEqual([...html.matchAll(/href="#\/lab\/([^"/]+)"/g)].map(m=>m[1]),group.items.map(i=>i[0]));
   assert.equal((html.match(/aria-current="page"/g)||[]).length,1);
   assert.ok(html.includes(`data-lab-route="${id}" aria-current="page"`));
   assert.ok(html.includes('href="#/lab"'));
 }
});
