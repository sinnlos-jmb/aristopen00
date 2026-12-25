// M2.6c · Cierre libro uno · El caso de Fedro es una ficción pedagógica.
export function cierreUno(el,data,volver,esc,herramientas){
 const pasos=[
 ['¿Qué vimos hacer al niño?',45,
 'Un muchacho más fuerte derribó ayer a Fedro. Hoy, al verlo acercarse, Fedro da un paso atrás. Otro niño, que ya ha luchado dos veces, se adelanta para ocupar su lugar. Su maestro lo llama. «Es tu turno. Vuelve y deja descansar a tu compañero». Fedro vuelve a la arena y lucha hasta que el maestro da por terminado el ejercicio.',
 ['«Fedro, ya eres valiente».','«Has vuelto a luchar y has dado descanso a tu compañero».','«Has hecho bien en escucharme».'],
 ['Atribuís a Fedro una virtud. ¿Sabemos si volvió por lo noble de la acción, por vergüenza ante los demás o por temor a desagradar al maestro? ¿Qué habría que observar en otras ocasiones?',
 'Señalás lo que hizo y el bien que de ello resultó para otro. ¿Sabemos ya si Fedro volvió para que su compañero pudiera descansar? El efecto de su acción nos invita a preguntar por su motivo.',
 'Reconocés su disposición a escuchar en esta ocasión. ¿A qué prestó atención Fedro? Pudo oír que era su turno. Pudo advertir, además, el cansancio de su compañero. ¿Qué aprendería en cada caso?'],
 'En §45 el elogio (ἔπαινος) corresponde a la virtud y el encomio (ἐγκώμιον) a las obras. Aquí ἔργον es «obra». En §25 es «función propia». Con «nos dispone a hacer lo noble» (πρακτικοὶ τῶν καλῶν) expresamos lo que la virtud nos permite hacer. En la Retórica, σημεῖον es «signo» y ἕξις, «disposición». Una frase de reconocimiento puede señalar una obra sin constituir por sí sola un encomio.'],
 ['¿Qué queda cuando nadie actúa?',32],
 ['¿Qué ocurre con el deseo?',51],
 ['¿Qué significa decidir por sí mismo?',52,
 'Fedro, ya adulto, vuelve a la palestra. El maestro dice ante los jóvenes que el más valiente es siempre el que nunca retrocede. Fedro recuerda una ocasión en que dio un paso atrás para evitar que su compañero cayera sobre una piedra. «Maestro, ¿también entonces debí mantenerme firme?». ¿Qué te gustaría saber acerca de su intervención?',
 ['Si esperaba lucirse ante los jóvenes','Si quiso examinar con su maestro qué es el coraje'],
 ['Una objeción acertada también puede buscar el aplauso. ¿Cómo reconocería Fedro en sí mismo ese deseo?','El amor a la verdad podría moverlo a disentir. ¿Estaría igualmente dispuesto a dejarse corregir por su maestro?'],
 'En §52, ἦθος es «carácter». Distinguimos ἔθος, «hábito» (§9), de ἐθισμός, «habituación» (§29). En §50 traducimos el verbo de la familia de προαίρεσις por «decidimos». En §13 el dual ἀμφοῖν φίλοιν se conserva en «aunque ambos nos sean queridos».']]
 const nodos={
 obra:['Obra · ἔργον',45,'Vimos a Fedro volver a la arena. ¿Qué revela su obra acerca de su carácter?','elogio ejercicio decidir'],
 elogio:['Elogio · ἔπαινος',44,'¿Qué referencia emplea quien elogia? ¿Qué aprenderá Fedro a valorar?','obra virtud deseo verdad'],
 decidir:['Decisión · προαίρεσις',50,'Una decisión puede encontrar resistencia. ¿Qué media entre decidir y obrar?','deseo ejercicio virtud'],
 ejercicio:['Actividad · ἐνέργεια',32,'Al guardar la parte del compañero, Fedro advierte quién recoge siempre los objetos. El ejercicio puede descubrir un bien mayor. ¿Qué razones exige verlo?','obra disposicion virtud razon felicidad'],
 disposicion:['Disposición · ἕξις',32,'¿Qué conserva el maestro al dormir? Una disposición adquirida puede hacer posible el ejercicio excelente. Que el ejercicio vuelva a consolidarla es una hipótesis nuestra.','ejercicio virtud decidir'],
 virtud:['Virtud · ἀρετή',52,'La virtud es excelencia. ¿Qué le permite a Fedro pasar del cuidado de su apetito a la justicia en el reparto de las tareas?','ejercicio razon alma felicidad'],
 alma:['Alma · ψυχή',47,'La formación humana lleva al político a estudiar el alma.','naturaleza irracional razon virtud'],
 irracional:['Lo irracional · ἄλογον',51,'La distinción es funcional. Lo vegetativo y lo desiderativo participan de manera distinta.','alma vegetal deseo'],
 vegetal:['Lo vegetativo',51,'No participa de la razón.','irracional naturaleza'],
 deseo:['Lo desiderativo · ὀρεκτικόν',51,'Dentro de lo irracional, lo desiderativo puede escuchar a la razón y concordar con ella.','irracional razon decidir'],
 razon:['Lo que tiene λόγος',26,'Una parte posee razón y piensa. Otra puede escucharla. ¿Cómo enriquece Fedro su juicio al distinguir la distribución del pan de la del trabajo?','alma deseo recta virtud ejercicio verdad'],
 recta:['Recta razón · ὀρθὸς λόγος',51,'Pregunta nuestra para más adelante. ¿Cómo se aprende a concordar con la recta razón? La expresión no aparece aquí.','razon virtud'],
 naturaleza:['Naturaleza · φύσις',36,'Hipótesis nuestra. ¿Qué receptividad natural presupone la educación del deseo?','alma deseo divino'],
 felicidad:['Felicidad · εὐδαιμονία',27,'El argumento de la función conduce al ejercicio excelente en una vida entera.','ejercicio virtud divino'],
 verdad:['Honrar la verdad · ἀλήθεια',13,'Aristóteles habla de amigos. Trasladamos la pregunta a la palestra. ¿Puede Fedro honrar al maestro disintiendo de él?','razon elogio decidir'],
 divino:['Lo divino · τὸ θεῖον',45,'El principio y la causa de los bienes se consideran dignos de honor y divinos. ¿Cómo ilumina esto la vida humana?','felicidad naturaleza']}
 const fuente=p=>{const t=data.check.paragraphs.get(p);return '<details><summary>Leer EN I.'+t.chapter+' · §'+p+'</summary><div class="lectura26b"><p lang="es">'+esc(t.es)+'</p><p lang="grc">'+esc(t.gr)+'</p></div></details>'}
 const h=id=>data.pilot.horizontes_abiertos.find(t=>t.id===id)?.pregunta
 let i=-1,camino=['obra'],respuestas={}
 const vistos=new Set()
 const btn=(k,t)=>'<button type="button" class="btn" data-cierre="'+k+'">'+esc(t)+'</button>'
 function grafo(){
 const k=camino.at(-1),[nombre,p,t,vecinos]=nodos[k]
 return '<small>'+camino.map(v=>esc(nodos[v][0])).join(' → ')+'</small><h3>'+nombre+'</h3>'+t+fuente(p)+'<div class="ramas">'+vecinos.split(' ').map(v=>btn('ir-'+v,'↳ '+nodos[v][0])).join('')+'</div>'+(camino.length>1?btn('atras','← Volver un nodo')+btn('raiz','Reiniciar grafo'):'')
 }
 const preguntas=()=>['h_escuchar_decidir','h_escuchar_disentir'].map(id=>h(id)).filter(Boolean).map(t=>'<p>★ '+esc(t)+'</p>').join('')
 const intro=()=>`
 <section><small>Una escena imaginada en la palestra griega</small>
 <h2>El problema</h2>
 <p>A Fedro (Φαῖδρος) le gusta ver luchar a los mayores. Imita sus movimientos en la arena. Pero en las mañanas frías le cuesta dejar el manto. Cuando tiene hambre, procura abreviar el ejercicio para ir a comer. Y cuando la lucha se vuelve áspera, suele ceder su turno a otro.</p>
 <p>Su maestro le pide que vuelva. Fedro le hace caso, aunque todavía no sabe juzgar por sí mismo cuándo conviene insistir y cuándo sería mejor detenerse.</p>
 <p><strong>¿Cómo aprende a decidir por sí mismo quien comienza obedeciendo a otro?</strong></p></section>
 <aside><h2>Nuestra primera respuesta</h2>
 <p>Al volver a la arena, Fedro puede empezar a reparar en algo que hasta entonces apenas advertía. Cada vez que se aparta, otro tiene que luchar en su lugar. Con la práctica podría llegar a importarle el cansancio del compañero tanto como el suyo.</p>
 <p>Imitar y seguir indicaciones le dan ocasiones de actuar. Si su deseo es por naturaleza receptivo a la razón, quizá esas mismas acciones lo ayuden a adquirir una disposición para reconocer lo noble y decidir hacerlo por ello mismo.</p>
 <p>Pero también podría hacerse muy hábil en complacer al maestro. <strong>¿Qué está aprendiendo a amar Fedro?</strong> ¿Y si un día tuviera buenas razones para disentir de quien le enseñó a escuchar?</p></aside>
 <details><summary>¿Cómo se aprende a obrar bien? · Una anticipación del Libro II</summary>
 <p>En II.1, 1103a26–b2, Aristóteles explica que llegamos a ser justos realizando acciones justas. La misma clase de acción que sirve para aprender puede luego ser ejercicio de lo aprendido.</p>
 <p>En II.4, 1105a28–b9, importa también cómo actúa quien ya posee la virtud. Ha de saber lo que hace, decidir hacerlo por ello mismo y obrar desde una disposición firme. ¿Qué cambia entre la primera vez que Fedro vuelve a la arena y el día en que sabe dar razones de lo que hace?</p></details>
 <details><summary>Lo voluntario y la decisión · Una anticipación del Libro III</summary>
 <p>Fedro puede volver de buen grado. En EN III.2, 1111b7–9, Aristóteles incluye a los niños en lo voluntario (ἑκούσιον) y distingue de ello la decisión (προαίρεσις). Que el niño obedezca de buen grado deja abierta la pregunta por el desarrollo de su capacidad de decidir.</p>
 <p>En III.12, 1119b13–18, compara al niño que vive según la indicación del pedagogo con la parte apetitiva que sigue a la razón. El maestro de la palestra pertenece a nuestro ejemplo. La comparación nos invita a volver a §51.</p>${fuente(51)}</details>
 <details><summary>Templanza, resistencia y coraje · Nuestra conjetura</summary>
 <p>El hambre despierta el deseo de comer. Para la templanza (σωφροσύνη) importa qué se desea, cuánto y cuándo. Soportar el frío o la fatiga plantea la cuestión de la resistencia. Cuando Fedro teme otra caída, se abre una pregunta por el coraje (ἀνδρεία) y por aquello que merece afrontarse.</p>
 <p>¿Podría el hábito de evitar toda incomodidad dificultarle luego hacer frente a lo que teme? Una lucha de práctica apenas permite plantear el problema. El caso principal que examina Aristóteles es el peligro de muerte en la guerra. Véase EN III.6–7 y III.10–12.</p></details>`
 function balance(){
  const frase=data.check.paragraphs.get(45).es.match(/El elogio \(ἔπαινος\).*?\(ψυχικῶν\)\./su)?.[0]
  return `<section><h3>La obra y la virtud · EN I.12 §45</h3>
  ${frase?'<blockquote>'+esc(frase)+'</blockquote>':''}
  <p>Vimos a Fedro volver y a su compañero descansar. Podemos reconocer el valor de lo que hizo. Aún nos queda averiguar qué lo movió y cómo obrará en otras circunstancias.</p>
  <p>En la <i>Retórica</i> I.9, 1367b, leemos «Las obras son signos de la disposición» (<span lang="grc">τὰ δ᾽ ἔργα σημεῖα τῆς ἕξεώς ἐστιν</span>). Traducción provisional nuestra. ¿Qué más querrías saber antes de llamar valiente a Fedro?</p>
  <div class="esquema"><strong>«Vuelve y deja descansar a tu compañero»</strong><div>↓</div>
  <b>Fedro vuelve a la lucha</b><div>¿Qué reconocemos?</div>
  <div class="opciones"><div>El carácter<br><b>«Ya eres valiente»</b></div><div>La obra<br><b>«Has vuelto»</b></div><div>La obediencia<br><b>«Me has escuchado»</b></div></div>
  <div>↓</div><strong>¿Qué permanece cuando deja de actuar? · §32</strong></div>
  <details><summary>¿Cuánto elogiar? · Analogía nuestra con la μεσότης</summary>
  <p>Si el maestro calla, Fedro podría creer que su esfuerzo pasó inadvertido. Si lo proclama valiente, podría llevarlo a temer más la pérdida de ese título que el daño de una lucha imprudente.</p>
  <p>Por analogía con el término medio entre exceso y defecto, preguntamos a quién conviene elogiar, por qué, cuándo, cómo y en qué medida. Imaginemos otra intervención del maestro. «Fedro, ¿viste cómo respiraba tu compañero cuando volviste?». ¿Hacia dónde dirige ahora la atención del niño?</p></details></section>`
 }
 function cierre(){
  return `<aside><h2>¿Puede el discípulo honrar al maestro disintiendo de él?</h2>
  <p>En §13, al examinar las ideas de sus amigos, Aristóteles considera un deber sagrado honrar más la verdad, «aunque ambos nos sean queridos» (ἀμφοῖν φίλοιν).</p>${fuente(13)}
  <p><strong>Hipótesis nuestra.</strong> Quizá Fedro honre a su maestro al someter a examen, junto con él, aquello que aprendió en la palestra. La atención que de niño prestaba a sus palabras se dirige ahora también a las razones que podrían hacerlas verdaderas o falsas.</p>
  <p>¿Y si buscar todavía el juicio de alguien prudente fuera compatible con decidir por uno mismo? Compará §§10 y 51.</p>${fuente(10)+fuente(51)}
  <h3>Formación humana · Dos interrogantes abiertos</h3>${preguntas()}
  <details><summary>Otras preguntas del recorrido</summary>${['h_medida_elogio','h_obrar_virtuoso','h_hexis_capacidad'].map(h).filter(Boolean).map(t=>'<p>'+esc(t)+'</p>').join('')}</details></aside>`
 }
 const escenas=[
  {id:'sueno',titulo:'Fedro duerme',texto:`<p>Al terminar los ejercicios, Fedro vuelve a su casa. Come, conversa con su padre y, vencido por el cansancio, se duerme.</p>
  <p>También duerme su maestro. Imaginemos que, tras muchos años de ejercicio, es un hombre templado, justo y valiente. Fedro apenas comienza a adquirir esas virtudes.</p>
  <p>Ahora ninguno de los dos afronta un peligro, modera su apetito ante una comida abundante ni interviene en una disputa para resolverla con justicia.</p>`,
  pregunta:'¿Qué conserva el maestro mientras duerme que Fedro todavía está adquiriendo?',
  opciones:[
   ['La capacidad de llegar a ser virtuoso','Fedro también podría tener esa capacidad. Si ambos están naturalmente capacitados para adquirir la virtud, ¿qué ha adquirido ya el maestro mediante tantos años de ejercicio?'],
   ['Una disposición adquirida para obrar virtuosamente','El maestro conserva su valentía mientras duerme. Cuando despierte y las circunstancias lo requieran, podrá ejercerla. ¿Qué significa, entonces, poseer una virtud?'],
   ['La actividad mediante la cual se hizo virtuoso','Los ejercicios que realizó durante su formación han terminado. ¿Cómo puede una actividad que cesa dejar en quien la realiza una disposición que perdura?']
  ]},
  {id:'olimpia',titulo:'Fedro en Olimpia',texto:`<p>Pasan los años. Fedro acompaña a su maestro a Olimpia. Entre los jóvenes que se preparan para competir hay uno cuya fuerza y destreza todos admiran. Una lesión le impide presentarse. Otro, a quien los espectadores apenas habían prestado atención, lucha y vence.</p>
  <p>Fedro pregunta a su maestro por qué la corona corresponde al segundo si acaso el primero era mejor luchador.</p>`,
  pregunta:'¿Qué nos permite comprender el ejemplo de Olimpia?',
  opciones:[
   ['Poseer una excelencia y ejercerla son cosas diferentes','El luchador lesionado pudo conservar su destreza. ¿Habría bastado esa destreza para obtener la corona sin entrar en la arena?'],
   ['Basta participar para alcanzar el bien que buscamos','También compitieron quienes perdieron. Fijate en la precisión de Aristóteles. ¿Por qué dice «algunos»?'],
   ['El resultado permite conocer la excelencia de quien actúa','Dos luchadores pueden enfrentarse con gran destreza. Solo uno vence. ¿Qué permite juzgar la victoria sobre el modo de actuar de cada uno?']
  ]}
 ]
 escenas.push(
  {id:'pan',titulo:'El último trozo de pan',texto:`<p>Después de una larga mañana de ejercicios, Fedro y sus compañeros comen a la sombra del pórtico de la palestra. Fedro ya ha comido su parte, pero aún tiene hambre. En la cesta queda un trozo de pan.</p>
  <p>Un muchacho sigue recogiendo los objetos que usaron durante los ejercicios. Es el único que todavía no ha comido. Fedro extiende la mano hacia la cesta, se detiene y mira a su compañero. El maestro se ha ido.</p>`,
  pregunta:'¿Qué imaginás que ocurre en el alma de Fedro?',
  opciones:[
   ['«Sé que debería dejárselo, pero tengo demasiada hambre».','Fedro come el pan. Había reconocido que convenía dejárselo al compañero. ¿En qué sentido seguía sabiendo eso en el momento de tomarlo? Aquí comienza el problema de la incontinencia (ἀκρασία).'],
   ['«Quisiera comerlo, pero debo dejárselo».','Deja el pan a pesar del impulso de tomarlo. ¿Ha aprendido a dominar su apetito? ¿Qué indicaría que ha empezado también a educarlo? Pensemos en la continencia (ἐγκράτεια).'],
   ['«Se alegrará cuando encuentre su parte».','Fedro lo llama y le alcanza el pan. Sigue sintiendo hambre. ¿Puede alegrarse a la vez de que el compañero coma y de haber hecho lo justo? ¿Qué más querrías saber para hablar de templanza (σωφροσύνη)?'],
   ['«Cuando el maestro se entere, estará orgulloso de mí».','Deja el pan y espera que alguien se lo cuente al maestro. ¿Qué le alegra? Si supiera que el maestro nunca se enterará, ¿qué haría y qué placer conservaría? Volvé al elogio de la primera parada.']
  ]},
  {id:'relevo',titulo:'¿De qué se alegra Fedro?',texto:`<p>Otro día, Fedro ve al compañero exhausto frente al mismo muchacho que tantas veces lo derribó. Se adelanta a relevarlo antes de que lo llame el maestro.</p>
  <p>La lucha es áspera. Fedro cae, se golpea el hombro y pierde el combate. Mientras se levanta, ve al compañero descansando bajo el pórtico y se alegra de haber ocupado su lugar.</p>`,
  pregunta:'Si ha sufrido y ha perdido, ¿en qué sentido pudo resultarle placentera su acción?',
  opciones:[
   ['El dolor le impide disfrutar de la acción.','La caída duele y puede eclipsar cualquier alegría. ¿Qué cambia si distinguimos el momento del golpe del momento en que Fedro ve descansar al compañero?'],
   ['Puede dolerle el hombro y alegrarle haber obrado noblemente.','¿Por qué perdió Fedro el combate? ¿Para qué volvió a la arena? La respuesta a la segunda pregunta puede cambiar lo que entendemos por éxito. ¿Alcanzó el bien que buscaba al relevar al compañero?'],
   ['Tal vez se alegra de la admiración que espera despertar.','Imaginemos que todos comentan la victoria del rival y nadie recuerda el relevo. ¿Qué le seguiría alegrando? Podría importarle tanto la suerte de su compañero como el reconocimiento de los demás.']
  ]}
 )
 const elecciones=escenas.map(()=>({actual:null,vistas:new Set()}))
 function opinion(n){
  const {actual,vistas}=elecciones[n],op=escenas[n].opciones
  if(actual===null)return ''
  const previas=[...vistas].filter(j=>j!==actual)
  return '<aside><p>'+esc(op[actual][1])+'</p><small>'+vistas.size+' de '+op.length+' respuestas exploradas</small></aside>'+
   (previas.length?'<details><summary>Comparar con las otras respuestas que exploraste</summary>'+previas.map(j=>'<p><strong>'+esc(op[j][0])+'</strong></p><p>'+esc(op[j][1])+'</p>').join('')+'</details>':'')
 }
 function escena(n){
  const e=escenas[n]
  return `<article><small>Escena ${n%2+1} de 2 · Ejemplo nuestro</small>
   <h3>${e.titulo}</h3>${e.texto}<h4 id="preg-${e.id}">${e.pregunta}</h4>
   <div class="opciones" role="group" aria-labelledby="preg-${e.id}">${e.opciones.map(([t],j)=>`<button type="button" class="btn" data-cierre="caso-${n}-${j}" aria-pressed="${elecciones[n].actual===j}">${esc(t)}</button>`).join('')}</div>
   <div id="respuesta-${n}" aria-live="polite">${opinion(n)}</div></article>`
 }
 const preguntas32=['h_posesion_uso','h_virtud_inactiva','h_olimpia_felicidad','h_hexis_capacidad','h_ejercicio_adquisicion','h_decisiones_disposicion','h_excelencia_resultado','h_sueno_continuidad']
 const ficha32=id=>data.pilot.horizontes_abiertos.find(q=>q.id===id)
 function red32(lista=preguntas32){
  let eje=''
  return lista.map(id=>{
   const q=ficha32(id)
   if(!q)return ''
   const titulo=eje===q.eje_candidato?'':'<h4>'+esc(q.eje_candidato)+'</h4>'
   eje=q.eje_candidato
   return titulo+'<details><summary>'+(q.destacada?'★ ':'')+esc(q.pregunta)+'</summary>'+
    [q.lectura,q.hipotesis&&('Hipótesis abierta · '+q.hipotesis),q.paralelo,q.limite].filter(Boolean).map(t=>'<p>'+esc(t)+'</p>').join('')+
    '<small>'+esc(q.referencias.join(' · '))+'</small></details>'
  }).join('')
 }
 function tabla(cab,filas){
  return '<div class="tabla32" role="region" tabindex="0" aria-label="'+esc(cab.join(' · '))+'"><table><thead><tr>'+cab.map(t=>'<th scope="col">'+esc(t)+'</th>').join('')+'</tr></thead><tbody>'+
   filas.map(([t,...v])=>'<tr><th scope="row">'+esc(t)+'</th>'+v.map(x=>'<td>'+esc(x)+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>'
 }
 const filologia=()=>tabla(['Griego','Traducción','Decisión'],[
  ['κτῆσις','Posesión','En este contexto importa tener algo que se puede usar.'],
  ['χρῆσις','Uso','Permite preguntar qué hacemos con lo que poseemos.'],
  ['ἕξις','Disposición','Distinguimos el hábito (ἔθος), la habituación (ἐθισμός) y la disposición que se adquiere.'],
  ['ἐνέργεια','Actividad','Aquí se trata del ejercicio efectivo de la virtud.'],
  ['ὑπάρχουσαν','Estar presente','La disposición puede permanecer sin ejercerse.'],
  ['ἐξηργηκότι','Inactivo','Recuperamos la familia de ἔργον y ἀργός.'],
  ['εὖ πράξει','Obrará bien','El contexto delimita la excelencia del ejercicio.'],
  ['οἱ ἀγωνιζόμενοι','Los que compiten','Entran efectivamente en la competición.'],
  ['οἱ πράττοντες ὀρθῶς','Los que obran rectamente','La precisión ὀρθῶς importa para la comparación con la vida ética.']
 ])
 const extremos=()=>tabla(['Aspecto','Fedro en formación','Fedro si llegara a ser plenamente virtuoso'],[
  ['Capacidad','Puede adquirir la virtud.','Puede ejercer la virtud adquirida.'],
  ['Actividad','Contribuye a formar una disposición.','Expresa una disposición ya formada.'],
  ['Orientación','Sigue las indicaciones de quienes lo educan.','Juzga y decide por sí mismo.'],
  ['Deseo','Puede resistirse a la razón.','Puede concordar con ella.'],
  ['Motivo','Puede buscar aprobación.','Reconoce y aprecia lo noble de la acción.']
 ])
 // Dos recorridos de sentido distinto. La vuelta expresa una hipótesis.
 const ciclo=()=>`<figure class="ciclo32">
  <figcaption>Hipótesis de formación · El ejercicio y la disposición</figcaption>
  <div class="etapa32">Naturaleza · φύσις<br>↓ Capacidad natural · δύναμις<br>↓ Primeras actividades guiadas por la educación y la habituación</div>
  <div class="vuelta32">
    <strong>Disposición adquirida · ἕξις</strong>
    <div class="arcos32">
     <details><summary><span aria-hidden="true">↓</span> Hace posible</summary><p>La disposición permite a Fedro afrontar el peligro cuando conviene. Su decisión (προαίρεσις) orienta lo que hace aquí y ahora.</p></details>
     <details><summary><span aria-hidden="true">↑</span> Puede consolidar</summary><p>Al obrar bien, Fedro podría afianzar su disposición. ¿Qué ocurre si sus decisiones lo apartan repetidamente de lo que reconoce como mejor?</p></details>
    </div>
    <strong>Actividad excelente · ἐνέργεια</strong>
  </div>
  <p>↓ En una vida entera<br><b>Felicidad · εὐδαιμονία</b></p>
  <small>Abrí las dos flechas. La disposición favorece el ejercicio. Que este la fortalezca depende de cómo se actúe.</small>
 </figure>`
 function segunda(){
  return `<p>Probá distintas respuestas en cada escena. Al volver, podrás comparar tus lecturas.</p>
  ${escena(0)}
  <aside><h3>Nuestra primera respuesta</h3>
  <p>El maestro puede conservar su valentía mientras duerme, así como un músico conserva su habilidad mientras su instrumento permanece en silencio. Mediante la repetición de ciertas acciones podemos adquirir disposiciones que perduran cuando dejamos de actuar.</p>
  <p>Si bastara poseer la virtud para ser feliz, ¿qué nos impediría llamar feliz a quien, después de adquirirla, permaneciera inactivo el resto de su vida?</p>${fuente(11)}</aside>
  <details><summary>¿En qué sentido está inactivo quien duerme? · §49</summary>
  <p>Durante el sueño siguen actuando las capacidades vegetativas. Lo que menos se distingue entonces es el carácter del bueno y del malo. Aristóteles deja abierta incluso la posibilidad de que difieran las imágenes que aparecen en sueños.</p>${fuente(49)}</details>
  <h3>Del sueño a la competición</h3>
  <p>En §32 Aristóteles compara posesión y uso, disposición y actividad. Vale la pena leer hasta el final para ver cómo pasa del que duerme al que compite.</p>${fuente(32)}
  ${escena(1)}
  <aside><h3>¿Dónde termina la comparación?</h3>
  <p><span lang="grc">τούτων γάρ τινες νικῶσιν</span> · «Pues entre éstos <strong>algunos</strong> vencen». Para obtener la corona hay que competir. En la vida ética Aristóteles destaca el modo en que actuamos, «los que obran rectamente».</p>
  <p>Un hombre intenta salvar a un compañero y fracasa pese a haber obrado del mejor modo posible. ¿Ha fracasado también en el ejercicio de su valentía?</p>
  <p><b>Hipótesis nuestra.</b> ${esc(ficha32('h_excelencia_resultado')?.hipotesis||'')} Queda por precisar la relación entre acción (πρᾶξις) y producción (ποίησις).</p>${fuente(1)}</aside>
  <h3>Fedro ya actuaba antes de adquirir la virtud. ¿Qué cambió?</h3>
  <p>Comparamos dos extremos posibles de su formación. Quedan por investigar los momentos intermedios.</p>
  ${extremos()}${ciclo()}
  <details><summary>¿Una disposición adquirida puede ser una nueva capacidad? · De anima</summary>
  <p>Quien aún no sabe tocar la cítara puede aprender. Quien aprendió puede tocarla aun cuando ahora la tenga guardada. ¿En qué sentido decimos «puede» en cada caso?</p>
  <p>${esc(ficha32('h_hexis_capacidad')?.paralelo||'')}</p>
  <p>Para profundizar, comparemos la diferencia entre poder aprender, saber y ejercer el saber en <i>De anima</i> II.5, 417a21–b2. La aplicación a la formación ética es una pregunta nuestra.</p></details>
  <details><summary>Decisiones filológicas · §32</summary>
  <p>«Posesión o uso, es decir, disposición o actividad». Con «es decir» interpretamos el segundo par como explicación del primero. El griego los enlaza con καί.</p>
  ${filologia()}
  <p>En «necesariamente obrará y obrará bien» el punto de partida es la actividad según la virtud (κατ᾽ αὐτὴν ἐνέργεια). ¿Qué ocurriría si extendiéramos la afirmación a cualquier ejercicio de nuestras capacidades? Recordemos la elección de una vida de bestias.</p>${fuente(10)}</details>
  <details><summary>Ocho interrogantes abiertos · ★ Destacados</summary>${red32()}</details>
  <aside><h3>Del ejercicio al placer · §33</h3><p><b>Hipótesis nuestra.</b> ${esc(ficha32('h_ejercicio_adquisicion')?.hipotesis||'')}</p>
  <p>En el párrafo siguiente Aristóteles pregunta qué resulta placentero para quienes aman lo noble.</p>${fuente(33)}
  <p><strong>¿Qué tuvo que cambiar en Fedro para que llegara a disfrutar haciendo aquello que antes hacía solamente porque su maestro se lo indicaba?</strong></p></aside>`
 }
 const preguntas51=['h_pugna_placeres','h_placer_naturaleza','h_amar_placer','h_noble_dolor','h_razon_participacion','h_consonancia_deseo','h_phusis_deseo','h_educar_apetito','h_desear_blanco','h_placer_signo','h_placer_consolida','h_placer_continuidad']
 const confrontar=()=>tabla(['En esta escena','Incontinencia','Continencia','Templanza'],[
  ['Juicio','Puede reconocer lo mejor.','Reconoce lo mejor.','Reconoce lo mejor.'],
  ['Apetito','Se opone al juicio.','Se opone al juicio.','Concuerda con la razón.'],
  ['Acción','Cede al impulso contrario.','Sigue la razón con esfuerzo.','Sigue de buen grado la razón.'],
  ['¿Qué investigar?','La eficacia del juicio.','El dominio del apetito.','La formación del apetito.']
 ])
 const glosas51=()=>tabla(['Griego','Castellano','Decisión de lectura'],[
  ['ὄρεξις','Deseo','Nombre general. Compará el deseo vacío y vano de §3.'],
  ['ὀρεκτικόν','Parte desiderativa','Ámbito más amplio que el de lo apetitivo.'],
  ['ἐπιθυμητικόν','Parte apetitiva','El hambre permite preguntar por la templanza.'],
  ['ἡδονή','Placer','Preguntamos qué resulta placentero y por qué.'],
  ['χαίρειν','Alegrarse','En §33 χαίρων conserva un matiz que distinguimos de ἥδεσθαι, sentir placer.'],
  ['μάχεται','Está en pugna / lucha','Cambia lo que entra en conflicto en §§33 y 50.'],
  ['πειθαρχεῖ','Acata el mando','En §51 la parte desiderativa del continente acata el mando de la razón.'],
  ['εὐηκοώτερον','Más dispuesta a escuchar','Conservamos el comparativo y «acaso» (ἴσως).'],
  ['ὁμοφωνεῖ','Concuerda al unísono','Mantenemos la imagen de las voces. En III.12, συμφωνεῖν, concordar.'],
  ['φιλοκάλοις','Amantes de lo noble','¿Qué aman y qué les da placer?'],
  ['φύσει ἡδέα','Placenteras por naturaleza','Queda abierta la relación entre naturaleza y formación.'],
  ['ἔχει τὴν ἡδονὴν ἐν ἑαυτῷ','Tiene el placer en sí misma','En §33 la vida según la virtud lleva en sí su placer. Compará la imagen del amuleto.']
 ])
 const vueltas51=()=>`<h3>Dos ciclos que conviene distinguir</h3>
 <figure class="ciclo32"><figcaption>Formación · Lo que podría cambiar en Fedro</figcaption>
 <p>Receptividad natural a la razón → educación y habituación → primeras acciones guiadas</p>
 <div class="vuelta32"><strong>Educación del deseo y reconocimiento de lo noble</strong>
 <div class="arcos32"><details><summary>↓ Decidir y actuar</summary><p>Fedro ve el cansancio del compañero, decide relevarlo y se alegra de verlo descansar.</p></details>
 <details><summary>↑ ¿Qué se afianza?</summary><p>¿Ese placer lo inclinará a cuidar de sus compañeros en otra ocasión? ¿Y si lo que disfrutó fue el aplauso?</p></details></div>
 <strong>Actividad y placer de obrar</strong></div></figure>
 <figure class="ciclo32 indagacion51"><figcaption>Investigación · Lo que podemos llegar a saber de Fedro</figcaption>
 <div class="vuelta32"><strong>Obra · Placer y dolor · Razones de la decisión</strong>
 <div class="arcos32"><details><summary>↓ Interpretar los signos</summary><p>Fedro deja el pan y sonríe. Conjeturamos que le alegra hacer lo justo. ¿Qué otras explicaciones son compatibles con la escena?</p></details>
 <details><summary>↑ Contrastar en otro caso</summary><p>Si nadie puede enterarse, ¿sigue alegrándose? Volvemos a observar y revisamos lo que creíamos saber.</p></details></div>
 <strong>Hipótesis sobre el carácter</strong></div></figure>`
 const claves=[
 ['Que Fedro ya es justo.','Una acción en una ocasión deja abierta la pregunta por la disposición. Pensá en la primera parada.'],
 ['Que se alegra de hacer lo justo.','También podría alegrarse de que el maestro llegue a saberlo. ¿Qué observamos directamente?'],
 ['Que dejó el pan y sonrió. Aún ignoramos por qué.','Distinguimos la obra visible, el signo y su interpretación. Ahora podemos buscar una razón que abarque algo más que este reparto.']
 ]
 let clave=-1,abierta=false
 function umbral(){
  return `<section class="umbral51"><small>Mini-enigma · De los signos a las razones</small>
  <h3>Fedro deja el pan y sonríe. ¿Qué sabemos con seguridad?</h3>
  <div class="opciones" role="group" aria-label="Interpretaciones de la sonrisa">${claves.map(([t],j)=>`<button class="btn" type="button" aria-controls="pasaje51" data-cierre="clave-${j}" aria-pressed="${j===clave}">${esc(t)}</button>`).join('')}</div>
  <div id="pista51" aria-live="polite">${clave<0?'':esc(claves[clave][1])}</div>
  <div id="pasaje51" ${abierta?'':'hidden'}><h4>Enigma abierto · ¿Quién llega siempre tarde al reparto?</h4>
  <p>Tras varios días Fedro advierte que siempre es el mismo muchacho quien recoge los objetos y llega cuando los otros ya han comido. Hasta ahora le guardaba pan. Hoy se pregunta si es justo que sea siempre él quien recoja todo.</p>
  <p><strong>¿Qué puede hacer ahora que antes ni siquiera se le ocurría?</strong> Explorá las tres perspectivas. Cada una deja una dificultad para la siguiente.</p>
  <div class="triada51">
  <details><summary>λόγος · Dar razón</summary><p>«Cada uno recibió su parte» es verdad. Pero ¿qué calla esa frase? Fedro aprende a distinguir el reparto del alimento del reparto del trabajo. Una expresión más rica le permite dar cuenta de lo que sucede durante varios días.</p></details>
  <details><summary>ἀρετή · Excelencia</summary><p>La moderación ante la comida deja lugar a otra exigencia. ¿Qué reclamaría la justicia en el reparto de la tarea? ¿Bastaría que todos la hicieran el mismo número de veces si uno de ellos está lastimado?</p></details>
  <details><summary>ἐνέργεια · Ejercicio</summary><p>Fedro puede ayudar hoy, proponer turnos o preguntar al muchacho qué necesita. ¿Qué tendría que averiguar antes de decidir? Si organizan turnos, ¿qué señales le mostrarían que deben revisarlos?</p></details>
  </div>
  <p class="retorno51">↻ Al ensayar una solución puede cambiar lo que Fedro es capaz de advertir, decir y hacer.</p>
  <p>Quizá alimentar a un compañero le enseñó a imaginar un bien compartido por toda la palestra. ¿Hasta dónde podría conducir esa preocupación al participar en la vida de la ciudad?</p>${fuente(4)}
  </div></section>`
 }
 function tercera(){
  return `<p>Cuando era niño, Fedro amaba ver luchar a los mayores. ¿Qué le gusta ahora? ¿Luchar, vencer, que lo vean vencer o hacer algo noble durante el combate?</p>
  <p>En §33 leemos que «a cada uno le es placentero (ἡδὺ) aquello de lo que se dice amante (φιλοτοιοῦτος)». Pensemos en el amante de la justicia. ¿Qué le alegra del modo en que comparte el pan?</p>${fuente(33)}
  <p>Recorré las alternativas. Son distintas maneras de imaginar lo que ocurre en una ocasión. Para conocer el carácter de Fedro habrá que seguir observándolo.</p>
  ${escena(2)}
  <h3>¿Qué entra en pugna?</h3>
  ${tabla(['Pasaje','Expresión','Qué se relaciona'],[
   ['§33','τὰ ἡδέα μάχεται','Las cosas placenteras están en pugna entre sí.'],
   ['§50','μάχεται καὶ ἀντιτείνει τῷ λόγῳ','Algo del alma lucha y le hace resistencia a la razón.'],
   ['§51','πάντα γὰρ ὁμοφωνεῖ τῷ λόγῳ','En todo concuerda al unísono con la razón.']])}
  <p>La misma forma, μάχεται, aparece en los dos primeros pasajes. ¿Educar el deseo podría cambiar a la vez la relación entre nuestros placeres y el modo en que escuchamos a la razón?</p>${fuente(50)+fuente(51)}
  <details open><summary>¿Dominar el apetito o educarlo?</summary>
  <p>También el templado siente hambre. Importa qué apetece, en qué medida y cuándo. En la escena del pan intervienen además la justicia respecto de la parte del otro y acaso la amistad.</p>
  ${confrontar()}<small>Primera aproximación a los libros III y VII. Las columnas describen posibilidades. Queda por estudiar si constituyen etapas de una formación.</small></details>
  <details><summary>El blanco de ambos · Del arquero al apetito</summary>
  <small>III.12, 1119b15–18 · Traducción provisional nuestra</small><div class="lectura26b"><p lang="es">«Por eso, la parte apetitiva del hombre templado debe concordar con la razón, pues el blanco de ambas es lo noble».</p><p lang="grc">διὸ δεῖ τοῦ σώφρονος τὸ ἐπιθυμητικὸν συμφωνεῖν τῷ λόγῳ· σκοπὸς γὰρ ἀμφοῖν τὸ καλόν.</p></div>
  <p>La voz común de §51 (ὁμοφωνεῖ) encuentra un eco en συμφωνεῖν. El blanco (σκοπός) recuerda a los arqueros de §3. ¿Qué falta para llegar a desear aquello que aprendemos a reconocer como bueno?</p>${fuente(3)}</details>
  ${escena(3)}
  <aside><h3>El dolor de los golpes y el placer del fin</h3>
  <p>En III.9, 1117b1–16, Aristóteles recuerda el dolor de los golpes que recibe el púgil y el atractivo de la corona y los honores. También al valiente le duelen las heridas. ¿Cómo entender entonces que las acciones virtuosas sean placenteras por sí mismas?</p>
  <p>Volvé a Olimpia. Fedro perdió el combate. ¿Fracasó también en lo que se propuso al relevar al compañero?</p>${fuente(32)}</aside>
  <h3>¿Qué revela el placer?</h3>
  <p>«Las obras son signos de la disposición» (<i>Retórica</i> I.9, 1367b). En II.3, 1104b3–5, la mirada se dirige también a lo que el agente experimenta.</p>
  <div class="lectura26b"><p lang="es">«Debemos tomar como signo de las disposiciones el placer o el dolor que acompaña a las obras».</p><p lang="grc">σημεῖον δὲ δεῖ ποιεῖσθαι τῶν ἕξεων τὴν ἐπιγινομένην ἡδονὴν ἢ λύπην τοῖς ἔργοις.</p></div>
  <small>Traducciones provisionales nuestras. Compárese la primera parada.</small>${fuente(45)}
  ${vueltas51()}${umbral()}
  <aside><h3>λόγος · ἀρετή · ἐνέργεια</h3><small>Hipótesis nuestra · Una posibilidad que abre otras</small>
  <p>${esc(ficha32('h_desear_blanco').hipotesis)}</p>
  <p>¿Qué estado ético podría alcanzar el ser humano por este camino? ¿En qué sentido la vida contemplativa podría asemejarse a la vida de los dioses y acercarnos a lo divino (τὸ θεῖον)? Dejamos abierta la relación entre la excelencia del carácter, la vida de la ciudad y la contemplación. La expresión «recta razón» orienta nuestra investigación posterior. En §51 leemos λόγος.</p>${fuente(27)+fuente(39)}</aside>
  <details><summary>Decisiones filológicas · §§33, 50 y 51</summary><p>El cuadro reúne lemas y formas de los pasajes. Los paralelos de otros libros son anticipaciones.</p>${glosas51()}</details>
  <details><summary>Doce interrogantes abiertos · ★ Destacados</summary>${red32(preguntas51)}</details>
  <aside><h3>¿Cómo aprendemos a disfrutar de lo que es placentero por naturaleza?</h3>
  <p><b>Hipótesis nuestra.</b> ${esc(ficha32('h_placer_consolida').hipotesis)}</p>
  <p>Un día, cuando Fedro se dispone a ayudar al compañero, el maestro le dice «Deja que termine solo. Siempre lo ha hecho él». A Fedro le parece injusto. ¿Qué debe hacer ahora que las razones que aprendió a escuchar parecen exigirle que desobedezca?</p></aside>`
 }
 function pintar(){
 const s=pasos[i]
 el.innerHTML=`<main class="paseo-inner ci26"><style>
 .ci26{max-width:920px;margin:auto;padding:1rem;line-height:1.6;overflow-wrap:anywhere}.ci26 h1,.ci26 h2{line-height:1.2}.ci26 button{white-space:normal;height:auto;margin:.3rem;padding:.65rem;cursor:pointer}.ci26 details,.ci26 section,.ci26 aside{margin:1em 0;padding:1em;border:1px solid color-mix(in srgb,currentColor 24%,transparent);border-radius:12px}.ci26 summary{cursor:pointer;font-weight:bold}.ci26 .doble,.ci26 .ramas{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,215px),1fr));gap:1rem}.ci26 .doble p{white-space:pre-line}.ci26 [lang=grc]{font-family:Georgia,serif}.ci26 aside{border-left:4px solid #b18b4c}.ci26 .flujo{text-align:center;padding:.6rem}.ci26 .flujo b{display:block;border:1px solid currentColor;border-radius:8px;padding:.55rem;max-width:30em;margin:auto}.ci26 .ramas{border-top:1px solid currentColor;margin-top:1em;padding-top:.7rem}
 .ci26 .esquema{text-align:center;margin:1.2rem 0;padding:1rem;background:color-mix(in srgb,currentColor 4%,transparent);border-radius:12px}
 .ci26 .opciones{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,185px),1fr));gap:.7rem;margin:.8rem auto}
 .ci26 .opciones>*{padding:.7rem;border:1px solid currentColor;border-radius:9px}
 .ci26 button[aria-pressed=true]{box-shadow:inset 0 0 0 3px currentColor}
 .ci26 .opciones button{margin:0;width:100%;line-height:1.45}
 .ci26 .opciones button small{display:block;font-weight:400}
 .ci26 blockquote{margin:1em .2em;padding-left:1em;border-left:3px solid #b18b4c}
 .ci26 h2{scroll-margin-top:6rem}
 .ci26{max-width:1080px;container-type:inline-size}
 .ci26 .lectura26b{display:grid;grid-template-columns:minmax(0,3fr) minmax(0,2fr);gap:1.2rem;align-items:start}
 .ci26 .lectura26b p{white-space:pre-line;margin:1rem 0 0;line-height:1.65;text-align:left;min-width:0}
 .ci26 .lectura26b [lang=es]{font-size:var(--agora-reader-font-size,18px)}
 .ci26 .lectura26b [lang=grc]{font-size:calc(var(--agora-reader-font-size,18px) - 1pt)}
 .ci26 article{padding:.6em 0}
 .ci26 h3,.ci26 h4{line-height:1.35}
 .ci26 .tabla32{overflow:auto;margin:1rem 0}
 .ci26 .tabla32 table{width:100%;border-collapse:collapse;line-height:1.5;table-layout:fixed}
 .ci26 .tabla32 th,.ci26 .tabla32 td{text-align:left;padding:.7em;vertical-align:top;border-bottom:1px solid color-mix(in srgb,currentColor 25%,transparent)}
 .ci26 .tabla32 thead{background:color-mix(in srgb,currentColor 8%,transparent)}
 .ci26 .tabla32 th:first-child{width:24%}
 .ci26 .ciclo32{margin:1.4rem auto;max-width:43rem;text-align:center}
 .ci26 .ciclo32 figcaption{font-weight:bold;margin-bottom:.9rem}
 .ci26 .etapa32{padding-bottom:.6em}
 .ci26 .vuelta32{--trazo:color-mix(in srgb,#b18b4c 68%,currentColor);padding:1em 0}
 .ci26 .vuelta32 strong{display:block;padding:.75em 1em;background:color-mix(in srgb,#b18b4c 13%,transparent);border:2px solid var(--trazo);border-radius:1.4em}
 .ci26 .arcos32{display:grid;grid-template-columns:1fr 1fr;gap:.6em;position:relative;margin:0 1.6em;border-left:3px solid var(--trazo);border-right:3px dashed var(--trazo);padding:.4em 1.2em}
 .ci26 .arcos32:before,.ci26 .arcos32:after{content:'';position:absolute;border:solid transparent;border-width:12px 8px}
 .ci26 .arcos32:before{bottom:-2px;left:-9.5px;border-top-color:var(--trazo);border-bottom:0}
 .ci26 .arcos32:after{top:-2px;right:-9.5px;border-bottom-color:var(--trazo);border-top:0}
 .ci26 .arcos32 details{margin:.6em 0;padding:.5em;font-size:.96em;align-self:start}
 .ci26 .arcos32 summary span{font-size:1.3em}
 .ci26 .arcos32 p{text-align:left}
 .ci26 .ciclo32>p{margin:0 0 .6em}
 @container (max-width:690px){
 .ci26 .lectura26b{grid-template-columns:minmax(0,1fr);gap:.3em}
 .ci26 .lectura26b [lang=grc]{border-top:1px solid currentColor;padding-top:.7em}
 .ci26 .tabla32 table{min-width:31rem}
 .ci26 .arcos32{grid-template-columns:1fr;gap:0;margin:0 .9em;padding:.3em .8em}
 .ci26 section,.ci26 aside,.ci26 details{padding:.75em}
 }
 .ci26 .indagacion51 .vuelta32{--trazo:color-mix(in srgb,#419788 75%,currentColor)}
 .ci26 .indagacion51 strong{background:color-mix(in srgb,#419788 12%,transparent)}
 .ci26 #pasaje51[hidden]{display:none}
 .ci26 #pista51:not(:empty){margin:1rem 0;padding:.8rem;border-left:4px solid #b18b4c}
 .ci26 .triada51{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,208px),1fr));gap:.7em;align-items:start}
 .ci26 .triada51 details{margin:0;padding:.8rem}
 .ci26 .retorno51{font-weight:600;text-align:center}
 .ci26 .tabla32 table:has(th:nth-child(4)){min-width:35rem}
 </style>${btn('salir','← Paseos')} <small>Cierre libro uno · Piloto editorial</small>
 <h1 tabindex="-1">De obedecer a decidir</h1>
 ${herramientas()}
 ${i<0?intro()+btn('sig','Empezar · En la palestra'):`<section>
 <small>Parada ${i+1} de 4 · Ejemplo nuestro · §${s[1]}</small><h2 tabindex="-1">${s[0]}</h2>
 ${i===1?segunda():i===2?tercera():`<p>${s[2]}</p>
 ${i===0?'<h3>En el lugar del maestro, ¿qué le dirías a Fedro?</h3><p>Probá las tres respuestas. Podés volver a cualquiera para compararlas.</p>'+fuente(45):fuente(s[1])}
 <div class="opciones" role="group" aria-label="Respuestas">${s[3].map((t,j)=>`<button type="button" class="btn" data-cierre="op${j}" aria-pressed="${respuestas[i]===j}">${esc(t)}</button>`).join('')}</div>
 <div aria-live="polite" id="reflexion">${reflexion()}</div>
 ${i===0?'<div id="lectura45">'+balance()+'</div>':''}
 <details><summary>Decisiones filológicas · §${s[1]}</summary><p>${s[5]}</p>${i===0?fuente(25):i===3?fuente(9)+fuente(29)+fuente(50):''}</details>
 `}
 ${i===3?cierre():''}
 ${btn('ant','← Anterior')}${i<3?btn('sig','Siguiente · §'+pasos[i+1][1]+' →'):btn('inicio','Volver al comienzo')}</section>`}
 <details><summary>El paseo de un vistazo · Hipótesis de formación</summary><div class="flujo"><b>Fedro imita a los mayores y escucha al maestro</b>↓ ¿Qué reconoce el elogio?<b>Volver a la lucha · La obra visible · §45</b>↓ ¿Qué permanece al dejar de actuar?<b>La disposición ⇄ La actividad · §32</b><small>La disposición facilita el ejercicio y este podría afianzarla.</small><br>↓ ¿Qué cambia en el deseo? · §51<div class="doble"><b>Obedecer con resistencia</b><b>Concordar con la razón</b></div>↓ ¿Qué aprende a valorar?<b>λόγος · ἀρετή · ἐνέργεια</b>↻ Una nueva posibilidad de obrar<b>Decidir por lo noble mismo · El carácter · §52</b>↓ ¿Hasta dónde lleva la escucha?<b>Disentir por amor a la verdad · §13</b></div></details>
 <section><h2>Explorar las conexiones</h2><p>Elegí un nodo vecino. Las conexiones son caminos de lectura. La virtud permite preguntar por la calidad de la actividad en cada caso.</p><div id="red26" aria-live="polite">${grafo()}</div></section></main>`
 el.querySelector(i<0?'h1':'h2').focus()
 }
 function reflexion(){
  const j=respuestas[i]
  if(j==null)return ''
  const ideas=pasos[i][4]
  if(i!==0)return '<aside>'+ideas[j]+'</aside>'
  const anteriores=[...vistos].filter(k=>k!==j)
  const card=k=>'<p><strong>'+['El carácter','La obra','La obediencia'][k]+'</strong></p><p>'+ideas[k]+'</p>'
  return '<aside>'+card(j)+'<small>'+vistos.size+' de 3 respuestas exploradas</small></aside>'+
   (anteriores.length?'<details><summary>Comparar con lo que exploraste</summary>'+anteriores.map(card).join('')+'</details>':'')
 }
 function click(e){
 const b=e.target.closest('[data-cierre]');if(!b)return
 const k=b.dataset.cierre
 if(k==='salir'){el.removeEventListener('click',click);volver();return}
 if(i===2&&/^clave-[012]$/.test(k)){
  clave=Number(k.at(-1))
  el.querySelectorAll('[data-cierre^="clave-"]').forEach((b,t)=>b.setAttribute('aria-pressed',String(t===clave)))
  el.querySelector('#pista51').textContent=claves[clave][1]
  if(clave===2){abierta=true;el.querySelector('#pasaje51').hidden=false}
  return
 }
 if(/^caso-[0-3]-[0-3]$/.test(k)){
  const [,n,j]=k.split('-').map(Number)
  if(i!==Math.floor(n/2)+1||j>=escenas[n].opciones.length)return
  const estado=elecciones[n]
  estado.actual=j
  estado.vistas.add(j)
  el.querySelectorAll('[data-cierre^="caso-'+n+'-"]').forEach((b,t)=>b.setAttribute('aria-pressed',String(j===t)))
  el.querySelector('#respuesta-'+n).innerHTML=opinion(n)
  return
 }
 if(k.startsWith('op')){
 respuestas[i]=Number(k[2])
 el.querySelectorAll('[data-cierre^="op"]').forEach((a,j)=>a.setAttribute('aria-pressed',String(j===respuestas[i])))
 if(i===0){vistos.add(respuestas[i])}
 el.querySelector('#reflexion').innerHTML=reflexion();return}
 if(['sig','ant','inicio'].includes(k)){i=k==='inicio'?-1:i+(k==='sig'?1:-1);pintar();return}
 if(k==='raiz')camino=['obra'];else if(k==='atras')camino.pop();else camino.push(k.slice(3))
 const r=el.querySelector('#red26');r.innerHTML=grafo();r.querySelector('h3').tabIndex=-1;r.querySelector('h3').focus()
 }
 el.addEventListener('click',click);pintar()
}
