import { PROFILE } from '../data/profile.js';

/**
 * Editorial Scroll Choreography, Reveal Grammar & Computed System Study
 * - Hero elements initialized via requestAnimationFrame (never IntersectionObserver)
 * - Single throttled rAF scroll listener drives hero, pinned study, and reveals
 * - Strictly honors prefers-reduced-motion: reduce
 */
export function initAnimations() {
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const heroSection = document.getElementById('home');
  const upperWordmark = document.getElementById('hero-wordmark-upper');
  const lowerWordmark = document.getElementById('hero-wordmark-lower');
  const cutoutWrap = document.getElementById('hero-cutout-wrap');

  const studyTrack = document.getElementById('architecture-study');
  const studySticky = studyTrack ? studyTrack.querySelector('.study-sticky') : null;
  const studyProgressLine = document.getElementById('study-progress-line');
  const studyMarker = document.getElementById('study-marker');
  const readoutStage = document.getElementById('readout-stage');
  const readoutProgress = document.getElementById('readout-progress');
  const readoutLayer = document.getElementById('readout-layer');
  const studyNodes = [0, 1, 2, 3].map((i) => document.getElementById(`study-node-${i}`));
  const revealNodes = document.querySelectorAll('.reveal');

  const TRACK_LENGTH = 730;
  const TRACK_START_X = 135;

  function clamp(val, min, max) {
    return Math.min(max, Math.max(min, val));
  }

  function applyStudyModel(progress) {
    const clamped = clamp(progress, 0, 1);
    const pct = Math.round(clamped * 100);
    // Align stage transitions with the 4 SVG anchor tick positions (0, 0.333, 0.667, 1.0)
    const activeIndex =
      clamped < 0.17 ? 0 : clamped < 0.5 ? 1 : clamped < 0.83 ? 2 : 3;
    const activeStage = PROFILE.architectureStages[activeIndex];
    const markerX = TRACK_START_X + clamped * TRACK_LENGTH;

    if (studyProgressLine) {
      studyProgressLine.style.strokeDashoffset = String(TRACK_LENGTH * (1 - clamped));
    }
    if (studyMarker) {
      studyMarker.setAttribute('transform', `translate(${markerX.toFixed(1)}, 286)`);
    }
    if (readoutStage) {
      readoutStage.textContent = `${activeStage.code} / 0${PROFILE.architectureStages.length}`;
    }
    if (readoutProgress) {
      readoutProgress.textContent = `${pct}%`;
    }
    if (readoutLayer) {
      readoutLayer.textContent = activeStage.title;
    }

    studyNodes.forEach((node, idx) => {
      if (node) node.classList.toggle('is-active', idx === activeIndex);
    });
  }

  function applyHeroScroll(progress) {
    const p = clamp(progress, 0, 1);
    const isDesktop = window.innerWidth >= 960;

    if (!isDesktop) {
      if (upperWordmark) upperWordmark.style.transform = '';
      if (lowerWordmark) lowerWordmark.style.transform = '';
      if (cutoutWrap) cutoutWrap.style.transform = '';
      return;
    }

    if (upperWordmark) {
      upperWordmark.style.transform = `translate3d(${(p * 6).toFixed(2)}vw, ${(-p * 20).toFixed(2)}vh, 0)`;
    }
    if (lowerWordmark) {
      lowerWordmark.style.transform = `translate3d(${(p * 6).toFixed(2)}vw, ${(p * 20).toFixed(2)}vh, 0)`;
    }
    if (cutoutWrap) {
      const scale = (1 + p * 0.06).toFixed(4);
      const yShift = (-p * 10).toFixed(2);
      cutoutWrap.style.transform = `translate3d(0, calc(-50% + ${yShift}vh), 0) scale(${scale})`;
    }
  }

  function computeStudyProgress() {
    if (!studyTrack) return 0;
    const rect = studyTrack.getBoundingClientRect();
    const stickyHeight = studySticky ? studySticky.offsetHeight : window.innerHeight;
    const scrollRange = studyTrack.offsetHeight - stickyHeight;

    if (scrollRange > 40) {
      return clamp((60 - rect.top) / scrollRange, 0, 1);
    }

    const totalTravel = window.innerHeight + rect.height;
    return clamp((window.innerHeight - rect.top) / totalTravel, 0, 1);
  }

  function evaluateReveals() {
    const thresholdY = window.innerHeight * 0.92;
    revealNodes.forEach((el) => {
      if (el.classList.contains('is-visible')) return;
      const rect = el.getBoundingClientRect();
      if (rect.top <= thresholdY) {
        el.classList.add('is-visible');
      }
    });
  }

  function updateAllOnFrame() {
    if (!prefersReducedMotion && heroSection) {
      const heroRect = heroSection.getBoundingClientRect();
      const heroHeight = Math.max(heroSection.offsetHeight, 1);
      const heroProgress = clamp((60 - heroRect.top) / heroHeight, 0, 1);
      applyHeroScroll(heroProgress);
    }

    if (prefersReducedMotion) {
      applyStudyModel(1);
    } else {
      applyStudyModel(computeStudyProgress());
      evaluateReveals();
    }
  }

  if (prefersReducedMotion) {
    revealNodes.forEach((el) => el.classList.add('is-visible'));
    requestAnimationFrame(updateAllOnFrame);
    return;
  }

  document.documentElement.classList.add('motion-ready');

  const parentCounters = new WeakMap();
  revealNodes.forEach((el) => {
    const parent = el.parentElement;
    if (!parent) return;
    const count = parentCounters.get(parent) || 0;
    el.style.setProperty('--reveal-delay', `${(count * 0.07).toFixed(2)}s`);
    parentCounters.set(parent, count + 1);
  });

  // Initial synchronous frame setup
  requestAnimationFrame(updateAllOnFrame);

  // Single throttled rAF scroll & resize pipeline
  let rafPending = false;
  function scheduleUpdate() {
    if (rafPending) return;
    rafPending = true;
    requestAnimationFrame(() => {
      rafPending = false;
      updateAllOnFrame();
    });
  }

  window.addEventListener('scroll', scheduleUpdate, { passive: true });
  window.addEventListener('resize', scheduleUpdate, { passive: true });
}
