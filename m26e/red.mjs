// Universo editorial del paseo. Los nombres de los campos también son públicos en Cypher.
export function redFedro(){
 const nodes=new Map(),edges=new Map()
 const n=(key,nombre,griego,familia,x,y,p,tema,ficha)=>{
  nodes.set(key,{key,label:'Concepto',position:{x:x*186,y:y*139},props:{id:key,nombre,griego,familia,parrafo:p,pregunta:'h_'+tema,ficha}})
 }
 n('vegetal','Vegetativo','φυτικόν','Alma',0,0,51,'razon_participacion','Mientras Fedro duerme, sigue nutriéndose. En la distinción de §51 esta función carece de participación en la razón.')
 n('irracional','Irracional','ἄλογον','Alma',1,0,51,'razon_participacion','¿En qué sentido llamamos irracional tanto a lo que nutre como a lo que desea? La posibilidad de escuchar obliga a distinguir.')
 n('alma','Alma','ψυχή','Naturaleza',2,0,47,'instituciones_caracter','Al formar a los ciudadanos, el político necesita conocer algo del alma. ¿Qué debería conocer de Fedro quien lo educa?')
 n('naturaleza','Naturaleza','φύσις','Naturaleza',3,0,26,'ergon_phusis','Aristóteles pregunta si el hombre habría nacido sin función alguna. En Fedro exploramos qué puede empezar por naturaleza y continuar mediante la educación.')
 n('potencia','Capacidad','δύναμις','Formación',4,0,32,'hexis_capacidad','Fedro aprendió a organizar turnos. Ahora puede revisar una distribución que él mismo propuso. ¿Qué nueva capacidad ha adquirido? Leemos §32 a la luz de De anima II.5.')
 n('placer','Placer','ἡδονή','Formación',0,1,33,'placer_naturaleza','A Fedro le duele el hombro y lo alegra haber relevado al compañero. Conviene precisar qué le produce placer.')
 n('deseo','Deseo','ὀρεκτικόν','Alma',1,1,51,'consonancia_deseo','Aquí miramos la parte desiderativa. Puede resistir a la razón, acatarla o concordar con ella. ¿Qué desea Fedro cuando deja el pan?')
 n('razon','Razón','λόγον ἔχον','Alma',2,1,26,'escuchar_decidir','Lo que tiene razón puede poseerla y pensar o estar dispuesto a obedecerla. El muchacho que escucha podrá un día ofrecer razones al maestro.')
 n('verdad','Verdad','ἀλήθεια','Razón',3,1,13,'verdad_desocultar','Fedro recuerda la piedra y también su miedo. Explorar lo que seguía oculto es nuestra manera de volver sobre el examen de lo propio.')
 n('recta','Recta razón','ὀρθὸς λόγος','Razón',2,2,51,'verdad','¿Cómo determinar lo que conviene hacer en estas circunstancias? Anticipación de II.2 y VI. La expresión «recta razón» no aparece en §51.')
 n('decidir','Decisión','προαίρεσις','Acción',1,2,50,'decidir_por_si','Aun cuando decidimos mover un miembro, puede desviarse. ¿Qué separa la decisión de Fedro de su realización?')
 n('ejercicio','Actividad','ἐνέργεια','Acción',3,2,32,'ejercicio_adquisicion','Tener una disposición y ejercerla son cosas distintas. El que duerme puede conservar su virtud. Volvamos a la palestra al despertar.')
 n('disposicion','Disposición','ἕξις','Formación',4,2,32,'decisiones_disposicion','Algo permanece cuando termina el ejercicio. ¿En qué se apoya la posibilidad de volver a actuar de modo semejante mañana?')
 n('caracter','Carácter','ἦθος','Formación',0,2,52,'habito_caracter','Llamamos a alguien apacible o templado al hablar de su carácter. ¿Qué revela una sola acción de Fedro acerca de su modo de ser?')
 n('elogio','Elogio','ἔπαινος','Acción',0,3,45,'medida_elogio','Recordá las palabras del maestro. ¿Reconocen una obra o atribuyen ya una virtud al muchacho?')
 n('obra','Obra','ἔργον','Acción',1,3,45,'obras_signos','Fedro volvió a la lucha. En §45 miramos la obra visible. En §25 el mismo término invita a investigar la función propia del hombre.')
 n('virtud','Virtud','ἀρετή','Acción',2,3,52,'elogio_excelencia','Las disposiciones dignas de elogio se llaman virtudes. Preguntamos por la excelencia que permite realizar bien una actividad.')
 n('felicidad','Felicidad','εὐδαιμονία','Horizonte',3,3,27,'habituacion_felicidad','La consideración de una vida entera impide decidir por una sola victoria si Fedro es feliz. ¿Qué continuidad buscamos en sus actividades?')
 n('divino','Lo divino','τὸ θεῖον','Horizonte',4,3,45,'actividad_divina','El principio y la causa de los bienes se consideran dignos de honor y divinos. La alegría de Fedro al acompañar al muchacho es solo un indicio que proponemos investigar.')
 const T='Texto',I='Interpretación',H='Hipótesis'
 function e(from,to,type,nombre,estado,ref,tema,ficha,curva=0){
  const key=from+'_'+to
  if(edges.has(key)||!nodes.has(from)||!nodes.has(to))throw Error('Revisar '+key)
  edges.set(key,{key,from,to,type,curva,props:{id:key,tipo:type,nombre,estado,referencia:ref,pregunta:'h_'+tema,ficha}})
 }
 e('naturaleza','alma','ORIENTA','Una pregunta por la vida humana',I,'§§26–27','ergon_phusis','Al buscar lo propio del hombre, la pregunta por su naturaleza conduce al examen de las actividades del alma.')
 e('alma','irracional','DISTINGUE','Lo que carece de razón',T,'§§48–51','razon_participacion','En el examen del alma se distingue lo irracional. La distinción deja abierta la cuestión de la separación de las partes.')
 e('irracional','vegetal','DISTINGUE','Nutrirse sin escuchar razones',T,'§51','razon_participacion','Lo vegetativo es una de las dos dimensiones de lo irracional. No participa en absoluto de la razón.')
 e('irracional','deseo','DISTINGUE','Desear y poder escuchar',T,'§51','phusis_deseo','Lo desiderativo pertenece aquí a lo irracional y sin embargo participa de la razón en cierto modo.')
 e('alma','razon','DISTINGUE','Dos maneras de tener razón',T,'§§26 y 51','razon_participacion','La distinción vuelve a aparecer al final del libro. Aristóteles considera en qué sentido se puede incluir a quien escucha.')
 e('razon','deseo','PERSUADE','La razón puede persuadir',T,'§51','educar_apetito','La amonestación y la exhortación muestran que algo en nosotros puede atender a razones.')
 e('deseo','razon','ESCUCHA','Del acatamiento a la concordancia',T,'§51','consonancia_deseo','En el continente el deseo acata el mando. En el templado y el valiente concuerda al unísono con la razón.')
 e('naturaleza','potencia','POSIBILITA','Una receptividad inicial',H,'§§26 y 51 · II.1','phusis_deseo','La formación de Fedro podría apoyarse en una capacidad natural para escuchar. Falta precisar qué aporta la habituación.')
 e('potencia','ejercicio','SE_ACTUALIZA','De poder a ejercer',I,'§§26 y 32 · De anima II.5','posible_actividad','Al relevar al compañero, Fedro pone en ejercicio una posibilidad. Todavía podemos preguntar por la calidad de lo que hizo.',-25)
 e('ejercicio','disposicion','FORMA','El ejercicio puede formar una disposición',I,'§32 · II.1 y II.4','ejercicio_adquisicion','Guiado al principio por el maestro, Fedro realiza acciones semejantes a las de quien posee la virtud. Importa cómo las realiza.')
 e('disposicion','ejercicio','FACILITA','La disposición facilita el ejercicio',I,'§§32 y 52 · De anima II.5','hexis_capacidad','Quien duerme conserva la disposición. Al despertar puede ejercerla con una facilidad que quizá le faltaba cuando aprendía.')
 e('disposicion','virtud','SE_CALIFICA','Disposiciones dignas de elogio',T,'§52','elogio_excelencia','La calificación es decisiva. Solo las disposiciones dignas de elogio reciben aquí el nombre de virtudes.',64)
 e('virtud','ejercicio','PERFECCIONA','Hacer bien lo que nos es propio',T,'§§27 y 45','ergon_excelencia','La virtud propia permite cumplir bien la función. El ejemplo del citarista invita a preguntar qué significa esto para el hombre.')
 e('ejercicio','felicidad','CONSTITUYE','Actividad según la virtud',T,'§§27 y 32','virtud_medio_ejercicio','La caracterización del bien humano exige actividad del alma según virtud completa en una vida entera. No basta una actividad cualquiera.')
 e('felicidad','divino','APUNTA_A','Un horizonte de semejanza',H,'§§36 y 45 · X.7–8','actividad_divina','En el entusiasmo de Fedro sugerimos un anticipo. Queda por investigar la relación entre la vida feliz y la actividad divina.')
 e('ejercicio','placer','AGRADA','El gozo de relevar al compañero',T,'§33','noble_dolor','Las acciones según la virtud son placenteras por sí mismas para quienes aman lo noble. El caso de Fedro permite preguntar por el dolor que las acompaña.',99)
 e('placer','deseo','EDUCA','Aprender a querer volver a hacerlo',H,'§33 · II.3','placer_consolida','La alegría por el descanso del compañero podría orientar lo que Fedro desee hacer cuando llegue el siguiente turno.')
 e('deseo','decidir','INTERVIENE','Desear lo que se reconoce como bueno',I,'§§8 y 51 · VI.2','decision_deseo','El deseo interviene en la decisión. Al dejar el pan, Fedro podría perseguir la aprobación del maestro o el bien del compañero.')
 e('razon','recta','EXAMINA','¿Qué hace recto al juicio?',I,'§51 · II.2 y VI.1','eficacia_nobleza','Fedro puede defender con habilidad su regla de turnos. Debe examinar si conviene mantenerla ante una lesión.')
 e('recta','decidir','GUIA','Orientar la decisión',I,'§§50–51 · VI.2','verdad','Una decisión excelente exige razón verdadera y deseo recto. Distingamos dar razones de dar buenas razones.')
 e('decidir','ejercicio','ORIENTA','La decisión busca realizarse',I,'§50','desear_decidir_obrar','Entre decidir y obrar cabe resistencia. El ejemplo del miembro paralizado permite pensar ese posible desvío.',-98)
 e('ejercicio','verdad','DESCUBRE','Lo que la práctica deja ver',H,'§§13 y 32','verdad_desocultar','Al guardar el pan, Fedro descubre la distribución desigual del trabajo. ¿Qué le permitía advertir su propia intervención?')
 e('verdad','razon','INTERPELA','Revisar la propia explicación',I,'§13','razones_propias','El amor a la verdad invita a examinar incluso lo propio. Fedro vuelve sobre el temor que había callado al explicar su retroceso.')
 e('razon','potencia','ABRE','Comprender abre nuevas posibilidades',H,'§§26 y 51','logos_bienes','Distinguir el reparto del pan del reparto del trabajo permite imaginar una nueva tarea compartida.',-28)
 e('ejercicio','obra','SE_MANIFIESTA','Lo que otros pueden ver',I,'§§1 y 45','ergon_obra','En la palestra otros ven volver a Fedro. La distinción entre actividad y producto separado requiere atención al contexto.',55)
 e('obra','elogio','SUSCITA','La obra suscita una pregunta',I,'§45 · Retórica I.9','elogio_encomio','La obra da pie a preguntar por la virtud. Distingamos el encomio de la obra del elogio de la disposición.')
 e('elogio','razon','INVITA','Otra generación aprende a escuchar',H,'§§45 y 51','escuchar_decidir','Fedro, antes discípulo, puede dirigir ahora la atención de otro a las razones para actuar. Al cerrar la vuelta cambia quien escucha.',-60)
 e('elogio','caracter','INFLUYE','¿Qué se aprende a valorar?',H,'§§45 y 52','medida_elogio','Elogiar a destiempo podría enseñar a buscar el aplauso. ¿Qué efecto tendrá reconocer el esfuerzo sin anticipar un juicio sobre el carácter?')
 e('caracter','decidir','ORIENTA','Una decisión con historia',I,'§52 · II.4','obrar_virtuoso','La manera habitual de responder puede pesar en la decisión de hoy. Queda por discernir qué ha arraigado en Fedro.')
 e('caracter','placer','SE_REVELA','Lo que nos alegra como signo',I,'§§33 y 52 · II.3','placer_signo','La alegría por el alivio del compañero da una pista sobre el carácter. Hay que averiguar qué alegró al agente.')
 const guias=[
 ['De la naturaleza a la excelencia','¿Cómo se desarrollan nuestras capacidades naturales?','naturaleza potencia ejercicio disposicion virtud'],
 ['La educación del deseo','¿Cómo llega el deseo a concordar con la razón?','placer deseo razon recta decidir'],
 ['De la actividad a la disposición','¿Cómo adquirimos aquello que luego ejercemos?','ejercicio disposicion virtud ejercicio obra'],
 ['De obedecer a decidir','¿Cómo aprendemos a dar razón de nuestras decisiones?','elogio razon deseo decidir ejercicio verdad'],
 ['Hacia lo divino','¿Hasta dónde puede desarrollarse la excelencia humana?','virtud ejercicio felicidad divino'],
 ['Formación','¿Qué diferencia el ejercicio que forma del ejercicio de lo adquirido?','ejercicio disposicion ejercicio'],
 ['Educación del deseo','¿Cómo vuelve a la actividad el gozo que nació de ella?','ejercicio placer deseo decidir ejercicio'],
 ['Investigación','¿Qué podemos hacer después de comprender algo nuevo?','ejercicio verdad razon potencia ejercicio'],
 ['Educación intergeneracional','Fedro pasa a ser maestro. Al volver a la escucha, ¿quién escucha ahora?','razon deseo decidir ejercicio obra elogio razon']
 ].map(([nombre,pregunta,linea],i)=>{
   const pasos=linea.split(' '),tramos=pasos.slice(1).map((k,j)=>pasos[j]+'_'+k)
   if(tramos.some(k=>!edges.has(k))||(i>=5&&pasos.at(-1)!==pasos[0]))throw Error(nombre)
   return {nombre,pregunta,pasos,tramos}
 })
 return {nodes,edges,guias,schema:{labels:['Concepto'],relations:[...new Set([...edges.values()].map(e=>e.type))]}}
}
export const consultasFedro=[
 ['Las dos direcciones de la formación',"MATCH (a)-[r]->(b)-[s]->(a) WHERE a.id = 'ejercicio' RETURN a.nombre, r.nombre, b.nombre, s.nombre"],
 ['Los vecinos del deseo',"MATCH (a)-[r]->(b) WHERE a.id = 'deseo' RETURN a.nombre, r.tipo, b.nombre"],
 ['Hipótesis abiertas',"MATCH (a)-[r]->(b) WHERE r.estado = 'Hipótesis' RETURN a.nombre, r.nombre, b.nombre"],
 ['Los 19 conceptos',"MATCH (n:Concepto) RETURN n.id, n.nombre, n.griego LIMIT 19"],
 ['Un ciclo de investigación',"MATCH (a)-[:DESCUBRE]->(b)-[r]->(c)-[s]->(d)-[t]->(a) RETURN a.nombre, b.nombre, c.nombre, d.nombre"]
]
