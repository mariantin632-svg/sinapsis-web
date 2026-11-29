# Reseñas de Google en tiempo real

La home pide la calificación y la cantidad a `netlify/functions/resenas.mjs`, que consulta
Places API (New). Sin la clave, o si Google no responde, se ven los valores de
`src/content/sitio.json` (`google_reviews`).

## Activación (una sola vez)

1. En https://console.cloud.google.com crear un proyecto y activar la facturación.
2. Habilitar **Places API (New)**.
3. Crear una **clave de API** y restringirla a **Places API (New)**. No restringirla por sitio web:
   la usa el servidor, no el navegador.
4. En las **cuotas** de la API, limitar las consultas de Place Details a **30 por día**
   (como máximo 930 por mes). Sumar una alerta de presupuesto en Facturación.
5. En Netlify, sitio de sinapsiskinesio.com.ar, **Environment variables**: crear
   `GOOGLE_PLACES_API_KEY` con la clave. No va en el repo ni en el chat.
6. Volver a desplegar (Deploys → Trigger deploy): la web se activa al compilar con la clave.

## Costo

Pedir `rating` y `userRatingCount` entra en la categoría Place Details Enterprise.
Según las fuentes consultadas el 29/11/2026: 1.000 consultas gratis por mes y luego unos
US$20 cada 1.000. Verificar en la lista de precios de Google antes de subir el tope.
Con el tope de 30 por día, las primeras 30 consultas del día ven el dato en vivo y el resto
el valor fijo. Los bots que ejecutan JavaScript también consumen consultas.

Google no permite guardar estos datos, así que no hay caché.
