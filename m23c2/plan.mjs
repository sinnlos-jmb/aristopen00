import {readFileSync} from 'node:fs';
import {sha,exige as ok} from '../m22b/evidencias.mjs';
import {proyectar as documentar} from '../m22c/evidencias.repository.mjs';
import {proyectar as manifestar} from '../m23b/manifestaciones.repository.mjs';
import {proyectar as significar} from '../src/repositories/sentidos.repository.mjs';
const extras=JSON.parse(readFileSync(new URL('pasajes.json',import.meta.url),'utf8'));
const senses=[
 ['actividad','El alma como principio de la actividad humana','El ser humano actúa. La expresión «actividad del alma» ayuda a comprender qué hace cuando vive y actúa bien.','EN I.7, 1098a7–18 · I.9, 1099b25–27 · I.13, 1102a5–7 y 1102b3–11'],
 ['bienes','Bienes y virtudes que radican en el alma','¿Qué diferencia hay entre poseer una virtud y ejercerla? Las disposiciones radican en el alma. Sus actos pueden también beneficiar a otros.','EN I.8, 1098b12–20 · I.13, 1102a13–18'],
 ['vida','El alma como principio de vida','La nutrición y el crecimiento son capacidades que compartimos con otros vivientes.','EN I.13, 1102a32–1102b2'],
 ['razon','El alma, la razón y el deseo','El deseo puede resistir, escuchar o llegar a concordar con la razón. Podemos distinguir estas funciones aunque quede abierta su separabilidad.','EN I.13, 1102b13–25']
];
const casos=[
 ['1098a7-8','n02',1,'funcion','La función propia se propone como actividad del alma según la razón o no desprovista de razón.','ψυχῆς ἐνέργεια κατὰ λόγον'],
 ['1098a12-16','n02',1,'vida','Actividad del alma y acciones con razón. La relación precisa entre ambas queda abierta. El inciso figura entre corchetes en el griego.'],
 ['1098a16-18','n04',1,'bien','El bien humano resulta ser actividad del alma según la virtud. El sentido de ἐνέργεια permanece abierto.','τὸ ἀνθρώπινον ἀγαθὸν ψυχῆς ἐνέργεια'],
 ['1098b12-16','n04',2,'clasificacion','Las acciones y las actividades se cuentan entre los bienes del alma.','τὰ περὶ ψυχὴν κυριώτατα'],
 ['1098b16-20','n04',2,'fin','El fin se cuenta entre los bienes del alma porque consiste en ciertas acciones y actividades.'],
 ['1099b25-27','n10',1,'adquisicion','La fórmula ποιά τις recuerda qué clase de actividad se busca al preguntar por la adquisición de la felicidad.'],
 ['1102a5-7','n17',1,'felicidad','La definición de la felicidad motiva el examen de la virtud.','ψυχῆς ἐνέργειά τις κατ᾽ ἀρετὴν τελείαν'],
 ['1102a7-12','n17'],
 ['1102a13-18','n17',2,'virtud','La virtud humana radica en el alma. El mismo pasaje caracteriza la felicidad como actividad del alma.','οὐ τὴν τοῦ σώματος ἀλλὰ τὴν τῆς ψυχῆς'],
 ['1102a18-23','n17',0,'conocimiento','El político debe conocer en cierto modo lo relativo al alma. La analogía con el médico explica esta exigencia.'],
 ['1102a23-26','n17',0,'alcance','El propósito de la investigación orienta hasta dónde estudiar el alma.'],
 ['1102a32-1102b2','n02',3,'nutricion','Nutrición y crecimiento son comunes a los vivientes. Esto delimita la búsqueda de la función propia humana.','δύναμιν τῆς ψυχῆς'],
 ['1102b3-11','n05',1,'sueno','En el sueño se interrumpe el ejercicio que distingue al ejemplar del vil. Sigue la nutrición y cabe una huella del carácter en las imágenes.'],
 ['1102b13-14','n16',4,'participacion','Algo que carece de razón participa de ella de algún modo.','ἄλλη τις φύσις τῆς ψυχῆς ἄλογος'],
 ['1102b14-18','n16',4,'exhortacion','La parte que posee razón exhorta hacia lo mejor tanto en el continente como en el incontinente.','τῆς ψυχῆς τὸ λόγον ἔχον'],
 ['1102b18-21','n16',4,'analogia','Los impulsos del incontinente se desvían como los miembros que se mueven en sentido contrario al elegido.'],
 ['1102b21-25','n16',4,'conflicto','Aunque en el alma no veamos lo que se desvía, quizá debamos admitir algo que se opone a la razón.','ἐν τῇ ψυχῇ νομιστέον εἶναί τι παρὰ τὸν λόγον']
];
export const referencias=casos.map(r=>r[0]);
const titulo='El político y el conocimiento del alma';
const n17={id:'n17',unidad:null,estado:'propuesto',voz:'nuestra',formulacion:'Quien procura formar buenos ciudadanos necesita conocer el alma. La virtud humana es la del alma y la felicidad es actividad del alma. La tarea del político determina hasta dónde estudiarla.',funcion_argumentativa:'conclusion',evidencias:null,manifestaciones:null,relaciones:null,aristas_funcionales_existentes:['politike--psuche'],limite:'La comparación con el médico explica la necesidad del estudio. Su alcance queda limitado por el propósito práctico. La reconstrucción es nuestra.',pregunta_continuacion:'¿Cómo llega el deseo a concordar con la razón?',titulo,
 preguntas:['faq.paideia.ciudad','faq.psuche.partes','faq.politike.arquitectonica']};
const vinculos=[
 ['n04','n17','¿Por qué estudiar la virtud?','La definición de felicidad da motivo al examen.'],
 ['n15','n17','¿Cómo se forman buenos ciudadanos?','La pregunta por el bien común conduce a la tarea educativa.'],
 ['n11','n17','¿Qué precisión necesitamos?','El propósito de la investigación delimita el examen.'],
 ['n17','n16','¿Puede aprender el deseo?','La capacidad de escuchar permite explorar la educación del deseo.'],
 ['n17','n07','¿Qué virtudes distinguimos?','La distinción de partes orienta la división de las virtudes.']
];
export function proyectar(s,bruto,ev,ma,mod){
 const x=structuredClone(s),raw=structuredClone(bruto);
 const sub=Object.fromEntries(x.tags.unidades.flatMap(u=>u.subunidades.map(t=>[t.id,t])));
 const book=mod.parseBook(x.textRaw),lib=mod.buildLibrary([book],{repo:{libroTagueado:()=>book.id},SUB:sub});
 const altas={sentidos:[],concepto_sentido:[],nucleos:[{id:'n17',unidad_id:'alma_virtudes'}],evidencias:[],nucleo_evidencia:[],manifestaciones:[],relaciones_contextuales:[],subunidad_conceptos:[]};
 const cambios=[];
 const cambiar=(tabla,clave,antes,despues)=>cambios.push({tabla,clave,antes,despues});
 const nodos=xs=>xs.flatMap(n=>[n,...nodos(n.hijos||[])]);
 const concepto=id=>nodos(x.estatico.raices).find(n=>n.id===id);
 const alma=concepto('psuche'),def='Principio de vida y de actividad. En el alma radican las virtudes humanas. La distinción de capacidades permite estudiar cómo se relacionan la razón y el deseo.';
 cambiar('conceptos',{id:'psuche'},{def:alma.def},{def});alma.def=def;
 for(const [orden,[clave_local,etiqueta,definicion,referencia]] of senses.entries()){
  const id=161+orden;
  altas.sentidos.push({id,etiqueta,definicion});
  altas.concepto_sentido.push({concepto_id:'psuche',clave_local,sentido_id:id,orden,referencia,voz:'nuestra',ancla:null,ver_destino:null,en_destino:null});
 }
 const hijos=alma.hijos;delete alma.hijos;
 alma.sentidos=JSON.parse(significar([{id:'psuche'}],{sentidos:altas.sentidos,vinculos:altas.concepto_sentido})[0].sentidos);
 alma.hijos=hijos;
 for(const [id,key,ref] of [['tendencia','horme','Phys. II.1, 192b18–19; EN I.13, 1102b18–21'],['eudaimonia','bien_alma','EN I.8, 1098b14–20']]){
  const sentido=concepto(id).sentidos.find(t=>t.id===key);
  cambiar('concepto_sentido',{concepto_id:id,clave_local:key},{referencia:sentido.ref},{referencia:ref});sentido.ref=ref;
 }
 const tag=(id,...keys)=>{for(const concepto_id of keys){
  ok(concepto(concepto_id),'Concepto ausente '+concepto_id);
  const a=sub[id].conceptos_clave;if(!a.includes(concepto_id)){altas.subunidad_conceptos.push({subunidad_id:id,orden:a.length,concepto_id});a.push(concepto_id)}
 }};
 const par=p=>x.tags.parrafos.find(t=>t.parrafo===p);
 for(const [p,c,sent] of [[46,'psuche'],[49,'psuche'],[47,'theoria','estudio'],[50,'tendencia','horme'],[50,'prohairesis']])
  par(p).conceptos.push({c,n:'presente',...(sent?{s:sent}:{})});
 par(49).conceptos.find(c=>c.c==='arete').s='funcional';
 tag('1098a12-16','ergon_funcion','energeia_actividad','meta_logou');
 tag('1102a18-23','iatrike');tag('1102a23-26','theoria');tag('1102b3-11','dunamis');tag('1102b18-21','tendencia','prohairesis');
 for(const [p,bekker,t] of [
  [27,'1098a12-16','El texto entre corchetes reúne actividad y acciones. Queda abierto si se coordinan, si las acciones explicitan la actividad o si la realizan en casos particulares. Exploramos especialmente la tercera lectura.'],
  [31,'1098b16-20','¿A quién beneficia una acción justa? Además de realizar la excelencia de quien actúa, puede favorecer a otros y ofrecer un ejemplo que invite a la emulación. Hipótesis para estudiar el bien común.'],
  [36,'1099b25-27','¿Qué relación hay entre cierta clase de actividad (ποιά τις) y la clase de ciudadanos que se busca formar (ποιούς τινας)? Pregunta para el estudio de la παιδεία.'],
  [47,'1102a23-26','El político necesita comprender cómo aprenden las personas a actuar bien. ¿Qué necesita conocer quien educa para atender a la vez a la comunidad y a cada persona?'],
  [49,'1102a32-1102b2','De Anima II.4 permite preguntar en qué sentido los vivientes participan de lo eterno y divino. La analogía entre generación natural y educación queda abierta.'],
  [49,'1102b3-11','¿Cómo se reconoce la continuidad de una vida feliz si el ejercicio de la virtud se interrumpe al dormir? La posible huella del carácter en los sueños queda como pregunta.'],
  [50,'1102b18-21','¿Cómo llegamos a desear aquello que la razón reconoce como mejor? Distinguir los impulsos concretos del incontinente de la hipótesis sobre la orientación natural hacia la excelencia.']
 ])par(p).notas.push({voz:'nuestra',bekker,t});
 const usos=altas.manifestaciones,rel=altas.relaciones_contextuales;
 const evs=structuredClone(ev),mas=structuredClone(ma);
 for(const [id,n,indice,clave,det,ancla] of casos){
  const p=lib.passages[id],num=p.gr[0].paragraph,a=extras[id],u=sub[id];
  const gr=mod.passageText(book,p,'gr');
  const cita=a?.ev??(id==='1102a7-12'?'βούλεται γὰρ τοὺς πολίτας ἀγαθοὺς ποιεῖν καὶ τῶν νόμων ὑπηκόους':gr.replace(/\s\[\d+\]/g,'').replace(' 1102b ',' '));
  const previa={'1098a7-8':'ev0005','1098a16-18':'ev0008'}[id];
  const evidencia_id=previa||'ev'+String(50+altas.evidencias.length).padStart(4,'0');
  if(!previa){
   altas.evidencias.push({id:evidencia_id,obra:'EN',libro:1,subunidad_id:id,parrafo_local:num,gr_ancla:cita,es_ancla:null});
   for(const nucleo_id of id==='1099b25-27'?[n,'n04']:[n]){
    const orden=[...ev.vinculos,...altas.nucleo_evidencia].filter(v=>v.nucleo_id===nucleo_id).length;
    altas.nucleo_evidencia.push({nucleo_id,evidencia_id,orden});
   }
  }
  if(!clave)continue;
  tag(id,'psuche');
  const orden=[...ma.manifestaciones,...usos].filter(m=>m.nucleo_id===n).length;
  usos.push({id:'ma00'+(57+usos.length),nucleo_id:n,clave_local:'alma_'+clave,concepto_id:'psuche',sentido_clave:senses[indice-1]?.[0]??null,evidencia_id,ancla:ancla??a.an,expreso:1,papel_local:clave,determinacion:det,funcion_sintactica:null,justificacion_implicito:null,sentido_candidato:null,orden});
  if(a?.es||id==='1102b21-25'){
   const {inicio,fin}=u.es_ancla;
   const es=book.chapters.flatMap(c=>c.paragraphs).find(y=>y.number===num).es;
   const old=es.slice(es.indexOf(inicio),es.indexOf(fin)+fin.length);
   ok(old.startsWith(inicio)&&old.endsWith(fin)&&x.textRaw.split(old).length===2,'Límite castellano '+id);
   let nueva=a?.es;
   if(num===31)nueva=old.slice(0,old.indexOf('Es correcto'))+nueva.replace('el fin','el fin (τέλος)').replace('exteriores','exteriores (τῶν ἐκτός)');
   if(num===36)nueva=nueva.replace('según la virtud','según la virtud (ψυχῆς ἐνέργεια κατ᾽ ἀρετὴν ποιά τις)');
   if(num===49)nueva=nueva.replace('inactividad del alma','inactividad (ἀργία) del alma').replace('imágenes que','imágenes (φαντάσματα) que');
   if(id==='1102b21-25')nueva=old.replace('sin embargo, hemos','sin embargo, quizá (ἴσως) hemos');
   if(id==='1102a18-23')nueva=nueva.replace('conocer en cierto modo lo relativo al alma','conocer en cierto modo lo relativo al alma (εἰδέναι πως τὰ περὶ ψυχῆς)');
   if(old.endsWith('.')&&!nueva.endsWith('.'))nueva+='.';
   x.textRaw=x.textRaw.replace(old,()=>nueva);
   const antes={es_ancla:JSON.stringify(u.es_ancla)};
   u.es_ancla={inicio:nueva.startsWith(inicio)?inicio:nueva.slice(0,48).replace(/ \S*$/,''),fin:nueva.slice(-54)};
   const despues={es_ancla:JSON.stringify(u.es_ancla)};
   if(id==='1102a18-23'){antes.movimientos=JSON.stringify(u.movimientos);u.movimientos.push('conclusion');despues.movimientos=JSON.stringify(u.movimientos)}
   cambiar('subunidades',{id},antes,despues);
  }
 }
 const maId=key=>usos.find(m=>m.nucleo_id==='n17'&&m.clave_local==='alma_'+key).id;
 rel.push({id:'rc0038',nucleo_id:'n17',manifestacion_origen_id:maId('alcance'),manifestacion_destino_id:maId('conocimiento'),tipo_id:'regula_precision',justificacion:'El fin de la investigación delimita hasta dónde debe el político estudiar el alma.',voz:'nuestra',estado:'propuesto',orden:0});
 evs.nucleos.push(...altas.nucleos);evs.evidencias.push(...altas.evidencias);evs.vinculos.push(...altas.nucleo_evidencia);
 mas.manifestaciones.push(...usos);mas.relaciones_contextuales.push(...rel);
 raw.catalogo.nucleos.push(n17);
 for(const [de,a,pregunta,justificacion] of vinculos)raw.catalogo.transiciones.push({de,a,tipo:'precisa',pregunta,justificacion,voz:'nuestra',estado:'propuesto',orientaciones:['praxis']});
 raw.texto=raw.catalogo.texto.sha256=sha(x.textRaw);
 raw.baseEditada=sha({...x,m1:undefined});
 x.m1=documentar(manifestar(raw,mas),evs,x.tags.unidades);
 return {x,raw,altas,cambios};
}
