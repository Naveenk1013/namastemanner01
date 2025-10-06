/**
 * Namaste Manner - Theme Toggle JavaScript
 * Handles light/dark mode switching with localStorage persistence
 */

(function() {
  'use strict';

  // Theme configuration
  const THEME_CONFIG = {
    STORAGE_KEY: 'namaste-manner-theme',
    DARK: 'dark',
    LIGHT: 'light',
    DEFAULT: 'dark', // Default theme
  };

  // State
  let currentTheme = THEME_CONFIG.DEFAULT;

  /**
   * Initialize theme system
   */
  function initTheme() {
    // Get saved theme or use system preference
    currentTheme = getSavedTheme() || getSystemTheme() || THEME_CONFIG.DEFAULT;
    
    // Apply theme
    applyTheme(currentTheme, false);
    
    // Create toggle button
    createToggleButton();
    
    // Listen for system theme changes
    watchSystemTheme();
    
    console.log(`🎨 Theme initialized: ${currentTheme}`);
  }

  /**
   * Get saved theme from localStorage
   * @returns {string|null}
   */
  function getSavedTheme() {
    try {
      return localStorage.getItem(THEME_CONFIG.STORAGE_KEY);
    } catch (e) {
      console.warn('Unable to access localStorage:', e);
      return null;
    }
  }

  /**
   * Save theme to localStorage
   * @param {string} theme
   */
  function saveTheme(theme) {
    try {
      localStorage.setItem(THEME_CONFIG.STORAGE_KEY, theme);
    } catch (e) {
      console.warn('Unable to save theme:', e);
    }
  }

  /**
   * Get system color scheme preference
   * @returns {string|null}
   */
  function getSystemTheme() {
    if (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) {
      return THEME_CONFIG.DARK;
    } else if (window.matchMedia && window.matchMedia('(prefers-color-scheme: light)').matches) {
      return THEME_CONFIG.LIGHT;
    }
    return null;
  }

  /**
   * Apply theme to document
   * @param {string} theme
   * @param {boolean} animate
   */
  function applyTheme(theme, animate = true) {
    const root = document.documentElement;
    
    // Add transition class for smooth animation
    if (animate) {
      root.classList.add('theme-transitioning');
    }
    
    // Set theme attribute
    root.setAttribute('data-theme', theme);
    currentTheme = theme;
    
    // Save to localStorage
    saveTheme(theme);
    
    // Update toggle button
    updateToggleButton();
    
    // Remove transition class after animation
    if (animate) {
      setTimeout(() => {
        root.classList.remove('theme-transitioning');
      }, 300);
    }
    
    // Dispatch custom event
    document.dispatchEvent(new CustomEvent('themeChanged', { 
      detail: { theme } 
    }));
  }

  /**
   * Toggle between light and dark themes
   */
  function toggleTheme() {
    const newTheme = currentTheme === THEME_CONFIG.DARK 
      ? THEME_CONFIG.LIGHT 
      : THEME_CONFIG.DARK;
    
    applyTheme(newTheme, true);
  }

  /**
   * Create theme toggle button
   */
  function createToggleButton() {
    // Check if button already exists
    if (document.getElementById('themeToggle')) return;
    
    // Create button element
    const button = document.createElement('button');
    button.id = 'themeToggle';
    button.className = 'theme-toggle';
    button.setAttribute('aria-label', 'Toggle theme');
    button.setAttribute('title', 'Toggle light/dark mode');
    
    // Add icons
    button.innerHTML = `
      <i class="fas fa-sun"></i>
      <i class="fas fa-moon"></i>
    `;
    
    // Add click handler
    button.addEventListener('click', () => {
      toggleTheme();
      
      // Add click animation
      button.style.transform = 'translateY(-50%) scale(0.9)';
      setTimeout(() => {
        button.style.transform = 'translateY(-50%) scale(1)';
      }, 100);
    });
    
    // Add to document
    document.body.appendChild(button);
  }

  /**
   * Update toggle button state
   */
  function updateToggleButton() {
    const button = document.getElementById('themeToggle');
    if (!button) return;
    
    // Update aria-label
    const label = currentTheme === THEME_CONFIG.DARK 
      ? 'Switch to light mode' 
      : 'Switch to dark mode';
    button.setAttribute('aria-label', label);
    button.setAttribute('title', label);
  }

  /**
   * Watch for system theme changes
   */
  function watchSystemTheme() {
    if (!window.matchMedia) return;
    
    const darkModeQuery = window.matchMedia('(prefers-color-scheme: dark)');
    
    // Listen for changes
    darkModeQuery.addEventListener('change', (e) => {
      // Only apply if user hasn't manually set a theme
      const savedTheme = getSavedTheme();
      if (!savedTheme) {
        const newTheme = e.matches ? THEME_CONFIG.DARK : THEME_CONFIG.LIGHT;
        applyTheme(newTheme, true);
      }
    });
  }

  /**
   * Add keyboard shortcut (Ctrl/Cmd + Shift + D)
   */
  function addKeyboardShortcut() {
    document.addEventListener('keydown', (e) => {
      // Ctrl/Cmd + Shift + D
      if ((e.ctrlKey || e.metaKey) && e.shiftKey && e.key === 'D') {
        e.preventDefault();
        toggleTheme();
      }
    });
  }

  /**
   * Initialize on DOM ready
   */
  function init() {
    initTheme();
    addKeyboardShortcut();
  }

  // Initialize when DOM is ready
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

  // Export functions for external use
  window.ThemeManager = {
    toggle: toggleTheme,
    set: applyTheme,
    get: () => currentTheme,
    THEMES: THEME_CONFIG,
  };

})();