# Anfitrión: prototipo de landing (pruebas)

Landing y demo de un asistente virtual para negocios que usa el mensaje de bienvenida nativo de WhatsApp Business para llevar al cliente a un chat web propio. Es un proyecto de Sebas Carrasco (Ronda, Málaga). **Prototipo, no es producción.**

- `base.css` (tokens, fuentes y componentes), `site.css`, `app.css`, `chat.css`: sistema de diseño v2.
- `index.html`: landing con hero, cómo funciona, precios, testimonios de ejemplo, preguntas frecuentes, CTA y registro simulado.
- `app.html` / `app.js` / `app.css`: flujo de personalización de **8 pantallas**: sector, datos, tono, horario, FAQ, color, revisión y demo lista.
- `chat.html` / `chat.js`: chat web de demostración. La configuración viaja en el enlace.
- `common.js`: datos de cada sector, horario, codificación del enlace y búsqueda de respuestas.
- `vendor/qrcode.js`: generador de QR (MIT).
- `PRECIOS.md` y `NOTAS.md` (revisión de precios, claim y despliegue) se quedan solo en local, no en el repo público.

Para verlo en local: `python3 -m http.server 8941` dentro de esta carpeta y abrir http://127.0.0.1:8941/

## Tipografía, iconos y licencias

- Titulares: **Bricolage Grotesque** (SIL OFL). Texto: **Inter** (SIL OFL). Ambas autoalojadas en `fonts/` (WOFF2 variable, subconjunto latino), sin peticiones a terceros.
- Iconos: **Phosphor Icons** (MIT), como sprite SVG en línea. Licencia en `vendor/phosphor-LICENSE.txt`.
- El logo es un marcador de posición (`.logo` en `base.css` y su bloque en cada HTML, marcado con un comentario): lo sustituirá Sebas.
