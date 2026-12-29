# Ágora · M2.7a.5.1 · Fedro ante el tribunal

Revisión editorial opcional de la escena introductoria de «El argumento del érgon humano». Conserva el texto bilingüe, las articulaciones, las dos lecturas, los doce interrogantes y la hipótesis general. Las preguntas de Fedro pertenecen a la escena. La nueva nota lateral distingue la lectura del equipo de los pasajes de la Ética nicomáquea.

## Instalación

Extraé m27a51 en la raíz del repositorio con M2.7a.5 ya aplicada. Conservá las carpetas anteriores, incluida m27a5. Desde la raíz, con MariaDB activa, simulá primero.

```sh
node m27a51/migracion.mjs --check
```

Si la simulación termina correctamente y te convence el caso, detené el servidor de la aplicación, mantené MariaDB activa y evitá ediciones simultáneas.

```sh
node m27a51/migracion.mjs --aplicar
node m27a51/migracion.mjs --check
```

Reiniciá el servidor y verificá la aplicación.

```sh
node m27a51/migracion.mjs --app
```

Recargá sin caché la ficha comparativa del érgon. Revisá «Fedro ante el tribunal» y desplegá «Nota nuestra · La virtud completa y el ejercicio del λόγος». Después alterná las lecturas A y B. Para esta revisión utilizá el verificador de m27a51, ya que el de m27a5 espera la versión original de la escena.

## Alcance y reversión

Se modifica el caso de Fedro en el documento editorial del Libro I y su presentación en public/js/lab/ergonEstudio.js. El respaldo se guarda en ~/.agora/respaldos. Para volver a la escena anterior, antes de otras ediciones y con la aplicación detenida, ejecutá desde la misma instalación.

```sh
node m27a51/migracion.mjs --revertir
node m27a5/migracion.mjs --check
```

Reiniciá la aplicación. Ante una discrepancia de revisión o de archivos, conservá la salida para examinarla.
