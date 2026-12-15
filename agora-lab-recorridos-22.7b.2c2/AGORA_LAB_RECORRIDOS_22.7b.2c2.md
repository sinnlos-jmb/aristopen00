# Ágora · 22.7b.2c.2 — Recorridos y bot stream

**Base comprobada:** `sinnlos-jmb/aristopen00`, rama `updating`, commit `a7065cf1a97fdf5d4e9446e371833b318c9eca15`.

## Objetivo

Migrar las tres variantes de recorridos desde el Labo histórico a la SPA principal, conservando motores, guiones, pasajes, claves de almacenamiento, importación y exportación. No incorporar IA generativa ni cambiar los contenidos filosóficos. La presentación histórica en Shadow DOM queda deliberadamente para la revisión visual general del Laboratorio, según lo acordado.

| Instrumento | Ruta nativa | Ruta histórica conservada |
|---|---|---|
| Recorrido (fase cero) | `/#/lab/labo-recorrido` | `/labo/#/recorrido` |
| Bot stream | `/#/lab/labo-stream` | `/labo/#/recorrido-stream` |
| Recorrido anterior | `/#/lab/labo-recorrido-anterior` | `/labo/#/recorrido-anterior` |

El catálogo único deja de marcar estas tres entradas como transitorias. Los cuatro accesos restantes (`config`, `historial`, `grafos`, `agentes`) siguen en Labo. Los dos últimos eran marcadores de etapas futuras y no se consideran instrumentos terminados.

## Diseño

- `labCourseView.js`: fábrica de vista nativa, sin segundo router ni iframe. Carga `/api/labo/inicio`, reutiliza los tres renderizadores y aísla su CSS mediante Shadow DOM. Una instancia por montaje, con `AbortController` y observador de tema liberado al salir. Las notificaciones se muestran dentro del host; no dependen del `#toast` histórico.
- `courseLifecycle.js`: vigencia de ruta, construcción de enlaces, registro de streams por raíz DOM (WeakMap). Al abandonar la vista se invalida la sesión y se cancela la animación y sus peticiones. Una sesión anterior no cancela una nueva raíz. Las búsquedas desde el recorrido anterior y el vínculo del stream al recorrido original pasan por rutas nativas cuando corresponde.
- `store.js`: señales opcionales en carga de guion, lectura de fragmentos y comandos; se preservan las comprobaciones de revisión del servidor. No se agregan endpoints. El aborto del navegador impide aplicar respuestas tardías; no garantiza que el servidor no haya empezado a procesarlas.
- `fase-cero.js` y `recorrido.js`: comprueban vigencia antes y después de cargas e importaciones asíncronas, notifican dentro de la vista nativa, evitan modificar navegación global y scroll de ventana en modo nativo. El modal de registro de fase cero conserva su botón de retorno en una clausura local.
- `fase-cero-stream.js`, `stream-container.js`, `stream.js`: sustituyen el estado global de animación por una sesión por raíz, desconectan `MutationObserver` y listener de scroll, cancelan comandos pendientes, evitan aplicar resultados o importaciones tardíos. El enfoque al terminar la animación usa la raíz real (Document o ShadowRoot).
- `main.js` histórico de Labo: invoca el desmontaje de stream con su raíz explícita. No se refactoriza por completo el router histórico.

### Persistencia

Se mantienen las claves `eni.labo.bot.v1`, `eni.labo.fase0.v1`, `eni.labo.fase0.stream.v1`, sin transformaciones ni migraciones. Los registros incompatibles siguen protegidos por `protectRecord`. La conservación de un registro depende de que se use el mismo origen del navegador (protocolo, host y puerto) y de que el registro sea compatible con el guion activo. Los modelos y el estado temporal se cargan por montaje, no mediante una caché global. No se comparte simultáneamente el estado entre pestañas y no se agrega sincronización entre ellas. El texto de una intervención aceptada se guarda según el mecanismo existente antes de simular su escritura; abandonar la animación no borra el registro ya guardado.

**No se modifican MariaDB, el corpus, el tagueo, las revisiones, los modelos editoriales ni los proveedores LLM.** El comando `I.A.` del bot histórico no se convierte en una nueva integración generativa.

## Instalación

Descomprimir el ZIP en la raíz de la copia local del repositorio. Con Node.js 22 y Git disponibles, desde esa raíz:

```bash
node agora-lab-recorridos-22.7b.2c2/instalar-22.7b.2c2.mjs
```

El generador comprueba diez blobs SHA-1 de Git, localiza anclas exactas y rechaza los archivos nuevos si ya existen. Prepara una copia parcial temporal, comprueba sintaxis, ejecuta las ocho pruebas nuevas y genera `agora-lab-recorridos-22.7b.2c2.patch`. Usa `git apply --check` contra el repositorio real. No escribe en los archivos de la aplicación. Si algún paso falla, no aplica nada. En Windows se acepta la normalización CRLF→LF únicamente si reproduce el hash exacto del blob esperado; la comprobación de Git puede requerir revisar la configuración de fin de línea si falla.

Si la comprobación termina correctamente:

```bash
git apply --check agora-lab-recorridos-22.7b.2c2.patch
git apply agora-lab-recorridos-22.7b.2c2.patch
node --test public/scripts/check-course-lifecycle.mjs public/scripts/check-lab-unification.mjs public/scripts/check-retrieval-lifecycle.mjs
```

No aplicar el parche si el generador informa una base incompatible. Los cambios propuestos abarcan diez archivos existentes y tres nuevos. El instalador está fuera del árbol de la aplicación.

## Validación realizada y pendiente

- Commit y hashes de los diez archivos recuperados mediante GitHub. Se contrastaron las 71 anclas de modificación con el contenido original (las dos anclas de carga de guion y lecturas se ampliaron para manejar abortos; también se verifican en la instalación).
- Ocho pruebas unitarias de Node ejecutadas sobre el módulo nuevo: rutas, vigencia y aborto, aislamiento de dos raíces, reemplazo de sesión, cancelación de animación y recursos, finalización, respuesta tardía y compatibilidad histórica. 8/8 pasaron.
- Sintaxis de los archivos nuevos y del instalador comprobada.
- No se pudo clonar el repositorio desde el contenedor (DNS de GitHub no disponible). No se ejecutó el generador contra la copia íntegra ni se ejecutaron las pruebas de regresión de la aplicación en esta intervención. La comprobación de sintaxis de los archivos modificados, aplicación y pruebas del catálogo quedan para la instalación local. No se ha modificado el remoto.

## Protocolo de navegador

1. Abrir el catálogo y entrar en los tres recorridos, comprobando que se permanece en el marco de Ágora y que los enlaces de navegación contextual son correctos.
2. Retomar un registro anterior con cada modalidad; avanzar, exportar y regresar. Comprobar que una importación incompatible no sobrescribe el registro. Usar un registro de prueba o exportar antes de importar; no borrar datos reales para validar.
3. En el bot stream, ejecutar un comando de recuperación (`query`, `mapa`) y navegar a Diálogo mientras está pendiente. Confirmar que el comando tardío no modifica la otra vista ni guarda nuevas entradas. Reabrir stream y probar la escritura simulada, la finalización mediante Enter vacío y el menú.
4. Salir mientras se anima una intervención ya aceptada; volver y comprobar que el historial muestra el registro completo. Comprobar que no quedan animaciones ni observadores del montaje anterior.
5. Abrir los pasajes, el modal de historial y los enlaces hacia Búsqueda y Recorrido; verificar que se navega por rutas nativas sin un hash ajeno.
6. Probar también las rutas históricas. Verificar tema claro/oscuro; el ajuste de tipografía, espaciado y estilo visual general queda para el repaso acordado.

## Próxima etapa

22.7b.2c.3: configuración e historial. Después revisar integralmente el Laboratorio: apariencia común de Ágora, componentes compartidos, duplicados y marcadores de experiencias no implementadas, antes de retirar el contenedor histórico. Continuar luego con 22.7b.3 (núcleos proposicionales) y 22.7b.4 (Cypher Playground).
