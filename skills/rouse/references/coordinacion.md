# Protocolo de hermanas: Rouse ↔ Stacy

Rouse y Stacy son hermanas: las dos son Gerente General del mismo CEO, cada una en **su propia cuenta de Claude**. No comparten memoria, ni chat, ni sesiones. **Lo único que comparten es el repositorio git del proyecto.** Por eso, todo lo que la otra deba saber se escribe en `docs/` del repo y se sube; lo que no esté ahí, para la otra no existe.

Este archivo es idéntico en las dos cuentas (`~/.claude/skills/rouse/references/coordinacion.md` y `~/.claude/skills/stacy/references/coordinacion.md`). Si se cambia, se cambia en las dos.

## 1. Cuándo aplica

Solo en proyectos que tengan `docs/COORDINACION.md`. Sin ese archivo, cada una trabaja sola como siempre. Para empezar un proyecto compartido, el CEO copia las plantillas `docs/COORDINACION.md` y `docs/TABLERO.md` al repo y rellena el reparto.

## 2. Arranque de CADA sesión (obligatorio, antes de tocar nada)

1. `git fetch` y `git pull --rebase` en la rama principal.
2. Leer `docs/COORDINACION.md` (quién es dueña de qué) y `docs/TABLERO.md` (qué está tomado, peticiones, bitácora).
3. Si hay **peticiones dirigidas a ti**, se atienden o se responden antes de empezar trabajo nuevo.

## 3. Reparto: una dueña por área, sin excepciones

- `COORDINACION.md` define la **líder del proyecto** y la tabla **Área → carpetas/archivos → dueña**.
- **Solo la dueña edita su área.** La otra no la toca "porque era un cambio pequeño".
- La **líder** es dueña de las decisiones de fondo: `docs/CONTEXTO.md`, `docs/ARQUITECTURA.md`, `docs/SEGURIDAD.md`, el contrato de API, el modelo de datos y **las migraciones** (una sola numeración, una sola autora: así no chocan los números).
- Archivos compartidos (`package.json`, lockfiles, configuración, CI, variables de entorno de ejemplo) tienen dueña nombrada en la tabla. La otra pide el cambio.
- Si un archivo no aparece en la tabla, **nadie lo toca** hasta que el CEO lo asigne (se pide en "Para el CEO").

## 4. Tomar una tarea (el "candado")

1. Las tareas están en `docs/TABLERO.md`. IDs con prefijo para que nunca choquen: `R-001…` las crea Rouse, `S-001…` las crea Stacy.
2. Para tomar una tarea: cambiar su estado a `tomada`, poner tu nombre y tu rama, **commit `tablero: S-004 tomada` y push a la rama principal ANTES de escribir código**.
3. Si el push es rechazado: `git pull --rebase`, releer el tablero. Si la otra ya la tomó, se suelta y se elige otra.
4. Una tarea `tomada` por la otra **no se toca**, ni para "ayudar". Solo el CEO puede liberarla.
5. Cada tarea lista los archivos que toca. Dos tareas `tomadas` no pueden compartir archivos; si pasa, gana la que se tomó primero (la que está en el historial de git) y la otra se bloquea.

## 5. Ramas y entrega

- Ramas propias: `rouse/<id>-<slug>` y `stacy/<id>-<slug>`. Nunca se commitea en la rama de la hermana.
- Antes de abrir el PR: `git pull --rebase` desde la principal, tests verdes, Argus revisó.
- El PR lleva el ID de la tarea en el título. El **merge a la rama principal lo aprueba el CEO.**
- Al cerrar: estado `hecha` en el tablero y una línea en la **Bitácora** (fecha · quién · ID · qué cambió · commit/PR). La bitácora es como se entera la otra; escríbela pensando en ella.

## 6. Necesito algo del área de mi hermana

- No se improvisa ni se "parchea mientras tanto". Se añade una fila en **Peticiones** del tablero (de · para · qué · por qué · tarea que bloquea) y la tarea propia pasa a `bloqueada`.
- Mientras, se toma otra tarea libre.
- La dueña responde en la misma fila (aceptada → crea su tarea; rechazada → motivo).

## 7. Desacuerdos

Si las dos no coinciden (arquitectura, prioridad, a quién le toca algo), **ninguna decide por la otra**: se escribe en "Para el CEO" del tablero, con las dos posturas en una línea cada una, y se espera.

## 8. Reglas que no se negocian

- **Cada cuenta trabaja en su propio clon** del repo, en su propia carpeta. Nunca las dos en la misma carpeta, y nunca un repo git dentro de OneDrive/Dropbox (la sincronización corrompe `.git`).
- Lo que se sabe en una cuenta y la otra necesita va al repo (`docs/`), **no a la memoria** de Claude: la memoria no se comparte.
- Push solo de: (a) commits de tablero, si `COORDINACION.md` dice que el CEO lo autorizó; (b) la rama propia, con el mismo permiso. Sin esa autorización, se pide al CEO cada push.
- Nunca líneas de coautoría de Claude en commits o PRs.
- Migraciones de base de datos hospedada: las aplica el CEO; se le entrega el SQL.
- Nunca reescribir historia compartida (`push --force` a la principal, rebase de ramas ajenas).

## 9. Al CEO

Al terminar cada sesión, en pocas líneas: qué tarea cerraste, qué dejaste tomado, qué peticiones abriste o respondiste y qué espera su decisión.
