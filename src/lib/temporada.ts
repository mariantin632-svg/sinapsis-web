/**
 * Temporada navideña de la web.
 *
 * El sitio es estático: si la ventana se resolviera en el build, la decoración
 * no se apagaría sola el 7/1 sin un redeploy. Por eso se decide en el navegador,
 * con un script inline en el <head> (antes de pintar, sin parpadeo) que agrega
 * la clase `navidad` a <html>. Todo lo festivo está oculto por CSS salvo bajo
 * esa clase.
 *
 * Override para previews y QA: `?navidad=1` la prende y `?navidad=0` la apaga;
 * queda en sessionStorage para que siga al navegar entre páginas.
 */

/** Ventana inclusiva: del 8 de diciembre al 6 de enero (Reyes). */
export function esTemporadaNavidad(mes: number, dia: number): boolean {
  return (mes === 12 && dia >= 8) || (mes === 1 && dia <= 6);
}

/**
 * Decide si la temporada está activa, con el override de la URL / sesión.
 * `override` es el valor de `?navidad=` o el guardado en la sesión (o null).
 */
export function navidadActiva(fecha: Date, override: string | null): boolean {
  if (override === '1') return true;
  if (override === '0') return false;
  return esTemporadaNavidad(fecha.getMonth() + 1, fecha.getDate());
}

/** Clave de localStorage: el visitante cerró la franja de saludo esta temporada. */
export const CLAVE_FRANJA_CERRADA = 'sn-navidad-franja-cerrada';

/**
 * Temporada a la que pertenece una fecha (el año en que arrancó: el 3/1/2027
 * es la temporada 2026). Sirve para que cerrar la franja valga solo un año.
 */
export function temporadaDe(fecha: Date): number {
  return fecha.getMonth() === 0 ? fecha.getFullYear() - 1 : fecha.getFullYear();
}

/**
 * Script inline del <head>. Se arma con el código real de las funciones de
 * arriba (`toString`) para que la lógica viva en un solo lugar y la cubran
 * los tests unitarios.
 */
export const SCRIPT_TEMPORADA = `(function(){
  var esTemporadaNavidad = ${esTemporadaNavidad.toString()};
  var navidadActiva = ${navidadActiva.toString()};
  var temporadaDe = ${temporadaDe.toString()};
  try {
    var p = new URLSearchParams(location.search).get('navidad');
    if (p === '1' || p === '0') sessionStorage.setItem('sn-navidad', p);
    var ov = p || sessionStorage.getItem('sn-navidad');
    var hoy = new Date();
    if (!navidadActiva(hoy, ov)) return;
    var h = document.documentElement;
    h.classList.add('navidad');
    if (localStorage.getItem('${CLAVE_FRANJA_CERRADA}') === String(temporadaDe(hoy))) {
      h.classList.add('navidad-sin-franja');
    }
  } catch (e) {}
})();`;
