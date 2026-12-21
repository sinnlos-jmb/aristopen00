# Ágora · Evidencia, uso y manifestación

## Decisiones de M2.2c

| Tabla | Identidad | Relaciones |
|---|---|---|
| nucleos | id editorial del núcleo | unidad_id → unidades.id |
| evidencias | id estable de la cita | subunidad_id → subunidades.id |
| nucleo_evidencia | nucleo_id y evidencia_id | orden único desde cero dentro del núcleo |

La unidad de una cita se deriva de su subunidad. La unidad del núcleo se guarda en nucleos. Una evidencia compartida puede documentar núcleos de unidades diferentes. El vínculo conserva la posición que necesita la app. Una cita puede servir de fundamento sin tener manifestaciones asociadas. Actualmente hay ocho de estas citas.

Las identidades ev0001 a ev0049 se asignan durante la migración inicial de M2.2b. El lector recupera esas identidades de MariaDB. Las próximas ediciones deberán conservarlas cuando cambien el fragmento, la referencia o el orden. La migración rechaza los datos de otras revisiones antes de editar. Los futuros registros deberán recibir identificadores nuevos.

La tabla evidencias contiene obra, libro, subunidad_id, parrafo_local, gr_ancla y es_ancla. Esta última queda en NULL para las 49 filas iniciales. La traducción se sigue leyendo en el pasaje bilingüe. La revisión filológica podrá precisar la selección castellana posteriormente.

## Ejemplos de trazabilidad

| ID persistente | Clave histórica | Subunidad | Observación |
|---|---|---|---|
| ev0006 | n03:0 | 1098a7-8 | Corrección de M2.2b |
| ev0008 | n04:0 | 1098a16-18 | Fundamenta tres manifestaciones |
| ev0044 | n15:1 | 1094b7-10 | Comparativo θειότερον |
| ev0047 | n16:0 | 1102b28-31 | Conserva la ampliación sobre escucha y obediencia |
| ev0048 | n16:1 | 1102b33-1103a1 | Razón explícita |
| ev0049 | n16:2 | 1102b33-1103a1 | Palabra implícita, lenguaje como sentido candidato |

El documento M1 en MariaDB conserva la formulación y el contenido interpretativo. Su versión interna pasa a M2.2c/v1. Los campos unidad y evidencias de cada núcleo quedan en null para conservar el orden de claves sin duplicar los datos. Cada manifestación conserva el contexto de su núcleo y referencia el ID persistente. Al leer se resuelve el par núcleo–evidencia y se recupera el índice histórico que usa la app. Una referencia fuera de ese contexto detiene la lectura.

El código de comprobación exige la misma revisión lógica del catálogo de M2.2b y verifica también la identidad física de las tablas de M2.2c. Cada prueba de una edición futura deberá actualizar sus propias expectativas de revisión.

## Próximos pasos

M2.3 podrá relacionar cada manifestación con la clave compuesta de nucleo_evidencia. Las relaciones del piloto de proposiciones y las fuentes bibliográficas de los comentaristas siguen en sus recursos actuales. Las hipótesis sobre παιδεία, λόγος y el tránsito de la potencia al acto quedan en las notas editoriales de M2.2b. No se agregan sentidos, manifestaciones, etiquetas ni aristas en este incremento.
