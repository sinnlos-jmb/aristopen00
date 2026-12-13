import {test} from 'node:test';
import assert from 'node:assert/strict';
import {buildIntegratedEducation} from '../js/lab/educationIntegrated.js';
// Fixture sintético: comprueba el contrato de proyección, no el contenido del corpus.
function fixture(){
 const ids=[['n15'],['n13','n11'],['n02','n04','n10'],['n16','n07'],['n15']];
 const notes=Array.from({length:10},(_,i)=>i===9?'piloto.educacion.enigma':`note${i}`);
 const groups=[[0],[1,2],[3,4],[5,6],[7,8,9]];
 const nodes=new Map([...new Set(ids.flat())].map(id=>[id,{id}]));
 const transitions=new Map([['n11/n13',{de:'n11',a:'n13'}],['n15/n01',{de:'n15',a:'n01'}]]);
 return {data:{pregunta:'¿Educación?',pasos:ids.map((nucleos,i)=>({id:`p${i+1}`,subunidades:[`s${i}`],nucleos,notas_laterales:groups[i].map(j=>notes[j]),exposicion:'x',pendiente:'y'})),notas_laterales:Object.fromEntries(notes.map(id=>[id,{texto:id}]))},catalog:{revision_catalogo:'r',texto:{sha256:'h'},horizontes_abiertos:[{id:'h1',desde:'n15',estado:'pendiente'},{id:'h2',desde:'n01',estado:'pendiente'}]},lectura:{revision:'r',sha256_texto:'h',tags:{faqs:[{id:'existing',pregunta:'¿Educación?'}],unidades:[{id:'u',subunidades:ids.map((_,i)=>({id:`s${i}`}))}]}},check:{issues:[],graph:{revision:'r',issues:[]},nodes,transitions,concepts:new Map(),paragraphs:new Map()}};
}
test('cinco pasos, ocho identidades, diez notas; antecedente compartido y no duplicado',()=>{const f=fixture(),m=buildIntegratedEducation(f);assert.equal(m.steps.length,5);assert.equal(m.usedNuclei.size,8);assert.equal(Object.keys(m.notes).length,10);assert.equal(m.faq.id,'existing');assert.equal(m.steps[4].antecedent,true);assert.strictEqual(m.steps[0].nuclei[0],m.steps[4].nuclei[0]);assert.strictEqual(m.steps[0].nuclei[0],f.check.nodes.get('n15'));assert.ok(m.steps.every(s=>s.exam.question&&s.exam.guide));});
test('conserva solo transiciones registradas entre núcleos usados, sin invertir dirección',()=>{const m=buildIntegratedEducation(fixture());assert.deepEqual(m.transitions,[{de:'n11',a:'n13'}]);assert.deepEqual(m.horizons.map(h=>h.id),['h1']);assert.equal(m.enigmaId,'piloto.educacion.enigma');});
test('rechaza revisión o huella incompatibles y errores de integridad',()=>{for(const change of [f=>f.lectura.revision='other',f=>f.lectura.sha256_texto='other',f=>f.hashError='Error de huella',f=>f.contractIssues=[{}],f=>f.check.issues.push({}),f=>f.check.graph.issues.push({})]){const f=fixture();change(f);assert.throws(()=>buildIntegratedEducation(f));}});
test('no inventa FAQ: ausente, ambigua o identidad repetida',()=>{for(const change of [f=>f.lectura.tags.faqs=[],f=>f.lectura.tags.faqs.push({id:'x',pregunta:f.data.pregunta}),f=>f.lectura.tags.faqs.push({id:'existing',pregunta:'otra'})]){const f=fixture();change(f);assert.throws(()=>buildIntegratedEducation(f),/FAQ/);}});
test('rechaza subunidad no resuelta o duplicada',()=>{for(const change of [f=>f.data.pasos[0].subunidades=['missing'],f=>f.lectura.tags.unidades[0].subunidades.push({id:'s0'})]){const f=fixture();change(f);assert.throws(()=>buildIntegratedEducation(f),/Subunidad/);}});
test('rechaza núcleo ausente y nota repetida',()=>{const f=fixture();f.check.nodes.delete('n15');assert.throws(()=>buildIntegratedEducation(f),/Núcleo/);const g=fixture();g.data.pasos[4].notas_laterales[0]='note0';assert.throws(()=>buildIntegratedEducation(g),/Nota/);});
test('no muta materiales de entrada',()=>{const f=fixture();const before=structuredClone(f);buildIntegratedEducation(f);assert.deepEqual(f,before);});
