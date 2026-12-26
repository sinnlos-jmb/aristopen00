import {sha,exige as ok} from '../m22a/anclas.mjs';
import {proyectar as documentar} from '../m22c/evidencias.repository.mjs';
import {proyectar as manifestar} from '../m23b/manifestaciones.repository.mjs';
import {validarLectura as validarBase,docs} from '../m26c/plan.mjs';
export {docs};
export const PRE='9c844e623647fba80ed4ef00000627919dcba6764540e286793a7443eb21517a';
const C='Caminos del argumento',F='Formación humana';
const s=id=>'subunidad:'+id,h=id=>'horizonte:h_'+id;
function nueva(id,desde,eje_candidato,titulo_breve,pregunta,entrada,referencias,vinculos,nota={}){
 return {id:'h_'+id,desde,eje_candidato,titulo_breve,pregunta,entrada,referencias,vinculos,...nota};
}
const previa=id=>({id:'h_'+id,previa:true});
const caracter=s('1103a7-10'),amigos=s('1096a13-17'),ciudad=s('1094b7-10'),funcion=s('1098a12-16'),escucha=s('1102b25-28');
const o='oc.logos.unisono',a='oc.formacion.actividad',j='oc.honor.justicia',p='oc.honor.politica';
export const ed=[
 nueva('elogio_excelencia','n07',C,'La disposición y el ejercicio excelente','¿Qué relación existe entre las disposiciones dignas de elogio y la excelencia en el ejercicio de la función humana?','oc.formacion.elogio',['EN I.7 §27','I.12 §45','I.13 §52'],[caracter,funcion,s('1101b31-34'),h('obrar_virtuoso')],{lectura:'Volvé a la primera respuesta del maestro. ¿Qué permite pasar de reconocer una obra a elogiar al agente?'}),
 previa('decidir_por_si'),
 nueva('verdad_desocultar','n12',C,'Lo que seguía oculto','¿Qué relación existe entre conocer la verdad y descubrir aspectos de la realidad que hasta entonces permanecían ocultos?',o,['EN I.6 §13','I.13 §51','VI.2–3'],[amigos,escucha,h('escucha_critica'),h('razones_propias')],{destacada:true,hipotesis:'El desarrollo de las virtudes, especialmente de las dianoéticas, podría hacernos descubrir causas, fines y posibilidades de acción que antes no advertíamos.',limite:'Desocultamiento es una perspectiva de investigación nuestra. Conservamos «verdad» para ἀλήθεια.'}),
 nueva('logos_bienes','n04',C,'Un bien que podemos realizar','¿En qué medida el enriquecimiento del λόγος permite reconocer bienes anteriormente inadvertidos?',a,['EN I.2 §§3–4','I.7 §§26–27','I.13 §51'],[ciudad,funcion,escucha,h('desear_blanco'),h('posibilidades_ejercicio')],{lectura:'Distinguir entre el reparto del pan y el del trabajo permite preguntar por un bien de todos.'}),
 previa('verdad'),
 previa('obrar_virtuoso'),previa('escuchar_decidir'),previa('escuchar_disentir'),
 nueva('consejo_propio','n16',F,'Pedir consejo y decidir','¿En qué medida pedir consejo a un hombre prudente es compatible con decidir por uno mismo?','oc.honor.prudentes',['EN I.5 §10','I.13 §51','III.3'],[escucha,s('1102b31-33'),h('escuchar_decidir'),h('escuchar_disentir')],{lectura:'¿Busca Fedro una orden, una razón que no ha considerado o la aprobación del maestro?'}),
 nueva('razones_propias','n12',F,'Examinar lo propio','¿Puede el amor a la verdad exigirnos examinar las razones mediante las cuales justificamos nuestras propias acciones?','oc.logos.amigos',['EN I.6 §13','I.13 §51'],[amigos,s('1102b31-33'),h('escuchar_disentir'),h('piedad_filosofo')],{destacada:true,lectura:'Fedro recuerda la piedra. Al escuchar la pregunta del maestro, también recuerda su miedo.',limite:'La aplicación de τὰ οἰκεῖα al examen de los propios motivos es una extensión nuestra.'}),
 nueva('opinion_examen','n12',F,'Defender y poner a prueba','¿Qué diferencia existe entre desarrollar la capacidad de defender una opinión y desarrollar la capacidad de reconocer su falsedad?','oc.logos.amigos',['EN I.5 §10','I.6 §13','I.13 §51'],[amigos,h('capacidad_excelencia'),h('razones_propias'),h('escucha_critica')],{lectura:'Un argumento ingenioso puede proteger la imagen que queremos conservar de nosotros mismos.'}),
 nueva('posibilidades_ejercicio','n04',F,'La actividad que descubre posibilidades','¿Puede el ejercicio excelente de nuestras capacidades descubrir posibilidades de acción que antes no estábamos en condiciones de reconocer?',a,['EN I.7 §27','I.8 §32','I.13 §52','X.7–8'],[funcion,caracter,h('hexis_capacidad'),h('desear_blanco'),h('verdad_desocultar')],{destacada:true,hipotesis:'El ejercicio guiado por la recta razón podría transformar lo que somos capaces de advertir, desear y realizar. Cuando Fedro aprende a decidir, descubre la posibilidad de educar el juicio de otro.'}),
 nueva('juicio_comunidad','n15',F,'Del juicio individual al acuerdo','¿Cómo se transforma el juicio individual acerca de lo justo en una decisión compartida por la comunidad?',j,['EN I.2 §4','Política I.2, 1253a7–18'],[ciudad,h('logos_bienes'),h('leyes_veredictos'),h('instituciones_caracter')],{lectura:'La distribución de una carga común exige poder dar razones y escuchar las objeciones de los afectados.'}),
 nueva('leyes_veredictos','n15',F,'Expresar lo justo','¿En qué sentido pueden las leyes y los veredictos considerarse expresiones del λόγος?',p,['EN I.2 §4','V.10, 1137b','Política I.2, 1253a7–18'],[ciudad,h('consejo_propio'),h('opinion_examen'),h('bienes_publicos')],{lectura:'¿Qué razones sostienen la regla general? ¿Cómo juzgar un caso que quienes legislaron no previeron?',limite:'El paralelo entre la palestra y la ciudad pertenece al proyecto.'}),
 nueva('instituciones_caracter','n17',F,'Educar a quienes harán las leyes','¿Qué relación existe entre la formación del carácter de los ciudadanos y la justicia de las instituciones que los forman?',p,['EN I.2 §4','I.13 §§47 y 52','II.1'],[ciudad,caracter,s('1102a18-23'),h('escuchar_decidir'),h('bienes_publicos')],{lectura:'Quienes se formaron bajo ciertas leyes pueden llegar a reconocer las razones para corregirlas.'}),
 nueva('bienes_publicos','n15',F,'Alcanzar y preservar bienes comunes','¿Qué condiciones permiten que una comunidad política alcance y preserve los bienes públicos necesarios para el desarrollo de la excelencia humana?',p,['EN I.2 §4','I.13 §47','Política I.2'],[ciudad,s('1102a18-23'),h('preservar_verdad'),h('juicio_comunidad')],{destacada:true,hipotesis:'Una comunidad política orientada hacia la excelencia humana requeriría leyes justas y tribunales imparciales. Las leyes y los veredictos podrían dar expresión efectiva a sus juicios acerca de lo justo.',limite:'«Estado ético» es una categoría de nuestro proyecto. Queda por investigar qué otras condiciones requiere.'})
];
export const altas=ed.filter(q=>!q.previa).length,enlaces=ed.flatMap(q=>q.vinculos||[]).length;
export const rel=a=>a.startsWith('subunidad:')?'SE_APOYA_EN':'REMITE_A';
function agregar(m){
 const hs=m.catalogo.horizontes_abiertos;

 for(const {vinculos,previa,...q} of ed){
  if(previa){ok(hs.filter(t=>t.id===q.id&&t.estado==='pendiente').length===1,'Falta '+q.id);continue}
  ok(!hs.some(t=>t.id===q.id||t.pregunta===q.pregunta),'Pregunta duplicada '+q.id);
  hs.push({...q,destacada:!!q.destacada,ambito:'disposicion_habituacion',estado:'pendiente',tipo:'investigacion',voz:'nuestra',...(q.hipotesis?{estado_hipotesis:'abierta'}:{})});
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
 ok(hs.length===114&&hs.every(h=>h.estado==='pendiente')&&new Set(hs.map(h=>h.id)).size===114,'Revisar los 114 interrogantes');
 hs.splice(-altas);m.red.aristas.splice(-enlaces);
 const limpio=structuredClone(m);agregar(limpio);
 ok(sha(limpio)===sha(x.m1),'Revisar las dieciséis preguntas y sus vínculos');
 const l=validarBase(previo,mod);
 return l;
}
