import {notasCapitulo} from '../lab/notasII.js'
import {notasLector} from '../lab/notasLaterales.js';
import { esc } from '../ui.js';
import { resolveCitation } from './text.js';
import { chapterNavigation, renderChapter } from './render.js';
import { controlesTamanoLector, actualizarLectura, cambiarTamanoLector } from './fontPreferences.js';

export function createPassageModal(App) {
  const dialog = document.createElement('dialog');
  dialog.className = 'reader-modal';
  dialog.setAttribute('aria-labelledby', 'reader-modal-title');
  document.body.appendChild(dialog);
  let books=[],request=0;
  let book = null, chapterNumber = null, passage = null, opener = null, destroyed = false;
  const close = () => {
    if (dialog.open && typeof dialog.close === 'function') dialog.close();
    else dialog.removeAttribute('open');
  };
  dialog.addEventListener('close', () => { if (opener?.isConnected) opener.focus(); });
  dialog.addEventListener('cancel', () => { if (opener?.isConnected) opener.focus(); });
  dialog.addEventListener('click', e => {
    if (e.target === dialog || e.target.closest('[data-reader-close]')) { close(); return; }
    const adjustment = e.target.closest('[data-reader-font-step]');
    if (adjustment) { cambiarTamanoLector(dialog, Number(adjustment.dataset.readerFontStep)); return; }
    const direction = e.target.closest('[data-reader-direction]');
    if (direction && book) {
      const index = book.chapters.findIndex(c => c.number === chapterNumber);
      const next = book.chapters[index + Number(direction.dataset.readerDirection)];
      if (next) { chapterNumber = next.number; render(false); }
    }
  });
  dialog.addEventListener('change', e => {
    if(e.target.matches('[data-en-book]')){
      book=books.find(b=>b.id===e.target.value);
      chapterNumber=passage?.book===book.id?passage.chapter:book.chapters[0].number;
      render(true);
      dialog.querySelector('[data-en-book]')?.focus();
      return;
    }
    if (e.target.matches('[data-reader-chapter]')) { chapterNumber = Number(e.target.value); render(false); }
  });
  function render(highlight) {
    const chapter = book.chapters.find(c => c.number === chapterNumber);
    const target = passage?.book===book.id && passage.chapter === chapterNumber ? passage : null;
    dialog.innerHTML = `<header class="reader-modal-head"><div><h2 id="reader-modal-title" tabindex="-1">Libro ${esc(book.id)} · Capítulo ${chapterNumber}</h2>
      <p>${target ? `${esc(target.title)} · ${esc(target.id)}` : esc(book.title)}</p></div><button type="button" data-reader-close aria-label="Cerrar lectura">×</button></header>
      <div class="reader-modal-bar">${books.length>1?`<label>Libro <select data-en-book aria-label="Elegir libro">${books.map(b=>`<option ${book===b?'selected':''}>${esc(b.id)}</option>`).join('')}</select></label>`:''}${chapterNavigation(book, chapterNumber)}${controlesTamanoLector()}</div>
      ${target?.approximate ? '<p class="reader-anchor-note">Este pasaje aún no tiene subdivisión tagueada. Se resalta el párrafo completo localizado por las marcas Bekker del original.</p>' : ''}
      ${target && (!target.es.length || !target.gr.length) ? '<p class="reader-anchor-note">El fragmento exacto se resalta en la lengua con ancla disponible; la otra columna conserva el párrafo paralelo completo.</p>' : ''}
      <div class="reader-modal-body" tabindex="0" aria-label="Texto del capítulo en castellano y griego">${renderChapter(chapter, target)}</div>`;
    actualizarLectura(dialog);
    dialog.querySelector('#reader-modal-title').focus();
    const body = dialog.querySelector('.reader-modal-body');
    notasLector(body,book.id);
    notasCapitulo(body,book);
    body.scrollTop = 0;
    if (highlight) {
      const selected = body.querySelector('.reader-paragraph--selected');
      selected?.scrollIntoView?.({ block: 'start', behavior: 'instant' });
    }
  }
  async function open(reference, trigger) {
    const mine=++request;
    opener = trigger || document.activeElement;
    dialog.innerHTML = '<header class="reader-modal-head"><h2 id="reader-modal-title">Cargando texto…</h2><button type="button" data-reader-close aria-label="Cerrar lectura">×</button></header>';
    if (!dialog.open) {
      if (typeof dialog.showModal === 'function') dialog.showModal();
      else dialog.setAttribute('open', '');
    }
    try {
      const library = await App.getLibrary();
      if (destroyed || !dialog.open || mine!==request) return;
      books=library.books;
      passage = resolveCitation(library, reference);
      if (!passage) throw new Error('El pasaje no está disponible de forma inequívoca en esta edición.');
      book = library.books.find(b => b.id === passage.book);
      chapterNumber = passage.chapter;
      render(true);
    } catch (error) {
      if (!destroyed && mine===request && dialog.open) dialog.innerHTML = `<header class="reader-modal-head"><h2 id="reader-modal-title">Lectura de la cita</h2><button type="button" data-reader-close aria-label="Cerrar lectura">×</button></header><p class="reader-anchor-note">${esc(error.message)}</p>`;
    }
  }
  return { open, destroy() { destroyed = true; close(); dialog.remove(); } };
}

// Cada referencia se enlaza por separado, preservando citas de otras obras.
export function citationHTML(text,library=null) {
  const value = String(text || '');
  const re = /\d{4}[ab]\d+(?:[–—-](?:\d{4})?[ab]?\d+)?/g;
  let html = '', last = 0;
  for (const match of value.matchAll(re)) {
    html += esc(value.slice(last, match.index));
    const page = Number(match[0].slice(0, 4));
    const prefix=value.slice(0,match.index).match(/\bEN\s+(I{1,3}|IV|V|VI{1,3}|IX|X)\b(?:\.\d+)?[, ·\s]*$/i);
    const id=prefix?.[1].toUpperCase();
    const libro=id?['','I','II'].indexOf(id):null;
    const reference=libro?{obra:'EN',libro,ref:match[0]}:match[0];
    html += (library?!!resolveCitation(library,reference):(!id||id==='I')&&page>=1094&&page<=1103)
      ? `<button type="button" class="citation-link" data-citation="${esc(match[0])}"${libro?' data-en-libro="'+libro+'"':''} aria-label="Leer pasaje ${esc(match[0])}">${esc(match[0])}</button>`
      : esc(match[0]);
    last = match.index + match[0].length;
  }
  return html + esc(value.slice(last));
}
