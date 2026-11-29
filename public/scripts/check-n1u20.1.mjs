import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {LAB_GROUPS, LAB_CATALOG_ALIASES, renderLabGroups} from '../js/lab/labCatalogGroups.js';
const ids=['paseos','consultas-semanticas','bibliografia','nucleos','arboles','enigma','esfinge','consultas','arquitectura','visor-grafos','semantica','orientador','motor','trayectorias','corpus','editor'];
const experiments=Object.fromEntries(ids.map(id=>[id.replaceAll('-','_'),{id,title:id}]));
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const html=renderLabGroups(experiments,esc);
const links=s=>[...s.matchAll(/href="#\/lab\/([^"#]+)"/g)].map(m=>m[1]);
test('seis macrotarjetas; quince destinos visibles y un alias conservado',()=>{
 assert.equal(LAB_GROUPS.length,6);assert.equal((html.match(/class="card lab-group"/g)||[]).length,6);
 assert.equal(links(html).length,15);assert.equal(new Set(links(html)).size,15);
 assert.deepEqual(new Set([...links(html),...Object.keys(LAB_CATALOG_ALIASES)]),new Set(ids));
 assert.equal(LAB_CATALOG_ALIASES.editor,'trayectorias');
});
test('visor-grafos se resuelve por id, no por clave visor_grafos',()=>assert.ok(links(html).includes('visor-grafos')));
test('experimento futuro no clasificado sigue visible',()=>{
 const extra=renderLabGroups({...experiments,nuevo:{id:'nuevo',title:'<Nuevo>'}},esc);
 assert.equal(links(extra).length,16);assert.match(extra,/Otros experimentos/);assert.match(extra,/&lt;Nuevo&gt;/);
});
test('el alias no oculta una ruta si falta su destino',()=>{
 const copy={...experiments};delete copy.trayectorias;
 assert.ok(links(renderLabGroups(copy,esc)).includes('editor'));
});
test('la agrupación no modifica el registro de experimentos',()=>{
 const before=JSON.stringify(experiments);renderLabGroups(experiments,esc);assert.equal(JSON.stringify(experiments),before);
});
// Verificación del código de la instalación real, sin cargar el navegador ni el motor.
test('registro y rutas de la aplicación conservados',{skip:process.env.AGORA20_FIXTURE==='1'},async()=>{
 const lab=await readFile(new URL('../js/views/lab.js',import.meta.url),'utf8');
 const main=await readFile(new URL('../js/main.js',import.meta.url),'utf8');
 const registry=lab.split('export const EXPERIMENTS = Object.freeze({')[1]?.split('\n});')[0];
 assert.ok(registry);assert.deepEqual(new Set([...registry.matchAll(/\bid: '([^']+)'/g)].map(m=>m[1])),new Set(ids));
 assert.match(registry,/editor:\s*\{\s*id: 'editor',\s*tab: 2/);assert.match(registry,/trayectorias:\s*\{\s*id: 'trayectorias',\s*tab: 2/);
 assert.match(main,/Object\.keys\(EXPERIMENTS\)/);for(const id of ['arquitectura','orientador','semantica','visor-grafos']) assert.ok(main.includes(`'/lab/${id}'`),id);
 assert.match(lab,/renderLabGroups\(EXPERIMENTS, esc\)/);
});
