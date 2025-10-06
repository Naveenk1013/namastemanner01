(function() {
  'use strict';

  // Configuration
  const CONFIG = {
    minLoadTime: 1200, // Minimum loading time in ms (faster for dev)
    particleCount: 30,
  };

  // DOM Elements
  let loadingScreen, loadingProgress, loadingPercentage, particlesContainer, mainContent;
  let loadProgress = 0, isLoaded = false;

  function init() {
    loadingScreen = document.getElementById('loading-screen');
    loadingProgress = document.querySelector('.loading-progress');
    loadingPercentage = document.querySelector('.loading-percentage');
    particlesContainer = document.getElementById('particles');
    mainContent = document.getElementById('main-content');

    // If no loading screen, just show content
    if (!loadingScreen) {
      if (mainContent) {
        mainContent.style.display = 'block';
        mainContent.classList.add('loaded');
      }
      if (typeof AOS !== 'undefined') AOS.init();
      return;
    }

    createParticles();
    simulateLoading();

    if (document.readyState === 'complete') {
      handlePageLoad();
    } else {
      window.addEventListener('load', handlePageLoad);
    }
  }

  function createParticles() {
    if (!particlesContainer) return;
    for (let i = 0; i < CONFIG.particleCount; i++) {
      const particle = document.createElement('div');
      particle.className = 'particle';
      particle.style.left = Math.random() * 100 + '%';
      particle.style.animationDuration = (8 + Math.random() * 7) + 's';
      particle.style.animationDelay = Math.random() * 5 + 's';
      const size = 2 + Math.random() * 4;
      particle.style.width = size + 'px';
      particle.style.height = size + 'px';
      particlesContainer.appendChild(particle);
    }
  }

  function simulateLoading() {
    const startTime = Date.now();
    const duration = CONFIG.minLoadTime;
    function updateProgress() {
      const elapsed = Date.now() - startTime;
      const progress = Math.min((elapsed / duration) * 100, 100);
      setProgress(progress);
      if (progress < 100) requestAnimationFrame(updateProgress);
    }
    requestAnimationFrame(updateProgress);
  }

  function setProgress(progress) {
    loadProgress = progress;
    if (loadingProgress) loadingProgress.style.width = progress + '%';
    if (loadingPercentage) loadingPercentage.textContent = Math.floor(progress) + '%';
  }

  function handlePageLoad() {
    isLoaded = true;
    const checkComplete = setInterval(() => {
      if (loadProgress >= 100 && isLoaded) {
        clearInterval(checkComplete);
        completeLoading();
      }
    }, 100);
  }

  function completeLoading() {
    setTimeout(() => {
      if (loadingScreen) loadingScreen.classList.add('fade-out');
      if (mainContent) {
        mainContent.style.display = 'block';
        setTimeout(() => {
          mainContent.classList.add('loaded');
        }, 50);
      }
      if (typeof AOS !== 'undefined') {
        AOS.init({
          duration: 800,
          easing: 'ease-out',
          once: true,
          offset: 100,
          delay: 100,
        });
      }
      setTimeout(() => {
        if (loadingScreen && loadingScreen.parentNode) {
          loadingScreen.style.display = 'none';
        }
      }, 500);
      document.dispatchEvent(new CustomEvent('loadingComplete'));
    }, 300);
  }

  // DOM ready
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

  window.LoadingScreen = {
    setProgress,
    completeLoading,
  };
})();