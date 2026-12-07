# Anfitrión: prototipo de landing (pruebas)

Landing y demo de un asistente virtual para negocios que usa el mensaje de bienvenida nativo de WhatsApp Business para llevar al cliente a un chat web propio. Es un proyecto de Sebas Carrasco (Ronda, Málaga). **Prototipo, no es producción.**

- `index.html`: landing con hero, cómo funciona, precios, testimonios de ejemplo, preguntas frecuentes, CTA y registro simulado.
- `app.html` / `app.js` / `app.css`: flujo de personalización de **8 pantallas**: sector, datos, tono, horario, FAQ, color, revisión y demo lista.
- `chat.html` / `chat.js`: chat web de demostración. La configuración viaja en el enlace.
- `common.js`: datos de cada sector, horario, codificación del enlace y búsqueda de respuestas.
- `vendor/qrcode.js`: generador de QR (MIT).
- `PRECIOS.md` y `NOTAS.md` (revisión de precios, claim y despliegue) se quedan solo en local, no en el repo público.

Para verlo en local: `python3 -m http.server 8941` dentro de esta carpeta y abrir http://127.0.0.1:8941/
