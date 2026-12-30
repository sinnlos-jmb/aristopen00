import { esc } from '../ui.js';
import { renderSiteFooter } from './shared.js';
// public/js/views/landing.js

export function createLandingView(App) {
  const el = document.createElement('div');
  el.className = 'landing-view scrollable has-scroll'; 
  
  const repo = App.S.repo;

  el.innerHTML = `
    <!-- HERO SECTION -->
    <section class="hero" aria-labelledby="hero-title">
      <div class="hero__content">
        <p class="hero__eyebrow">Curso introductorio interactivo</p>
        <h1 id="hero-title" class="hero__title">Conoce a <em>Aristóteles</em> y su mundo</h1>
        <p class="hero__lead">
          Un recorrido por la virtud, el conocimiento y el sentido de una vida bien vivida. 
          Dialogá con el filósofo, explorá los grafos conceptuales o experimentá en el laboratorio.
        </p>
        <div class="hero__actions">
          <a href="#/chat" class="btn btn--primary btn--lg">Entrar al diálogo</a>
          <a href="#/fichas" class="btn btn--secondary btn--lg">Explorar fichas</a>
          <a href="#/reading" class="btn btn--ghost btn--lg">Leer la Ética</a>
        </div>
      </div>
    </section>

    ${panelMetricas(repo)}

        <!-- FUNCIONALIDADES -->
        <section class="section landing-section" aria-labelledby="func-title">
          <header class="section__header">
            <div>
              <p class="section__eyebrow">Funcionalidades</p>
              <h2 id="func-title" class="section__title">Herramientas para explorar</h2>
              <p class="section__description">Cada módulo está diseñado para un tipo de investigación: desde el diálogo guiado hasta el análisis estructural.</p>
            </div>
          </header>
          <div class="card-grid card-grid--catalog" role="list" aria-label="Funcionalidades disponibles">
            <article class="card card--funcionalidad" role="listitem">
              <div class="card__media"><div class="card__icon" aria-hidden="true">💬</div></div>
              <div class="card__body">
                <p class="card__eyebrow">Interacción</p>
                <h3 class="card__title">Diálogo socrático</h3>
                <p class="card__text">Conversá con Aristóteles. El bot arma recorridos breves por los conceptos clave de la <em>Ética</em> y te deja elegir en cada paso: seguir, explorar desvíos o cerrar.</p>
              </div>
              <div class="card__footer"><span class="card__meta">Modo: <strong>Dummy</strong> (FAQ) / <strong>Smart</strong> (texto)</span><a href="#/chat" class="btn btn--primary btn--sm">Probar</a></div>
            </article>
            <article class="card card--funcionalidad" role="listitem">
              <div class="card__media"><div class="card__icon" aria-hidden="true">🔬</div></div>
              <div class="card__body">
                <p class="card__eyebrow">Experimentación</p>
                <h3 class="card__title">Laboratorio de trayectorias</h3>
                <p class="card__text">Probá una pregunta e inspeccioná la interpretación del motor: conceptos detectados, intención, selección de FAQ, alternativas descartadas y el recorrido que produciría el diálogo.</p>
              </div>
              <div class="card__footer"><span class="card__meta">Motor · Trayectorias · Corpus · Edición</span><a href="#/lab" class="btn btn--primary btn--sm">Abrir Lab</a></div>
            </article>
            <article class="card card--funcionalidad" role="listitem">
              <div class="card__media"><div class="card__icon" aria-hidden="true">🕸</div></div>
              <div class="card__body">
                <p class="card__eyebrow">Visualización</p>
                <h3 class="card__title">Grafos conceptuales</h3>
                <p class="card__text">Navegá la estructura de la <em>Ética</em> mediante grafos interactivos: esferas del conocimiento, el bien y los bienes, la felicidad, la función (érgon), el alma y la política.</p>
              </div>
              <div class="card__footer"><span class="card__meta">Catálogo · Detalle · Exportar SVG</span><a href="#/grafos" class="btn btn--primary btn--sm">Explorar</a></div>
            </article>
            <article class="card card--funcionalidad" role="listitem">
              <div class="card__media"><div class="card__icon" aria-hidden="true">📖</div></div>
              <div class="card__body">
                <p class="card__eyebrow">Texto original</p>
                <h3 class="card__title">Lectura Bekker</h3>
                <p class="card__text">Leé el texto griego y su traducción en columnas paralelas con anclas Bekker precisas. Abrí citas desde el chat o el lab directamente en el pasaje correspondiente.</p>
              </div>
              <div class="card__footer"><span class="card__meta">Biblioteca · Castellano y griego</span><a href="#/reading" class="btn btn--primary btn--sm">Leer</a></div>
            </article>
            <article class="card card--funcionalidad" role="listitem">
              <div class="card__media"><div class="card__icon" aria-hidden="true">✎</div></div>
              <div class="card__body">
                <p class="card__eyebrow">Curación</p>
                <h3 class="card__title">Editor de trayectorias</h3>
                <p class="card__text">Curá el contenido que reproduce el chat: definí pasos, transiciones, exposiciones, ejemplos y citas. Previsualizá en tiempo real y publicá cuando esté listo.</p>
              </div>
              <div class="card__footer"><span class="card__meta">Borrador → Validación → Publicado</span><a href="#/lab" class="btn btn--primary btn--sm">Editar</a></div>
            </article>
            <article class="card card--funcionalidad" role="listitem">
              <div class="card__media"><div class="card__icon" aria-hidden="true">📋</div></div>
              <div class="card__body">
                <p class="card__eyebrow">Calidad</p>
                <h3 class="card__title">Auditoría del corpus</h3>
                <p class="card__text">Verificá integridad referencial, consistencia de etiquetas, cobertura de conceptos y revisión editorial de trayectorias. Exportá diagnósticos completos.</p>
              </div>
              <div class="card__footer"><span class="card__meta">Errores · Advertencias · Revisiones</span><a href="#/lab" class="btn btn--primary btn--sm">Auditar</a></div>
            </article>
          </div>
        </section>


        <!-- PROYECTO -->
        <section class="section landing-section" aria-labelledby="proyecto-title">
          <header class="section__header">
            <div>
              <p class="section__eyebrow">El proyecto</p>
              <h2 id="proyecto-title" class="section__title">Una interpretación digital de la <em>Ética Nicomaquea</em></h2>
              <p class="section__description">No es una enciclopedia ni un chatbot genérico: es un modelo interpretativo explícito, auditable y extensible.</p>
            </div>
          </header>
          <div class="card-grid card-grid--catalog" role="list" aria-label="Pilares del proyecto">
            <article class="card card--proyecto" role="listitem">
              <div class="card__media"><div class="card__icon" aria-hidden="true">🏛</div></div>
              <div class="card__body"><p class="card__eyebrow">Filosofía primera</p><h3 class="card__title">Metodología aristotélica</h3><p class="card__text">Partimos de los <em>endoxa</em> (opiniones recibidas), subimos a los principios por inducción y bajamos por deducción. El motor no «alucina»: sigue reglas interpretativas declaradas.</p></div>
              <div class="card__footer"><span class="card__meta">Phusis → Areté → Theion</span></div>
            </article>
            <article class="card card--proyecto" role="listitem">
              <div class="card__media"><div class="card__icon" aria-hidden="true">📚</div></div>
              <div class="card__body"><p class="card__eyebrow">Corpus tagueado</p><h3 class="card__title">Texto estructurado</h3><p class="card__text">La <em>Ética</em> está segmentada en unidades, sub-unidades, momentos y conceptos con referencias Bekker precisas. Cada pasaje tiene rol (contexto, responde, matiza) y relaciones argumentativas.</p></div>
              <div class="card__footer"><span class="card__meta">Mapa de la obra · Libros I–X</span></div>
            </article>
            <article class="card card--proyecto" role="listitem">
              <div class="card__media"><div class="card__icon" aria-hidden="true">🧭</div></div>
              <div class="card__body"><p class="card__eyebrow">Arquitectura</p><h3 class="card__title">Grafo funcional + estático</h3><p class="card__text">Dos capas: el grafo funcional (relaciones causales: impulsa, genera, perfecciona) y el estático (jerarquía temática). El planificador navega ambos con pesos interpretativos.</p></div>
              <div class="card__footer"><span class="card__meta">Ascendentes · Mediadoras · Pivotes</span></div>
            </article>
            <article class="card card--proyecto" role="listitem">
              <div class="card__media"><div class="card__icon" aria-hidden="true">🗺</div></div>
              <div class="card__body"><p class="card__eyebrow">Regla editorial</p><h3 class="card__title">Trayectorias como regla explícita</h3><p class="card__text">Cada FAQ puede tener un trayecto curado (publicado) que el chat reproduce fielmente. Sin trayecto, el planificador propone uno marcado como «generado». El humano decide; la máquina propone.</p></div>
              <div class="card__footer"><span class="card__meta">Borrador → Validación → Publicado</span></div>
            </article>
            <article class="card card--proyecto" role="listitem">
              <div class="card__media"><div class="card__icon" aria-hidden="true">🔍</div></div>
              <div class="card__body"><p class="card__eyebrow">Caja de cristal</p><h3 class="card__title">Inspección total en el Lab</h3><p class="card__text">El Laboratorio expone todo: detección de conceptos, firmas, ranking de FAQs, alternativas descartadas, scoring de trayectorias, cobertura, inversiones de momento. Nada oculto.</p></div>
              <div class="card__footer"><span class="card__meta">Motor · Trayectorias · Diagnóstico</span></div>
            </article>
            <article class="card card--proyecto" role="listitem">
              <div class="card__media"><div class="card__icon" aria-hidden="true">🧩</div></div>
              <div class="card__body"><p class="card__eyebrow">Abierto</p><h3 class="card__title">Diseñado para crecer</h3><p class="card__text">Nuevos conceptos, relaciones, argumentos, definiciones y trayectorias se añaden al corpus sin tocar código. El manual pedagógico (exposiciones, ejemplos, citas) vive separado del texto original.</p></div>
              <div class="card__footer"><span class="card__meta">JSON · SQL · API REST</span></div>
            </article>
          </div>
        </section>


        <!-- CONCEPTOS -->
        <section class="section landing-section" aria-labelledby="conceptos-title">
          <header class="section__header">
            <div>
              <p class="section__eyebrow">Extensibilidad</p>
              <h2 id="conceptos-title" class="section__title">Conceptos clave del corpus</h2>
              <p class="section__description">El sistema de cards soporta variantes temáticas ilimitadas. Cada concepto tiene su ficha con definiciones, pasajes y relaciones.</p>
            </div>
          </header>
          <div class="card-grid card-grid--catalog" role="list" aria-label="Conceptos clave">
            <article class="card card--concepto" role="listitem"><div class="card__media"><div class="card__icon" aria-hidden="true">🎯</div></div><div class="card__body"><p class="card__eyebrow">Concepto central</p><h3 class="card__title">Eudaimonía</h3><p class="card__text">La felicidad como <em>actividad del alma conforme a la virtud perfecta</em>. Fin último, autosuficiente, elegida por sí misma.</p></div><div class="card__footer"><span class="card__meta">I.4–5, 7 · X.6–8 · Def. por etapas</span></div></article>
            <article class="card card--concepto" role="listitem"><div class="card__media"><div class="card__icon" aria-hidden="true">⚡</div></div><div class="card__body"><p class="card__eyebrow">Concepto central</p><h3 class="card__title">Areté</h3><p class="card__text">La virtud o excelencia: disposición que hace bueno al que la tiene y le permite realizar bien su función. Ética (carácter) y dianoética (intelecto).</p></div><div class="card__footer"><span class="card__meta">II.1–6 · VI.1–2 · 12 virtudes</span></div></article>
            <article class="card card--concepto" role="listitem"><div class="card__media"><div class="card__icon" aria-hidden="true">⚙</div></div><div class="card__body"><p class="card__eyebrow">Concepto central</p><h3 class="card__title">Érgon / Enérgeia</h3><p class="card__text" style="display:block">La función propia (ἔργον) del hombre es una <em>actividad</em> (ἐνέργεια) del alma conforme a razón. ¿Qué significa ejercerla bien?</p></div><div class="card__footer"><span class="card__meta">I.7 · §§25–27 · 1097b22–1098a20</span></div></article>
            <article class="card card--concepto" role="listitem"><div class="card__media"><div class="card__icon" aria-hidden="true">💬</div></div><div class="card__body"><p class="card__eyebrow">Concepto central</p><h3 class="card__title">Lógos</h3><p class="card__text" style="display:block">Palabra, argumento, razón. ¿Cómo llega el deseo a <em>concordar al unísono</em> (ὁμοφωνεῖ) con la razón (λόγος)?</p></div><div class="card__footer"><span class="card__meta">I.7 · §§22 y 26 · I.13 · §51</span></div></article>
            <article class="card card--concepto" role="listitem"><div class="card__media"><div class="card__icon" aria-hidden="true">🧠</div></div><div class="card__body"><p class="card__eyebrow">Concepto central</p><h3 class="card__title">Psuché</h3><p class="card__text">El alma como forma del cuerpo vivo. Partes racionales (científico, deliberativo) y no racionales (vegetativo, apetitivo).</p></div><div class="card__footer"><span class="card__meta">I.13 · VI.1 · Partes y virtudes</span></div></article>
            <article class="card card--concepto" role="listitem"><div class="card__media"><div class="card__icon" aria-hidden="true">🤝</div></div><div class="card__body"><p class="card__eyebrow">Concepto central</p><h3 class="card__title">Philía</h3><p class="card__text">La amistad como virtud o con virtud. Tres especies: por utilidad, por placer, por lo bueno. Esencial para la vida feliz.</p></div><div class="card__footer"><span class="card__meta">VIII–IX · 3 especies · Autorreflexividad</span></div></article>
            <article class="card card--concepto" role="listitem"><div class="card__media"><div class="card__icon" aria-hidden="true">🏛</div></div><div class="card__body"><p class="card__eyebrow">Concepto central</p><h3 class="card__title">Polis</h3><p class="card__text">La comunidad política como asociación suprema que busca el bien supremo. El hombre es <em>zoon politikon</em>; la ética culmina en la política.</p></div><div class="card__footer"><span class="card__meta">I.1–2 · X.9 · Puente a la Política</span></div></article>
          </div>
        </section>
        

    ${renderSiteFooter()}

  `;

  return { el, destroy: completarMetricas(el) };
}

// M2.7a · Las fuentes complementarias pueden fallar de forma independiente.
function cantidad(n, uno, varios) {
  return Number.isInteger(n) ? n + ' ' + (n === 1 ? uno : varios) : 'Sin datos';
}
function fichaMetricas(tipo, simbolo, tema, titulo, detalle, ruta, accion, clave='') {
  return `<article class="card card--${tipo}" role="listitem" data-metrica="${clave}">
    <div class="card__media"><div class="card__icon" aria-hidden="true">${simbolo}</div></div>
    <div class="card__body"><p class="card__eyebrow">${esc(tema)}</p>
    <h3 class="card__title">${esc(titulo)}</h3><p class="card__text">${esc(detalle)}</p></div>
    <div class="card__footer"><a class="card__meta" href="#/${ruta}"><strong>${esc(accion)} →</strong></a></div>
  </article>`;
}
function panelMetricas(repo) {
  const s = repo.getStats();
  const ultimo = s.ultimoBekker ? ' · Hasta ' + s.ultimoBekker : '';
  const espera = ['Consultando…',''];
  return `<section class="section landing-section landing-section--metrics" aria-labelledby="estado-corpus">
    <style>
    .landing-view .landing-section--metrics{container-type:inline-size}
    .landing-section--metrics .card-grid--catalog{grid-template-columns:repeat(3,minmax(0,1fr))}
    .landing-view .landing-section--metrics .card__text{display:block;overflow:visible;overflow-wrap:anywhere}
    .landing-section--metrics .card__title{overflow-wrap:anywhere}
    .landing-section--metrics .card__footer{margin-top:auto}
    .landing-section--metrics a.card__meta{font-size:.82rem;text-decoration:underline;text-underline-offset:3px}
    @container (max-width:760px){.landing-section--metrics .card-grid--catalog{grid-template-columns:repeat(2,minmax(0,1fr))}}
    @container (max-width:480px){.landing-section--metrics .card-grid--catalog{grid-template-columns:minmax(0,1fr)}}
    </style>
    <header class="section__header"><div>
      <p class="section__eyebrow">Estado del proyecto</p>
      <h2 class="section__title" id="estado-corpus">Ética nicomáquea · Libro ${esc(repo.libroTagueado())}</h2>
      <p class="section__description">Los recuentos corresponden al Libro I. <a href="#/reading" data-en-index>Ver la biblioteca bilingüe</a></p>
    </div></header>
    <div class="card-grid card-grid--catalog" role="list">
    ${fichaMetricas('proyecto','📖','Lectura bilingüe',cantidad(s.parrafos,'párrafo','párrafos'),cantidad(s.unidades,'unidad','unidades')+' · '+cantidad(s.subunidades,'subunidad','subunidades')+ultimo,'reading','Leer en paralelo','lectura')}
    ${fichaMetricas('concepto','🕸','Red conceptual',cantidad(s.totalConceptos,'concepto','conceptos'),s.totalConceptos==null?'Árbol estático no disponible.':cantidad(s.sentidos,'sentido','sentidos')+' · '+cantidad(s.divisiones,'división','divisiones')+' del árbol estático','lab/arboles-lectura','Explorar los árboles','conceptos')}
    ${fichaMetricas('funcionalidad','💬','Diálogo',cantidad(s.totalFaqs,'FAQ registrada','FAQ registradas'),cantidad(s.trayectosPublicados,'trayecto publicado','trayectos publicados')+' en la base de datos','chat','Elegir una pregunta','faq')}
    ${fichaMetricas('proyecto','📜','Argumentos',...espera,'lab/nucleos','Examinar los núcleos','argumentos')}
    ${fichaMetricas('concepto','🔎','Investigación',...espera,'lab/semantica','Explorar la red','preguntas')}
    ${fichaMetricas('funcionalidad','🧭','Cierre libro uno',...espera,'lab/paseos','Ir a Paseos','paseos')}
    </div>
  </section>`;
}
function completarMetricas(el) {
  const abort = new AbortController();
  const actualiza = (clave,titulo,detalle='') => {
    if (abort.signal.aborted) return;
    const tarjeta = el.querySelector('[data-metrica="'+clave+'"]');
    tarjeta.querySelector('h3').textContent = titulo;
    tarjeta.querySelector('.card__text').textContent = detalle;
  };
  async function cargar(url, claves, convertir) {
    const control = new AbortController();
    const cancelar = () => control.abort();
    abort.signal.addEventListener('abort',cancelar,{once:true});
    const tiempo = setTimeout(cancelar,15000);
    try {
      const r = await fetch(url,{signal:control.signal,cache:'no-store'});
      if(!r.ok) throw Error();
      const valores = convertir(await r.json());
      claves.forEach((k,i) => actualiza(k,...valores[i]));
    } catch {
      for(const k of claves) actualiza(k,'Sin datos','No se pudo consultar esta fuente.');
    } finally {
      clearTimeout(tiempo);
      abort.signal.removeEventListener('abort',cancelar);
    }
  }
  fetch('/api/biblioteca',{signal:abort.signal,cache:'no-store'}).then(r=>r.ok?r.json():null).then(data=>{
    if(!data?.libros||abort.signal.aborted)return;
    const dos=data.libros.find(b=>b.libro===2);
    el.querySelector('[data-en-index]').textContent='Biblioteca · Libro I completo'+(dos?.estado==='parcial'?' · Libro II en edición ('+cantidad(dos.parrafos,'párrafo','párrafos')+')':dos?.estado==='indice'?' · Libro II en preparación':'');
  }).catch(()=>{});
  cargar('/lab/n1u1935e-nucleos-semanticos.json',['argumentos','preguntas'],cat=>{
    const ns=cat.nucleos, hs=cat.horizontes_abiertos;
    if(!Array.isArray(ns)||!Array.isArray(hs)||!ns.every(n=>Array.isArray(n.evidencias))||!hs.every(q=>q.id&&q.estado))throw Error();
    const citas=ns.reduce((s,n)=>s+n.evidencias.length,0);
    const abiertas=hs.filter(q=>q.estado==='pendiente');
    return [
      [cantidad(ns.length,'núcleo','núcleos'),cantidad(citas,'vínculo con evidencias','vínculos con evidencias')],
      [cantidad(abiertas.length,'interrogante abierto','interrogantes abiertos'),cantidad(abiertas.filter(q=>q.eje_candidato==='Formación humana').length,'pregunta','preguntas')+' en Formación humana']
    ];
  });
  cargar('/api/labo/paseos',['paseos'],doc=>{
    const ed=doc.edicion;
    if(!Array.isArray(ed?.paseos)||!ed.episodios)throw Error();
    const ps=ed.paseos.filter(p=>p.coleccion==='Cierre libro uno');
    const ids=new Set();
    function contar(xs){
      for(const b of xs){
        if(b.tipo==='episodio'){
          if(!Object.hasOwn(ed.episodios,b.id))throw Error();
          ids.add(b.id);
        }
        if(Array.isArray(b.contenido))contar(b.contenido);
      }
    }
    let n=0;
    for(const p of ps){
      contar(p.presentacion);
      for(const a of p.paradas){n++;contar(a.bloques);}
    }
    return [[cantidad(ps.length,'paseo','paseos'),(ps.length===1?ps[0].titulo+' · ':'')+cantidad(n,'parada','paradas')+' · '+cantidad(ids.size,'episodio','episodios')]];
  });
  return ()=>abort.abort();
}