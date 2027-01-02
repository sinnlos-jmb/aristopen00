import {notasCapitulo,indiceNotasII} from '../lab/notasII.js'
import {montarNotas,notasLector} from '../lab/notasLaterales.js';
// Biblioteca: capítulos cargados en el DOM sólo cuando el usuario los abre.
import { esc } from '../ui.js';
import { direccion } from '../reader/text.js';
import { createPassageModal } from '../reader/modal.js';
import { renderChapter } from '../reader/render.js';
import { renderCatalogHeader, renderSiteFooter } from './shared.js';
import { controlesTamanoLector, actualizarLectura, cambiarTamanoLector } from '../reader/fontPreferences.js';

import { createManualAccess } from '../lab/personalManualAccess.js';
import { readerManualMaterial, collectReaderMaterials } from '../lab/personalManualExternalSources.js';

export async function createReadingView(App) {
  const el = document.createElement('div');
  el.className = 'scrollable has-scroll catalog-view reading-catalog';
  let chapters = new Map(), booksById = new Map(), currentReading = null;
  const manualAccess = createManualAccess({getMaterials:()=>currentReading?collectReaderMaterials(currentReading.book,currentReading.chapter):{materials:[],warnings:[]}});
  function manualFailure(button,error){el.querySelector('[data-reader-manual-error]')?.remove();const p=document.createElement('p');p.dataset.readerManualError='1';p.setAttribute('role','alert');p.textContent=error.message;button.after(p);}
  let loading = false, library, modal, disposed=false;
  const meta=b=>b.chapters.flatMap(c=>c.paragraphs);
  const cantidad=(n,p)=>n+' '+p+(n===1?'':'s');
  function volumenes(){
    return library.books.map(b=>`<button type="button" class="en-volume" data-volume="${esc(b.id)}" aria-pressed="${b.id==='I'}">
      <strong>Libro ${esc(b.id)} · ${b.id==='I'?'Completo':'En edición'}</strong>
      <span>${esc(b.title)}</span><small>${cantidad(b.chapters.length,'capítulo')} · ${cantidad(meta(b).length,'párrafo')}</small></button>`).join('')+
      (booksById.has('II')?'':`<div class="en-volume"><strong>Libro II</strong><span>${library.avisoII?'Lectura no disponible':'En preparación'}</span>
      ${library.avisoII?`<small role="alert">${esc(library.avisoII)}</small><button class="btn" data-retry>Reintentar</button>`:'<small>El índice se ampliará con cada párrafo revisado.</small>'}</div>`);
  }
  function seleccionar(id){
    const b=booksById.get(id);
    if(!b)return;
    for(const btn of el.querySelectorAll('[data-volume]'))btn.setAttribute('aria-pressed',String(btn.dataset.volume===id));
    el.querySelector('[data-jump]').innerHTML=meta(b).map(p=>
      `<option value="${direccion(b.id,p.number)}">Libro ${esc(b.id)} · Cap. ${p.chapter} · §${p.number}</option>`).join('');
  }
  function ir(ref){
    const row=library.mapa.get(ref);
    const status=el.querySelector('[data-reading-status]');
    if(!row){status.textContent='Ese párrafo no está disponible en esta edición.';return}
    status.textContent='';
    const {book,chapter,p}=row;
    const host=el.querySelector(`[data-book="${book.id}"][data-chapter="${chapter.number}"]`);
    host.closest('.reader-book').open=true;
    host.closest('.reader-chapter').open=true;
    mostrar(host);
    const article=host.querySelector(`article[data-paragraph="${p.number}"]`);
    el.querySelector('[data-current]')?.removeAttribute('data-current');
    if(article){
      el.querySelector('[data-jump]').value=row.ref;article.dataset.current='1';article.tabIndex=-1;
      article.focus({preventScroll:true});article.scrollIntoView({block:'start'});
    }
  }
  const sincronizarTamano = () => actualizarLectura(el);
  document.addEventListener?.('agora:reader-font-change', sincronizarTamano);

  function chapterKey(book, chapter) { return `${book}:${chapter}`; }

  // Un único listener para todos los capítulos, incluso después de reintentar.
  el.addEventListener('toggle', event => {
    const details = event.target;
    if (!details.matches?.('.reader-chapter') || !details.open) return;
    const content = details.querySelector('.reader-chapter-content');
    if (!content) return;
    mostrar(content);
  },true);
  function mostrar(content){
    const chapter = chapters.get(chapterKey(content.dataset.book, content.dataset.chapter));
    if (!chapter) {
      content.textContent = 'No se encontró el capítulo solicitado.';
      return;
    }
    currentReading={book:booksById.get(content.dataset.book),chapter};
    seleccionar(content.dataset.book);
    const actual=content.querySelector('article[data-current]');
    el.querySelector('[data-jump]').value=direccion(chapter.book,actual?Number(actual.dataset.paragraph):chapter.paragraphs[0].number);
    if(content.dataset.loaded==='true')return;
    try {
      content.innerHTML = renderChapter(chapter);
      for(const article of content.querySelectorAll('.reader-paragraph[data-paragraph]')){
        const button=document.createElement('button');button.type='button';button.className='btn';button.dataset.readerManualParagraph=article.dataset.paragraph;button.textContent='Agregar párrafo al manual';const ref=direccion(chapter.book,Number(article.dataset.paragraph));
        const tools=document.createElement('div');
        tools.className='en-actions';
        tools.innerHTML=`<a href="#/reading?ref=${ref}">Enlace a §${article.dataset.paragraph}</a><button type="button" class="btn" data-en-modal="${ref}">Abrir pasaje</button>`;
        tools.append(button);article.append(tools);
      }
      notasLector(content,content.dataset.book);
      notasCapitulo(content,currentReading.book);
      content.dataset.loaded = 'true';
    } catch (error) {
      content.textContent = `No se pudo mostrar este capítulo: ${error.message}`;
    }
  }

  async function loadAndRender(refresh=false) {
    if (loading) return;
    loading = true;
    el.innerHTML = '<div class="reading-catalog__loading" role="status">Recargando la biblioteca…</div>';
    try {
      library = await App.getLibrary(refresh);
      if(disposed)return;
      const books = library.books || [];
      booksById=new Map(books.map(book=>[String(book.id),book]));currentReading=null;
      chapters = new Map(books.flatMap(book => book.chapters.map(chapter => [
        chapterKey(String(book.id), String(chapter.number)), chapter,
      ])));
      el.innerHTML = `
        <div class="catalog-view__content catalog-view__content--reading">
          ${renderCatalogHeader({
            eyebrow: 'Biblioteca',
            title: 'Ética nicomáquea',
            description: 'Elegí un libro para ir a un párrafo o desplegá los capítulos para leerlos en paralelo.',
          })}
          <div class="en-index" role="group" aria-label="Libros de la Ética">${volumenes()}</div>
          <div class="en-jump"><label for="en-p">Ir al texto</label><select id="en-p" data-jump></select>
            <button type="button" class="btn btn--primary" data-go>Ir al párrafo</button>
            <span role="status" data-reading-status></span></div>
          <div class="agora-reading-controls">${controlesTamanoLector()} <button type="button" class="btn" data-reader-manual-open>Mi manual personal</button></div>
          <details class="card" data-signos-libro-i>
            <summary style="cursor:pointer;padding:.65rem 1rem">Cómo leer los signos · Ejemplos del Libro I</summary>
            <div style="padding:0 1rem 1rem;line-height:1.55">
              <p><strong>En el griego</strong>, [15] indica una línea de la edición de referencia. Los corchetes en [μακαρίζομεν] señalan palabras que la edición griega pone en cuestión. Los signos ⟨καὶ⟩ indican un suplemento editorial.</p>
              <p><strong>En castellano</strong>, [causa] indica una palabra que añadimos para facilitar la lectura. El griego entre paréntesis puede abreviar la expresión del original, como en (ἀμφοῖν φίλοιν) en §13.</p>
            </div>
          </details>
          ${books.map((book, index) => `
            <details class="reader-book" data-en-volume="${esc(book.id)}" ${index === 0 ? 'open' : ''}>
              <summary><span>Libro ${esc(book.id)} · ${esc(book.title)}</span><span class="reader-summary__icon" aria-hidden="true">↓</span></summary>
              ${book.chapters.map(chapter => `
                <details class="reader-chapter">
                  <summary><span>Capítulo ${esc(chapter.number)}</span><span class="reader-summary__icon" aria-hidden="true">+</span></summary>
                  <div class="reader-chapter-content" data-book="${esc(book.id)}" data-chapter="${esc(chapter.number)}"></div>
                </details>`).join('')}
            </details>`).join('')}
        </div>
        ${renderSiteFooter()}`;
      seleccionar('I');
      const ref=new URLSearchParams(location.hash.split('?')[1]).get('ref');
      if(ref)requestAnimationFrame(()=>{if(!disposed&&el.isConnected)ir(ref)});
      const segundo=booksById.get('II');
      montarNotas(el.querySelector('.agora-reading-controls'),'',segundo?{ampliar:d=>indiceNotasII(d,segundo)}:{});
      actualizarLectura(el);
    } catch (error) {
      el.innerHTML = `<div class="empty reading-catalog__error">
        <p>No se pudo abrir la biblioteca.  ${esc(error.message)}</p>
        <button type="button" class="btn btn--primary" data-retry>Reintentar conexión</button>
      </div>`;
    } finally {
      loading = false;
    }
  }

  el.addEventListener('click', event => {
    const volume=event.target.closest('[data-volume]');
    if(volume){
      seleccionar(volume.dataset.volume);
      el.querySelector('[data-en-volume="'+volume.dataset.volume+'"]').open=true;
      el.querySelector('[data-jump]').focus();return;
    }
    if(event.target.closest('[data-go]')){ir(el.querySelector('[data-jump]').value);return}
    const btn=event.target.closest('[data-en-modal]');
    if(btn){modal??=createPassageModal(App);modal.open(btn.dataset.enModal,btn);return}
    const add=event.target.closest('[data-reader-manual-paragraph]'),open=event.target.closest('[data-reader-manual-open]');
    if(add||open){try{el.querySelector('[data-reader-manual-error]')?.remove();if(open)manualAccess.open();else{const host=add.closest('.reader-chapter-content');const book=booksById.get(host.dataset.book),chapter=chapters.get(chapterKey(host.dataset.book,host.dataset.chapter));const ps=chapter?.paragraphs.filter(p=>String(p.number)===add.dataset.readerManualParagraph)||[];if(ps.length!==1)throw Error('Párrafo no localizado de manera inequívoca.');currentReading={book,chapter};manualAccess.offer(readerManualMaterial(book,chapter,ps[0]));}}catch(error){manualFailure(add||open,error);}return;}
    const ajuste = event.target.closest('[data-reader-font-step]');
    if (ajuste) { cambiarTamanoLector(el, Number(ajuste.dataset.readerFontStep)); return; }
    if (event.target.closest('[data-retry]')) loadAndRender(true);
  });

  await loadAndRender();
  return { el, destroy() { disposed=true;modal?.destroy();manualAccess.destroy(); document.removeEventListener?.('agora:reader-font-change', sincronizarTamano); } };
}
