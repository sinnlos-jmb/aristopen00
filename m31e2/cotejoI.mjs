// Desde la instalación M3.1d, antes de cambiar la consulta. Solo lectura.
import {cargar} from '../m31e1/carga.mjs'
import {verificarI,lex} from './pruebas.mjs'
try{
 const {g}=await cargar(false)
 verificarI(g)
 const previos=[...g.nodes.values()].filter(n=>n.label==='Lexema'&&(n.props.idioma==='grc'||n.key.startsWith('lex.grc.')))
 for(const x of lex.ocurrencias){
  const ls=previos.filter(n=>n.props.lema?.normalize('NFC')===x.lema.normalize('NFC'))
  if(ls.length>1)throw Error('Revisá la homografía de '+x.lema)
  if(x.lema==='ἕξις'&&ls[0]?.key!=='lex.grc.hexis')throw Error('Revisá ἕξις en M2.3q')
 }
}catch(e){console.error('M3.1e.2 · cotejo de I ·',e.sql||e.sqlState||e.errno?'revisar MariaDB':String(e.message).slice(0,320));process.exitCode=1}
