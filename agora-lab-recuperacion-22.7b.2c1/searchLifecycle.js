// Las vistas históricas pueden seguir usando los mismos motores.
export const searchActive = app => app.active?.() !== false;
export function replaceSearchUrl(app, hash) {
  if (!searchActive(app)) return false;
  if (app.replaceSearchUrl) return app.replaceSearchUrl(hash);
  history.replaceState(null, '', hash);
  return true;
}
export function nativeSearchHash(hash) {
  if (!/^#\/buscar(?:\?|$)/.test(hash)) throw Error('Ruta de búsqueda inválida.');
  return hash.replace(/^#\/buscar/, '#/lab/labo-buscar');
}
export function retrievalRoute(hash) {
  const m = /^#\/lab\/(labo-buscar|labo-vectorial)(?:\?(.*))?$/.exec(hash);
  if (!m) return null;
  return { id:m[1], section:m[1]==='labo-buscar'?'buscar':'vectorial', query:new URLSearchParams(m[2]||'') };
}
export function createRetrievalLifetime(id,{getHash=()=>location.hash,replace=hash=>history.replaceState(null,'',hash)}={}) {
  const abort=new AbortController();
  const active=()=>!abort.signal.aborted&&retrievalRoute(getHash())?.id===id;
  return {signal:abort.signal,active,replaceSearchUrl(hash){if(!active()||id!=='labo-buscar')return false;replace(nativeSearchHash(hash));return true;},destroy(){abort.abort();}};
}
