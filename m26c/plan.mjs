import {sha,exige as ok} from '../m22a/anclas.mjs';
import {proyectar as documentar} from '../m22c/evidencias.repository.mjs';
import {proyectar as manifestar} from '../m23b/manifestaciones.repository.mjs';
import {validarLectura as validarBase,docs} from '../m26b/plan.mjs';
export {docs};
export const PRE='1fc2d6e790d1e026e0e0706d7dec3f1beb3913a517ddc1bdc5b0522621d82c67';
const C='Caminos del argumento',F='Formación humana',T='Felicidad y tiempo';
const s=id=>'subunidad:'+id,h=id=>'horizonte:h_'+id;
const amor=s('1099a7-11'),pugna=s('1099a11-17'),gozo=s('1099a17-21'),lucha=s('1102b14-18'),acuerdo=s('1102b25-28'),escucha=s('1102b28-31');
export const triada='Al ejercitar una posibilidad conforme a la recta razón (ὀρθὸς λόγος), Fedro podría descubrir un bien mayor y una posibilidad de actuar que antes no advertía. Para comprenderla necesitaría nuevas distinciones, palabras y pensamientos. Así podrían enriquecerse juntos el λόγος, al dar razones más precisas y verdaderas, la ἀρετή, como excelencia adquirida, y la ἐνέργεια, al ampliarse el alcance y la calidad de su ejercicio. Queda por investigar cómo se transforma así la δύναμις y cómo se orienta este desarrollo hacia la felicidad y una vida semejante a lo divino.';
export const general='Fedro podría llegar a amar lo que ha aprendido a reconocer como noble. La habituación, la experiencia y el ejercicio de la razón podrían educar su deseo hasta que apetito y razón se orienten hacia un mismo bien. El placer que encuentra al obrar así podría a su vez fortalecer esa disposición. Queda abierto cómo se produce esta transformación y en qué medida se apoya en la naturaleza humana.';
function nueva(id,desde,eje_candidato,titulo_breve,pregunta,entrada,referencias,vinculos,nota={}){
 return {id:'h_'+id,desde,eje_candidato,titulo_breve,pregunta,entrada,referencias,vinculos,...nota};
}
const o='oc.logos.unisono',p='oc.n08.placer',a='oc.formacion.actividad';
export const ed=[
 nueva('pugna_placeres','n16',C,'Dos conflictos, un mismo verbo','¿Existe alguna relación entre la pugna de las cosas placenteras entre sí y la resistencia que ofrece el deseo a la razón?',o,['EN I.8 §33','I.13 §§50–51'],[pugna,lucha,acuerdo,h('consonancia_deseo')],{lectura:'En §33 las cosas placenteras entran en pugna. En §50 algo del alma lucha contra la razón. En ambos aparece μάχεται.',limite:'La coincidencia del verbo invita a comparar los conflictos. Queda por averiguar si tienen el mismo origen.'}),
 nueva('placer_naturaleza','n05',C,'Aprender a disfrutar de lo placentero por naturaleza','¿En qué sentido pueden ser placenteras por naturaleza las acciones según la virtud si necesitamos una formación para encontrar placer en ellas?',p,['EN I.8 §33','I.13 §51','II.1','II.3'],[pugna,gozo,escucha,h('phusis_deseo'),h('placer_consolida')],{destacada:true,lectura:'Compárese el gusto inicial por mirar la lucha con la alegría de relevar al compañero. ¿Qué significa aquí «por naturaleza»?'}),
 nueva('amar_placer','n05',C,'Lo que amamos y lo que nos agrada','¿Qué relación existe entre aquello que alguien ama y aquello que experimenta como placentero?',p,['EN I.5 §10','I.8 §33'],[amor,gozo,h('amar_elegir'),h('placer_naturaleza')],{lectura:'Mirar, vencer, recibir elogios y obrar con justicia pueden producir placer por razones distintas.'}),
 nueva('noble_dolor','n05',C,'El dolor en la acción noble','¿En qué sentido son placenteras por sí mismas las acciones virtuosas cuya realización exige soportar grandes dolores?',a,['EN I.8 §§32–33','III.9, 1117b1–16'],[s('1099a3-7'),gozo,h('excelencia_resultado'),h('olimpia_felicidad')],{destacada:true,lectura:'Fedro perdió y le duele el hombro. Puede alegrarse por haber relevado al compañero. Queda por precisar qué lugar ocupa el fin en esa alegría.'}),
 ...['razon_participacion','consonancia_deseo','phusis_deseo'].map(id=>({id:'h_'+id,previa:true})),
 nueva('educar_apetito','n16',F,'Dominar y educar el apetito','¿Qué diferencia existe entre aprender a dominar un apetito y aprender a desear lo que conviene?',o,['EN I.13 §§50–51','III.12, 1119b13–18','VII'],[lucha,acuerdo,escucha,h('razon_participacion'),h('consonancia_deseo')],{limite:'El hambre puede persistir. La acción aislada deja abierta la pregunta por el carácter.'}),
 nueva('desear_blanco','n16',F,'Aprender a desear el blanco','¿Basta conocer el blanco hacia el cual debemos dirigir nuestra vida o es preciso también aprender a desearlo?',o,['EN I.2 §3','I.7 §27','I.13 §51','III.12, 1119b15–18','VI','X.7–8'],[s('1094a22-24'),s('1098a12-16'),acuerdo,h('escuchar_decidir'),h('hexis_capacidad'),h('ejercicio_adquisicion')],{destacada:true,hipotesis:triada,limite:'La tríada y la función formativa de resolver enigmas pertenecen a nuestra interpretación. No suponemos que todo ejercicio produzca progreso.'}),
 nueva('placer_signo','n07',F,'El placer y el dolor como signos','¿En qué medida el placer y el dolor que acompañan a nuestras acciones permiten conocer las disposiciones que hemos adquirido?', 'oc.formacion.elogio',['EN I.8 §33','I.12 §45','I.13 §52','II.3, 1104b3–5','Retórica I.9, 1367b'],[gozo,s('1101b31-34'),s('1103a7-10'),h('obrar_virtuoso')],{lectura:'Junto a la obra, preguntamos qué alegra al agente y por qué decide actuar. Contrastamos nuestra interpretación en nuevas situaciones.'}),
 nueva('placer_consolida','n07',F,'¿Qué hace el placer en la formación del carácter?','¿Puede el placer de realizar acciones nobles contribuir a la formación y consolidación de la disposición a realizarlas?',a,['EN I.8 §33','I.13 §§51–52','II.3','X.4–5'],[amor,pugna,acuerdo,h('placer_signo'),h('decisiones_disposicion'),h('phusis_deseo')],{destacada:true,hipotesis:general,limite:'Distinguir el placer como signo de una disposición de su posible intervención en la formación de esa disposición.'}),
 nueva('placer_continuidad','n08',T,'Placer y continuidad del ejercicio','¿En qué medida el placer propio de una actividad contribuye a la continuidad de su ejercicio a lo largo de la vida?',a,['EN I.8 §33','I.10 §39','X.4–5'],[s('1099a29-31'),s('1100b15-17'),h('placer_consolida'),h('ergon_tiempo')],{lectura:'¿Qué sostiene el ejercicio cuando sobrevienen la fatiga, la adversidad o la falta de reconocimiento?'})
];
export const altas=ed.filter(q=>!q.previa).length,enlaces=ed.flatMap(q=>q.vinculos||[]).length;
const renombrar=(hs,revertir=false)=>{
 for(const id of ['h_escuchar_decidir','h_escuchar_disentir','h_decisiones_disposicion']){
  const t=hs.find(t=>t.id===id),[de,a]=revertir?['Fedro','Filón']:['Filón','Fedro'];
  ok(t?.lectura?.split(de).length===2&&!t.lectura.includes(a),'Revisar el nombre en '+id);
  t.lectura=t.lectura.replace(de,a);
 }
};
export const rel=a=>a.startsWith('subunidad:')?'SE_APOYA_EN':'REMITE_A';
function agregar(m){
 const hs=m.catalogo.horizontes_abiertos;
 renombrar(hs);
 for(const {vinculos,previa,...q} of ed){
  if(previa){ok(hs.filter(t=>t.id===q.id&&t.estado==='pendiente').length===1,'Falta '+q.id);continue}
  ok(!hs.some(t=>t.id===q.id||t.pregunta===q.pregunta),'Pregunta duplicada '+q.id);
  hs.push({...q,destacada:!!q.destacada,ambito:'disposicion_habituacion',estado:'pendiente',tipo:'investigacion',voz:'nuestra',...(q.hipotesis?{estado_hipotesis:'abierta'}:{})});
  const de='horizonte:'+q.id;
  for(const a of vinculos){
   ok(!m.red.aristas.some(e=>e.de===de&&e.a===a),'Vínculo duplicado '+de+' / '+a);
   const ancla=q.id==='h_pugna_placeres'&&[pugna,lucha].includes(a)?{gr_ancla:'μάχεται',rol:'Paralelo léxico'}:{};
   m.red.aristas.push({de,a,rel:rel(a),props:{voz:'nuestra',estado:'propuesto',...ancla}});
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
 ok(hs.length===103&&hs.every(h=>h.estado==='pendiente')&&new Set(hs.map(h=>h.id)).size===103,'Revisar los 103 interrogantes');
 hs.splice(-altas);m.red.aristas.splice(-enlaces);renombrar(hs,true);
 const limpio=structuredClone(m);agregar(limpio);
 ok(sha(limpio)===sha(x.m1),'Revisar las doce preguntas y sus vínculos');
 const l=validarBase(previo,mod);
 for(const id of [pugna,lucha])ok(l.texto(id.slice(10),'gr').normalize('NFC').split('μάχεται').length===2,'Paralelo de μάχεται en '+id);
 return l;
}
