// ============================================
// STRUDEL - Motor de audio
// ============================================
// Strudel es un port de TidalCycles al navegador.
// Usa Web Audio API para sintetizar sonido en tiempo real.
//
// CÓMO FUNCIONA:
// - initStrudel() es ASÍNCRONO: expone las funciones globales
//   (stack, s, note, samples, hush...) solo cuando su promesa
//   se resuelve. La promesa resuelve al objeto `repl`, que
//   contiene el scheduler (reloj musical) con control total.
// - Usamos `repl.evaluate()` para reproducir y
//   `repl.scheduler.stop()` para detener de forma definitiva.
//
// REACTIVIDAD AL BEAT:
// - Cada sonido del patrón usa .analyze(1): su salida se conecta
//   al analizador de frecuencia de superdough (`analysers[1]`).
// - Un bucle rAF lee ese analizador y expone 6 bandas (0..1)
//   vía window.strudelAudio.getBins(), que Hydra usa para mover
//   los visuales al ritmo real del beat (sin depender del mic).

// --- 1. Variables de estado ---
let repl = null;       // Objeto con el scheduler y evaluate
let ready = false;     // true cuando Strudel terminó de inicializar
let isPlaying = false;

// --- Analizador del beat: 6 bandas de frecuencia (Hz) ---
const BEAT_BANDS = [
  [20, 220],        // 0: graves (bombo)
  [100, 500],       // 1: cuerpo del bajo / snare
  [500, 2000],      // 2: medios (caja)
  [2000, 6000],     // 3: medios-altos
  [6000, 12000],    // 4: hi-hat brillante
  [12000, 20000],   // 5: agudos extremos
];
const beatBins = new Array(BEAT_BANDS.length).fill(0);
let beatFftData = null;
let freqPerBin = 21.5;

function initBeatAnalyser() {
  if (typeof analysers === 'undefined') {
    console.warn('⚠️ analysers no disponible: visuales sin reactividad al beat');
    return;
  }
  const ctx = typeof getAudioContext === 'function' ? getAudioContext() : null;
  if (ctx) freqPerBin = (ctx.sampleRate / 2) / 1024;
  requestAnimationFrame(updateBeatBins);
}

function updateBeatBins() {
  const an = analysers && analysers[1];
  if (isPlaying && an) {
    if (!beatFftData || beatFftData.length !== an.frequencyBinCount) {
      beatFftData = new Float32Array(an.frequencyBinCount);
      freqPerBin = (an.context.sampleRate / 2) / an.frequencyBinCount;
    }
    an.getFloatFrequencyData(beatFftData);
    const n = an.frequencyBinCount;
    for (let i = 0; i < BEAT_BANDS.length; i++) {
      const [loHz, hiHz] = BEAT_BANDS[i];
      const loBin = Math.max(0, Math.floor(loHz / freqPerBin));
      const hiBin = Math.min(n - 1, Math.ceil(hiHz / freqPerBin));
      if (hiBin <= loBin) { beatBins[i] = 0; continue; }
      let sum = 0;
      for (let b = loBin; b <= hiBin; b++) sum += beatFftData[b];
      const avgDb = sum / (hiBin - loBin + 1);
      beatBins[i] = Math.max(0, Math.min(1, (avgDb + 50) / 50));
    }
  } else {
    // Fundido rápido a 0 al detener (sin cortes bruscos)
    for (let i = 0; i < beatBins.length; i++) beatBins[i] *= 0.85;
  }
  requestAnimationFrame(updateBeatBins);
}

// Expuesto para Hydra
window.strudelAudio = {
  getBins: () => beatBins,
};

// --- 2. Inicializar Strudel y cargar samples ---
// prebake carga la librería de samples de batería (bd, sd, hh...)
// desde GitHub. Se ejecuta internamente cuando Strudel está listo.
initStrudel({
  prebake: () => samples('github:tidalcycles/dirt-samples'),
}).then((r) => {
  repl = r;
  ready = true;
  console.log('✅ Strudel listo. Samples de batería cargados.');
  initBeatAnalyser();
}).catch((err) => {
  console.error('❌ Error inicializando Strudel:', err);
});

// --- 3. Patrón: beat 4/4 ---
// .analyze(1) envía cada sonido al analizador de frecuencia
// (así los visuales reaccionan al ritmo del beat).
// .fft(6) ajusta el analizador a 2048 bins para buena resolución.
// El bajo usa .dur(0.25) para que al detener se corte rápido.
function crearBeat() {
  return `stack(
    s("bd*4").analyze(1).fft(6).gain(0.8),
    s("~ sd ~ sd").analyze(1).fft(6).gain(0.7),
    s("hh*8").analyze(1).fft(6).gain(0.4),
    note("c2 c2 eb2 g2").s("sawtooth").analyze(1).fft(6).dur(0.25).cutoff(800).resonance(10).gain(0.5)
  )`;
}

// --- 4. Reproducir / detener ---
function playAudio() {
  if (!ready) {
    console.warn('⚠️ Strudel aún no está listo, espera un momento...');
    return;
  }
  repl.evaluate(crearBeat()); // compila, asigna y arranca el scheduler
  isPlaying = true;
  document.getElementById('btn-play').textContent = '⏸ PAUSE';
  document.getElementById('btn-play').classList.add('active');
}

function stopAudio() {
  if (repl) {
    repl.scheduler.stop(); // detiene el reloj musical definitivamente
  }
  isPlaying = false;
  document.getElementById('btn-play').textContent = '▶ PLAY';
  document.getElementById('btn-play').classList.remove('active');
}

// --- 5. Conectar con el DOM ---
// IMPORTANTE: los clicks son la única forma de arrancar audio
// (autoplay policy del navegador).
document.getElementById('btn-play').addEventListener('click', () => {
  if (isPlaying) {
    stopAudio();
  } else {
    playAudio();
  }
});

document.getElementById('btn-stop').addEventListener('click', () => {
  stopAudio();
});

// --- 6. Exponer para la consola del navegador ---
window.cambiarPatron = function(codigoStrudel) {
  if (!ready) {
    console.warn('⚠️ Strudel aún no está listo');
    return;
  }
  repl.evaluate(codigoStrudel);
  isPlaying = true;
  document.getElementById('btn-play').textContent = '⏸ PAUSE';
  document.getElementById('btn-play').classList.add('active');
};
