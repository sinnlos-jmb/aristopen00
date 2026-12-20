// EN I.7 §27 · Decisiones editoriales del 19 de diciembre.
// Los dos sentidos se registran en el léxico. Su uso en este pasaje queda abierto.
const base='concepto:estatico:teleios';
const sentido=id=>'sentido:estatico:teleios:'+id;
const horizonte='horizonte:h_actividad_divina';
const duracion='enigma:duracion.bondad';
const clave='enigma:vida.actividad.divina';
const sentidos=[
 {id:'excelencia',label:'plenitud de la excelencia propia',
  def:'Aquello a lo que nada falta respecto de la excelencia que le es propia.',
  ref:'Metafísica Δ.16, 1021b12–1022a3',voz:'nuestra'},
 {id:'cumplimiento',label:'cumplimiento del fin propio',
  def:'Aquello que ha alcanzado su fin, cuando ese fin es bueno.',
  ref:'Metafísica Δ.16, 1021b12–1022a3',voz:'nuestra'}
];
const pregunta='¿Es necesaria una vida entera para que el alma llegue a realizar, siquiera durante un breve tiempo, aquello que lo divino realiza eternamente?';
const enigma={
 id:'vida.actividad.divina',tipo:'enigma_abierto',estado:'abierto',voz:'nuestra',
 titulo:'La vida entera y la actividad divina',pregunta,
 texto:pregunta+' En I.7 un breve tiempo es insuficiente para llamar feliz a alguien. En Λ.7 se compara la actividad divina con la mejor que alcanzamos por breve tiempo.',
 eje_candidato:'Felicidad y tiempo',estado_eje:'en construcción',
 referencias:['EN I.7, 1098a16–20','EN I.10, 1101a13–21','EN X.7, 1177b24–1178a8','Metafísica Λ.7, 1072b3–16'],
 nota_editorial:'Explorar la tensión entre la contemplación y la realización práctica en la pólis. Retomar más adelante a Ackrill y Kraut, sin asignar una respuesta a cada autor.',
 limite:'Conservar la extensión temporal de la vida entera. La plenitud en el ejercicio de la función humana es una hipótesis de lectura. Queda abierta su relación con lo divino.'
};
export function registrarTeleios(raices){
 const encontrados=[];
 function recorrer(ramas){for(const c of ramas){if(c.id==='teleios')encontrados.push(c);recorrer(c.hijos||[])}}
 recorrer(raices);
 if(encontrados.length!==1)throw Error('No se pudo identificar la entrada estática de τέλειος.');
 const actuales=encontrados[0].sentidos;
 for(const s of sentidos){
  const previo=actuales.find(v=>v.id===s.id);
  if(previo&&previo.def!==s.def)throw Error('Revisá el sentido existente de teleios#'+s.id);
  if(!previo)actuales.push({...s});
 }
}
export function proyectarTeleios(X){
 const c=X[base];
 for(const s of sentidos){
  const k=sentido(s.id);
  if(X[k])continue;
  X[k]={kind:'Sentido',title:s.label,desc:s.def+'\n\n'+s.ref,meta:c.title,links:[],base,mode:0,tags:[],ref:s.ref};
  c.links.push({k,v:'Sentido'});c.senses++;
 }
}
export function vincularTeleios({graph,node,link}){
 if(!graph.nodes.has(horizonte))throw Error('Falta el horizonte de la actividad divina.');
 const unir=(a,b,t,rol)=>link(a,b,t,{rol,voz:'nuestra',alcance:'interpretativo'});
 node(clave,'Interrogante',{...enigma,referencias:[...enigma.referencias]});
 // n14 ya abre este horizonte en el catálogo original.
 for(const k of ['nucleo:n04','nucleo:n09',duracion])
  unir(k,horizonte,'ABRE_PREGUNTA','actividad humana y divina');
 unir(horizonte,clave,'ABRE_PREGUNTA','enigma abierto');
 unir(duracion,clave,'ABRE_PREGUNTA','vida entera y actividad divina');
 for(const p of ['eudaimonia_def','arete_nexo'])unir(clave,'pilares:'+p,'USA_PILAR','horizonte de lectura');
 for(const [id,rol] of [['phusis','punto de partida'],['theion','horizonte'],['ergon_funcion','función propia']])
  unir(clave,'concepto:estatico:'+id,'REMITE_A_CONCEPTO',rol);
 for(const [k,rol] of [['sentido:estatico:bios:completa','vida entera'],[sentido('integro'),'extensión temporal'],[sentido('excelencia'),'excelencia propia'],[sentido('cumplimiento'),'fin realizado']])
  unir(clave,k,'REMITE_A',rol);
 unir(sentido('excelencia'),'concepto:estatico:ergon_funcion','REMITE_A_CONCEPTO','ejercicio excelente');
 unir(sentido('cumplimiento'),'concepto:estatico:telos','REMITE_A_CONCEPTO','fin propio');
 unir(clave,'subunidad:1098a18-20','SE_APOYA_EN','punto de partida');
}
export function preguntaDeFondo(graph){
 return graph.nodes.get(clave)?.props.pregunta;
}
