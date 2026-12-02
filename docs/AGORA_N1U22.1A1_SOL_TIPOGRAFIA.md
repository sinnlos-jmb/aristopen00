# Ágora · N1-U.22.1a.1 — Sol directo y tipografía del Banco de bots

Incremento sobre 22.1a ya instalado. No requiere cambios en la base de datos ni nuevos paquetes. Se preserva el contrato de solicitudes y el identificador de esquema del Banco de bots.

## Instalación

```powershell
git apply --check agora-n1u22.1a.1-sol-tipografia.patch
git apply agora-n1u22.1a.1-sol-tipografia.patch
node --test public/scripts/check-n1u22.1a.mjs public/scripts/check-n1u22.1a.1.mjs
```

Conservar `AGORA_BOT_LAB_ENABLED=1` y la clave OpenAI ya configurada en el servidor. Reiniciar Express y recargar con Ctrl+F5. Encabezado esperado: `N1-U.22.1a.1`. No es necesario habilitar Sol para Paseos (`OPENAI_PASEO_SOL_ENABLED=1`) para usarlo en el banco.

## Sol vía OpenAI

- Si Sol directo ya estaba entre los perfiles configurados, se reutiliza exactamente, sin duplicarlo.
- Si no estaba disponible y el banco está habilitado y existe `OPENAI_API_KEY`, el banco agrega el perfil `openai-sol` mediante el adaptador existente de Responses API. Por defecto el identificador es `gpt-6.2-sol`, salvo configuración explícita del servidor.
- No modifica los perfiles originales ni el modelo predeterminado de Paseos o del banco. No activa Sol para el cierre de Paseos ni hace una llamada automática.
- Respeta `OPENAI_SOL_MODEL`, `OPENAI_SOL_MAX_TOKENS`, `OPENAI_SOL_TIMEOUT_MS`, `OPENAI_SOL_REASONING_EFFORT` y los límites generales de OpenAI. Si se construye un nuevo perfil exclusivo del banco, el esfuerzo por defecto es `high`; el límite de tokens general se toma del perfil Luna existente o, en su ausencia, 8192. El modelo puede consumir tokens de razonamiento y generar cargos; la elección sigue siendo voluntaria.
- No se muestra ni transmite una clave al navegador. El banco no presenta temperatura editable para OpenAI Responses.

## Tipografía

Se aplica una familia monoespaciada local a la vista del banco, incluidos los campos de contexto, prompt, respuestas, JSON y etiquetas de los grafos. No se descargan fuentes externas. El control A− / deslizador / A+ cambia entre 12 y 24 px (16 px por defecto); Restaurar vuelve a 16. Las etiquetas de Cytoscape se escalan proporcionalmente; se conserva el grafo y no hay nueva generación. La preferencia se almacena en localStorage del navegador, no en MariaDB; no pertenece al prompt ni a la huella de la conversación.

## Protocolo manual

1. Con el banco habilitado y la clave OpenAI configurada, confirmar que aparece OpenAI · GPT-6.2 Sol. Comprobar que Luna, Terra y los perfiles ya existentes continúan disponibles.
2. Elegir Sol; comprobar que ofrece esfuerzo de razonamiento y límite de tokens, no temperatura. Generar una respuesta de texto o un grafo con la misma pregunta utilizada para Luna y Terra.
3. Cambiar tamaño de letra antes y después de generar, comprobar formulario, texto, JSON y etiquetas de grafo. No debe variar el cupo, el contenido de la respuesta ni los parámetros de la generación.
4. Recargar y volver al Banco; comprobar que conserva la preferencia. Restaurar a 16 px.
5. Volver a Paseos y comprobar que sus perfiles, estilo y funcionamiento no cambiaron.

## Validación y alcance

21 pruebas unitarias (13 anteriores y 8 nuevas) con transporte y sesiones simulados; se comprobó la sintaxis de los módulos modificados. El parche se construyó sobre los archivos originales nuevos del paquete 22.1a, no sobre un clon completo: la rama remota aún mostraba 169ec5f al consultar el repositorio. Se reconstruyeron las funciones necesarias del adaptador de OpenAI y de configuración a partir del código consultado para ejecutar las pruebas. No se comprobó el navegador, el renderizado real de Cytoscape, Express completo ni llamadas autenticadas al proveedor. No se ha modificado GitHub. Se conservan las limitaciones de 22.1a: las salidas son propuestas experimentales; no hay acceso autónomo al grafo ni validación automática de citas. Próximo incremento planificado: 22.1b.
