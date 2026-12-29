import {sha,exige as ok} from '../m22a/anclas.mjs';
import {proyectar as usos} from '../m23b/manifestaciones.repository.mjs';
import {proyectar as evidencias} from '../m22c/evidencias.repository.mjs';
import {gramatica} from './sintaxis.mjs';
const H='La función propia del hombre podría comprenderse como el ejercicio de capacidades naturalmente orientadas hacia formas de vida en las que interviene el λόγος. La formación de las virtudes podría transformar tanto las disposiciones desiderativas como las intelectuales, permitiendo descubrir y realizar bienes anteriormente inadvertidos. Queda por investigar en qué medida el ejercicio excelente de esas capacidades desarrolla nuevas posibilidades de actividad y cómo se ordenan las distintas excelencias hacia la felicidad.';
const via='Caminos del argumento',form='Formación humana';
const nuevas=[
 ['analogia','n02','El alcance de la analogía','¿Qué alcance tiene la analogía entre los artífices, los órganos y el hombre?',['1097b25-28','1097b28-33'],'04',['ergon_artifices','ergon_phusis']],
 ['genero','n03','Identidad en género','¿En qué sentido la función de alguien y la de alguien ejemplar son la misma en género?',['1098a7-8','1098a8-12'],'11',['ergon_excelencia']],
 ['transito','n03','De la función al bien humano','¿Qué permite pasar de la determinación de la función humana a la determinación del bien humano?',['1097b25-28','1098a7-8','1098a8-12','1098a12-16','1098a16-18'],'12',['ergon_bien','ergon_genero','eficacia_nobleza']],
 ['corchetes','n03','El alcance de la reformulación','¿Cómo se modifica la reconstrucción del argumento al prescindir del pasaje entre corchetes?',['1098a8-12','1098a12-16','1098a16-18'],'13',['ergon_transito','bien_noblemente']],
 ['mejor','n04','La virtud propia y la mejor','¿Cómo se relaciona la virtud propia de cada actividad con la mejor y más completa de las virtudes?',['1098a12-16','1098a16-18','1098a18-20'],'13',['ergon_transito','ergon_paideia']]
];
const keys=['ergon_bien','ergon_analogia','ergon_genero','ergon_transito','bien_noblemente','ergon_corchetes','ergon_phusis','@razon','eficacia_nobleza','ergon_paideia','ergon_mejor','@vida'];
const ids=keys.map(k=>k.startsWith('@')?'ergon:h.ergon.'+k.slice(1):'horizonte:h_'+k);
const prop=n=>'prop.ergon.p'+String(n).padStart(2,'0');
const lectura=(incluye)=>{
 const codigo=incluye?'b':'a';
 const miembros=[[3,'antecedente'],[5,'identidad'],[6,'criterio'],[7,'ejemplo'],...(incluye?[[8,'reformulacion'],[9,'calificacion'],[10,'regla_propia']]:[]),[4,'resultado_textual']];
 const nexos=[
  ['ilustra',[7],5,'Tocar la cítara es común a ambos. El ejemplo ilustra la identidad de género.'],
  ['ilustra',[7],6,'«Tocarla bien» permite distinguir el ejercicio del ejercicio excelente.'],
  ...(incluye?[
   ['reformula',[3],8,'Se pasa de «según razón o no desprovista de razón» a «acciones con razón». La equivalencia de ambas fórmulas requiere examen.'],
   ['aplica',[5,6,8],9,'La reformulación retoma la misma vida y la califica por el modo de ejercerla. Queda por explicar qué añade καλῶς a εὖ.'],
   ['apoyo_parcial',[9,10],4,'La virtud propia esclarece el buen ejercicio. Quedan por justificar la selección de la mejor virtud y la unidad de una vida.']
  ]:[['apoyo_parcial',[3,5,6],4,'La identidad del género y la diferencia de ejecución orientan la aplicación al hombre. El §25 ya vincula el bien con la función. El ejemplo por sí solo no determina la excelencia humana.']])
 ];
 return {id:'art.ergon.lectura_'+codigo,fuenteId:'fuente.en',estado:'propuesto',tipo:'reconstruccion_parcial',
  titulo:incluye?'B · Con la reformulación de 1098a12–16':'A · Dejando en suspenso el pasaje entre corchetes',
  alcance:incluye?'Examinamos qué hacen explícito las acciones con razón, el obrar bien y noblemente y la virtud propia de cada realización.':'Tomamos el supuesto de §27 y el ejemplo del citarista a la luz del paradigma de §25. La identidad en género comienza ya en 1098a7–8.',
  pendiente:incluye?'¿Cómo se pasa de la excelencia propia de cada realización a la mejor y más completa de las virtudes?':'¿Qué justifica aplicar a la vida humana la comparación con el citarista?',
  limite:'Lectura nuestra. El apoyo parcial deja abierto el paso al bien humano. Los corchetes se conservan sin resolver aquí la historia del texto.',
  miembros:miembros.map(([num,rol])=>({proposicionId:prop(num),rol})),
  nexos:nexos.map(([tipo,d,hacia,justificacion],i)=>({tipo,id:codigo+(i+1),desde:d.map(prop),hacia:prop(hacia),justificacion}))};
};
export function plan(s,raw,ev,ma){
 const doc=structuredClone(raw),cat=doc.catalogo,hs=cat.horizontes_abiertos;
 ok(cat.formacion_deseo?.preguntas.length===11&&hs.length===124&&!cat.ergon_revisado,'Revisá la edición de M2.7a.4');
 const unidad=s.tags.unidades.find(u=>u.id==='ergon'),subs=unidad.subunidades.map(z=>z.id);
 ok(subs.length===11&&subs[8]==='1098a12-16','Se requieren los once recortes de I.7');
 const link=(de,a,rel,rol)=>doc.red.aristas.push({de,a,rel,props:{voz:'nuestra',estado:'propuesto',rol}});
 for(const [clave,desde,titulo_breve,pregunta,lista,oc,otros] of nuevas){
  const id='h_ergon_'+clave,entrada='oc.ergon.libro1.'+oc;
  ok(!hs.some(h=>h.id===id||h.pregunta===pregunta)&&lista.every(k=>subs.includes(k))&&doc.red.nodos.some(z=>z.id===entrada),'Revisá '+id);
  const h={id,desde,titulo_breve,pregunta,estado:'pendiente',voz:'nuestra',tipo:'investigacion',ambito:'ergon_libro1',entrada,eje_candidato:clave==='mejor'?form:via,destacada:['mejor','transito'].includes(clave),referencias:lista.map(k=>'EN I.7 · '+k)};
  if(clave==='transito')Object.assign(h,{hipotesis:H,estado_hipotesis:'abierta'});
  hs.push(h);
  for(const k of lista)link('horizonte:'+id,'subunidad:'+k,'SE_APOYA_EN','pasaje en examen');
  for(const k of otros){ok(hs.some(z=>z.id==='h_'+k),'Falta '+k);link('horizonte:'+id,'horizonte:h_'+k,'REMITE_A','investigación relacionada')}
 }
 const R=cat.ergon_revisado={
  version:'M2.7a.5',voz:'nuestra',estado:'propuesto',hipotesis:H,estado_hipotesis:'abierta',
  pregunta:'¿Puede alguien ejercer eficazmente sus capacidades racionales sin ejercerlas noblemente?',
  fedro:'Fedro defiende una acusación ante el tribunal. Advierte que una de las razones que podrían asegurarle la victoria es falsa. Puede ocultarlo y persuadir a los jueces o corregirse y arriesgarse a perder el juicio. ¿Qué juzgamos cuando decimos que ha hablado bien? ¿La eficacia del orador, la justicia del ciudadano o la excelencia del hombre?',
  preguntas:ids,subs,nucleos:{n02:'determinacion',n12:'distincion',n03:'premisa',n04:'conclusion'},
  articulaciones:[lectura(false),lectura(true)],gramatica:gramatica(),
  partes:[
   ['Actividad del alma según virtud','ψυχῆς ἐνέργεια γίνεται κατ᾽ ἀρετήν','1098a16-18','¿Cuál es la excelencia propia de la actividad considerada?'],
   ['Si las virtudes son varias, según la mejor y más completa','εἰ δὲ πλείους αἱ ἀρεταί, κατὰ τὴν ἀρίστην καὶ τελειοτάτην','1098a16-18','¿Qué criterio permite reconocerla?'],
   ['Además, en una vida entera','Ἔτι δ᾽ ἐν βίῳ τελείῳ','1098a18-20','¿Qué continuidad hace de las actividades excelentes una vida feliz?']
  ].map(([titulo,gr,subunidad,pregunta],i)=>({id:'ergon.p04.d'+(i+1),titulo,gr,subunidad,pregunta,rol:['caracterizacion','condicion_plural','condicion_temporal'][i]}))
 };
 const F='ficha.ergon.texto';
 for(const [i,id] of ids.entries()){
  if(id.startsWith('horizonte:'))ok(hs.some(u=>'horizonte:'+u.id===id&&u.estado==='pendiente'),'Falta '+id);
  link(F,id,'ABRE_PREGUNTA','investigación abierta');
  doc.red.aristas.at(-1).props.orden=i+1;
 }
 link(F,'ficha:piloto.educacion-ciudad.deseo','RELACION_EDITORIAL','participación del deseo en la razón');
 link('faq:faq.ergon.humano',F,'EXPLICADA_POR','estudio de la función propia');
 link('faq:faq.lab.ergon',F,'EXPLICADA_POR','comparación de argumentos');
 link('definiciones:def.eudaimonia:3',F,'DESARROLLADA_EN','por la función propia');
 for(const k of subs)link(F,'subunidad:'+k,'SE_APOYA_EN','contexto de la lectura');
 for(const [i,d] of R.partes.entries()){
  doc.red.nodos.push({id:d.id,tipo:'Determinacion',props:{...d,voz:'nuestra',estado:'propuesto'}});
  link(prop(4),d.id,'SE_PRECISA_EN',d.rol);
  link(d.id,'subunidad:'+d.subunidad,'SE_APOYA_EN','texto de §27');
  link(d.id,ids[[3,10,11][i]],'ABRE_PREGUNTA','alcance de la conclusión');
 }
 const x=structuredClone(s);
 x.m1=evidencias(usos(doc,ma),ev,x.tags.unidades);
 ok(hs.length===129&&new Set(ids).size===12&&sha(x.textRaw)===sha(s.textRaw)&&sha(x.tags)===sha(s.tags),'Revisá la proyección de M2.7a.5');
 return {x,destino:JSON.stringify(doc)};
}
