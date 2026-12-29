import {exige as ok,sha} from '../m22a/anclas.mjs';
import {fedro,lectura} from '../m27a51/caso.mjs';
import {L,C,E,U,estudio,cierre,unisono} from './contenido.mjs';
export const ficha='ficha.ergon.texto';
const forma='Formación humana',via='Caminos del argumento',polis='Dimensión política';
const filas=[
 ['blanco_comun',L,'Obedecer y compartir el fin','¿Qué diferencia existe entre obedecer a la razón y compartir con ella el mismo fin?','n16','1102b25-28','consonancia_deseo obedecer_reconocer_desear','EN III.12, 1119b13–18'],
 ['alma_noble',L,'Desear lo noble','¿Cómo llega el alma a desear lo que reconoce como noble?','n16','1099a11-17 1102b28-31','alma_placer_educacion desear_decidir_obrar','EN I.8 §33 y III.12'],
 ['virtud_aparecer',U,'Lo que aparece como bueno','¿En qué medida la adquisición de virtudes transforma aquello que estamos en condiciones de reconocer como bueno?','n16','1102b25-28 1103a7-10','virtud_comprender_razones logos_bienes','EN III.4, 1113a23–b2'],
 ['enigma_decision',C,'El ejercicio de quien escucha','¿Puede la resolución de enigmas contribuir a la formación de la capacidad de decidir por uno mismo?','n12','1095b4-8 1102b33-1103a1','escuchar_decidir persuasion_deseo','EN I.4 §9. Pregunta nuestra, sin atribución a Colli.'],
 ['examinar_error',U,'Descubrir o justificar el error','¿Cómo distinguimos el ejercicio de la razón que descubre nuestro propio error del que procura justificarlo?','n04','1096a11-13 1098a12-16','razones_propias eficacia_nobleza concordancia_error','EN I.6 §13, I.7 §27 y VI.12, 1144a23–36. Fedro ante el tribunal.'],
 ['@escuchar_disentir',E,'Aprender a disentir','¿Puede quien ha aprendido a obedecer bien llegar a reconocer cuándo debe disentir?'],
 ['tres_acuerdos',L,'Tres expresiones de la concordancia','¿Qué relación existe entre ὁμοφωνεῖν, συμφωνεῖν y la caracterización de la verdad práctica mediante ὁμολόγως?','n16','1102b25-28','verdad concordancia_excelencia concordancia_error','EN III.12, 1119b13–18 y VI.2, 1139a21–31'],
 ['arquero_noble',L,'El blanco del arquero','¿Qué relación existe entre el blanco del arquero de I.2 y lo noble como blanco común del apetito y la razón en III.12?','n16','1094a22-24 1102b25-28','desear_blanco blanco_comun','EN I.2 §3 y III.12, 1119b13–18'],
 ['eticas_dianoeticas',U,'De la virtud ética a la dianoética','¿En qué sentido el desarrollo de las virtudes éticas puede contribuir al desarrollo de las virtudes dianoéticas?','n07','1103a3-7 1103a7-10','adquirir_disposiciones educar_prudencia dianoeticas_desear','EN I.13 §52 y VI.2'],
 ['bien_posibilidades',U,'Un bien que exige nuevas capacidades','¿Hasta qué punto el reconocimiento de un nuevo bien realizable transforma las capacidades necesarias para alcanzarlo?','n04','1098a16-18 1098b31-1099a3','posibilidades_ejercicio hexis_capacidad','EN I.7 §27 e I.8 §32'],
 ['@instituciones_caracter',E,'La formación del ciudadano','¿Qué relación existe entre la formación del deseo y la formación del ciudadano?'],
 ['ley_vicio',E,'Habituarse a la injusticia','¿Puede la obediencia a leyes injustas contribuir a la adquisición de disposiciones viciosas?','n15','1102a7-12 1102b28-31','instituciones_caracter leyes_veredictos','EN I.13 §46, II.1 y Política III.4'],
 ['palabra_efectos',C,'Responder por nuestra palabra','¿Qué responsabilidad tiene una persona por las acciones que otros realizan confiando en sus palabras?','n16','1102b31-33 1102b33-1103a1','escuchas_razones juicio_comunidad','EN III.1. Caso de Fedro.'],
 ['error_instituciones',E,'El error y la justicia de la ciudad','¿Puede el reconocimiento de un error individual contribuir al perfeccionamiento de las instituciones de la ciudad?','n15','1094b7-10 1102a7-12','bienes_publicos leyes_veredictos palabra_efectos','EN I.2 §4 e I.13 §46. Caso de Fedro.']
];
export const temas=filas.map(([clave,nota,titulo,pregunta,desde,subs,otros,ref],i)=>({
 id:'h_'+clave.replace(/^@/,''),nota,titulo,pregunta,desde,subs:subs?.split(' '),otros:otros?.split(' '),ref,
 grupo:i<6?forma:i<10?via:polis,orden:i+1,destacada:[5,9,14].includes(i+1),previa:clave.startsWith('@')
}));
const limpio=t=>t.normalize('NFD').replace(/[\p{M}\p{P}\s]/gu,'').toLowerCase();
export function ampliar(doc){
 const c=doc.catalogo,h=c.horizontes_abiertos,r=c.ergon_revisado;
 ok(h.length===129&&r?.fedro===fedro&&sha(r.lectura_fedro)===sha(lectura)&&!c.estudio_51,'Se requiere el cierre de M2.7a.5.1 sin cambios en Fedro');
 ok(c.formacion_deseo?.dificultad===temas[1].pregunta,'Revisá la pregunta de Formación del deseo');
 r.fedro=fedro.slice(0,fedro.lastIndexOf('Fedro calla un momento.'))+cierre;
 const entry={n16:'oc.logos.unisono',n12:'oc.juicio.oyente',n15:'oc.honor.politica',n07:'oc.formacion.elogio',n04:'oc.juicio.ejemplar'};
 const preguntas=[];
 for(const t of temas){
  const {id,orden,nota,grupo,destacada,previa,desde,pregunta}=t;
  const item={id,nota,orden,grupo,destacada,previa};
  if(previa){
   ok(h.find(x=>x.id===id)?.estado==='pendiente','Falta '+id);
   item.formulacion=pregunta;
  }else{
   ok(!h.some(a=>a.id===id||limpio(a.pregunta)===limpio(pregunta)),'Interrogante ya registrado · '+id);
   ok(doc.red.nodos.some(n=>n.id===entry[desde]),'Falta la entrada de '+id);
   const q={id,desde,pregunta,titulo_breve:t.titulo,tipo:'investigacion',estado:'pendiente',voz:'nuestra',destacada,
    eje_candidato:grupo===polis?forma:grupo,ambito:'disposicion_habituacion',entrada:entry[desde],referencias:['EN I.13 §51',t.ref],grupo_estudio:grupo,limite:'Investigación nuestra. Las referencias a otros libros anticipan su estudio.'};
   if(orden===9)Object.assign(q,{hipotesis:estudio.hipotesis,estado_hipotesis:'abierta'});
   if(orden===7)Object.assign(q,{paralelo:estudio.paralelo.map(([a,b])=>a+' · '+b).join(' / '),limite:estudio.contraste});
   if(orden===4)q.limite='Exploración pedagógica nuestra. La lectura de Colli queda pendiente.';
   h.push(q);
   function arco(a,rel,motivo){
    doc.red.aristas.push({de:'horizonte:'+id,a,rel,props:{voz:'nuestra',estado:'propuesto',motivo,justificacion:motivo}});
   }
   for(const sub of t.subs)arco('subunidad:'+sub,'SE_APOYA_EN',t.titulo+' · Pasaje que motiva la investigación.');
   for(const otro of t.otros){
    const vecino=h.find(o=>o.id==='h_'+otro);
    ok(vecino,'Falta el antecedente '+otro);
    arco('horizonte:'+vecino.id,'REMITE_A','Poner en relación «'+t.titulo+'» con «'+(vecino.titulo_breve||vecino.pregunta)+'».');
   }
  }
  preguntas.push(item);
 }
 c.estudio_51={...estudio,preguntas};
 return doc;
}
export function ampliarNotas(ed,base){
 const x=structuredClone(ed);
 const n=x.notas.find(n=>n.id===U);
 ok(n&&sha(n)===sha(base.notas.find(v=>v.id===U)),'Se conserva la edición local de la nota sobre el unísono. Revisá sus cambios.');
 Object.assign(n,unisono);
 const alias={ [L]:['συμφωνεῖν','ὁμοφωνεῖν','ὁμολόγως','σκοπός','blanco'],[C]:['enigma','Fedro','παιδεία'],[E]:['Estado ético','tribunales imparciales','leyes justas','paideia','παιδεία'],[U]:['Apolo','Lýkeios','monte Liceo','enigma','último trozo de pan','verdad práctica','desocultamiento','Fedro','ὁμολόγως'] };
 for(const [id,extra] of Object.entries(alias)){
  const item=x.notas.find(n=>n.id===id);
  ok(item&&x.usos.some(u=>u.destino==='parrafo:51'&&u.nota===id),'Falta la nota del §51 · '+id);
  item.temas=[...new Set([...item.temas,...extra])];
 }
 if(!x.usos.some(u=>u.destino===ficha&&u.nota===U))x.usos.push({destino:ficha,nota:U,motivo:'Fedro descubre que su palabra ha pasado a otros. ¿Qué le permite verlo ahora?'});
 return x;
}
export function validar(c,e){
 const s=c.estudio_51;
 ok(s?.estado==='abierta'&&s.version===estudio.version&&sha(s.don)===sha(estudio.don)&&s.preguntas.length===14&&c.ergon_revisado.fedro.endsWith(cierre),'Falta el estudio del §51 o el diálogo de Fedro');
 const vista=s.preguntas.map((p,i)=>{
  const h=c.horizontes_abiertos.find(q=>q.id===p.id);
  ok(h?.estado==='pendiente'&&p.id===temas[i].id&&(p.formulacion||h.pregunta)===temas[i].pregunta,'Pregunta pendiente · '+p.id);
  ok(e.usos.some(u=>u.nota===p.nota&&u.destino==='parrafo:51'),'Falta una nota en §51 · '+p.nota);
  return {...p,pregunta:h.pregunta,referencias:h.referencias};
 });
 ok(e.usos.some(u=>u.nota===U&&u.destino===ficha),'Falta la nota del unísono en el érgon');
 return {...s,preguntas:vista};
}

