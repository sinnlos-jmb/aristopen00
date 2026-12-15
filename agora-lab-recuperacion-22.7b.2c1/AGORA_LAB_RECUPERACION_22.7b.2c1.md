# Ágora · 22.7b.2c.1 — Migración de Búsqueda y Vectorial

Base consultada: `sinnlos-jmb/aristopen00`, rama `updating`, commit `3f7677fb359b14394765bfb1b401088c9f83f4bc`. El router ya contiene la protección contra fallos obsoletos (blob `b38ac018049249b8d2ef377b03edeafc5332f125`).

## Instalación

Descomprimir el ZIP en la raíz del repositorio. Desde esa raíz ejecutar:

```sh
node agora-lab-recuperacion-22.7b.2c1/instalar-22.7b.2c1.mjs
```

El instalador comprueba los hashes de los diez archivos de origen y anclas exactas, prepara los archivos en un repositorio Git temporal, comprueba sintaxis y genera `agora-lab-recuperacion-22.7b.2c1.patch`. Ejecuta `git apply --check` sobre la copia local. No modifica los archivos de la aplicación en este modo. Si hay una incompatibilidad, detenerse: no forzar los hashes. Las diferencias CRLF pueden requerir revisar la configuración Git y la comprobación de aplicación; no se fuerza el parche.

Si termina correctamente:

```sh
git apply agora-lab-recuperacion-22.7b.2c1.patch
```

Alternativa: ejecutar el instalador con `--apply`. No ejecutar ambos procedimientos. No realiza commit, push ni cambios en MariaDB. El archivo generado puede inspeccionarse antes de instalar.

## Cambios previstos

- `/#/lab/labo-buscar` y `/#/lab/labo-vectorial` en Consultas y recuperación; mismos motores, no iframe ni segundo router. El resto de Labo conserva sus enlaces históricos. Las URL `/labo/#/buscar` y `/labo/#/vectorial` siguen funcionando.
- Una vista nativa por navegación: DOM aislado con Shadow DOM, CSS histórico adaptado al tema explícito de Ágora, observador de tema liberado al salir. Se reutilizan los renderizadores, el historial de IndexedDB y la configuración de localStorage; la vista vuelve a cargar el corpus activo al entrar y el estado de trabajo no guardado se reinicia al salir. Los parámetros guardados en la URL de Búsqueda se recuperan.
- El router conserva el hash completo y resuelve la ruta sin la query únicamente para estas dos vistas. El buscador usa un adaptador de escritura de URL, que rechaza cambios si se abandonó la vista. AbortController en la carga de corpus y las peticiones de recuperación; los resultados tardíos no actualizan una vista cerrada ni su hash. Una escritura en IndexedDB ya iniciada puede completarse, como antes; no se agrega ningún envío de información ni cambio de política de almacenamiento.
- Vectorial lee texto y tags de `/api/labo/lectura?revision=...` en la misma instantánea. Un conflicto de revisión impide construir el índice. Los enlaces a fichas solo se muestran cuando están los tres archivos editoriales y corresponden a esa revisión. TF-IDF/coseno es recuperación léxica vectorizada, no embeddings ni inferencia.
- Se adaptan las pruebas de 22.7b.2b al hecho de que dos accesos ya son nativos. Los siete accesos restantes conservan el funcionamiento anterior. No se cambia la gramática Cypher ni se migra aún el motor de diálogos.

## Pruebas

```sh
node --test public/scripts/check-retrieval-lifecycle.mjs public/scripts/check-lab-unification.mjs
```

Si se incorporó el archivo del parche anterior: `node --test public/scripts/check-router-race.mjs` (si se guardó en otra ubicación, adaptar el argumento).

En el entorno de preparación se ejecutaron ocho pruebas de ciclo de vida y router con Node 22 (8/8) y las cuatro del parche anterior sobre el router con el nuevo tratamiento de parámetros (4/4). Se verificó el hash del router de base y se contrastaron anclas críticas con los archivos reales de GitHub. Sintaxis de los módulos nuevos e instalador verificada. No se pudo clonar el repo (DNS sin acceso a GitHub desde el contenedor), así que no se ejecutó el instalador completo contra el árbol original, ni las pruebas de unificación sobre todos los archivos, ni navegador/MariaDB. El instalador realiza sus propias comprobaciones localmente antes de aplicar.

## Validación local

1. En Laboratorio > Consultas y recuperación, abrir Búsqueda y Vectorial: permanecen sidebar y pestañas de Ágora.
2. Búsqueda libre: consultar, cambiar filtros, seleccionar evidencias, guardar evaluación; verificar historial desde Labo.
3. Constructor: seleccionar objetos en modal, ejecutar una búsqueda guiada, limpiar y deshacer. Recargar la URL con parámetros y comprobar recuperación de la consulta.
4. Iniciar una búsqueda y cambiar a Diálogo antes de que termine: no debe cambiar la ruta, ni aparecer el error o resultado obsoleto. Volver y repetir.
5. Vectorial: buscar `felicidad actividad`, contrastar `posesión virtud`, cambiar filtros, abrir citas bilingües, exportar JSON. Si la revisión cambió, recargar la vista; si las fichas no corresponden, no se deben ver sus enlaces.
6. Comprobar los temas claro y oscuro, incluyendo modal y resultados; navegación móvil y scroll. No se ha validado el Shadow DOM en el navegador real.
7. Confirmar que las URL históricas y el resto del catálogo conservan su acceso.

Siguiente: 22.7b.2c.2, recorridos y stream; después configuración e historial y eventual retiro de accesos históricos redundantes, tras comprobar paridad.
