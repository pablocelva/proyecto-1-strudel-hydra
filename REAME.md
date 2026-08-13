# Audio + Visuales: Strudel + Hydra

Proyecto de live-coding audio-visual usando **Strudel** (motor de audio) y **Hydra** (motor de visuales) en el navegador.

## Quick Start

1. Abrir `index.html` en **Chrome o Chromium** (requiere WebGL)
2. Hacer clic en **▶ PLAY** para iniciar el audio
3. Hacer clic en **🎤 MIC** para activar reactividad al micrófono
4. Abrir la consola del navegador (F12) para depuración

## Comandos desde la consola

```javascript
// Cambiar patrón de audio en tiempo real
cambiarPatron('s("bd*8").gain(0.5)')

// Cambiar visual en tiempo real
hydraCtrl.cambiarVisual('osc(20).rotate(time*0.5).out()')
```

## Estructura del proyecto

```
proyecto-1/
├── index.html          → Página principal (orquestador)
├── css/
│   └── style.css       → Estilos de la interfaz
├── js/
│   ├── strudel.js      → Motor de audio (patrones, sintetizador)
│   └── hydra.js        → Motor de visuales (shaders, WebGL)
└── REAME.md            → Esta documentación
```

## Arquitectura

```
┌─────────────────────────────────────────────┐
│                 index.html                   │
│                                             │
│   ┌─────────────┐    ┌─────────────────┐   │
│   │ strudel.js  │◄──►│    hydra.js     │   │
│   │   (Audio)   │    │   (Visuales)    │   │
│   │             │    │                 │   │
│   │ • Patrones  │    │ • Osciladores   │   │
│   │ • Sintesis  │    │ • Shaders WebGL │   │
│   │ • Scheduler │    │ • Audio-reactive│   │
│   └──────┬──────┘    └────────┬────────┘   │
│          │                    │             │
│          ▼                    ▼             │
│   Web Audio API        WebGL (Canvas)      │
│     (sonido)              (video)          │
└─────────────────────────────────────────────┘
         │                    │
         ▼                    ▼
      Speakers             Screen
```

**Flujo de datos:**

1. Strudel genera eventos de audio cada ciclo musical
2. Hydra captura el audio del micrófono (o desktop audio via virtual routing)
3. `a.fft[]` mapea las frecuencias a valores 0-1
4. Esos valores controlan parámetros visuales (color, rotación, modulación)
5. El resultado se renderiza en el canvas a 60fps

## Cómo ejecutar este proyecto

### Opción 1: Directo en el navegador (más fácil)

1. Navegar hasta la carpeta `D:\Programación\Hydra\proyecto-1\`
2. Hacer doble clic en `index.html`
3. Se abrirá en Chrome/Chromium
4. **Nota**: algunos navegadores bloquean módulos ES con `file://`. Si no funciona, usa la Opción 2.

### Opción 2: Servidor local (recomendado)

Abrir una terminal en la carpeta del proyecto y ejecutar:

```bash
# Con Python (si está instalado)
python -m http.server 8000

# Con Node.js (si está instalado)
npx serve .

# Con PHP (si está instalado)
php -S localhost:8000
```

Luego abrir `http://localhost:8000` en el navegador.

### Opción 3: VS Code con Live Server

1. Instalar la extensión **Live Server** en VS Code
2. Abrir la carpeta del proyecto en VS Code
3. Hacer clic derecho en `index.html` → "Open with Live Server"

## Recursos

- [Strudel - Documentación](https://strudel.cc/learn/)
- [Hydra - Documentación](https://hydra.ojack.xyz/docs/)
- [Hydra + Strudel - Integración](https://strudel.cc/learn/hydra/)
- [Hydra Book - Guía completa](https://naotohieda.com/blog/hydra-book/)
- [FLOK - Colaboración en tiempo real](https://flok.cc/)
