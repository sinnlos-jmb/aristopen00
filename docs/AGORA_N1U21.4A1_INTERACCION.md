# Ágora · N1-U.21.4a.1 — Doble clic, tema del grafo y perfiles OpenAI

Base: 21.4a instalado y 21.3c. No cambia el tagueo, MariaDB, el historial, Cypher ni `providerConfig.js` (conserva los ajustes locales de NVIDIA). El encabezado del piloto conserva 21.4a.

## Visor

- Clic simple: inspeccionar un nodo o una arista. Doble clic (dos taps próximos en el mismo nodo, hasta 360 ms y 18 px): abrir las ramas locales disponibles de fichas y conceptos; si al menos una está abierta, cerrar ambas. Los controles independientes del inspector siguen disponibles, con la paginación existente.
- No afecta las aperturas `horizonte:phusis` o `horizonte:theion`. Las aristas/nodos que siguen sostenidos por otra rama abierta o por un horizonte permanecen visibles. La acción Colapsar exploración sigue cerrando todo.
- El arrastre, la navegación de cámara y la selección de aristas o del fondo reinician la detección del doble clic. Las coordenadas guardadas en memoria se conservan. Al abrir ramas se encuadra el grafo.
- El canvas hereda el fondo `--bg-elevated` del tema activo. Cytoscape obtiene una paleta clara u oscura de acuerdo al fondo computado; se actualizan los estilos ante cambios de atributos de tema en HTML/body. No cambia preferencias del usuario ni otros visores.

## OpenAI: nuevos perfiles

Conservar `OPENAI_API_KEY` y las configuraciones anteriores. Añadir al `.env` (sin duplicar variables):

```ini
OPENAI_PASEO_GPT54_ENABLED=1
OPENAI_GPT54_MODEL=gpt-5.4-2026-03-05
OPENAI_GPT54_REASONING_EFFORT=low
OPENAI_PASEO_GPT54_MINI_ENABLED=1
OPENAI_GPT54_MINI_MODEL=gpt-5.4-mini-2026-03-17
OPENAI_GPT54_MINI_REASONING_EFFORT=low
```

Los flags ausentes equivalen a 0; no se altera la selección existente. Los IDs del selector son `openai-gpt54` y `openai-gpt54-mini`. Los snapshots recomendados figuran en la lista de modelos del programa; sin override se usan los alias `gpt-5.4` y `gpt-5.4-mini`. Ambos admiten Responses API y reasoning effort none/low/medium/high/xhigh, no max. Opcionalmente, `OPENAI_GPT54_MAX_TOKENS`, `OPENAI_GPT54_TIMEOUT_MS` y los equivalentes `OPENAI_GPT54_MINI_*` permiten presupuestos independientes; si faltan heredan `OPENAI_MAX_TOKENS` y `OPENAI_TIMEOUT_MS`.

Conservar `AGORA_PASEO_PROFILE=openai-luna` y `OPENAI_PASEO_SOL_ENABLED=0` si se quiere mantener Luna habitual y Sol reservado para enigmas. No se añade Nano en este incremento. No hay cambios automáticos de modelo, tarifas codificadas, ni consulta o límite local de la cuota de OpenAI. Los créditos de sesión de Ágora son independientes de los tokens gratuitos de OpenAI. Confirmar uso/costos reales en https://platform.openai.com/usage. La solicitud que supera el saldo diario puede cobrarse íntegramente. Solo el tráfico elegible compartido está incluido. Ver https://help.openai.com/en/articles/10306912-sharing-feedback-evals-and-api-data-with-openai. Para una futura apertura pública convendrá informar a los usuarios de la opción de compartir sus preguntas y fuentes; el consentimiento del desarrollador sobre sus propios materiales no sustituye el de terceros.

## Instalación

Extraer ZIP en la raíz de aristopen, con 21.4a y 21.3c ya aplicados:

```bat
git apply --check agora-n1u21.4a.1-interaccion.patch
git apply agora-n1u21.4a.1-interaccion.patch
node --test public/scripts/check-n1u21.4a.mjs public/scripts/check-n1u21.4a.1.mjs
```

Agregar parámetros al .env, reiniciar Express (`npm start`) y recargar Ctrl+F5.

## Prueba local

1. Abrir un paseo en Lectura editorial con tema claro; concluir. Verificar fondo claro, etiquetas/aristas legibles, y arrastrar un nodo.
2. Doble clic sobre el paso inicial; deben abrirse sus fichas y conceptos. Doble clic nuevamente; deben colapsar. Si otra rama sostiene un nodo compartido, debe mantenerse. Un clic solo selecciona; doble clic en arista/fondo no expande; arrastrar no expande.
3. Buscar un camino hacia phusis o theion desde el inspector; doble clic en el paso de origen; comprobar que las aristas del camino siguen presentes. Cerrar modal, cambiar al tema oscuro y volver a abrir; verificar fondo y contraste. Estas pruebas no usan IA.
4. Ejecutar `node public/scripts/diagnosticar-config-proveedores.mjs`. Verificar IDs y snapshots de ambos modelos habilitados, sin claves.
5. Seleccionar Generar con IA y GPT-5.4 Mini antes de empezar; probar una sola pregunta y verificar procedencia y fuentes. Comparar Luna y Mini con `node public/scripts/comparar-paseos-modelos.mjs --generar http://localhost:3000 fines openai-luna openai-gpt54-mini` (dos llamadas reales que pueden generar cargos). Consultar Usage/Costs.

## Validación y límites

22 pruebas Node pasaron (11 nuevas, 11 regresiones). Incluyen detección de doble tap, colapso compartido, preservación de horizontes, selección de paleta, validación de perfiles y construcción de solicitudes Responses. La comprobación del registro de IDs del cliente/diagnóstico es estática. No se probó el evento real en navegador ni se realizaron llamadas autenticadas; no se certifica la gratuidad por llamada. Base del visor reconstruida a partir de los ZIP 21.4 y 21.4a; los hashes de los módulos de proveedor/cliente coinciden con los archivos de GitHub consultados. No se modifica el repositorio remoto.
