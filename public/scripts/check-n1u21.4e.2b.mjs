import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {createInterpretiveRecall,interpretiveTrace} from '../../src/llm/paseoInterpretiveMemory.js';
import {CONCLUSION_VERSION as v} from '../js/lab/paseoConclusion.js';
const prompt='prompt de prueba', sha=x=>createHash('sha256').update(JSON.stringify(x),'utf8').digest('hex');
const textHash='a'.repeat(64), revision='r1', catalogRevision='c1';
const p1={id:'EN:1:p27',es:'actividad del alma',gr:'ψυχῆς ἐνέργεια'},p2={id:'EN:1:p28',es:'otra lectura',gr:'λόγος'};
const found={revision,sources:[{...p1,label:'E3'}],graphTrace:{schema:'agora.semantic-dialogue.v1',presentacion:'paseo',sha256:textHash,revision_catalogo:catalogRevision,nucleos:['n04'],semanticContext:{sha256_activo:textHash,revision_activa:revision,revision_catalogo:catalogRevision,truncado:false,parrafos:[p1]}}};
function row({id='1',state='propuesto',scope='canonico',focus='n04',kind='inicio',readings=[p1],selected=[p1],rev=revision}={}){
 const packet={schema:v,themeId:'felicidad',revision:rev,catalogRevision,textHash,steps:[{focus,kind}],readings,bibliography:[]};
 const c={summary:'Resumen interpretativo',distinctions:['Distinción'],readings:selected.map(p=>({id:p.id,reason:'Motivo'})),openQuestions:[],research:[]};
 return {id,estado_editorial:state,alcance:scope,revision_corpus:rev,revision_catalogo:catalogRevision,sha256_texto:textHash,prompt_version:v,tema:packet.themeId,nucleos_json:JSON.stringify([focus]),expediente_json:JSON.stringify(packet),conclusion_json:JSON.stringify(c),modelo:'sol',modelo_solicitado:'sol',clave_contexto:sha([v,prompt,packet]),clave_variante:sha([c,'sol','sol'])};
}
const recall=(rows,check=()=>{})=>createInterpretiveRecall({prompt,getDB:async()=>({query:async(sql,params)=>{check(sql,params);return rows;}})});
test('recupera conclusión canónica con lectura coincidente',async()=>{const a=await recall([row()])(found);assert.equal(a[0].summary,'Resumen interpretativo');assert.equal(a[0].readings[0].id,p1.id);});
test('consulta parametrizada y ámbito canónico',async()=>{await recall([], (sql,p)=>{assert.match(sql,/alcance='canonico'/);assert.match(sql,/JSON_CONTAINS\(nucleos_json, JSON_QUOTE\(\?\)\)/);assert.deepEqual(p,[revision,catalogRevision,textHash,v,'n04']);})(found);});
test('rechaza archivo privado incluso aprobado',async()=>assert.deepEqual(await recall([row({scope:'archivo_libre',state:'aprobado'})])(found),[]));
test('rechaza pregunta libre aunque fila diga canónico',async()=>assert.deepEqual(await recall([row({kind:'libre'})])(found),[]));
test('rechaza retirados y revisiones distintas',async()=>assert.deepEqual(await recall([row({state:'retirado'}),row({rev:'r0'})])(found),[]));
test('rechaza núcleo distinto o texto distinto con mismo ID',async()=>assert.deepEqual(await recall([row({focus:'n15'}),row({readings:[{...p1,es:'alterado'}]})])(found),[]));
test('rechaza huellas y JSON dañados',async()=>assert.deepEqual(await recall([{...row(),clave_variante:'x'},{...row(),clave_contexto:'x'},{...row(),expediente_json:'{'}])(found),[]));
test('coincidencia parcial no transmite resumen ni distinciones',async()=>{const [a]=await recall([row({readings:[p1,p2],selected:[p1,p2]})])(found);assert.equal(a.complete,false);assert.equal(a.summary,undefined);assert.equal(a.distinctions,undefined);assert.equal(a.readings.length,1);});
test('prioriza aprobado, limita a dos y deduplica',async()=>{const a=await recall([row({id:'1'}),row({id:'2',state:'aprobado'}),row({id:'2',state:'aprobado'}),row({id:'3'})])(found);assert.deepEqual(a.map(x=>x.id),['2','1']);});
test('no consulta DB con expediente truncado o ajeno',async()=>{const bad=structuredClone(found);bad.graphTrace.semanticContext.truncado=true;assert.deepEqual(await recall([],()=>assert.fail('DB consultada'))(bad),[]);});
test('traza pública solo contiene procedencia',async()=>{const a=await recall([row()])(found);const t=interpretiveTrace('found',a);assert.deepEqual(t.items,[{id:'1',model:'sol',state:'propuesto',nuclei:['n04'],sourceIds:[p1.id]}]);assert.ok(!JSON.stringify(t).includes('Resumen'));});
test('propaga fallo DB para degradación controlada por pasarela',async()=>{const r=createInterpretiveRecall({prompt,getDB:async()=>{throw Error('DB no disponible')}});await assert.rejects(r(found),/DB no disponible/);});
