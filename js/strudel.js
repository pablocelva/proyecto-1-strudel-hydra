// ============================================
// STRUDEL - Motor de audio
// ============================================
// Strudel es un port de TidalCycles al navegador.
// Usa Web Audio API para sintetizar sonido en tiempo real.
//
// IMPORTANTE: initStrudel() carga el entorno de forma ASINCRONA.
// Las funciones (stack, s, note, evaluate...) solo están disponibles
// DENTRO de callbacks (click handlers) o via evaluate().
// Por eso TODA la lógica va dentro de los event listeners.

// --- 1. Inicializar Strudel y cargar samples ---
// prebake carga los samples de batería (bd, sd, hh) desde GitHub.
// Se ejecuta internamente cuando Strudel está listo.
initStrudel({
  prebake: () => samples('github:tidalcycles/dirt-samples'),
});

// --- 2. Variables de estado ---
let isPlaying = false;

// --- 3. Conectar con el DOM ---
// evaluate() interpreta código de Strudel (mini-notation incluida).
// Se llama DENTRO del click (requisito de la autoplay policy).
document.getElementById('btn-play').addEventListener('click', () => {
  if (isPlaying) {
    hush(); // Detiene todo el audio de Strudel
    isPlaying = false;
    document.getElementById('btn-play').textContent = '▶ PLAY';
    document.getElementById('btn-play').classList.remove('active');
  } else {
    evaluate(`stack(
      s("bd*4").gain(0.8),
      s("~ sd ~ sd").gain(0.7),
      s("hh*8").gain(0.4),
      note("c2 c2 eb2 g2").s("sawtooth").cutoff(800).resonance(10).gain(0.5)
    )`);
    isPlaying = true;
    document.getElementById('btn-play').textContent = '⏸ PAUSE';
    document.getElementById('btn-play').classList.add('active');
  }
});

document.getElementById('btn-stop').addEventListener('click', () => {
  hush();
  isPlaying = false;
  document.getElementById('btn-play').textContent = '▶ PLAY';
  document.getElementById('btn-play').classList.remove('active');
});

// --- 4. Exponer función para cambiar patrón desde consola ---
window.cambiarPatron = function(codigoStrudel) {
  hush();
  evaluate(codigoStrudel);
  isPlaying = false;
  document.getElementById('btn-play').textContent = '▶ PLAY';
  document.getElementById('btn-play').classList.remove('active');
};
