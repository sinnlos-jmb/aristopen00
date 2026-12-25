import {sha,exige as ok} from '../m22a/anclas.mjs';
import {proyectar as documentar} from '../m22c/evidencias.repository.mjs';
import {proyectar as manifestar} from '../m23b/manifestaciones.repository.mjs';
import {validarLectura as validarBase,docs as base} from '../m24/plan.mjs';
export const docs=[base[0]];
export const PRE='201c92d38c11884255dc53e0783bc7117acf27cfe2397e4219fd9b40db2606e3';
export const ed=[
 {id:'h_escuchar_decidir',desde:'n17',titulo_breve:'De obedecer a decidir',entrada:'oc.formacion.elogio',
 pregunta:'¿Cómo llega la razón que inicialmente escuchamos en otros a convertirse en principio de nuestras propias decisiones?',
 lectura:'En nuestra escena, Filón vuelve a la lucha cuando su maestro se lo pide. ¿Qué ha de aprender para juzgar por sí mismo cuándo conviene volver y cuándo detenerse?',
 hipotesis:'La formación del deseo podría apoyarse en una receptividad natural a la razón. Al imitar y obedecer, el niño podría adquirir disposiciones que le permitan llegar a apreciar y decidir la acción noble por ella misma.',
 limite:'Queda abierta la relación entre la moderación del apetito, la resistencia a las molestias y el coraje ante el peligro. Una sola obra puede ser un signo de la disposición.',
 referencias:['EN I.12 §45','I.13 §§51–52','II.1','II.4','III.2, 1111b7–9','III.6–7','III.12, 1119b13–18','Retórica I.9, 1367b'],
 vinculos:['subunidad:1101b31-34','subunidad:1102b28-31','horizonte:h_phusis_deseo','horizonte:h_obrar_virtuoso','horizonte:h_desear_decidir_obrar','horizonte:h_escuchar_disentir']},
 {id:'h_escuchar_disentir',desde:'n12',titulo_breve:'Disentir por amor a la verdad',entrada:'oc.juicio.oyente',
 pregunta:'¿Cómo puede la disposición a obedecer a quienes nos educan contribuir al desarrollo de la capacidad de juzgar críticamente sus propias indicaciones?',
 hipotesis:'El discípulo podría honrar a su maestro al disentir de él por amor a la verdad.',
 lectura:'Filón aprendió a volver a la lucha. ¿Podría tener buenas razones para rechazar la máxima de que el más valiente es siempre el que nunca retrocede?',
 limite:'En §13 Aristóteles habla de los amigos y la verdad. La relación entre discípulo y maestro es una prolongación nuestra.',
 referencias:['EN I.4 §9','I.6 §13','I.13 §51','III.12, 1119b13–18'],
 vinculos:['subunidad:1096a13-17','subunidad:1102b31-33','horizonte:h_escucha_critica','horizonte:h_amigos_verdad','horizonte:h_tierra_semilla','horizonte:h_reconocer_prudentes']}
];
export const rel=a=>a.startsWith('subunidad:')?'SE_APOYA_EN':'REMITE_A';
function agregar(m){
 for(const {vinculos,...h} of ed){
  ok(!m.catalogo.horizontes_abiertos.some(t=>t.id===h.id||t.pregunta===h.pregunta),'Interrogante duplicado '+h.id);
  m.catalogo.horizontes_abiertos.push({...h,eje_candidato:'Formación humana',destacada:true,estado_hipotesis:'abierta',ambito:'disposicion_habituacion',estado:'pendiente',tipo:'investigacion',voz:'nuestra'});
  for(const a of vinculos)m.red.aristas.push({de:'horizonte:'+h.id,a,rel:rel(a),props:{voz:'nuestra',estado:'propuesto'}});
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
 const previo=structuredClone(x),m=previo.m1;
 ok(m.catalogo.horizontes_abiertos.length===88,'Se esperaban 88 interrogantes');
 m.catalogo.horizontes_abiertos.splice(-ed.length);
 m.red.aristas.splice(-ed.flatMap(h=>h.vinculos).length);
 const limpio=structuredClone(m);agregar(limpio);
 ok(sha(limpio)===sha(x.m1),'Revisar los dos interrogantes y sus vínculos');
 return validarBase(previo,mod);
}
