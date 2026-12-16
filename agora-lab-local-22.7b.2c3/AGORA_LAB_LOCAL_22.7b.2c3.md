# Ágora · 22.7b.2c.3 — Configuración e Historial

Base verificada por GitHub: `57ad81bb7a1dd239adc9b782294168f6f587af44`, rama `updating`, `sinnlos-jmb/aristopen00`.

## Alcance

- `/#/lab/labo-config`: preferencias de búsqueda, alcance, límite, política de voces.
- `/#/lab/labo-historial`: listado de consultas y evaluaciones, exportación/importación JSON, eliminación y repetición de búsqueda.
- Ambos accesos se registran como vistas nativas en Taller editorial, con enlaces internos a Búsqueda, Configuración e Historial. Se reutilizan los renderizadores históricos en Shadow DOM, sin iframe ni segundo router.
- Se mantiene la apariencia de Labo mediante el CSS aislado de la etapa anterior. El repaso integral visual y funcional queda para 22.7b.2d.
- Las rutas `/labo/#/config` y `/labo/#/historial` siguen disponibles. Los dos marcadores históricos Grafos y Agentes permanecen en el catálogo, explícitamente pendientes. No se retira aún Labo.

## Datos y comportamiento

No cambia `eni.labo.config.v1`, la base IndexedDB `eni-labo`, su versión ni el almacén `interacciones`. Se conserva el contrato JSON `eni-labo-history`, versión 1. No hay cambios en MariaDB, API, modelos ni corpus. Los datos existentes se comparten si se abre la aplicación desde el mismo origen y perfil de navegador. Un origen diferente (incluidos distintos puertos) tiene almacenamiento diferente.

Repetir búsqueda recupera consulta libre o JSON del constructor, alcance, criterios todavía registrados y fuentes; ejecuta la consulta contra el corpus activo, no reproduce de manera inmutable los resultados históricos. El límite y la inclusión de voces no estructuradas siguen la configuración vigente, como antes. Los criterios ya inexistentes y las fuentes desconocidas se filtran según el catálogo actual. Sin fuentes válidas se usa `paragraphs`.

El ciclo de vida del adaptador aborta la carga inicial, desconecta el observador del tema y evita que los callbacks obsoletos afecten la vista. El historial serializa sus acciones por render y verifica vigencia después de leer archivos y de esperar a IndexedDB. Si el usuario sale durante la lectura del archivo, no se inicia la importación. Una transacción ya iniciada puede completar; no se promete cancelación o reversión de escrituras ya iniciadas. El servicio histórico de importación no se modifica (puede importar por registros, no garantiza atomicidad de todo el lote). Se escapan los campos de presentación del historial, se restringe la clase de evaluación y se comprueba el ID numérico antes de borrar. No constituye una auditoría completa de seguridad del importador ni de la aplicación.

## Instalación

Extraer el ZIP en la raíz de la copia local. No contiene sustituciones directas de archivos de aplicación. Ejecutar:

```bash
node agora-lab-local-22.7b.2c3/instalar-22.7b.2c3.mjs
```

El instalador verifica cinco blobs originales (admite CRLF normalizado si coincide el hash), comprueba que los cuatro archivos nuevos no existan, realiza sustituciones con anclas únicas, genera el diff en un repositorio temporal, verifica sintaxis de los nueve archivos resultantes, ejecuta las trece pruebas nuevas con las dependencias originales locales, y comprueba `git apply --check` sobre el árbol real. Solo si todo pasa escribe `agora-lab-local-22.7b.2c3.patch`. No modifica el código durante la generación. Revisar y aplicar:

```bash
git apply --check agora-lab-local-22.7b.2c3.patch
git apply agora-lab-local-22.7b.2c3.patch
```

Regresión recomendada desde la raíz después de aplicar:

```bash
node --test public/scripts/check-local-tools.mjs public/scripts/check-local-tools-view.mjs public/scripts/check-lab-unification.mjs public/scripts/check-course-lifecycle.mjs public/scripts/check-retrieval-lifecycle.mjs
```

## Verificaciones realizadas en esta intervención

- Commit y hashes de cinco archivos consultados en GitHub.
- 15 sustituciones del instalador verificadas secuencialmente contra los contenidos originales en GitHub. La vista de historial se reemplaza íntegramente después de validar su hash, para evitar ambigüedades de anclas.
- `node --check` de los módulos nuevos, vista de historial de reemplazo e instalador.
- 13/13 pruebas Node ejecutadas: ocho del ciclo de vida y cinco del renderizador real con DOM, servicios y dependencias simulados. No son pruebas de IndexedDB real ni de navegador. La prueba de aplicación integral del instalador y las regresiones completas se delegan a la copia local; no se clonó el repositorio completo en el contenedor.
- No se ha escrito en el remoto.

## Validación local (conservar una exportación previa antes de probar acciones destructivas)

1. Abrir Laboratorio → Taller editorial → Configuración de recuperación. Cambiar alcance o límite, guardar y abrir Búsqueda; verificar preferencias. Restaurar la configuración deseada.
2. Abrir Historial de consultas y comprobar que aparecen los registros anteriores en el mismo navegador/origen.
3. Repetir una consulta libre y una guiada; comprobar la ruta de la SPA, parámetros, resultados y selección de fuentes. La consulta nueva puede generar resultados distintos de los guardados.
4. Exportar JSON y verificar que puede abrirse como una copia de respaldo. Probar la importación preferentemente con un perfil de prueba, porque agrega entradas. No borrar el historial real para validar un experimento.
5. Salir de Historial durante una lectura pendiente, verificar que la otra vista no es reemplazada y que no inicia una importación tardía.
6. Comprobar las rutas históricas y que los otros cinco instrumentos de Labo continúan accesibles desde el catálogo nativo.
7. Comprobar los temas claro y oscuro. La estética histórica es deliberada en este incremento.

## Siguiente paso

22.7b.2d: repaso integral del Laboratorio, inventario de redundancias, unificación de estilos y componentes comunes y decisión sobre el retiro de las rutas históricas sin perder accesos. Después: 22.7b.3 núcleos proposicionales, 22.7b.4 Cypher Playground y tutorial, luego revisión selectiva del Libro I y Libro II.
