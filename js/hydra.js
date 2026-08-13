// ============================================
// HYDRA - Motor de visuales
// ============================================
// Hydra es un sintetizador de video live-coding.
// Usa WebGL (shaders GLSL) para renderizar en tiempo real.
//
// hydra-synth expone globalmente: Hydra, osc, noise, voronoi, a, time, o0...

// --- 1. Preparar el canvas responsive ---
const canvas = document.getElementById('hydra-canvas');
function resizeCanvas() {
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
}
resizeCanvas();
window.addEventListener('resize', resizeCanvas);

// --- 2. Inicializar Hydra ---
// detectAudio: true  → Hydra analiza el micrófono (FFT)
// NOTA: el análisis inicia al crear Hydra, pero el overlay
// de FFT (a.show()) NO se muestra hasta activar el botón MIC.
const hydra = new Hydra({
  canvas: canvas,
  detectAudio: true,
});

// --- 3. Calibración del análisis de audio ---
a.setBins(6);          // 6 bandas de frecuencia
a.setSmooth(0.85);     // Suavizado (0=brusco, 1=inmutable)
a.setScale(4);         // Volumen máximo detectado
a.setCutoff(0.1);      // Umbral mínimo de reacción

// --- 4. Visuales reactivos al audio ---
// Capa 1: oscilador reactivo a los graves (bombo)
osc(10, 0.1, 0.8)
  .color(
    () => 0.5 + a.fft[0] * 0.5,    // Rojo: reacciona al bombo
    () => 0.2 + a.fft[1] * 0.3,    // Verde: reacciona al bajo
    0.8                              // Azul: fijo
  )
  .rotate(() => time * 0.1 + a.fft[0] * 0.5)
  .pixelate(20, 20)
  .out(o0);

// Capa 2: ruido modulado por frecuencias medias (caja/hi-hat)
noise(3, 0.5)
  .color(
    () => 0.3 + a.fft[2] * 0.7,
    0.1,
    () => 0.5 + a.fft[3] * 0.5
  )
  .modulate(o0, () => a.fft[1] * 0.3)
  .blend(o0, 0.6)
  .out(o1);

// Capa 3: voronoi reactivo a frecuencias altas
voronoi(5, 0.3)
  .color(
    0.8,
    () => 0.4 + a.fft[4] * 0.6,
    () => 0.3 + a.fft[5] * 0.7
  )
  .modulateRotate(o1, () => a.fft[0] * 0.8)
  .blend(o1, 0.4)
  .out(o2);

render(o2);

// --- 5. Control del micrófono (solo muestra/oculta el overlay FFT) ---
let micActive = false;
document.getElementById('btn-mic').addEventListener('click', () => {
  micActive = !micActive;
  document.getElementById('btn-mic').classList.toggle('active', micActive);
  if (micActive) {
    a.show();
  } else {
    a.hide();
  }
});

// --- 6. Exponer funciones globalmente ---
window.hydraCtrl = {
  cambiarVisual: (codigo) => eval(codigo)
};
