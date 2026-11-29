// Datos del quiz "Descubrí tu plan ideal" (/tests). Viven acá y no en el componente
// para que la página pueda mostrar la cantidad real de preguntas.
// Cada opción suma puntos a uno o más planes. Gana el de mayor puntaje.
export const preguntas = [
  {
    q: '¿Cuál es tu objetivo principal?',
    opciones: [
      { t: 'Resolver una molestia reciente o leve', p: { 'kine-inicio': 3 } },
      { t: 'Tratar una lesión con diagnóstico', p: { 'kine-10': 3 } },
    ],
  },
  {
    q: '¿Cuántas sesiones creés que necesitás?',
    opciones: [
      { t: 'Pocas, es algo puntual', p: { 'kine-inicio': 2 } },
      { t: 'Un tratamiento completo hasta el alta', p: { 'kine-10': 2 } },
    ],
  },
];

export const resultados = {
  'kine-inicio': { nombre: 'KINE INICIO', desc: 'Cinco sesiones con evaluación incluida para resolver lo puntual. Si necesitás continuar, pasás al KINE 10 pagando la diferencia.', href: '/planes/kine-inicio' },
  'kine-10': { nombre: 'KINE 10', desc: 'Un tratamiento completo de 10 sesiones, de la evaluación al alta.', href: '/planes/kine-10' },
};
