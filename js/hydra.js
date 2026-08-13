// ============================================
// HYDRA - Motor de visuales
// ============================================
// Hydra es un sintetizador de video live-coding.
// Usa WebGL (shaders GLSL) para renderizar en tiempo real.
//
// REACTIVIDAD:
// - vib(i): mezcla 2 fuentes de señal por banda de frecuencia:
//     * beatFft(i): analizador del beat de Strudel (siempre activo
//       cuando suena el patrón; no depende del micrófono).
//     * micFft(i): micrófono, con fundido suave. Solo aporta si el
//       botón MIC está activo (sin cortes bruscos al alternar).
// - El fundido evita que al apagar el mic los visuales "salten"
//   de golpe (el beat sigue moviéndolos).

// --- 1. Preparar el canvas responsive ---
const canvas = document.getElementById('hydra-canvas');
function resizeCanvas() {
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
}
resizeCanvas();
window.addEventListener('resize', resizeCanvas);

// --- 2. Inicializar Hydra ---
const hydra = new Hydra({
  canvas: canvas,
  detectAudio: true, // análisis FFT del micrófono disponible
});

// --- 3. Señales de audio para los visuales ---
// Beat: analizador de Strudel (bandas 0..1), siempre activo.
function beatFft(i) {
  const bins = window.strudelAudio && window.strudelAudio.getBins();
  return bins ? bins[i] : 0;
}

// Micrófono: solo aporta si el botón MIC está activo (micLevel fundido)
let micTarget = 0;   // objetivo: 1 activo, 0 inactivo
let micLevel = 0;    // valor real (se mueve suavemente hacia el objetivo)
function micFft(i) {
  const fft = (typeof a !== 'undefined' && a) ? a.fft : null;
  return micLevel * (fft ? fft[i] : 0);
}

function easeMic() {
  micLevel += (micTarget - micLevel) * 0.15;
  if (Math.abs(micTarget - micLevel) < 0.005) micLevel = micTarget;
  requestAnimationFrame(easeMic);
}
easeMic();

// Mezcla total por banda (0..1, saturada)
function vib(i) {
  return Math.min(1, beatFft(i) + micFft(i));
}

// --- 4. Calibración del análisis de audio del micrófono ---
a.setBins(6);          // 6 bandas de frecuencia
a.setSmooth(0.85);     // Suavizado (0=brusco, 1=inmutable)
a.setScale(4);         // Volumen máximo detectado
a.setCutoff(0.1);      // Umbral mínimo de reacción
a.hide();              // No mostrar el overlay FFT por defecto

// --- 5. Visuales reactivos al audio ---
// Capa 1: oscilador reactivo a los graves (bombo/bajo)
osc(10, 0.1, 0.8)
  .color(
    () => 0.5 + vib(0) * 0.5,    // Rojo: reacciona al bombo
    () => 0.2 + vib(1) * 0.3,    // Verde: reacciona al bajo
    0.8                            // Azul: fijo
  )
  .rotate(() => time * 0.1 + vib(0) * 0.5)
  .pixelate(20, 20)
  .out(o0);

// Capa 2: ruido modulado por frecuencias medias (caja/hi-hat)
noise(3, 0.5)
  .color(
    () => 0.3 + vib(2) * 0.7,
    0.1,
    () => 0.5 + vib(3) * 0.5
  )
  .modulate(o0, () => vib(1) * 0.3)
  .blend(o0, 0.6)
  .out(o1);

// Capa 3: voronoi reactivo a frecuencias altas
voronoi(5, 0.3)
  .color(
    0.8,
    () => 0.4 + vib(4) * 0.6,
    () => 0.3 + vib(5) * 0.7
  )
  .modulateRotate(o1, () => vib(0) * 0.8)
  .blend(o1, 0.4)
  .out(o2);

render(o2);

// --- 6. Botón MIC (activa/desactiva el aporte del micrófono) ---
document.getElementById('btn-mic').addEventListener('click', () => {
  micTarget = micTarget === 1 ? 0 : 1;   // alterna con fundido suave
  document.getElementById('btn-mic').classList.toggle('active', micTarget === 1);
  if (micTarget === 1) {
    a.show();
  } else {
    a.hide();
  }
});

// --- 7. Exponer funciones globalmente ---
window.hydraCtrl = {
  cambiarVisual: (codigo) => eval(codigo)
};
