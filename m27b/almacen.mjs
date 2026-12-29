import {leer,resolver,firma} from './notas.mjs'
import {strict as assert} from 'node:assert'

const tablas=['agora_notas_ediciones','agora_notas_usos']
export async function existe(db){
 const filas=await db.query('SELECT TABLE_NAME AS nombre, ENGINE AS motor FROM information_schema.TABLES WHERE TABLE_SCHEMA=DATABASE() AND TABLE_NAME IN (?,?)',tablas)
 for(const f of filas)assert.equal(f.motor,'InnoDB','Se necesita InnoDB para la publicación atómica')
 return filas.length
}
export async function preparar(db){
 // DDL separado de la transacción editorial. Permite reanudar un alta interrumpida.
 await db.query(`CREATE TABLE IF NOT EXISTS agora_notas_ediciones (
   numero BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
   anterior BIGINT UNSIGNED NULL,
   huella CHAR(64) CHARACTER SET ascii NOT NULL,
   publicada DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
   contenido LONGTEXT NOT NULL,
   UNIQUE KEY una_sucesora (anterior),
   FOREIGN KEY (anterior) REFERENCES agora_notas_ediciones(numero),
   CHECK (JSON_VALID(contenido))
 ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_bin`)
 await db.query(`CREATE TABLE IF NOT EXISTS agora_notas_usos (
   numero BIGINT UNSIGNED NOT NULL,
   destino VARCHAR(190) NOT NULL, nota VARCHAR(100) NOT NULL,
   posicion INT UNSIGNED NOT NULL, motivo VARCHAR(400) NOT NULL,
   PRIMARY KEY (numero,destino,nota), UNIQUE KEY lugar (numero,destino,posicion),
   KEY por_nota (nota,numero),
   FOREIGN KEY (numero) REFERENCES agora_notas_ediciones(numero)
 ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_bin`)
 assert.equal(await existe(db),2,'Revisá el alta de las tablas')
}
export function usos(ed){
 const contador=new Map()
 return ed.usos.map(u=>{
  const i=(contador.get(u.destino)||0)+1;contador.set(u.destino,i)
  return [u.destino,u.nota,i,u.motivo]
 })
}
export async function comprobar(db,doc){
 const rows=await db.query('SELECT destino,nota,posicion,motivo FROM agora_notas_usos WHERE numero=?',[doc.revision.split('-')[0]])
 assert.deepEqual(rows.map(x=>[x.destino,x.nota,Number(x.posicion),x.motivo]).sort(),usos(doc.edicion).sort(),'El índice de notas difiere de la edición')
}
export async function exclusivo(db,fn){
 const [r]=await db.query("SELECT GET_LOCK(CONCAT('agora.notas.',LEFT(DATABASE(),48)),10) AS permiso")
 assert.equal(Number(r.permiso),1,'Otra publicación en curso')
 try{return await fn()}finally{await db.query("SELECT RELEASE_LOCK(CONCAT('agora.notas.',LEFT(DATABASE(),48))) AS liberado")}
}
export async function publicar(db,base,ed,catalogo){
 resolver(ed,...catalogo)
 const contenido=JSON.stringify(ed)
 const huella=firma(contenido)
 await db.beginTransaction()
 try{
  const actual=await leer(db)
  assert.equal(actual?.revision??null,base,'La edición cambió. Volvé a exportar antes de publicar.')
  if(actual?.revision.endsWith('-'+huella)){await db.commit();return actual}
  const anterior=base?.split('-')[0]??null
  const r=await db.query('INSERT INTO agora_notas_ediciones (anterior,huella,contenido) VALUES (?,?,?)',[anterior,huella,contenido])
  const filas=usos(ed)
  for(const fila of filas)await db.query('INSERT INTO agora_notas_usos (numero,destino,nota,posicion,motivo) VALUES (?,?,?,?,?)',[r.insertId,...fila])
  const nueva=await leer(db)
  assert.equal(nueva.revision,r.insertId+'-'+huella,'Revisá la escritura en MariaDB')
  await comprobar(db,nueva)
  await db.commit()
  return nueva
 }catch(e){await db.rollback();throw e}
}
