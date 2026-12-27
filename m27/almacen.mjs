import {leer,validar,firma} from './paseos.mjs'
import {strict as assert} from 'node:assert'

const tablas=['agora_paseos_ediciones','agora_paseos_usos']
export async function existe(db){
 const filas=await db.query('SELECT TABLE_NAME AS nombre, ENGINE AS motor FROM information_schema.TABLES WHERE TABLE_SCHEMA=DATABASE() AND TABLE_NAME IN (?,?)',tablas)
 for(const f of filas)assert.equal(f.motor,'InnoDB','Se necesita InnoDB para la publicación atómica')
 return filas.length
}
export async function preparar(db){
 // DDL separado de la transacción editorial. Permite reanudar un alta interrumpida.
 await db.query(`CREATE TABLE IF NOT EXISTS agora_paseos_ediciones (
   numero BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
   anterior BIGINT UNSIGNED NULL,
   huella CHAR(64) CHARACTER SET ascii NOT NULL,
   publicada DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
   contenido LONGTEXT NOT NULL,
   UNIQUE KEY una_sucesora (anterior),
   FOREIGN KEY (anterior) REFERENCES agora_paseos_ediciones(numero),
   CHECK (JSON_VALID(contenido))
 ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_bin`)
 await db.query(`CREATE TABLE IF NOT EXISTS agora_paseos_usos (
   numero BIGINT UNSIGNED NOT NULL,
   paseo VARCHAR(80) NOT NULL, parada VARCHAR(80) NOT NULL,
   posicion INT UNSIGNED NOT NULL, episodio VARCHAR(80) NOT NULL,
   PRIMARY KEY (numero,paseo,parada,posicion),
   KEY por_episodio (episodio,numero),
   FOREIGN KEY (numero) REFERENCES agora_paseos_ediciones(numero)
 ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_bin`)
 assert.equal(await existe(db),2,'Revisá el alta de las tablas')
}
function usos(ed){
 const filas=[]
 for(const p of ed.paseos)for(const a of [{id:'inicio',bloques:p.presentacion},...p.paradas]){
   let posicion=0
   function visitar(xs){
    for(const b of xs){
     if(b.tipo==='episodio')filas.push([p.id,a.id,++posicion,b.id])
     if(Array.isArray(b.contenido))visitar(b.contenido)
    }
   }
   visitar(a.bloques)
 }
 return filas
}
export async function comprobar(db,doc){
 const rows=await db.query('SELECT paseo,parada,posicion,episodio FROM agora_paseos_usos WHERE numero=?',[doc.revision.split('-')[0]])
 assert.deepEqual(rows.map(x=>[x.paseo,x.parada,x.posicion,x.episodio]).sort(),usos(doc.edicion).sort(),'El índice de episodios no coincide con la edición')
}
export async function exclusivo(db,fn){
 const [r]=await db.query("SELECT GET_LOCK(CONCAT('agora.paseos.',LEFT(DATABASE(),48)),10) AS permiso")
 assert.equal(Number(r.permiso),1,'Otra publicación en curso')
 try{return await fn()}finally{await db.query("SELECT RELEASE_LOCK(CONCAT('agora.paseos.',LEFT(DATABASE(),48))) AS liberado")}
}
export async function publicar(db,base,ed,catalogo){
 validar(ed,catalogo)
 const contenido=JSON.stringify(ed)
 const huella=firma(contenido)
 await db.beginTransaction()
 try{
  const actual=await leer(db)
  assert.equal(actual?.revision??null,base,'La edición cambió. Volvé a exportar antes de publicar.')
  if(actual?.revision.endsWith('-'+huella)){await db.commit();return actual}
  const anterior=base?.split('-')[0]??null
  const r=await db.query('INSERT INTO agora_paseos_ediciones (anterior,huella,contenido) VALUES (?,?,?)',[anterior,huella,contenido])
  const filas=usos(ed)
  for(const fila of filas)await db.query('INSERT INTO agora_paseos_usos (numero,paseo,parada,posicion,episodio) VALUES (?,?,?,?,?)',[r.insertId,...fila])
  const nueva=await leer(db)
  assert.equal(nueva.revision,r.insertId+'-'+huella,'Revisá la escritura en MariaDB')
  await comprobar(db,nueva)
  await db.commit()
  return nueva
 }catch(e){await db.rollback();throw e}
}
