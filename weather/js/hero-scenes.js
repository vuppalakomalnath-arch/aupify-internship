/**
 * Dynamic Weather-Responsive Hero Controller
 * - Maps weather states deterministically to local photographic sky layers
 * - Dual-<img> cross-fade for glitch-free transitions between cities/conditions
 * - Automatic gradient fallback via CSS [data-weather-state] if an image fails
 * - Subtle hardware-light Canvas atmospheric particle overlay (rain, snow, mist, stars)
 *   respecting `prefers-reduced-motion: reduce`.
 */

const SCENE_ASSETS = Object.freeze({
  'clear-day': 'assets/images/weather/clear-day.jpg',
  'partly-cloudy': 'assets/images/weather/partly-cloudy.jpg',
  'cloudy': 'assets/images/weather/cloudy.jpg',
  'rain': 'assets/images/weather/rain.jpg',
  'thunderstorm': 'assets/images/weather/thunderstorm.jpg',
  'snow': 'assets/images/weather/snow.jpg',
  'fog': 'assets/images/weather/fog.jpg',
  'clear-night': 'assets/images/weather/clear-night.jpg',
  'cloudy-night': 'assets/images/weather/cloudy-night.jpg',
});

export function createHeroSceneController() {
  const heroEl = document.getElementById('hero-weather');
  const imgA = document.getElementById('hero-bg-a');
  const imgB = document.getElementById('hero-bg-b');
  const canvas = document.getElementById('weather-canvas');
  const ctx = canvas ? canvas.getContext('2d') : null;

  let activeLayer = 'A';
  let currentState = null;
  let loadToken = 0;

  let particles = [];
  let rafId = null;
  let lightningTimer = 0;
  let lightningAlpha = 0;

  const reducedMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
  let isReducedMotion = reducedMotionQuery.matches;

  function clearBgClasses() {
    imgA?.classList.remove('is-active');
    imgB?.classList.remove('is-active');
  }

  /**
   * Cross-fades the hero backdrop cleanly into the exact weather state.
   * Falls back seamlessly to CSS gradient states if the image asset fails to load.
   */
  function setWeatherState(state) {
    if (!heroEl) return;
    const validState = Object.prototype.hasOwnProperty.call(SCENE_ASSETS, state) ? state : 'clear-day';
    heroEl.setAttribute('data-weather-state', validState);

    if (currentState !== validState) {
      currentState = validState;
      const src = SCENE_ASSETS[validState];
      const token = ++loadToken;

      const incoming = activeLayer === 'A' ? imgB : imgA;
      const outgoing = activeLayer === 'A' ? imgA : imgB;

      if (incoming && outgoing) {
        const probe = new Image();
        probe.decoding = 'async';
        probe.onload = () => {
          if (token !== loadToken) return;
          incoming.src = src;
          incoming.style.opacity = '';
          requestAnimationFrame(() => {
            incoming.classList.add('is-active');
            outgoing.classList.remove('is-active');
            activeLayer = incoming === imgA ? 'A' : 'B';
          });
        };
        probe.onerror = () => {
          if (token !== loadToken) return;
          // Reliable CSS gradient fallback remains visible cleanly
          clearBgClasses();
          incoming.removeAttribute('src');
          outgoing.removeAttribute('src');
        };
        probe.src = src;
      }

      configureParticles(validState);
    }
  }

  function resizeCanvas() {
    if (!canvas || !heroEl) return;
    const rect = heroEl.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.max(1, Math.floor(rect.width * dpr));
    canvas.height = Math.max(1, Math.floor(rect.height * dpr));
    if (ctx) {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
  }

  function configureParticles(state) {
    if (rafId) {
      cancelAnimationFrame(rafId);
      rafId = null;
    }
    particles = [];
    lightningAlpha = 0;

    if (!canvas || !ctx) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    if (isReducedMotion) return;

    const width = heroEl?.clientWidth || 1200;
    const height = heroEl?.clientHeight || 480;

    if (state === 'rain' || state === 'thunderstorm') {
      const count = state === 'thunderstorm' ? 95 : 65;
      for (let i = 0; i < count; i += 1) {
        particles.push({
          x: Math.random() * width,
          y: Math.random() * height,
          len: 12 + Math.random() * 14,
          vy: 9 + Math.random() * 6,
          vx: -1.4 - Math.random() * 0.9,
          alpha: 0.16 + Math.random() * 0.2,
        });
      }
      lightningTimer = state === 'thunderstorm' ? 140 : 0;
      startLoop(state);
    } else if (state === 'snow') {
      for (let i = 0; i < 60; i += 1) {
        particles.push({
          x: Math.random() * width,
          y: Math.random() * height,
          r: 1.4 + Math.random() * 2.4,
          vy: 0.65 + Math.random() * 0.95,
          drift: Math.random() * Math.PI * 2,
          alpha: 0.25 + Math.random() * 0.45,
        });
      }
      startLoop(state);
    } else if (state === 'clear-night') {
      for (let i = 0; i < 42; i += 1) {
        particles.push({
          x: Math.random() * width,
          y: Math.random() * (height * 0.72),
          r: 0.7 + Math.random() * 1.2,
          phase: Math.random() * Math.PI * 2,
          speed: 0.015 + Math.random() * 0.025,
        });
      }
      startLoop(state);
    }
  }

  function startLoop(state) {
    resizeCanvas();

    const frame = () => {
      if (!canvas || !ctx || !heroEl) return;
      const w = heroEl.clientWidth || 1200;
      const h = heroEl.clientHeight || 480;
      ctx.clearRect(0, 0, w, h);

      if (state === 'rain' || state === 'thunderstorm') {
        ctx.lineWidth = 1;
        ctx.lineCap = 'round';
        for (const p of particles) {
          ctx.strokeStyle = `rgba(210, 228, 252, ${p.alpha})`;
          ctx.beginPath();
          ctx.moveTo(p.x, p.y);
          ctx.lineTo(p.x + p.vx * 1.3, p.y + p.len);
          ctx.stroke();

          p.x += p.vx;
          p.y += p.vy;
          if (p.y > h + 20) {
            p.y = -20;
            p.x = Math.random() * (w + 60);
          }
          if (p.x < -30) {
            p.x = w + 15;
          }
        }

        if (state === 'thunderstorm') {
          lightningTimer -= 1;
          if (lightningTimer <= 0) {
            lightningAlpha = 0.22;
            lightningTimer = 190 + Math.floor(Math.random() * 240);
          }
          if (lightningAlpha > 0.005) {
            ctx.fillStyle = `rgba(225, 238, 255, ${lightningAlpha})`;
            ctx.fillRect(0, 0, w, h);
            lightningAlpha *= 0.86;
          }
        }
      } else if (state === 'snow') {
        for (const p of particles) {
          p.drift += 0.018;
          p.x += Math.sin(p.drift) * 0.45;
          p.y += p.vy;

          ctx.fillStyle = `rgba(241, 246, 255, ${p.alpha})`;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
          ctx.fill();

          if (p.y > h + 10) {
            p.y = -10;
            p.x = Math.random() * w;
          }
        }
      } else if (state === 'clear-night') {
        for (const p of particles) {
          p.phase += p.speed;
          const alpha = 0.22 + (Math.sin(p.phase) * 0.5 + 0.5) * 0.45;
          ctx.fillStyle = `rgba(235, 243, 255, ${alpha.toFixed(3)})`;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      rafId = requestAnimationFrame(frame);
    };

    rafId = requestAnimationFrame(frame);
  }

  window.addEventListener('resize', resizeCanvas);
  reducedMotionQuery.addEventListener('change', (evt) => {
    isReducedMotion = evt.matches;
    if (currentState) configureParticles(currentState);
  });

  return { setWeatherState };
}
