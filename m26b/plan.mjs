import {sha,exige as ok} from '../m22a/anclas.mjs';
import {proyectar as documentar} from '../m22c/evidencias.repository.mjs';
import {proyectar as manifestar} from '../m23b/manifestaciones.repository.mjs';
import {validarLectura as validarBase,docs} from '../m26a/plan.mjs';
export {docs};
export const PRE='a78c832789ade7ed0e3ee789daadff53d7c6857177f39cac1ba1fb72a691ae22';
const caminos='Caminos del argumento',formacion='Formación humana',tiempo='Felicidad y tiempo';
const reposo='subunidad:1098b31-1099a3',olimpia='subunidad:1099a3-7',sueno='subunidad:1102b3-11',vida='subunidad:1095b30-1096a3';
const h=id=>'horizonte:h_'+id;
export const referencia='De anima II.1, 412a22–28';
export const paralelo='En De anima II.1, 412a22–28, Aristóteles compara el sueño con «poseer y no ejercer» (τῷ ἔχειν καὶ μὴ ἐνεργεῖν, traducción provisional nuestra). La analogía con el saber ayuda a preguntar qué conserva quien duerme. Queda abierta la relación entre ἕξις, ἐνέργεια y ἐντελέχεια. La interpretación de G. A. Blair sobre la historia de estos términos queda pendiente de cotejo.';
export const hipotesis='El niño que imita y obedece podría, al ejercitar sus capacidades naturales, adquirir disposiciones que le permitan reconocer lo noble y decidir hacerlo por ello mismo. El ejercicio excelente podría a su vez consolidar la disposición adquirida. Queda por investigar en qué condiciones lo hace.';
export const ed=[
 {id:'h_posesion_uso',previa:true,vinculos:[h('virtud_inactiva')]},
 {id:'h_virtud_inactiva',desde:'n05',titulo_breve:'La virtud mientras dormimos',entrada:'oc.formacion.inactivo',eje_candidato:caminos,
 pregunta:'¿Por qué la posibilidad de poseer la virtud y permanecer inactivo impide identificar sin más la felicidad con la virtud?',
 lectura:'El maestro duerme y conserva la valentía. Imaginemos ahora que jamás volviera a ejercerla.',
 limite:'Distingamos el intervalo de una noche de la inactividad durante toda una vida.',
 referencias:['EN I.5 §11','I.8 §32','I.13 §49'],vinculos:[vida,reposo,sueno,h('sueno_continuidad')]},
 {id:'h_olimpia_felicidad',desde:'n05',titulo_breve:'Los límites de la analogía de Olimpia',entrada:'oc.formacion.actividad',eje_candidato:caminos,
 pregunta:'¿Hasta dónde puede extenderse la analogía entre la victoria en Olimpia y la felicidad humana?',
 lectura:'Entre quienes compiten, solo algunos vencen. ¿Qué corresponde en la vida ética al hecho de competir y qué a la victoria?',
 limite:'En §32 Aristóteles precisa que se trata de quienes obran rectamente.',
 referencias:['EN I.1 §1','I.8 §32'],vinculos:[olimpia,reposo,h('ergon_obra'),h('excelencia_resultado')]},
 {id:'h_hexis_capacidad',previa:true,paralelo,vinculos:[sueno,h('ejercicio_adquisicion')]},
 {id:'h_ejercicio_adquisicion',desde:'n05',titulo_breve:'El ejercicio que forma y el que expresa la virtud',entrada:'oc.formacion.ejercicio',eje_candidato:formacion,destacada:true,
 pregunta:'¿Qué diferencia existe entre las actividades mediante las cuales adquirimos una virtud y aquellas mediante las cuales la ejercemos?',
 hipotesis,estado_hipotesis:'abierta',
 limite:'Los dos extremos que comparamos dejan abiertas las etapas intermedias y sus solapamientos.',
 referencias:['EN I.8 §§32–33','I.13 §§51–52','II.1','II.4'],vinculos:[reposo,'subunidad:1099a7-11','subunidad:1103a7-10',h('obrar_virtuoso'),h('escuchar_decidir')]},
 {id:'h_decisiones_disposicion',desde:'n07',titulo_breve:'Decisiones y transformación del carácter',entrada:'oc.formacion.caracter',eje_candidato:formacion,
 pregunta:'¿En qué medida las decisiones que tomamos contribuyen a conservar, fortalecer o deteriorar nuestras disposiciones?',
 lectura:'¿Qué aprende Filón si vuelve a la arena por temor a la censura? ¿Qué podría aprender si lo hace para dar descanso a su compañero?',
 limite:'La repetición por sí sola deja abierta la pregunta por la orientación del deseo y la calidad del ejercicio.',
 referencias:['EN I.8 §32','I.13 §§51–52','II.1','II.4'],vinculos:[reposo,'subunidad:1102b25-28','subunidad:1103a7-10',h('ejercicio_adquisicion'),h('desear_decidir_obrar')]},
 {id:'h_excelencia_resultado',desde:'n01',titulo_breve:'Obrar bien y fracasar en el intento',entrada:'oc.formacion.uso',eje_candidato:formacion,destacada:true,
 pregunta:'¿Puede una acción alcanzar su excelencia propia aunque fracase en la obtención del resultado que perseguía?',
 hipotesis:'La excelencia de una acción valiente podría realizarse en el propio ejercicio aunque circunstancias ajenas al agente impidieran el resultado buscado.',estado_hipotesis:'abierta',
 limite:'Queda por precisar cómo intervienen la deliberación y las circunstancias. El caso del rescate es nuestro.',
 referencias:['EN I.1 §1','I.8 §32','I.10 §40','VI.4–5'],vinculos:['subunidad:1094a3-6',olimpia,'subunidad:1100b25-30',h('ergon_obra')]},
 {id:'h_sueno_continuidad',desde:'n08',titulo_breve:'Una vida feliz y el sueño',entrada:'oc.formacion.durmiente',eje_candidato:tiempo,
 pregunta:'¿Cómo se concilia la continuidad que atribuimos a la felicidad con las interrupciones del ejercicio de la virtud durante el sueño?',
 lectura:'En §49 siguen actuando las capacidades vegetativas. La dificultad concierne al ejercicio en el que reconocemos la excelencia del carácter.',
 limite:'¿Qué duración le corresponde a una actividad y qué continuidad a una vida?',
 referencias:['EN I.5 §11','I.8 §32','I.10 §39','I.13 §49'],vinculos:[vida,reposo,sueno,'subunidad:1100b15-17',h('ergon_tiempo')]}
];
export const rel=a=>a.startsWith('subunidad:')?'SE_APOYA_EN':'REMITE_A';
export const altas=ed.filter(t=>!t.previa).length,enlaces=ed.flatMap(t=>t.vinculos).length;
function agregar(m){
 const hs=m.catalogo.horizontes_abiertos;
 for(const {vinculos,previa,...q} of ed){
  if(previa){
   const existe=hs.filter(t=>t.id===q.id&&t.estado==='pendiente');
   ok(existe.length===1,'Falta el interrogante de M2.3q '+q.id);
   const t=existe[0];
   if(q.paralelo){
    ok(!('paralelo' in t)&&!t.referencias.includes(referencia),'Ya existe el paralelo');
    t.paralelo=q.paralelo;t.referencias.push(referencia);
   }
  }else{
   ok(!hs.some(t=>t.id===q.id||t.pregunta===q.pregunta),'Pregunta duplicada '+q.id);
   hs.push({...q,destacada:!!q.destacada,ambito:'disposicion_habituacion',estado:'pendiente',tipo:'investigacion',voz:'nuestra'});
  }
  const de='horizonte:'+q.id;
  for(const a of vinculos){
   ok(!m.red.aristas.some(e=>e.de===de&&e.a===a),'Vínculo duplicado '+de+' / '+a);
   m.red.aristas.push({de,a,rel:rel(a),props:{voz:'nuestra',estado:'propuesto'}});
  }
 }
}
export function proyectar(s,raw,ev,ma,mod){
 validarBase(s,mod);
 const x=structuredClone(s),doc=structuredClone(raw);
 agregar(doc);
 x.m1=documentar(manifestar(doc,ma),ev,x.tags.unidades);
 const esperado=structuredClone(s.m1);agregar(esperado);
 ok(sha(esperado)===sha(x.m1),'La proyección altera contenido ajeno al piloto');
 return {x,destino:{documentos:[JSON.stringify(doc)]}};
}
export function validarLectura(x,mod){
 const previo=structuredClone(x),m=previo.m1,hs=m.catalogo.horizontes_abiertos;
 ok(hs.length===94&&hs.every(h=>h.estado==='pendiente')&&new Set(hs.map(h=>h.id)).size===94,'Revisar los 94 interrogantes');
 hs.splice(-altas);m.red.aristas.splice(-enlaces);
 const t=hs.find(h=>h.id==='h_hexis_capacidad');
 ok(t?.paralelo===paralelo&&t.referencias.pop()===referencia,'Revisar De anima');
 delete t.paralelo;
 const limpio=structuredClone(m);agregar(limpio);
 ok(sha(limpio)===sha(x.m1),'Revisar las ocho preguntas y sus vínculos');
 return validarBase(previo,mod);
}
