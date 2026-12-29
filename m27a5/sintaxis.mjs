// Árboles de las paráfrasis castellanas. Cada llamada crea ocurrencias locales.
export function gramatica(){
 const lexico=[],ocurrencias=[],sintagmas=[],proposiciones=[];
 const nuevos=[
 ['alguien','alguien','pronombre'],['ejemplar','ejemplar','adjetivo'],['mismo','mismo','adjetivo'],['y','y','conjuncion'],
 ['anadir','añadir','verbo'],['superioridad','superioridad','sustantivo'],['a','a','preposicion'],['la_cl','lo','pronombre'],
 ['bien_adv','bien','adverbio'],['accion','acción','sustantivo'],['hombre','hombre','sustantivo'],['realizar','realizar','verbo'],
 ['ese','ese','determinante'],['noblemente','noblemente','adverbio'],['cada','cada','determinante'],['cosa','cosa','sustantivo'],['su','su','determinante']
 ];
 for(const [k,lema,categoria] of nuevos)lexico.push({id:'lex.es.'+k,idioma:'es',lema,categoria});
 const griego={aner:['ἀνήρ','sustantivo'],genos:['γένος','sustantivo'],spoudaios:['σπουδαῖος','adjetivo'],arete:['ἀρετή','sustantivo'],hyperoche:['ὑπεροχή','sustantivo'],kitharistes:['κιθαριστής','sustantivo'],kitharizo:['κιθαρίζω','verbo'],eu:['εὖ','adverbio'],zoe:['ζωή','sustantivo'],praxis:['πρᾶξις','sustantivo'],kalos_adv:['καλῶς','adverbio'],oikeios:['οἰκεῖος','adjetivo'],apoteleo:['ἀποτελέω','verbo']};
 for(const [id,[lema,categoria]] of Object.entries(griego))lexico.push({id:'lex.grc.'+id,idioma:'grc',lema,categoria});
 const fs={genero:'femenino',numero:'singular'},ms={genero:'masculino',numero:'singular'},fp={genero:'femenino',numero:'plural'};
 const vb={persona:3,tiempo:'presente',modo:'indicativo',numero:'singular'},inf={forma:'infinitivo'};
 let base,i,alineaciones;
 function t(k,forma,rasgos={},gr,formaGr){
  const id='oc.'+base+'.'+(++i);
  ocurrencias.push({id,lexemaId:'lex.es.'+k,forma,rasgos,...(base==='ergon.p08'&&k==='vida'?{comaDespues:true}:{})});
  if(gr)alineaciones.push({ocurrenciaId:id,lexemaGrId:'lex.grc.'+gr,formaGr,evidencia:0});
  return id;
 }
 function s(tipo,...items){
  const id='sint.'+base+'.'+(++i);
  sintagmas.push({id,tipo,componentes:items.map(([rol,refId])=>({rol,refId,tipo:refId.startsWith('oc.')?'ocurrencia':'sintagma'}))});
  return id;
 }
 const N=v=>['nucleo',v],D=v=>['determinante',v],M=v=>['modificador',v],C=v=>['complemento_nombre',v],A=v=>['atributo',v],O=v=>['complemento_directo',v];
 const sn=(...c)=>s('nominal',...c),sv=(...c)=>s('verbal',...c),art=(w='la',r=fs)=>D(t('articulo_definido',w,r)),un=(w='una',r=fs)=>D(t('articulo_indefinido',w,r));
 const pp=(k,q)=>s('preposicional',N(t(k,k==='segun'?'según':k)),['termino',q]);
 const del=q=>{const v=pp('de',q);sintagmas.at(-1).contraccion='de_el';return v};
 const y=()=>['conector',t('y','y')],bien=()=>t('bien_adv','bien',{},'eu','εὖ');
 const arranca=j=>{base='ergon.p'+String(j).padStart(2,'0');i=0;alineaciones=[]};
 function guardar(formulacion,sujetoId,predicadoId,subunidad,gr_ancla,modalidad,alcance,limite,extra={}){
  proposiciones.push({id:'prop.'+base,voz:'nuestra',estado:'propuesto',fuenteId:'fuente.en',formulacion,alineaciones,corchetes:subunidad==='1098a12-16',
   evidencias:[{unidad:'ergon',subunidad,parrafo_local:27,gr_ancla}],
   forma:{sujetoId,predicadoId,orden:['sujeto','predicado'],polaridad:'afirmativa',modalidad,alcance,...extra},limite});
 }
 const alguien=ej=>s('pronominal',N(t('alguien','alguien',{numero:'singular'})),...ej?[M(t('ejemplar','ejemplar',ms,'spoudaios','σπουδαίου'))]:[]);
 arranca(5);
 guardar('La función de alguien y la de alguien ejemplar son la misma en género.',
  s('copulativo',['miembro',sn(art('La'),N(t('funcion','función',fs,'ergon','ἔργον')),C(pp('de',alguien(false))))],y(),['miembro',s('eliptico',art(),C(pp('de',alguien(true))))]),
  sv(N(t('ser','son',{...vb,numero:'plural'})),A(s('eliptico',art(),M(t('mismo','misma',fs)))),M(pp('en',sn(N(t('genero','género',ms,'genos','γένει')))))),
  '1098a7-8','τὸ δ᾽ αὐτό φαμεν ἔργον εἶναι τῷ γένει τοῦδε καὶ τοῦδε σπουδαίου','identidad_generica','Se sobreentiende «función» en el segundo miembro y en el atributo.','La identidad en género permite distinguir la calidad de las ejecuciones.');
 arranca(6);
 guardar('La virtud añade superioridad al ejercicio de una función.',sn(art('La'),N(t('virtud','virtud',fs,'arete','ἀρετὴν'))),
 sv(N(t('anadir','añade',vb)),O(sn(N(t('superioridad','superioridad',fs,'hyperoche','ὑπεροχῆς')))),M(pp('a',sn(art('el',ms),N(t('ejercicio','ejercicio',ms)),C(pp('de',sn(un(),N(t('funcion','función',fs,'ergon','ἔργον'))))))))),
 '1098a8-12','προστιθεμένης τῆς κατὰ τὴν ἀρετὴν ὑπεροχῆς πρὸς τὸ ἔργον','criterio','«Ejercicio» explicita nuestra interpretación. La expresión griega habla de la superioridad según virtud.','Queda por determinar la virtud correspondiente al hombre.');
 sintagmas.find(v=>v.id===sintagmas.at(-1).componentes[2].refId).contraccion='a_el';
 arranca(7);
 const citarista=b=>del(sn(art('el',ms),...b?[M(t('bueno.adj','buen',ms,'spoudaios','σπουδαίου'))]:[],N(t('citarista','citarista',ms,...b?[]:['kitharistes','κιθαριστοῦ']))));
 const sujeto=sv(N(t('tocar','tocar',inf,'kitharizo','κιθαρίζειν')),O(sn(art(),N(t('citara','cítara',fs)))));
 const pred=sv(N(t('ser','Es',vb)),A(s('adjetival',N(t('propio.adj','propio',ms)),M(citarista(false)))));
 const segundo=s('paralelo',y(),['complemento',citarista(true)],['sujeto',sv(N(t('tocar','tocar',inf)),['clitico',t('la_cl','la',fs)],M(s('adverbial',N(bien()))))]);
 guardar('Es propio del citarista tocar la cítara y del buen citarista tocarla bien.',sujeto,pred,'1098a8-12','κιθαριστοῦ μὲν γὰρ κιθαρίζειν, σπουδαίου δὲ τὸ εὖ','ejemplo','El segundo miembro elide «es propio». El pronombre «la» retoma la cítara.','El ejemplo ilustra la distinción. Su aplicación a la vida humana queda abierta.',{orden:['predicado','sujeto','paralelo'],paraleloId:segundo});
 arranca(8);
 const vida=sn(art('La'),N(t('funcion','función',fs,'ergon','ἔργον')),M(t('humano.adj','humana',fs)));
 const act=sn(N(t('actividad','actividad',fs,'energeia','ἐνέργειαν')),C(del(sn(art('el',fs),N(t('alma','alma',fs,'psyche','ψυχῆς'))))));
 const acciones=sn(N(t('accion','acciones',fp,'praxis','πράξεις')),C(pp('con',sn(N(t('razon','razón',fs,'logos','λόγου'))))));
 guardar('La función humana consiste en cierta vida, actividad del alma y acciones con razón.',vida,
 sv(N(t('consistir','consiste',vb)),M(pp('en',sn(D(t('cierto','cierta',fs)),N(t('vida','vida',fs,'zoe','ζωήν')),M(s('copulativo',['miembro',act],y(),['miembro',acciones])))))),
 '1098a12-16','ἀνθρώπου δὲ τίθεμεν ἔργον ζωήν τινα, ταύτην δὲ ψυχῆς ἐνέργειαν καὶ πράξεις μετὰ λόγου','reformulacion','«Actividad del alma y acciones con razón» desarrolla en aposición «cierta vida».','Entre corchetes. Queda abierta la relación entre μετὰ λόγου y κατὰ λόγον.');
 arranca(9);
 guardar('El hombre ejemplar realiza esas mismas actividades bien y noblemente.',sn(art('El',ms),N(t('hombre','hombre',ms,'aner','ἀνδρὸς')),M(t('ejemplar','ejemplar',ms,'spoudaios','σπουδαίου'))),
 sv(N(t('realizar','realiza',vb)),O(sn(D(t('ese','esas',fp)),M(t('mismo','mismas',fp)),N(t('actividad','actividades',fp)))),M(s('copulativo',['miembro',s('adverbial',N(bien()))],y(),['miembro',s('adverbial',N(t('noblemente','noblemente',{},'kalos_adv','καλῶς')))]))),
 '1098a12-16','σπουδαίου δ᾽ ἀνδρὸς εὖ ταῦτα καὶ καλῶς','calificacion','ταῦτα remite a lo anterior. «Realiza» repone el verbo.','Entre corchetes. Queda abierto lo que añade καλῶς a εὖ.');
 arranca(10);
 guardar('Cada cosa se realiza bien según su virtud propia.',sn(D(t('cada','Cada',fs)),N(t('cosa','cosa',fs))),
 sv(['pronombre',t('se','se')],N(t('realizar','realiza',vb,'apoteleo','ἀποτελεῖται')),M(s('adverbial',N(bien()))),M(pp('segun',sn(D(t('su','su',fs)),N(t('virtud','virtud',fs,'arete','ἀρετὴν')),M(t('propio.adj','propia',fs,'oikeios','οἰκείαν')))))),
 '1098a12-16','ἕκαστον δ᾽ εὖ κατὰ τὴν οἰκείαν ἀρετὴν ἀποτελεῖται','regla_propia','Se afirma la relación entre realizar bien y la virtud propia.','Entre corchetes. No determina por sí sola la mejor virtud.');
 return {lexico,ocurrencias,sintagmas,proposiciones};
}
