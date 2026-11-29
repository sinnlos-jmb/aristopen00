# Ágora · N1-U.21.3c — OpenAI directo

## Objetivo

Generar explicaciones de Paseos con Luna y Terra mediante Responses API de OpenAI; elegir proveedor/modelo antes de cada generación, conservar memoria editorial, citas verificadas, cupo y ausencia de fallback automático. Sol queda reservado para la futura etapa de enigmas en sentido propio; se permite habilitarlo temporalmente para pruebas explícitas. No se implementan enigmas en este incremento.

## Instalación

Base: 21.3a instalado localmente (incluida la corrección manual de NVIDIA). GitHub updating todavía contenía 21.3 al momento de preparar el parche. El parche se construyó a partir de los archivos reconstruidos desde los ZIP previos y dos hunks exactos de gateway.js, no de una copia completa de la rama local. No modificar ni sobrescribir `.env`. No se modifica MariaDB. No se modifica `providerConfig.js`, de modo que se conserva tu modificación manual para NVIDIA. Guardá o committeá tus cambios locales antes de aplicar el parche.

```bat
git apply --check agora-n1u21.3c-openai.patch
git apply agora-n1u21.3c-openai.patch
```

Si `--check` falla, no forzar con `--reject`; enviar la salida. No publicar `.env` ni claves.

## Configuración

Conservar OPENAI_API_KEY real ya configurada. Reemplazar o agregar las líneas sin duplicados:

```ini
AGORA_PASEO_PROFILE=openai-luna
OPENAI_LUNA_MODEL=gpt-6-luna
OPENAI_TERRA_MODEL=gpt-6.1-terra
OPENAI_SOL_MODEL=gpt-6.2-sol
OPENAI_MAX_TOKENS=8192
OPENAI_TIMEOUT_MS=120000
OPENAI_REASONING_EFFORT=low
OPENAI_LUNA_REASONING_EFFORT=low
OPENAI_TERRA_REASONING_EFFORT=low
OPENAI_SOL_REASONING_EFFORT=high
OPENAI_PASEO_SOL_ENABLED=0
```

OPENAI_MAX_TOKENS hereda AGORA_PASEO_MAX_TOKENS si no se configura. Por modelo, OPENAI_LUNA_MAX_TOKENS, OPENAI_TERRA_MAX_TOKENS, OPENAI_SOL_MAX_TOKENS, y sus correspondientes *_TIMEOUT_MS y *_REASONING_EFFORT sobrescriben los valores comunes. El .env tiene prioridad sobre las variables heredadas, como en 21.3a. No se envía temperature para los modelos de razonamiento de OpenAI. No se modifica el presupuesto de otros proveedores. OPENAI_PASEO_SOL_ENABLED=1 habilita el perfil Sol directo en Paseos para una prueba explícita, no habilita aún enigmas. No se modifica NVIDIA_REASONING_EFFORT: conservar el valor local funcional. Los perfiles DIT siguen disponibles si tienen clave, sin afirmar que su bloqueo comercial haya sido resuelto.

## Pruebas de instalación

```bat
node --test public/scripts/check-n1u21.1.mjs public/scripts/check-n1u21.2a.mjs public/scripts/check-n1u21.2b.mjs public/scripts/check-n1u21.3.mjs public/scripts/check-n1u21.3a.mjs public/scripts/check-n1u21.3c.mjs
npm start
```

Con Express reiniciado, en otra terminal:

```bat
node public/scripts/diagnosticar-config-proveedores.mjs
```

Deben aparecer openai-luna y openai-terra, max_tokens=8192, timeout_ms=120000, reasoning_effort=low; Sol ausente por defecto. El diagnóstico mantiene el identificador de esquema de configuración 21.3a por compatibilidad. No realiza llamadas al proveedor.

Ctrl+F5. Laboratorio → Experiencias filosóficas → Paseos · recorridos guiados. Encabezado N1-U.21.3c. Selector visible, agrupado por proveedor. Elegir Generar con IA, OpenAI · GPT-6 Luna, La felicidad. Confirmar texto, fuentes, modelo solicitado/informado, latencia, tokens y aviso de guardado (si memoria activa y variante completa). Cambiar a Terra antes de pulsar la siguiente pregunta; confirmar procedencia y cupo. Cambiar modelo por sí solo no llama a la API. Probar Reutilizar explicaciones; el origen de una variante recuperada se conserva y no consume crédito. Si falta variante, el botón de generación identifica el perfil actualmente elegido. Si falla una llamada, no se cambia automáticamente de proveedor.

## Comparación controlada (opcional; consume hasta dos generaciones reales)

```bat
node public/scripts/comparar-paseos-modelos.mjs --generar http://localhost:3000 felicidad openai-luna openai-terra > comparacion-luna-terra.md
```

Se mantiene el mismo expediente, huella, revisión, prompt y fuentes. La comparación por defecto ahora es Luna/Terra de OpenAI. Se pueden elegir dos perfiles anunciados distintos, incluidos los anteriores. Para comparación más estricta, igualar max tokens y effort en .env; diferencias de precio, latencia y uso no constituyen evaluación filosófica. El script no reintenta ni genera si falta un perfil. El cupo de Ágora no equivale a la factura del proveedor. Incluso un fallo local podría haber sido facturado por el proveedor.

## Contrato técnico

OpenAI usa POST https://api.openai.com/v1/responses, input con los mismos mensajes del expediente, max_output_tokens, reasoning.effort, store:false y stream:false. Sin herramientas ni estado remoto conversacional. store:false no equivale a garantía de retención cero. El adaptador extrae solo output_text de mensajes assistant, descarta razonamiento, normaliza input_tokens/output_tokens y mapea incomplete/max_output_tokens a length. Refusals, filtros y estados no utilizables se rechazan. La validación de citas y memoria existentes se conserva. No se alteran prompts, corpus o esquema SQL; los demás instrumentos siguen usando OpenRouter como antes. La clave solo se usa en servidor; /session no anuncia claves ni URLs.

Referencias: https://developers.openai.com/api/docs/models y https://developers.openai.com/api/reference/resources/responses/methods/create

## Validación realizada

57 pruebas Node superadas (8 nuevas y 49 regresiones), 5 omitidas por falta de la pasarela completa (incluye una integración nueva disponible en la suite). Se utilizaron módulos reales reconstruidos de paquetes previos. Se verificó sintaxis de los módulos completos modificados; no se ejecutó el navegador ni una llamada autenticada, ni se probó contra MariaDB real. El parche se comprobó sobre esa base reconstruida y fragmentos de gateway. Pendientes: pruebas completas de instalación y respuesta real de OpenAI. No se modificó GitHub ni el .env del usuario.
