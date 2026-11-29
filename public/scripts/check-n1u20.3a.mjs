import test from 'node:test';
import assert from 'node:assert/strict';
import {loadLabCorpus} from '../js/lab/labCorpus.js';
import {queueLabQuestion,takeLabQuestion} from '../js/lab/labQuestionTransfer.js';
import {renderBilingualEvidence,renderSemanticSource} from '../js/lab/evidencePresentation.js';
const raw='1\n{"parrafo_nro":1}\nEl bien.\nἀγαθόν.';
const response = data => async () => ({ok:true,json:async()=>data});
test('texto, revisión y hash pertenecen a la misma respuesta; sin segunda API',async()=>{
 const signal=new AbortController().signal; const data={revision:'rev',txt:raw,sha256_texto:'hash'}; const calls=[];
 const {lectura,book}=await loadLabCorpus(signal,async(url,opts)=>{calls.push([url,opts]);return {ok:true,json:async()=>data};});
 assert.deepEqual(calls,[['/api/labo/lectura',{cache:'no-store',signal}]]); assert.equal(lectura,data); assert.equal(book.chapters[0].paragraphs[0].gr,'ἀγαθόν.');
});
test('no hay caché de cliente entre aperturas',async()=>{
 const a=await loadLabCorpus(null,response({revision:'a',txt:raw}));const b=await loadLabCorpus(null,response({revision:'b',txt:raw.replace('El bien.','Otro texto.')}));
 assert.notEqual(a.lectura.revision,b.lectura.revision);assert.notEqual(a.book.chapters[0].paragraphs[0].es,b.book.chapters[0].paragraphs[0].es);
});
test('sin fallback si falta revisión, texto, párrafo o la API falla',async()=>{
 for(const data of [{txt:raw},{revision:'a'},{revision:'a',txt:'1'},{revision:'a',txt:raw+'\n'+raw.split('\n').slice(1).join('\n')},{revision:'a',txt:'1\n{"parrafo_nro":1}\nEl bien.'}])await assert.rejects(loadLabCorpus(null,response(data)));
 await assert.rejects(loadLabCorpus(null,async()=>({ok:false,status:503})),/503/);
 await assert.rejects(loadLabCorpus(null,async()=>{throw new DOMException('Cancelado','AbortError');}),{name:'AbortError'});
});
test('traslado explícito de un borrador al destino; una sola entrega',()=>{
 queueLabQuestion('consultas-semanticas','  ¿Qué es λόγος?  ');assert.equal(takeLabQuestion('consultas'),null);assert.equal(takeLabQuestion('consultas-semanticas'),'¿Qué es λόγος?');assert.equal(takeLabQuestion('consultas-semanticas'),null);
 queueLabQuestion('consultas','otra');assert.equal(takeLabQuestion('consultas'),'otra');
});
test('rechaza destino, vacío y exceso de longitud sin truncar',()=>{
 for(const [target,q] of [['chat','hola'],['consultas',' '],['consultas-semanticas','a'.repeat(1001)]]) assert.throws(()=>queueLabQuestion(target,q));
 assert.equal(takeLabQuestion('consultas-semanticas'),null);
});
test('evidencia bilingüe escapada, etiquetas de lengua y sin pérdida de texto',()=>{
 const s=renderBilingualEvidence({es:'<script>mal</script>\nTexto',gr:'λόγος & ἔργον'});
 assert.ok(s.includes('&lt;script&gt;mal&lt;/script&gt;\nTexto'));assert.ok(s.includes('λόγος &amp; ἔργον'));assert.ok(s.includes('lang="grc"'));assert.ok(!s.includes('<script>'));assert.match(renderBilingualEvidence({es:'solo'}),/incompleto/);
});
test('la cita solo acepta identificadores E-numéricos y conserva referencia y recorte',()=>{
 const s=renderSemanticSource({label:'E2',reference:'EN I · 1098a7',title:'Párrafo',es:'Texto',gr:'λόγος',truncated:true});assert.match(s,/data-semantic-source="E2"/);assert.match(s,/1098a7/);assert.match(s,/recortado/);
 assert.doesNotMatch(renderSemanticSource({label:'E2" onclick="evil()',reference:'x',es:'a',gr:'α'}),/data-semantic-source|onclick/);
});
