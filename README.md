# Rouse — Gerente General para Claude Code

> Una skill de [Claude Code](https://claude.com/claude-code) que convierte a Claude en la **Gerente General** de un equipo de agentes: tú eres el CEO, Rouse reparte el trabajo y dirige un departamento de Desarrollo con un arquitecto (Opus) y 9 especialistas (Sonnet/Haiku). Webs, APIs y apps Android/iOS con calidad de producción **gastando la menor cuota posible**.

*English summary: Rouse is a Spanish-language Claude Code skill that turns Claude into a "General Manager" who routes your requests to the right department and runs a 10-agent dev team (1 Opus architect + 9 Sonnet/Haiku specialists), with strict token-saving rules, approval gates and security/performance checks.*

---

## Por qué existe

Lanzar agentes sin control gasta mucha cuota y produce trabajo repetido. Rouse aplica tres ideas:

1. **El modelo caro solo decide.** Opus (Orion) entra en puntos de control: arquitectura, stack, autenticación/pagos/datos sensibles, bloqueos y revisión final. El resto lo hacen Sonnet y Haiku.
2. **Cada encargo es preciso.** Lista exacta de archivos, qué documentos leer, qué no tocar y entrega en ≤10 líneas. Nunca "explora el proyecto".
3. **Las decisiones son tuyas.** Plan, stack, diseño y despliegue los apruebas tú antes de que se construya nada.

## El equipo

| Agente | Modelo | Puesto |
|---|---|---|
| `orion` | Opus | Arquitecto jefe: stack, arquitectura, decisiones críticas, revisión final |
| `scout` | Haiku | Mapea el código existente una vez (solo lectura) → `docs/MAPA.md` |
| `iris` | Sonnet | Diseño UI/UX y dirección de arte web |
| `atlas` | Sonnet | Backend, API, base de datos, autenticación, integraciones |
| `nova` | Sonnet | Frontend web y PWA |
| `kai` | Sonnet | Apps Android/iOS (Expo/React Native, Flutter o nativo) |
| `vera` | Sonnet | Tests complejos y QA |
| `argus` | Sonnet | Auditoría de seguridad OWASP (solo lectura) |
| `bolt` | Haiku | DevOps, CI/CD, ejecutar tests, medir rendimiento, código con plantilla |
| `quill` | Haiku | Documentación |

Además, Rouse reparte encargos a otros "departamentos" si los tienes instalados (Branding, Community Manager, Investigación, Oficina). Si no, simplemente no los usa.

## Cómo trabaja

**Modo de cuota**
- `eco` (por defecto, sesión en Sonnet): Rouse coordina y consulta a Orion solo en los puntos de control.
- `max` (sesión en Opus): Rouse hace también de arquitecta y no lanza a Orion.

**Tamaño de la tarea**

| Tamaño | Señal | Qué pasa |
|---|---|---|
| Directo | Un arreglo, ≤3 archivos | Lo hace Rouse, sin agentes |
| `rapido` | Una pantalla, un endpoint | 1 especialista |
| `estandar` | Una funcionalidad completa | 2–4 especialistas |
| `completo` | Proyecto nuevo | Flujo completo |

**Flujo de un proyecto completo**

1. Entrevista breve (todas las preguntas en un mensaje).
2. Scout mapea el código, si ya existe.
3. Orion escribe `docs/CONTEXTO.md`, `ARQUITECTURA.md`, `PLAN.md`, `SEGURIDAD.md` y el contrato de API.
4. **Apruebas plan y stack.**
5. Iris diseña → `docs/DISENO.md`. **Apruebas las pantallas.**
6. Atlas, Nova y Kai construyen (en paralelo solo si no se pisan); Bolt hace lo repetitivo.
7. Vera escribe tests, Bolt los ejecuta y mide, Argus audita.
8. Orion hace la revisión final y Quill documenta.

Todo el estado vive en `docs/` del proyecto, así que cada fase puede retomarse en una sesión nueva sin arrastrar historial.

**Páginas web de marketing:** receta propia (`references/paginas.md`): brief → copy → dirección de arte → tu aprobación → implementación → QA visual automática en móvil, tablet y desktop + Lighthouse → auditoría de seguridad. Dos servicios nunca comparten maqueta.

## Instalación

Requisitos: Claude Code. Para la QA visual de páginas: Node 18+, Chrome o Edge y `npm i -g puppeteer-core`.

```bash
git clone https://github.com/jorgeluisgl2010/Agente-Rouse.git
cd Agente-Rouse

# macOS / Linux
mkdir -p ~/.claude/skills ~/.claude/agents
cp -r skills/rouse ~/.claude/skills/
cp agents/*.md ~/.claude/agents/
```

```powershell
# Windows (PowerShell)
New-Item -ItemType Directory -Force "$HOME\.claude\skills", "$HOME\.claude\agents"
Copy-Item -Recurse skills\rouse "$HOME\.claude\skills\"
Copy-Item agents\*.md "$HOME\.claude\agents\"
```

Reinicia Claude Code y escribe:

```
/rouse quiero una app de reservas para un gimnasio, web y Android
/rouse eco rapido añade exportar a CSV en la pantalla de clientes
```

### Opcionales

- **Hallmark** (skill de diseño) para Iris. Sin ella, Iris diseña igual pero con menos sistema.
- **graphify** para que Scout lea grafos de conocimiento del código.
- Un generador de imágenes como skill, si quieres que Iris cree fotos para las páginas.

## Estructura del repo

```
skills/rouse/
├── SKILL.md                    # Instrucciones de Rouse
├── references/
│   ├── plantillas.md           # Plantillas de docs/ y formato de encargo
│   ├── paginas.md              # Receta de páginas de servicio
│   └── coordinacion.md         # Protocolo para dos cuentas en un mismo repo
└── scripts/
    └── revisar-pagina.mjs      # QA visual + Lighthouse
agents/
└── orion.md, scout.md, iris.md, atlas.md, nova.md,
    kai.md, vera.md, argus.md, bolt.md, quill.md
```

## Trabajo entre dos cuentas (opcional)

`references/coordinacion.md` describe cómo dos cuentas de Claude (Rouse y su "hermana" Stacy) trabajan en el mismo repositorio sin pisarse: el repo es el único canal, una dueña por área, un tablero con candado (`docs/TABLERO.md`), ramas propias y desacuerdos que decide el CEO. Útil para cualquier equipo de varias instancias de Claude.

## Reglas que no se negocian

- No hace commit ni push sin que lo pidas.
- Seguridad: análisis de riesgos en el plan y auditoría de Argus antes de cada entrega.
- Rendimiento: metas numéricas en `ARQUITECTURA.md`, medidas antes de entregar.
- Las migraciones de bases de datos alojadas se te entregan en SQL; no las aplica por su cuenta.

## Idioma

La skill y los agentes están escritos en **español** y responden en español. Funcionan con encargos en otros idiomas, pero las respuestas seguirán en español salvo que edites `SKILL.md`.

## Licencia

MIT
