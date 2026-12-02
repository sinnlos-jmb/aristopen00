# Ágora · N1-U.22.1a — Banco de bots

Base remota revisada: rama `updating`, commit `169ec5f37d08a8359cd982a1d80be88030ae2cc2`.

## Instalación

Desde la raíz del repositorio, con los cambios anteriores aplicados:

```powershell
git apply --check agora-n1u22.1a-banco-bots.patch
git apply agora-n1u22.1a-banco-bots.patch
node --test public/scripts/check-n1u22.1a.mjs
```

En `.env` añadir `AGORA_BOT_LAB_ENABLED=1`. Reiniciar Express y recargar con Ctrl+F5. Abrir Laboratorio → Investigación y diálogo → Banco de bots, o `/#/lab/bots`.

No requiere migraciones SQL, nuevos paquetes, ni nuevas claves. Emplea los perfiles existentes de Paseos habilitados en el servidor. Si el perfil explícitamente configurado no está disponible, elegir otro manualmente. Para renderizar Cytoscape se requiere la biblioteca local que usa el visor existente (`/vendor/cytoscape.min.js`); si no carga, el JSON sigue disponible.

## Alcance

- Dos funciones independientes del modelo: maestro e investigador. Contexto inicial visible, editable y restaurable; se puede pegar material textual de la edición. Cada función mantiene su borrador de contexto dentro de la vista.
- Formatos texto natural, JSON y grafo Cytoscape. El formato y la extensión son instrucciones, no garantías del proveedor. El grafo solo se renderiza si respeta el contrato: IDs únicos, 1–50 nodos y hasta 100 aristas con extremos existentes, sin estilos ni atributos arbitrarios. No es un grafo validado del corpus.
- Extensión libre, breve, media o larga; máximo de tokens editable hasta el límite del perfil. Temperatura 0–2 cuando el adaptador la transmite; OpenAI Responses actualmente no la transmite. Esfuerzo de razonamiento ajustable en perfiles OpenAI según las opciones admitidas por el adaptador; el proveedor puede rechazar un valor en un modelo concreto. NVIDIA conserva su esfuerzo configurado. Los tokens de salida pueden incluir razonamiento.
- Una llamada explícita al proveedor por solicitud. No se cambia de modelo, no se reintenta automáticamente, no se invocan herramientas y no se ejecuta código del modelo. Se conserva la salida cruda si el formato falla o la respuesta queda truncada. Una salida visible inválida consume el cupo de generación, pues hubo una generación real.
- El texto permite iniciar una conversación independiente o continuar la anterior con la misma configuración, hasta tres intercambios previos dentro de la misma sesión y un límite de caracteres. El backend valida el antecedente. No se cruza el historial con Paseos.
- Últimas tres pruebas en la vista, con exportación JSON o copia voluntaria; modelo solicitado e informado en los datos exportados, latencia, parámetros efectivos y tokens disponibles. No se crea una tabla ni se archivan automáticamente los experimentos en MariaDB. El servidor conserva temporalmente hasta doce resultados por sesión para continuidad y reenvío idempotente. El proveedor recibe los materiales y puede aplicar sus propias políticas de conservación.
- Rutas GET/POST `/api/llm/bots`, con flag de habilitación, perfiles cerrados, control de origen, límite temporal de llamadas y cupo compartido de la sesión. El cliente no puede indicar URLs, credenciales o modelos fuera de los perfiles. El modo experimental se destina al entorno privado actual; antes de exponerlo a terceros, incorporar autenticación y controles de acceso adecuados.

## Protocolo manual

1. Abrir la ruta con el flag desactivado: debe indicar que el banco está deshabilitado y no permitir generar. Activarlo, reiniciar y confirmar que aparecen los modelos configurados.
2. Elegir Luna → Maestro → Texto → Libre. Abrir el contexto, restaurarlo y preguntar: «¿Qué diferencia hay entre érgon y enérgeia?». Para estudiar las citas, pegar el párrafo bilingüe de EN:1:p27 en el contexto. El banco todavía no recupera ese pasaje por sí solo.
3. Mantener la configuración y seleccionar «Continuar última conversación de texto». Preguntar: «¿Qué añade la virtud a la actividad?». Verificar que el resultado informa un antecedente y que cambiar de configuración obliga a una prueba nueva.
4. Volver a la pregunta original y elegir Investigador, con JSON. Pedir conceptos, distinciones y preguntas abiertas. Cambiar a Cytoscape y pedir relaciones conceptuales: debe dibujar la propuesta si cumple el formato, sin modificar el catálogo. Probar también una instrucción incompatible con JSON; debe presentar el texto crudo e informar del formato inválido, sin repetir la generación.
5. Comparar dos modelos, observar latencia, tokens y parámetros. Exportar una prueba; el archivo contiene contexto, prompt, configuración, salida y datos de generación, no credenciales. Comprobar que OpenAI no muestra temperatura editable.
6. Comprobar cupo restante, aislamiento entre sesiones, y volver a Paseos: no debe cambiar su prompt, memoria ni modo de archivo. Si faltan créditos, el banco no debe sustituir al modelo o generar automáticamente.

## Validación y limitaciones

13 pruebas unitarias nuevas pasan en Node 22 con proveedores, sesión y transporte simulados; se ha comprobado la sintaxis de los módulos nuevos. El parche se construyó a partir de los fragmentos exactos de los archivos de integración consultados en el commit remoto. No se pudo clonar el repositorio completo en el entorno local por falta de resolución DNS; la ejecución integral de Express, navegador, Cytoscape, MariaDB, proveedores reales y regresiones anteriores queda pendiente en la instalación. No se modifica GitHub directamente.

Este incremento no incorpora acceso autónomo al corpus, evaluación de citas ni recorrido real de grafos; son tareas de 22.1b. El modo investigador es una función experimental de análisis, no un agente. Los resultados no constituyen material editorial validado. El modo maestro usa un contexto breve; la instrucción de formato se añade separadamente. Para comparar la fluidez conviene usar texto libre, mismo modelo, misma evidencia y variar solo el contexto.

## Pendiente para revisión general

Decisión del 1 de diciembre de 2026: revisar el cuaderno de Sol para que las referencias secundarias se incorporen solo si contribuyen efectivamente a esclarecer la inquietud del lector. No incluir Bodéüs, Blair, Gómez-Lobo u otros por el mero hecho de aparecer en el repertorio. Permitir cero referencias; distinguir una cita pertinente de una sugerencia opcional de investigación. No cambiar ahora el prompt ni el cierre de Paseos.

Siguiente incremento: N1-U.22.1b, investigación mediante grafos y recuperación controlada de material para el interlocutor; después, FAQ desplegables y fichas compactas (22.2). Agentes y orquestador permanecen como etapa posterior.
