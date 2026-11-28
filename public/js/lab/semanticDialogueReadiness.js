// N1-U.19.3.6b.1: estado explícito de la interfaz. El servidor valida otra vez.
const isHash=x=>typeof x==='string'&&/^[a-f0-9]{64}$/.test(x);
export function semanticHashStatus(data){
 const actual=data?.options?.textHash,expected=data?.pilot?.texto?.sha256;
 if(!isHash(actual))return 'Falta SHA-256 del servidor. Reiniciá Express con el parche instalado y recargá la página.';
 if(!isHash(expected))return 'El catálogo no tiene un SHA-256 válido. Revisá el archivo del piloto.';
 if(actual!==expected)return `El texto activo difiere del catálogo. SHA-256 activo: ${actual}; esperado: ${expected}. No se enviará al LLM. Revisá la versión del texto antes de continuar.`;
 return '';
}
export function semanticDialogueBlocker({loadState,loadError,data,result,automatic}){
 if(loadState==='loading')return 'Todavía se está cargando y verificando el corpus.';
 if(loadState!=='ready'||!data)return loadError||'No se pudo verificar el corpus.';
 if(!data.options?.revision)return 'Falta la revisión activa. Recargá el Laboratorio.';
 if(data.check?.issues?.length||data.options.contractIssues?.length||data.options.graphIssues?.length)return 'Hay incidencias de integridad. No se enviará al LLM.';
 const hashError=semanticHashStatus(data);if(hashError)return hashError;
 if(!automatic&&!result?.rows?.length)return 'Ejecutá primero una consulta con resultados (botón Consultar).';
 if(!automatic&&result.rows.length>12)return 'Reducí LIMIT a 12 o menos y ejecutá nuevamente la consulta.';
 return '';
}
