/**
 * Namaste Manner - Main JavaScript File
 * Handles all interactive functionality and animations
 */

(function() {
  'use strict';

  // ============================================
  // State Management
  // ============================================
  const state = {
    isMenuOpen: false,
    currentSection: 'home',
    scrollPosition: 0,
  };

  // ============================================
  // DOM Elements
  // ============================================
  const elements = {
    header: null,
    hamburger: null,
    navMenu: null,
    navLinks: null,
    scrollTopBtn: null,
    contactForm: null,
    statNumbers: null,
  };

  // ============================================
  // Initialize Application
  // ============================================
  function init() {
    // Get DOM elements
    cacheDOM();

    // Initialize all features
    initMobileNavigation();
    initSmoothScrolling();
    initScrollEffects();
    initAnimatedCounters();
    initFormHandler();
    initFloatingCards();
    initScrollReveal();
    initParallax();
    
    console.log('✅ Namaste Manner initialized successfully');
  }

  // ============================================
  // Cache DOM Elements
  // ============================================
  function cacheDOM() {
    elements.header = document.getElementById('header');
    elements.hamburger = document.getElementById('hamburger');
    elements.navMenu = document.getElementById('navMenu');
    elements.navLinks = document.querySelectorAll('.nav-link');
    elements.scrollTopBtn = document.getElementById('scrollTop');
    elements.contactForm = document.getElementById('contactForm');
    elements.statNumbers = document.querySelectorAll('.stat-number');
  }

  // ============================================
  // Mobile Navigation
  // ============================================
  function initMobileNavigation() {
    if (!elements.hamburger || !elements.navMenu) return;

    // Toggle menu
    elements.hamburger.addEventListener('click', toggleMobileMenu);

    // Close menu when clicking nav links
    elements.navLinks.forEach(link => {
      link.addEventListener('click', closeMobileMenu);
    });

    // Close menu when clicking outside
    document.addEventListener('click', (e) => {
      if (state.isMenuOpen && 
          !elements.navMenu.contains(e.target) && 
          !elements.hamburger.contains(e.target)) {
        closeMobileMenu();
      }
    });
  }

  function toggleMobileMenu() {
    state.isMenuOpen = !state.isMenuOpen;
    elements.hamburger.classList.toggle('active');
    elements.navMenu.classList.toggle('active');
    document.body.style.overflow = state.isMenuOpen ? 'hidden' : '';
  }

  function closeMobileMenu() {
    state.isMenuOpen = false;
    elements.hamburger.classList.remove('active');
    elements.navMenu.classList.remove('active');
    document.body.style.overflow = '';
  }

  // ============================================
  // Smooth Scrolling
  // ============================================
  function initSmoothScrolling() {
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
      anchor.addEventListener('click', function(e) {
        e.preventDefault();
        const targetId = this.getAttribute('href');
        
        if (targetId === '#') return;
        
        const targetElement = document.querySelector(targetId);
        if (targetElement) {
          const headerHeight = elements.header?.offsetHeight || 0;
          const targetPosition = targetElement.offsetTop - headerHeight - 20;
          
          window.scrollTo({
            top: targetPosition,
            behavior: 'smooth'
          });
        }
      });
    });
  }

  // ============================================
  // Scroll Effects
  // ============================================
  function initScrollEffects() {
    let lastScroll = 0;
    
    window.addEventListener('scroll', throttle(() => {
      const currentScroll = window.pageYOffset;
      
      // Header scroll effect
      if (elements.header) {
        if (currentScroll > 100) {
          elements.header.classList.add('scrolled');
        } else {
          elements.header.classList.remove('scrolled');
        }
      }
      
      // Scroll to top button
      if (elements.scrollTopBtn) {
        if (currentScroll > 500) {
          elements.scrollTopBtn.classList.add('visible');
        } else {
          elements.scrollTopBtn.classList.remove('visible');
        }
      }
      
      // Update active navigation link
      updateActiveNavLink();
      
      lastScroll = currentScroll;
    }, 100));
    
    // Scroll to top button click
    if (elements.scrollTopBtn) {
      elements.scrollTopBtn.addEventListener('click', () => {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      });
    }
  }

  function updateActiveNavLink() {
    const sections = document.querySelectorAll('section[id]');
    const scrollY = window.pageYOffset;
    const headerHeight = elements.header?.offsetHeight || 0;
    
    sections.forEach(section => {
      const sectionTop = section.offsetTop - headerHeight - 100;
      const sectionHeight = section.offsetHeight;
      const sectionId = section.getAttribute('id');
      
      if (scrollY >= sectionTop && scrollY < sectionTop + sectionHeight) {
        elements.navLinks.forEach(link => {
          link.classList.remove('active');
          if (link.getAttribute('href') === `#${sectionId}`) {
            link.classList.add('active');
          }
        });
      }
    });
  }

  // ============================================
  // Animated Counters
  // ============================================
  function initAnimatedCounters() {
    if (!elements.statNumbers.length) return;
    
    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          animateCounter(entry.target);
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.5 });
    
    elements.statNumbers.forEach(stat => observer.observe(stat));
  }

  function animateCounter(element) {
    const target = parseInt(element.getAttribute('data-count'));
    const duration = 2000;
    const step = target / (duration / 16);
    let current = 0;
    
    const timer = setInterval(() => {
      current += step;
      if (current >= target) {
        element.textContent = target.toLocaleString();
        clearInterval(timer);
      } else {
        element.textContent = Math.floor(current).toLocaleString();
      }
    }, 16);
  }

  // ============================================
  // Form Handler
  // ============================================
  function initFormHandler() {
    if (!elements.contactForm) return;
    
    elements.contactForm.addEventListener('submit', handleFormSubmit);
  }

  async function handleFormSubmit(e) {
    e.preventDefault();
    
    const formData = new FormData(e.target);
    const data = Object.fromEntries(formData.entries());
    
    // Validate form
    if (!validateForm(data)) return;
    
    // Show loading state
    const submitBtn = e.target.querySelector('button[type="submit"]');
    const originalText = submitBtn.innerHTML;
    submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Sending...';
    submitBtn.disabled = true;
    
    // Simulate form submission
    setTimeout(() => {
      submitBtn.innerHTML = originalText;
      submitBtn.disabled = false;
      showFormMessage('Thank you! We will get back to you soon.', 'success');
      e.target.reset();
    }, 2000);
  }

  function validateForm(data) {
    if (!data.name || data.name.trim().length < 2) {
      showFormMessage('Please enter your full name.', 'error');
      return false;
    }
    
    if (!data.email || !isValidEmail(data.email)) {
      showFormMessage('Please enter a valid email address.', 'error');
      return false;
    }
    
    if (!data.company || data.company.trim().length < 2) {
      showFormMessage('Please enter your company name.', 'error');
      return false;
    }
    
    if (!data.message || data.message.trim().length < 10) {
      showFormMessage('Please enter a message (minimum 10 characters).', 'error');
      return false;
    }
    
    return true;
  }

  function isValidEmail(email) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  }

  function showFormMessage(message, type) {
    const existingMsg = document.querySelector('.form-message');
    if (existingMsg) existingMsg.remove();
    
    const messageEl = document.createElement('div');
    messageEl.className = `form-message form-message-${type}`;
    messageEl.textContent = message;
    messageEl.style.cssText = `
      padding: 1rem;
      margin-top: 1rem;
      border-radius: 8px;
      text-align: center;
      background: ${type === 'success' ? 'rgba(16, 185, 129, 0.1)' : 'rgba(239, 68, 68, 0.1)'};
      border: 1px solid ${type === 'success' ? 'rgba(16, 185, 129, 0.3)' : 'rgba(239, 68, 68, 0.3)'};
      color: ${type === 'success' ? '#10b981' : '#ef4444'};
    `;
    
    elements.contactForm.appendChild(messageEl);
    setTimeout(() => messageEl.remove(), 5000);
  }

  // ============================================
  // Floating Cards Animation
  // ============================================
  function initFloatingCards() {
    const cards = document.querySelectorAll('.floating-card');
    if (!cards.length) return;
    
    // Mouse parallax effect
    document.addEventListener('mousemove', throttle((e) => {
      const mouseX = e.clientX / window.innerWidth;
      const mouseY = e.clientY / window.innerHeight;
      
      cards.forEach((card, index) => {
        const speed = 0.5 + (index * 0.2);
        const x = (mouseX - 0.5) * 30 * speed;
        const y = (mouseY - 0.5) * 30 * speed;
        
        card.style.transform = `translate(${x}px, ${y}px)`;
      });
    }, 50));
  }

  // ============================================
  // Scroll Reveal Animation
  // ============================================
  function initScrollReveal() {
    const revealElements = document.querySelectorAll('[data-aos]');
    if (!revealElements.length || typeof AOS === 'undefined') return;
    
    // AOS is initialized in loading.js after page load
  }

  // ============================================
  // Parallax Effect
  // ============================================
  function initParallax() {
    const parallaxElements = document.querySelectorAll('[data-parallax]');
    if (!parallaxElements.length) return;
    
    window.addEventListener('scroll', throttle(() => {
      const scrolled = window.pageYOffset;
      
      parallaxElements.forEach(element => {
        const speed = element.getAttribute('data-parallax') || 0.5;
        const yPos = -(scrolled * speed);
        element.style.transform = `translateY(${yPos}px)`;
      });
    }, 50));
  }

  // ============================================
  // GSAP Animations
  // ============================================
  function initGSAPAnimations() {
    if (typeof gsap === 'undefined') return;
    
    // Register ScrollTrigger plugin
    if (typeof ScrollTrigger !== 'undefined') {
      gsap.registerPlugin(ScrollTrigger);
    }
    
    // Hero animations
    gsap.from('.hero-content', {
      duration: 1,
      y: 50,
      opacity: 0,
      ease: 'power3.out',
      delay: 0.3
    });
    
    gsap.from('.hero-visual', {
      duration: 1,
      x: 50,
      opacity: 0,
      ease: 'power3.out',
      delay: 0.5
    });
    
    // Service cards stagger animation
    gsap.from('.service-card', {
      scrollTrigger: {
        trigger: '.services-grid',
        start: 'top 80%',
      },
      duration: 0.8,
      y: 50,
      opacity: 0,
      stagger: 0.2,
      ease: 'power3.out'
    });
  }

  // ============================================
  // Utility Functions
  // ============================================
  function throttle(func, limit) {
    let inThrottle;
    return function(...args) {
      if (!inThrottle) {
        func.apply(this, args);
        inThrottle = true;
        setTimeout(() => inThrottle = false, limit);
      }
    };
  }

  function debounce(func, wait) {
    let timeout;
    return function(...args) {
      clearTimeout(timeout);
      timeout = setTimeout(() => func.apply(this, args), wait);
    };
  }

  // ============================================
  // Newsletter Form
  // ============================================
  function initNewsletterForm() {
    const newsletterForm = document.querySelector('.newsletter-form');
    if (!newsletterForm) return;
    
    newsletterForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const input = newsletterForm.querySelector('input[type="email"]');
      const email = input.value;
      
      if (!isValidEmail(email)) {
        alert('Please enter a valid email address.');
        return;
      }
      
      // Simulate subscription
      alert('Thank you for subscribing!');
      input.value = '';
    });
  }

  // ============================================
  // Performance Optimizations
  // ============================================
  function optimizePerformance() {
    // Lazy load images
    if ('IntersectionObserver' in window) {
      const imageObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            const img = entry.target;
            if (img.dataset.src) {
              img.src = img.dataset.src;
              img.removeAttribute('data-src');
              imageObserver.unobserve(img);
            }
          }
        });
      });
      
      document.querySelectorAll('img[data-src]').forEach(img => {
        imageObserver.observe(img);
      });
    }
  }

  // ============================================
  // Handle Visibility Change
  // ============================================
  document.addEventListener('visibilitychange', () => {
    if (document.hidden && typeof gsap !== 'undefined') {
      gsap.globalTimeline.pause();
    } else if (typeof gsap !== 'undefined') {
      gsap.globalTimeline.resume();
    }
  });

  // ============================================
  // Initialize on Loading Complete
  // ============================================
  document.addEventListener('loadingComplete', () => {
    init();
    initGSAPAnimations();
    initNewsletterForm();
    optimizePerformance();
  });

  // Fallback if loading screen not present
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
      setTimeout(init, 100);
    });
  } else {
    setTimeout(init, 100);
  }

})();