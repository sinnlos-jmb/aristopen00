import {test} from 'node:test';
import assert from 'node:assert/strict';
import {EDUCATION_PILOT as data} from '../js/bot/educationPilotData.js';
import {educationPilot} from '../js/bot/educationPilot.js';
import {startPlayback,playbackNext,playbackOption} from '../js/bot/modes/dummy.js';
const fresh=()=>({state:{messages:[]},S:{manual:{notas_laterales:data.notas_laterales}}});
const begin=(b,pasos=data.pasos)=>startPlayback(b,{trayecto:{id:'test',estado:'publicado',pasos},avisos:[]},{id:'test'})[0];
const noteIds=m=>m.options.filter(o=>o.kind==='nota').map(o=>o.noteId);
test('cinco pasos, diez notas únicas, todas accesibles y referencias explícitas',()=>{assert.equal(data.pasos.length,5);const ids=data.pasos.flatMap(p=>p.notas_laterales);assert.equal(ids.length,10);assert.equal(new Set(ids).size,10);assert.deepEqual(new Set(ids),new Set(Object.keys(data.notas_laterales)));for(const p of data.pasos){assert.ok(p.exposicion&&p.subunidades.length&&p.notas_laterales.length);assert.ok(p.bekker.length===2);}});
test('recorrido completo, sin saltar pasos; todas las notas se pueden elegir',()=>{const b=fresh();let m=begin(b);for(let i=0;i<5;i++){assert.equal(m.meta.progreso,`${i+1}/5`);assert.equal(m.step,data.pasos[i].subunidades[0]);assert.deepEqual(noteIds(m),data.pasos[i].notas_laterales);for(const nid of data.pasos[i].notas_laterales){m=playbackOption(b,`nota:${nid}`)[0];assert.equal(m.text,data.notas_laterales[nid].texto);assert.ok(!noteIds(m).includes(nid));}assert.equal(b.state.phase,'awaiting');m=playbackOption(b,i===4?'close':'seguir')[0];}assert.equal(m.kind,'closing');assert.equal(b.state.phase,'ended');assert.equal(b.state.playback.visitedNotes.length,10);});
test('se puede omitir toda nota y cerrar al final',()=>{const b=fresh();begin(b);for(let i=1;i<5;i++)playbackNext(b);assert.equal(b.state.phase,'awaiting');const m=playbackNext(b);assert.equal(m.kind,'closing');assert.equal(b.state.phase,'ended');});
test('no acepta notas ajenas al paso ni repetidas',()=>{const b=fresh();begin(b);assert.equal(playbackOption(b,'nota:'+data.pasos[1].notas_laterales[0]),null);const id=data.pasos[0].notas_laterales[0];assert.ok(playbackOption(b,'nota:'+id));assert.equal(playbackOption(b,'nota:'+id),null);});
test('último paso sin notas conserva cierre automático anterior',()=>{const b=fresh();const m=begin(b,[{...data.pasos[0],notas_laterales:[]}]);assert.equal(b.state.phase,'ended');assert.deepEqual(m.options,[]);assert.equal(m.actions[0].id,'restart');});

const faq={id:'faq.test.educacion',pregunta:data.pregunta};
const source=()=>({repo:{faq:id=>id===faq.id?faq:null,faqs:()=>[faq]},SUB:Object.fromEntries(data.pasos.flatMap(p=>p.subunidades).map(id=>[id,{id}])),manual:{notas_laterales:{}}});
test('fallback utiliza identidad existente, no muta el store y se marca como borrador',()=>{const S=source();const v=educationPilot(S,faq.id);assert.equal(v.trayecto.faq,faq.id);assert.equal(v.trayecto.estado,'borrador');assert.deepEqual(v.errores,[]);assert.deepEqual(v.avisos,[]);assert.deepEqual(S.manual.notas_laterales,{});const b={S,state:{messages:[]}};const m=startPlayback(b,v,{id:faq.id})[0];assert.equal(noteIds(m).length,1);assert.equal(playbackOption(b,m.options[1].id)[0].kind,'lateral');});
test('fallback no crea FAQ y rechaza subunidad no resuelta',()=>{const S=source();assert.equal(educationPilot(S,'otra'),null);delete S.SUB[data.pasos[0].subunidades[0]];assert.ok(educationPilot(S,faq.id).errores.length);});
test('título ambiguo no se resuelve por similitud',()=>{const S=source();S.repo.faqs=()=>[faq,{...faq,id:'duplicada'}];assert.equal(educationPilot(S,faq.id),null);});
