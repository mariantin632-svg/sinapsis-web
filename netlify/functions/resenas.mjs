// Calificación y cantidad de reseñas de la ficha de Google, pedidas en el momento.
// Las condiciones de Places API no permiten guardar estos datos: por eso va con no-store.
// El costo se acota con un tope diario de consultas puesto en Google Cloud (docs/resenas-google.md).
// Ante cualquier problema (sin clave, tope alcanzado, Google caído) responde 204 y la web
// deja los valores fijos de sitio.json, sin errores en la consola del visitante.

export const PLACE_ID = 'ChIJwRoX2mSZvJURIOk1iJ6875Q';

const sinDato = () => new Response(null, { status: 204, headers: { 'Cache-Control': 'no-store' } });

export default async () => {
  const clave = process.env.GOOGLE_PLACES_API_KEY;
  if (!clave) return sinDato();

  try {
    const res = await fetch(`https://places.googleapis.com/v1/places/${PLACE_ID}`, {
      // El field mask define qué se cobra: solo estos dos campos.
      headers: { 'X-Goog-Api-Key': clave, 'X-Goog-FieldMask': 'rating,userRatingCount' },
      signal: AbortSignal.timeout(5000),
    });
    if (!res.ok) {
      console.error(`resenas: Google respondió ${res.status}`);
      return sinDato();
    }
    const { rating, userRatingCount } = await res.json();
    if (typeof rating !== 'number' || !Number.isInteger(userRatingCount) || userRatingCount < 1) return sinDato();
    return Response.json({ rating, count: userRatingCount }, { headers: { 'Cache-Control': 'no-store' } });
  } catch (error) {
    console.error(`resenas: ${error.name}`);
    return sinDato();
  }
};
