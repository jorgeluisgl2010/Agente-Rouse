# Receta: Página de servicio (web pública de marketing)

Úsala cuando el encargo sea una web, landing o página que **vende un servicio**. Objetivo: cada página es original, hecha para su servicio, con hero, imágenes propias, transiciones fluidas, perfecta en móvil, tablet y desktop, rápida y segura. Nada de plantillas repetidas.

## Reglas de oro
1. **Dos servicios nunca comparten maqueta.** Pueden compartir tokens de marca, cabecera y pie; el hero, la estructura y el guion de movimiento son propios de cada servicio.
2. **Sin kit de marca no se diseña.** Si la empresa no tiene `~/.claude/marcas/<slug>/`, primero `bertha-marca`.
3. **Nada inventado:** ni testimonios, ni cifras, ni logos de clientes, ni precios que no estén en el brief.
4. **Móvil primero.** Se diseña y se prueba a 375 px antes que a 1280.
5. **No se entrega sin pasar `revisar-pagina.mjs` y la auditoría de Argus.**

## Flujo (en orden; cada paso entrega ≤10 líneas)

| # | Quién | Entrega | Archivo |
|---|---|---|---|
| 1 | Rouse | **Brief por servicio**: qué vende, a quién, el dolor que resuelve, la prueba real que existe (fotos, datos, reseñas reales), la acción que queremos (reservar, WhatsApp, formulario) | `docs/paginas/<servicio>/BRIEF.md` |
| 2 | `lumen-copy` (modo web) | Titular, subtítulo, secciones, CTA, título y descripción SEO, textos alt | `docs/paginas/<servicio>/COPY.md` |
| 3 | `iris` | **Dirección de arte**: concepto del servicio, hero, maqueta, lista de fotos con prompts (las genera ella), guion de movimiento | `docs/paginas/<servicio>/ARTE.md` + maqueta en `docs/diseno/<servicio>.html` + `public/img/<servicio>/` (hero desktop `--formato hero` y móvil `--formato hero-movil`) |
| 4 | CEO | **Aprueba la maqueta** (capturas a 375 y 1280) | — |
| 5 | `nova` | Implementa con las reglas de movimiento, imágenes y rendimiento de su ficha | código del proyecto |
| 6 | `bolt` | `revisar-pagina.mjs` en móvil, tablet y desktop + Lighthouse; devuelve fallos al autor | `qa/<servicio>/` |
| 7 | `argus` | Checklist "Web pública" de su ficha | — |

Brief de varias páginas a la vez: pasos 2 y 3 se pueden lanzar en paralelo por servicio (archivos distintos). Iris recibe la lista de **todos** los servicios para que no repita direcciones.

## Plantilla del BRIEF.md
```
# <Servicio>
Qué vende (1 frase):
Para quién:
Problema que resuelve:
Por qué nosotros (solo hechos reales):
Material real disponible (fotos, vídeos, reseñas, cifras con fuente):
Acción principal (CTA) y destino:
Tono especial para este servicio (si difiere del BRAND.md):
Páginas hermanas (para no repetir dirección):
```

## Metas numéricas (las mide Bolt)
- Lighthouse **móvil** ≥90 en Rendimiento, Accesibilidad, Buenas prácticas y SEO; desktop ≥95.
- LCP <2,5 s (móvil 4G), CLS <0,1, INP <200 ms.
- JS propio de la página ≤100 KB comprimido; imagen del hero ≤200 KB a 375 px.
- Sin scroll horizontal a 360, 375, 768, 1024, 1280 y 1920 px.
- Sin errores en consola ni recursos rotos.

## Script de QA
```
node "$HOME/.claude/skills/rouse/scripts/revisar-pagina.mjs" <url-o-archivo.html> --salida qa/<servicio> [--lighthouse]
```
Saca capturas de página completa a 375/768/1280/1920, detecta scroll horizontal, imágenes sin tamaño o sin `alt`, imágenes demasiado pesadas, objetivos táctiles <44 px, errores de consola, recursos rotos, `transition: all` y animaciones sin `prefers-reduced-motion`. Con `--lighthouse` mide móvil y desktop. Sale con código 1 si algo no cumple.
