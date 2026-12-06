# Plantillas de Rouse

Úsalas tal cual. Son cortas a propósito: cada línea de más la vuelve a leer cada agente.

## docs/CONTEXTO.md (máximo 1 página; es lo único que leen todos)

```markdown
# <Proyecto> — Contexto
**Qué es:** <1 frase>   **Usuarios:** <quién>   **Plataformas:** web / android / ios / api
**Stack:** <frontend> · <backend> · <base de datos> · <móvil> · <hosting>
**Estructura:** <carpetas principales, 1 línea cada una>
**Convenciones:** <nombres, idioma del código, estilo, formato de errores>
**Comandos:** dev `<cmd>` · test `<cmd>` · build `<cmd>`
**Metas:** web <2 s y Lighthouse >90 · API <300 ms · app inicia <2 s
**Reglas fijas:** <lo que nunca se hace>
```

## docs/ARQUITECTURA.md

Componentes y cómo se conectan. Modelo de datos (entidades y relaciones). Contrato de API (endpoints, entrada y salida, errores) o un enlace a `docs/api.yaml`. Decisiones con su porqué, una línea cada una.

## docs/PLAN.md

```markdown
| # | Tarea | Agente | Depende de | Estado |
|---|---|---|---|---|
| 1 | Esquema de base de datos y migraciones | atlas | — | pendiente |
```

## docs/SEGURIDAD.md

Datos sensibles · roles y permisos · superficies de ataque · medidas por capa · qué audita Argus.

## Formato de tarea (encargo a un agente)

```
TAREA: <objetivo en 1–2 frases>
TERMINADO CUANDO: <criterio verificable: tests verdes, endpoint responde X...>
LEE: docs/CONTEXTO.md, <sección exacta>, <archivos exactos>
TOCA: <archivos o carpetas permitidos>
NO TOQUES: <límites>
NOTAS: <solo lo que no esté en docs>
ENTREGA: ≤10 líneas (hecho / archivos / verificación / pendientes)
```

## Formato de entrega (respuesta de un agente)

```
HECHO: <1–3 líneas>
ARCHIVOS: <rutas>
VERIFICADO: <comando y resultado>
PENDIENTE/RIESGOS: <o "ninguno">
```

## Elección de stack (guía para el agente orion)

- **Móvil:** Expo/React Native si comparte equipo o código con una web React, si es un MVP rápido o una app de negocio. Flutter si la interfaz es muy personalizada o animada, con el mismo aspecto en ambas plataformas. Nativo (Kotlin/Swift) si depende mucho del hardware, widgets o reloj, o si el rendimiento es crítico.
- **Web:** Next.js si importan el SEO o el contenido, o si es una app completa. Vite + React para paneles internos o SPAs. Astro para webs de contenido casi estático.
- **Backend y datos:** Supabase/Postgres para un MVP con autenticación y almacenamiento rápidos. Node (Nest o Fastify) o Python (FastAPI) si la lógica es propia y compleja. Postgres por defecto, salvo una razón clara.
- Siempre se prefiere lo que el usuario ya usa o conoce en otros proyectos.
