import {montarNotas,notasLector} from '../lab/notasLaterales.js';
// Biblioteca: capítulos cargados en el DOM sólo cuando el usuario los abre.
import { esc } from '../ui.js';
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
  let loading = false;
  const sincronizarTamano = () => actualizarLectura(el);
  document.addEventListener?.('agora:reader-font-change', sincronizarTamano);

  function chapterKey(book, chapter) { return `${book}:${chapter}`; }

  // Un único listener para todos los capítulos, incluso después de reintentar.
  el.addEventListener('toggle', event => {
    const details = event.target;
    if (!details.matches?.('.reader-chapter') || !details.open) return;
    const content = details.querySelector('.reader-chapter-content');
    if (!content) return;
    const chapter = chapters.get(chapterKey(content.dataset.book, content.dataset.chapter));
    if (!chapter) {
      content.textContent = 'No se encontró el capítulo solicitado.';
      return;
    }
    currentReading={book:booksById.get(content.dataset.book),chapter};
    if(content.dataset.loaded==='true')return;
    try {
      content.innerHTML = renderChapter(chapter);
      for(const article of content.querySelectorAll('.reader-paragraph[data-paragraph]')){
        const button=document.createElement('button');button.type='button';button.className='btn';button.dataset.readerManualParagraph=article.dataset.paragraph;button.textContent='Agregar párrafo al manual';article.append(button);
      }
      notasLector(content,content.dataset.book);
      content.dataset.loaded = 'true';
    } catch (error) {
      content.textContent = `No se pudo mostrar este capítulo: ${error.message}`;
    }
  }, true); // El evento toggle no burbujea; lo capturamos en la raíz.

  async function loadAndRender() {
    if (loading) return;
    loading = true;
    el.innerHTML = '<div class="reading-catalog__loading" role="status">Recargando la biblioteca…</div>';
    try {
      const library = await App.getLibrary();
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
            description: 'Texto original y traducción al castellano. El texto se carga progresivamente; el tagueo avanza por capítulos.',
          })}
          <div class="agora-reading-controls">${controlesTamanoLector()} <button type="button" class="btn" data-reader-manual-open>Mi manual personal</button></div>
          <details class="card" data-signos-libro-i>
            <summary style="cursor:pointer;padding:.65rem 1rem">Cómo leer los signos de esta edición</summary>
            <div style="padding:0 1rem 1rem;line-height:1.55">
              <p><strong>En el griego</strong>, [15] indica una línea de la edición de referencia. Los corchetes en [μακαρίζομεν] señalan palabras que la edición griega pone en cuestión. Los signos ⟨καὶ⟩ indican un suplemento editorial.</p>
              <p><strong>En castellano</strong>, [causa] indica una palabra que añadimos para facilitar la lectura. El griego entre paréntesis puede abreviar la expresión del original, como en (ἀμφοῖν φίλοιν) en §13.</p>
            </div>
          </details>
          ${books.map((book, index) => `
            <details class="reader-book" ${index === 0 ? 'open' : ''}>
              <summary><span>Libro ${esc(book.id)} · ${esc(book.title)}</span><span class="reader-summary__icon" aria-hidden="true">↓</span></summary>
              ${book.chapters.map(chapter => `
                <details class="reader-chapter">
                  <summary><span>Capítulo ${esc(chapter.number)}</span><span class="reader-summary__icon" aria-hidden="true">+</span></summary>
                  <div class="reader-chapter-content" data-book="${esc(book.id)}" data-chapter="${esc(chapter.number)}"></div>
                </details>`).join('')}
            </details>`).join('')}
        </div>
        ${renderSiteFooter()}`;
      montarNotas(el.querySelector('.agora-reading-controls'),'');
      actualizarLectura(el);
    } catch (error) {
      el.innerHTML = `<div class="empty reading-catalog__error">
        <p>No se pudo conectar al servidor Bekker: ${esc(error.message)}</p>
        <button type="button" class="btn btn--primary" data-retry>Reintentar conexión</button>
      </div>`;
    } finally {
      loading = false;
    }
  }

  el.addEventListener('click', event => {
    const add=event.target.closest('[data-reader-manual-paragraph]'),open=event.target.closest('[data-reader-manual-open]');
    if(add||open){try{el.querySelector('[data-reader-manual-error]')?.remove();if(open)manualAccess.open();else{const host=add.closest('.reader-chapter-content');const book=booksById.get(host.dataset.book),chapter=chapters.get(chapterKey(host.dataset.book,host.dataset.chapter));const ps=chapter?.paragraphs.filter(p=>String(p.number)===add.dataset.readerManualParagraph)||[];if(ps.length!==1)throw Error('Párrafo no localizado de manera inequívoca.');currentReading={book,chapter};manualAccess.offer(readerManualMaterial(book,chapter,ps[0]));}}catch(error){manualFailure(add||open,error);}return;}
    const ajuste = event.target.closest('[data-reader-font-step]');
    if (ajuste) { cambiarTamanoLector(el, Number(ajuste.dataset.readerFontStep)); return; }
    if (event.target.closest('[data-retry]')) loadAndRender();
  });

  await loadAndRender();
  return { el, destroy() { manualAccess.destroy(); document.removeEventListener?.('agora:reader-font-change', sincronizarTamano); } };
}
