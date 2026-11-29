import { afterEach, describe, expect, it, vi } from 'vitest';
// @ts-expect-error función de Netlify en JS plano
import resenas from '../../netlify/functions/resenas.mjs';

describe('función de reseñas de Google', () => {
  afterEach(() => {
    vi.unstubAllEnvs();
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it('sin clave responde 204 y no llama a Google', async () => {
    vi.stubEnv('GOOGLE_PLACES_API_KEY', '');
    const fetchFalso = vi.fn();
    vi.stubGlobal('fetch', fetchFalso);
    expect((await resenas()).status).toBe(204);
    expect(fetchFalso).not.toHaveBeenCalled();
  });

  it('devuelve rating y cantidad, pidiendo solo esos campos y sin caché', async () => {
    vi.stubEnv('GOOGLE_PLACES_API_KEY', 'clave-de-prueba');
    const fetchFalso = vi.fn().mockResolvedValue(Response.json({ rating: 4.9, userRatingCount: 90 }));
    vi.stubGlobal('fetch', fetchFalso);
    const res = await resenas();
    expect(await res.json()).toEqual({ rating: 4.9, count: 90 });
    expect(res.headers.get('Cache-Control')).toBe('no-store');
    expect(fetchFalso.mock.calls[0][1].headers['X-Goog-FieldMask']).toBe('rating,userRatingCount');
  });

  it.each([
    ['tope diario alcanzado', () => Promise.resolve(new Response('', { status: 429 }))],
    ['respuesta sin datos', () => Promise.resolve(Response.json({}))],
    ['Google caído', () => Promise.reject(new Error('red'))],
  ])('%s: responde 204 para que queden los valores fijos', async (_caso, respuesta) => {
    vi.stubEnv('GOOGLE_PLACES_API_KEY', 'clave-de-prueba');
    vi.stubGlobal('fetch', vi.fn(respuesta));
    vi.spyOn(console, 'error').mockImplementation(() => {});
    expect((await resenas()).status).toBe(204);
  });
});
