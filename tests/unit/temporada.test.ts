import { describe, it, expect } from 'vitest';
import {
  esTemporadaNavidad,
  navidadActiva,
  temporadaDe,
  SCRIPT_TEMPORADA,
} from '../../src/lib/temporada';

describe('esTemporadaNavidad — ventana 8/12 a 6/1 inclusive', () => {
  it.each([
    [12, 8, true],
    [12, 24, true],
    [12, 31, true],
    [1, 1, true],
    [1, 6, true],
  ])('%i/%i adentro', (mes, dia, esperado) => {
    expect(esTemporadaNavidad(mes, dia)).toBe(esperado);
  });

  it.each([
    [12, 7],
    [1, 7],
    [11, 30],
    [7, 15],
  ])('%i/%i afuera', (mes, dia) => {
    expect(esTemporadaNavidad(mes, dia)).toBe(false);
  });
});

describe('navidadActiva — override de la URL', () => {
  const julio = new Date(2026, 6, 15);
  const nochebuena = new Date(2026, 11, 24);

  it('sin override manda la fecha', () => {
    expect(navidadActiva(julio, null)).toBe(false);
    expect(navidadActiva(nochebuena, null)).toBe(true);
  });

  it('?navidad=1 la prende fuera de fecha y ?navidad=0 la apaga en fecha', () => {
    expect(navidadActiva(julio, '1')).toBe(true);
    expect(navidadActiva(nochebuena, '0')).toBe(false);
  });

  it('un valor raro no cambia nada', () => {
    expect(navidadActiva(julio, 'si')).toBe(false);
  });
});

describe('temporadaDe', () => {
  it('enero pertenece a la temporada que arrancó el año anterior', () => {
    expect(temporadaDe(new Date(2026, 11, 20))).toBe(2026);
    expect(temporadaDe(new Date(2027, 0, 3))).toBe(2026);
  });
});

describe('SCRIPT_TEMPORADA', () => {
  it('es JS válido (sin sintaxis de TypeScript que rompa en el navegador)', () => {
    expect(() => new Function(SCRIPT_TEMPORADA)).not.toThrow();
  });

  // Corre el script real con un navegador de mentira y devuelve las clases de <html>.
  function correr(fecha: Date, search = '', franjaCerrada: string | null = null) {
    const clases = new Set<string>();
    const sesion = new Map<string, string>();
    const RealDate = Date;
    const FakeDate = function (this: unknown, ...a: unknown[]) {
      return a.length ? new (RealDate as any)(...a) : new RealDate(fecha);
    } as unknown as DateConstructor;
    const fn = new Function(
      'location', 'sessionStorage', 'localStorage', 'document', 'Date', 'URLSearchParams',
      SCRIPT_TEMPORADA,
    );
    fn(
      { search },
      { getItem: (k: string) => sesion.get(k) ?? null, setItem: (k: string, v: string) => sesion.set(k, v) },
      { getItem: () => franjaCerrada },
      { documentElement: { classList: { add: (c: string) => clases.add(c) } } },
      FakeDate,
      URLSearchParams,
    );
    return [...clases].sort();
  }

  it('en temporada agrega la clase navidad', () => {
    expect(correr(new Date(2026, 11, 20))).toEqual(['navidad']);
  });

  it('fuera de temporada no hace nada, salvo con ?navidad=1', () => {
    expect(correr(new Date(2027, 0, 10))).toEqual([]);
    expect(correr(new Date(2027, 0, 10), '?navidad=1')).toEqual(['navidad']);
  });

  it('si el visitante cerró la franja esta temporada, la oculta', () => {
    expect(correr(new Date(2027, 0, 2), '', '2026')).toEqual(['navidad', 'navidad-sin-franja']);
    expect(correr(new Date(2027, 11, 20), '', '2026')).toEqual(['navidad']);
  });
});
