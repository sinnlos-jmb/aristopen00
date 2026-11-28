# Ágora · N1-U.19.3.6b.1 — Corrección de los botones del diálogo semántico

## Diagnóstico

La vista 19.3.6b inicializaba ambos botones con `disabled`; el estado dependía de un hash calculado por `crypto.subtle` en el navegador. En HTTP sobre una IP de red local Web Crypto puede no estar disponible, aunque en localhost o HTTPS sí lo esté. Si el hash era nulo, diferente del esperado, faltaba la revisión o existían incidencias, no se habilitaban los botones. El manual requería además una consulta ejecutada. Los botones deshabilitados no disparan eventos, por lo que no hay POST ni error de Express. No se ha observado directamente la instalación afectada: falta confirmar cuál de esas condiciones se daba allí.

## Cambios

- `/api/labo/lectura` añade `sha256_texto`, SHA-256 del texto exacto de `data.lectura.txt` en UTF-8, tomado de la misma instantánea que emplea el servidor LLM. No cambia los campos anteriores ni MariaDB.
- La vista lee el texto bilingüe y su hash de esa única respuesta, sin depender de Web Crypto ni de una segunda descarga de texto. Se mantiene la igualdad estricta con el hash histórico del piloto. No se normalizan saltos de línea ni se recalcula el hash esperado para eludir una diferencia.
- Ambos botones reciben clics y dan una explicación local si aún no es posible dialogar; solo se deshabilitan durante una solicitud en curso para evitar dobles envíos. Un mensaje permanente junto a ellos indica la disponibilidad. El modo manual requiere resultados y hasta 12 filas; el automático no requiere consulta previa. La pregunta no puede quedar vacía.
- Si hay un error de servidor, se indica el código HTTP y el mensaje. La exportación local sigue sujeta a la integridad del expediente. El gateway existente conserva todas sus verificaciones independientes, límites, sesiones, auditoría y controles de citas; no se modifica.

## Instalación

Con 19.3.6b instalado, extraer el ZIP en la raíz de `aristopen` y ejecutar:

```bat
git apply --check agora-n1u1936b1-fix-dialogo.patch
git apply agora-n1u1936b1-fix-dialogo.patch
node --test public/scripts/check-n1u1936b1.mjs
```

Reiniciar Express (Ctrl+C y el comando habitual de arranque). Recargar con Ctrl+F5 y entrar a Laboratorio → Consultas semánticas. El encabezado debe mostrar `N1-U.19.3.6b.1`.

1. Debajo de la pregunta debe aparecer `Corpus verificado. Modo automático disponible...` o el motivo de bloqueo. Con una pregunta, usar primero el modo automático. No hace falta pulsar Consultar previamente.
2. Para probar el modo manual, seleccionar el ejemplo Manifestaciones de lógos, pulsar Consultar, escribir una pregunta y pulsar Dialogar con esta consulta.
3. Si aparece un error, copiar el texto exacto junto a los botones. Si falta el hash del servidor, revisar que Express se haya reiniciado desde la instalación correcta. Si difiere, conservar ambos hashes para revisar la versión de EN I: no modificar el catálogo sin verificar el corpus. Si hay un error HTTP, revisar también la pestaña Red/Network de DevTools y la respuesta de POST `/api/llm/chat`. No compartir claves de OpenRouter.

## Validación

Se comprobaron los blobs de los dos archivos base contra GitHub (vista `353d2059c34a8158e12f8800055c81f3f918af01`; ruta `6856ff3875ad14663ff164c02c8aabb45166133a`, rama `updating`). Se ejecutaron 6 pruebas unitarias de estado, 8 pruebas de interacción en Chromium con Web Crypto ausente de forma simulada, y la sintaxis JS de la vista y la ruta. El smoke test usa la vista y el intérprete reales con fetch, corpus y validadores simulados; no constituye una prueba contra Express, MariaDB ni OpenRouter activos. Para repetir opcionalmente, con Python/Playwright y Chromium instalados, `python test/browser/n1u1936b1-smoke.py` (se puede definir `CHROMIUM_PATH` si se usa un Chromium del sistema). No requiere instalar Playwright para ejecutar Ágora ni para las pruebas Node.

No se ha modificado GitHub directamente ni se ha confirmado el diálogo con el proveedor real. Sin migraciones SQL ni nuevas dependencias de producción. Reversión: `git apply -R --check agora-n1u1936b1-fix-dialogo.patch` y `git apply -R agora-n1u1936b1-fix-dialogo.patch`, si no hay ediciones superpuestas.
