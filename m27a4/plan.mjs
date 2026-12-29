import {sha,exige as ok} from '../m22a/anclas.mjs';
import {proyectar as usos} from '../m23b/manifestaciones.repository.mjs';
import {proyectar as evidencias} from '../m22c/evidencias.repository.mjs';
export const PRE='d3fadf51c3d6911492fce383baa19ee6fea0fc709fcf51354a8a189fc365cfe2';
export const ficha='ficha:piloto.educacion-ciudad.deseo';
const hipotesis='La receptividad natural del deseo a la razón podría permitir una primera formación mediante la palabra, la imitación y el ejercicio. Al adquirir virtudes éticas podríamos comprender razones que antes no apreciábamos. A su vez, el desarrollo del λόγος podría permitirnos reconocer y desear bienes que antes no advertíamos. Queda abierta la reciprocidad entre ambas formas de excelencia.';
const placer='Si el alma encuentra placer en lo noble, ¿podría ese placer despertar en ella el deseo de unirse a ese bien realizándolo en la acción? En sentido inverso, aprender a amar lo noble podría transformar aquello en lo que el alma se complace. El §33 deja por investigar cómo nace ese amor.';
const datos={
 id:ficha,voz:'nuestra',estado:'propuesto',
 problema:'¿Cómo puede educarse aquello que en nosotros carece de razón?',
 respuesta:'La parte desiderativa participa en cierto modo de la razón en cuanto está dispuesta a escucharla y a obedecerla (§51).',
 interpretacion:'La educación podría transformar nuestra manera de desear. Quien vuelve a la lucha por indicación de su maestro puede aún querer retirarse. ¿Qué cambia cuando él mismo desea continuar porque reconoce que hacerlo es noble en esas circunstancias?',
 dificultad:'¿Cómo llega el alma a desear lo que reconoce como noble?',
 hipotesis,estado_hipotesis:'abierta',placer,
 limite:'Los §§50–52 distinguen formas de relación con la razón. Queda abierto si describen etapas de formación, cómo intervienen el hábito y la experiencia y en qué medida el reconocimiento de lo noble es discursivo o noético. También queda por examinar la rectitud de la razón con la que concuerda el deseo.'
};
const A='Caminos del argumento',F='Formación humana';
const q=(id,desde,titulo_breve,pregunta,refs,subs,otras,extra={})=>({id:'h_'+id,desde,titulo_breve,pregunta,referencias:refs,subs,otras,...extra});
export const preguntas=[
 {id:'h_razon_participacion',previa:true},
 q('escuchas_razones','n16','Las razones de otro','¿Qué relación existe entre escuchar a la razón y escuchar las razones que otro nos ofrece?',['EN I.4 §9','I.13 §51'],['1102b31-33','1095b4-8'],['escuchar_decidir']),
 q('persuasion_deseo','n16','La fuerza de la palabra','¿Qué muestra la posibilidad de persuadir mediante la palabra acerca de la naturaleza del deseo?',['EN I.13 §51'],['1102b33-1103a1'],['phusis_deseo'],{limite:'La posibilidad de persuadir deja abierta la cuestión de la eficacia de cada exhortación.'}),
 q('division_alma_virtudes','n07','La división de las virtudes','¿En qué medida la distinción entre las partes del alma fundamenta la distinción entre las virtudes?',['EN I.7 §26','I.13 §§51–52'],['1103a1-3','1103a3-7'],['razon_participacion']),
 q('obedecer_reconocer_desear','n16','Obedecer, reconocer y desear','¿Qué diferencia existe entre obedecer una indicación, reconocer que es buena y desear realizarla?',['EN I.13 §§50–51'],['1102b14-18','1102b25-28'],['educar_apetito','desear_decidir_obrar']),
 q('formar_para_escuchar','n13','Aprender a escuchar','¿Necesitamos estar previamente formados para poder escuchar aquello mediante lo cual nos formamos?',['EN I.4 §9','I.13 §51'],['1095b4-8','1102b28-31'],['tierra_semilla','escuchas_razones'],{destacada:true,lectura:'Distinguí la disposición a escuchar razones de la formación que permite aprovechar una investigación ética.'}),
 q('alma_placer_educacion','n16','El placer y lo noble','¿Puede la educación transformar aquello en lo que el alma encuentra placer?',['EN I.8 §33','I.13 §51'],['1099a7-11','1099a11-17','1102b25-28'],['placer_naturaleza','placer_consolida'],{hipotesis:placer,lectura:datos.dificultad}),
 q('virtud_comprender_razones','n07','Razones que antes no apreciábamos','¿Puede la adquisición de virtudes éticas permitirnos comprender razones que antes no estábamos en condiciones de apreciar?',['EN I.4 §9','I.13 §§51–52'],['1095b4-8','1103a3-7'],['formar_para_escuchar','dianoeticas_desear'],{destacada:true,hipotesis}),
 q('dianoeticas_desear','n07','Desear bienes antes inadvertidos','¿Puede el desarrollo de las virtudes dianoéticas permitirnos desear bienes anteriormente inadvertidos?',['EN I.13 §§51–52'],['1102b25-28','1103a3-7'],['virtud_comprender_razones','logos_bienes'],{destacada:true}),
 q('concordancia_excelencia','n16','Excelencia del deseo y de la razón','¿En qué medida la concordancia entre el deseo y la razón constituye una excelencia de ambos?',['EN I.13 §§51–52'],['1102b25-28','1103a7-10'],['consonancia_deseo','educar_prudencia']),
 q('concordancia_error','n16','Concordar en el error','¿Puede existir concordancia entre el deseo y una razón equivocada?',['EN I.13 §51','VI.2 por investigar'],['1102b25-28'],['verdad','concordancia_excelencia'],{limite:'Queda por investigar qué añade la rectitud del λόγος al acuerdo entre deseo y razón.'})
];
const grupos=[
 ['La posibilidad de educar el deseo','¿Hasta dónde llega el testimonio de la persuasión?',[
 ['planteamiento','Algo en el alma carece de razón y participa de ella en cierto modo.',['16:3']],
 ['determinacion','La parte desiderativa está dispuesta a escuchar y obedecer a la razón.',['16:0']],
 ['confirmacion','La amonestación, la reprensión y la exhortación revelan que lo irracional se deja persuadir en cierto modo por la razón.',['16:1','16:2']],
 ['interpretacion','La razón puede intervenir en la orientación del deseo.',['16:0','16:1']]
 ]],
 ['De la obediencia a la concordancia','¿Qué permitiría pasar de un contraste entre caracteres a una historia de la formación del carácter?',[
 ['punto_de_partida','El deseo puede oponerse a la razón.',['16:4','16:6']],
 ['primer_caso','En el continente, la parte desiderativa acata el mando de la razón.',['16:7']],
 ['segundo_caso','En el templado y el valiente, todo concuerda al unísono con la razón.',['16:7']],
 ['distincion','Cabe distinguir entre dominar un deseo contrario y desear de acuerdo con la razón.',['16:7','16:4']],
 ['hipotesis','La educación podría contribuir a transformar nuestra manera de desear.',['16:7','16:2']]
 ]],
 ['De la concordancia a la virtud','¿Cómo adquiere el alma las disposiciones que le permiten obrar bien?',[
 ['antecedente','Si atribuimos razón también a lo que la escucha, lo que tiene razón se dice de dos maneras.',['16:9']],
 ['resultado_textual','La virtud se distingue conforme a esa diferencia en dianoética y ética.',['07:0']],
 ['determinacion','A las disposiciones dignas de elogio las llamamos virtudes.',['07:1']],
 ['hipotesis','La formación del deseo podría intervenir en la adquisición de disposiciones éticas excelentes.',['16:0','07:0','07:1']]
 ]]
];
const relaciones=[
 ['oposicion_al_logos','contrastiva','§50 · μάχεται. Algo en el alma se opone a la razón. Identificar aquí la dimensión desiderativa es una interpretación a la luz del §51.','16:4'],
 ['acata_al_logos','dinamica','§51 · πειθαρχεῖ. Se predica de la parte correspondiente del continente.','16:7'],
 ['persuadible_por_logos','dinamica','§51 · πείθεταί πως. El texto conserva el matiz «en cierto modo».','16:1'],
 ['consonancia_logos','dinamica','§51 · ὁμοφωνεῖ. El templado y el valiente se distinguen del continente. La secuencia pedagógica queda abierta.','16:7']
];
export function plan(s,raw,ev,ma){
 const doc=structuredClone(raw),cat=doc.catalogo,hs=cat.horizontes_abiertos;
 ok(hs.length===114&&!cat.formacion_deseo,'Revisá el punto de partida de M2.7a.4');
 const table=structuredClone(ma);
 const local=key=>table.manifestaciones.find(m=>m.nucleo_id==='n16'&&m.clave_local===key)?.id;
 const tipos=[],aristas=[];
 const types=table.tipos_relacion_contextual,rels=table.relaciones_contextuales;
 for(const [id,familia_id,justificacion] of relaciones){
  ok(!types.some(t=>t.id===id)&&local('deseo')&&local('razon'),'Tipo repetido o extremos ausentes · '+id);
  const t={id,familia_id,orden:types.length};
  const r={id:'m27a4.n16.'+id,nucleo_id:'n16',manifestacion_origen_id:local('deseo'),manifestacion_destino_id:local('razon'),tipo_id:id,justificacion,voz:'nuestra',estado:'propuesto',orden:rels.filter(r=>r.nucleo_id==='n16').length};
  types.push(t);tipos.push(t);rels.push(r);aristas.push(r);
 }
 const prior=hs.find(h=>h.id===preguntas[0].id);
 ok(prior?.estado==='pendiente'&&prior.pregunta.includes('participar de ella'),'Revisá la pregunta sobre la participación');
 for(const [i,{subs,otras,...h}] of preguntas.entries()){
  if(!i)continue;
  ok(!hs.some(v=>v.id===h.id||v.pregunta===h.pregunta),'Interrogante repetido · '+h.id);
  hs.push({...h,estado:'pendiente',tipo:'investigacion',voz:'nuestra',destacada:!!h.destacada,
   eje_candidato:i<4?A:F,ambito:'disposicion_habituacion',entrada:h.desde==='n07'?'oc.formacion.elogio':'oc.logos.unisono',
   ...(h.hipotesis?{estado_hipotesis:'abierta'}:{})});
  for(const a of [...subs.map(k=>'subunidad:'+k),...otras.map(k=>'horizonte:h_'+k)])
   doc.red.aristas.push({de:'horizonte:'+h.id,a,rel:a.startsWith('subunidad:')?'SE_APOYA_EN':'REMITE_A',props:{voz:'nuestra',estado:'propuesto'}});
 }
 let pos=0;
 const articulaciones=grupos.map(([titulo,pendiente,rows],i)=>({
  id:'art.deseo.'+'abc'[i],titulo,pendiente,miembros:rows.map(([rol,formulacion,refs])=>{
   const orden=++pos,voz=[4,5,8,9,13].includes(orden)?'nuestra':'textual';
   return {id:'prop.deseo.'+String(orden).padStart(2,'0'),orden,rol,formulacion,voz,
    estado:rol==='hipotesis'?'abierta':'propuesto',clase:voz==='textual'?'paráfrasis textual':rol==='hipotesis'?'hipótesis nuestra':'interpretación nuestra',refs};
  })
 }));
 cat.formacion_deseo={...datos,articulaciones,preguntas:preguntas.map(q=>q.id),anclas:Object.fromEntries(relaciones.map(([id,,,ref])=>[id,ref]))};
 const x=structuredClone(s);
 x.m1=evidencias(usos(doc,table),ev,x.tags.unidades);
 const ids=new Set(hs.map(h=>'horizonte:'+h.id)),subs=new Set(x.tags.unidades.flatMap(u=>u.subunidades.map(s=>'subunidad:'+s.id)));
 for(const e of doc.red.aristas.slice(s.m1.red.aristas.length))ok(ids.has(e.a)||subs.has(e.a),'Destino ausente · '+e.a);
 ok(ids.size===124&&hs.every(h=>h.estado==='pendiente')&&pos===13,'Revisá las preguntas y proposiciones');
 const n16=x.m1.catalogo.nucleos.find(n=>n.id==='n16');
 ok(n16.relaciones.length===6&&sha(x.textRaw)===sha(s.textRaw),'Revisá la proyección de n16');
 return {x,destino:JSON.stringify(doc),tipos,aristas};
}
