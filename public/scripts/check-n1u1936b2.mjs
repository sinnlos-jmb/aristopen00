// Prueba local de integración de solo lectura; requiere Express y MariaDB activos.
// No llama al gateway HTTP del LLM ni a OpenRouter.
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { readFile } from 'node:fs/promises';
import { loadSemanticData, reconstructSemanticContext } from '../../src/llm/semanticDialogue.js';
import { containsAnchor } from '../js/lab/semanticNuclei.js';
const hash = 'c31d40397e27f9898ba6df220ef6f9ead8722a11b95c3bf46b17792f5ff4a333';
const revision = '3e94a2a6f73eca6b2772a3cd97e3b046b2c2db52a8d4713b4472e14abb2d02a8';
const base = (process.argv[2] || 'http://localhost:3000').replace(/\/$/, '');
const response = await fetch(base + '/api/labo/lectura', {cache:'no-store'});
assert.ok(response.ok, `API lectura: HTTP ${response.status}`);
const {revision:sourceHash, sha256_texto, ...lectura} = await response.json();
assert.equal(typeof lectura.txt,'string');
assert.equal(createHash('sha256').update(lectura.txt,'utf8').digest('hex'),hash,'El texto activo ya no es la versión comparada');
assert.equal(sha256_texto,hash,'Hash anunciado por API');
assert.equal(sourceHash,revision,'La revisión cambió desde la comparación; revisar antes de certificar este checkpoint');
const publicDir = fileURLToPath(new URL('../', import.meta.url));
const catalog = JSON.parse(await readFile(new URL('../lab/n1u1935e-nucleos-semanticos.json', import.meta.url),'utf8'));
assert.equal(catalog.texto.sha256,hash);
assert.equal(catalog.revision_catalogo,revision);
const data = await loadSemanticData({sourceHash,lectura},publicDir);
assert.equal(data.check.paragraphs.size,52);
let evidence=0, explicit=0;
for (const n of data.pilot.nucleos) {
 for (const e of n.evidencias) {assert.ok(containsAnchor(data.check.paragraphs.get(e.parrafo_local)?.gr,e.gr_ancla),n.id+' evidencia');evidence++;}
 for (const m of n.manifestaciones.filter(m=>m.expreso)) {assert.ok(containsAnchor(data.check.paragraphs.get(n.evidencias[m.evidencia].parrafo_local)?.gr,m.ancla),n.id+'/'+m.id);explicit++;}
}
assert.equal(evidence,48);assert.equal(explicit,49);
for(const p of data.pilot.pruebas_tagueo) assert.ok(containsAnchor(data.check.paragraphs.get(p.parrafo_local)?.gr,p.ancla),p.subunidad);
for(const [id,expected,paragraph] of [['n07',2,'EN:1:p52'],['n16',3,'EN:1:p51']]){
 const query=`MATCH (n:Nucleo)-[:FUNDAMENTADO_EN]->(e:Evidencia) WHERE n.id = '${id}' RETURN n, e LIMIT 12`;
 const body={revision:sourceHash,semanticHash:hash,question:'¿Qué distingue este pasaje?',semanticQuery:query};
 const {sources,trace}=reconstructSemanticContext(data,body,query,()=> 'E1');
 assert.equal(trace.total,expected);assert.equal(sources.length,1);assert.equal(sources[0].id,paragraph);
 assert.throws(()=>reconstructSemanticContext(data,{...body,semanticHash:'0'.repeat(64)},query,()=> 'E1'),e=>e.status===409);
 console.log(`${id}: ${expected} evidencias, párrafo bilingüe ${paragraph}, bloqueo con hash incorrecto: OK`);
}
console.log(`Integridad verificada: ${evidence} evidencias, ${explicit} manifestaciones expresas y ${data.pilot.pruebas_tagueo.length} pruebas de tagueo. Sin llamadas a OpenRouter.`);
