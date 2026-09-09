/**
 * Golden Springs Driving School — main.js
 * World-class JavaScript powering all interactive features
 */

'use strict';

/* =========================================
   UTILITY HELPERS
   ========================================= */
const $ = (sel, ctx = document) => ctx.querySelector(sel);
const $$ = (sel, ctx = document) => [...ctx.querySelectorAll(sel)];

/* =========================================
   1. ACTIVE NAV LINK
   — Auto-highlights the correct nav link
     based on data-page on <body>
   ========================================= */
function initActiveNav() {
  const page = document.body.dataset.page || '';
  const allLinks = $$('.nav-links a, .mobile-nav-links a');
  allLinks.forEach(link => {
    const href = link.getAttribute('href') || '';
    if (
      (page === 'home' && href === 'index.html') ||
      (page && href.includes(page))
    ) {
      link.classList.add('active');
    }
  });
}

/* =========================================
   2. STICKY HEADER (shrink on scroll)
   ========================================= */
function initStickyHeader() {
  const header = $('.header');
  if (!header) return;

  let ticking = false;
  window.addEventListener('scroll', () => {
    if (!ticking) {
      requestAnimationFrame(() => {
        header.classList.toggle('scrolled', window.scrollY > 50);
        ticking = false;
      });
      ticking = true;
    }
  }, { passive: true });
}

/* =========================================
   3. HAMBURGER MOBILE MENU
   ========================================= */
function initHamburger() {
  const btn = $('.hamburger');
  const mobileNav = $('.mobile-nav');
  if (!btn || !mobileNav) return;

  let isOpen = false;

  function toggle() {
    isOpen = !isOpen;
    btn.classList.toggle('open', isOpen);
    mobileNav.classList.toggle('open', isOpen);
    btn.setAttribute('aria-expanded', isOpen);
    document.body.style.overflow = isOpen ? 'hidden' : '';
  }

  btn.addEventListener('click', toggle);

  // Close on backdrop click / link click
  mobileNav.addEventListener('click', e => {
    if (e.target.tagName === 'A' || e.target === mobileNav) toggle();
  });

  // Close on Escape
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && isOpen) toggle();
  });
}

/* =========================================
   4. SCROLL REVEAL
   — Elements with [data-reveal] animate in
     as they enter the viewport
   ========================================= */
function initScrollReveal() {
  const items = $$('[data-reveal]');
  if (!items.length) return;

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const el = entry.target;
        const delay = el.dataset.delay || 0;
        setTimeout(() => el.classList.add('revealed'), Number(delay));
        observer.unobserve(el);
      }
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -60px 0px' });

  items.forEach(el => observer.observe(el));
}

/* =========================================
   5. ANIMATED STAT COUNTERS
   — Stats count up from 0 when visible
   ========================================= */
function animateCounter(el, target, suffix, duration = 1800) {
  let start = null;
  const startVal = 0;

  function step(timestamp) {
    if (!start) start = timestamp;
    const progress = Math.min((timestamp - start) / duration, 1);
    // Ease out cubic
    const eased = 1 - Math.pow(1 - progress, 3);
    const current = Math.floor(eased * target);
    el.textContent = current + suffix;
    if (progress < 1) requestAnimationFrame(step);
  }

  requestAnimationFrame(step);
}

function initCounters() {
  const stats = $$('.stat-number[data-count]');
  if (!stats.length) return;

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const el = entry.target;
        const target = Number(el.dataset.count);
        const suffix = el.dataset.suffix || '';
        animateCounter(el, target, suffix);
        observer.unobserve(el);
      }
    });
  }, { threshold: 0.5 });

  stats.forEach(el => observer.observe(el));
}

/* =========================================
   6. TYPING EFFECT (Hero Title)
   — Types the highlighted span letter-by-letter
   ========================================= */
function initTypingEffect() {
  const target = $('.hero-title .typing-text');
  if (!target) return;

  const fullText = target.dataset.text || target.textContent;
  target.textContent = '';

  const cursor = document.createElement('span');
  cursor.className = 'typing-cursor';
  target.after(cursor);

  let i = 0;
  const speed = 65;

  function type() {
    if (i < fullText.length) {
      target.textContent += fullText[i++];
      setTimeout(type, speed + Math.random() * 30);
    } else {
      // Cursor blinks briefly then fades
      setTimeout(() => {
        cursor.style.transition = 'opacity 1s ease';
        cursor.style.opacity = '0';
      }, 1800);
    }
  }

  // Small delay before typing starts
  setTimeout(type, 600);
}

/* =========================================
   7. TESTIMONIAL CAROUSEL
   — Auto-sliding with dot indicators + swipe
     Card widths are set from the wrapper's
     actual pixel size for true responsiveness.
   ========================================= */
function initCarousel() {
  const wrapper = $('.testimonials-wrapper');
  const track = $('.testimonials-track');
  const dotsContainer = $('.carousel-dots');
  if (!track || !dotsContainer || !wrapper) return;

  const cards = $$('.testimonial-card', track);
  if (!cards.length) return;

  const GAP = 24; // matches 1.5rem gap in CSS
  let current = 0;
  let autoTimer = null;

  function getVisibleCount() {
    const w = window.innerWidth;
    if (w < 640) return 1;
    if (w < 960) return 2;
    return 3;
  }

  /* Set each card's pixel width based on the wrapper width */
  function setCardWidths() {
    const visible = getVisibleCount();
    const totalGap = GAP * (visible - 1);
    const cardW = (wrapper.getBoundingClientRect().width - totalGap) / visible;
    cards.forEach(card => {
      card.style.width = cardW + 'px';
    });
    return cardW;
  }

  function getMaxIndex() {
    return Math.max(0, cards.length - getVisibleCount());
  }

  /* Build navigation dots */
  function buildDots() {
    dotsContainer.innerHTML = '';
    const max = getMaxIndex();
    for (let i = 0; i <= max; i++) {
      const dot = document.createElement('button');
      dot.className = 'carousel-dot' + (i === 0 ? ' active' : '');
      dot.setAttribute('aria-label', `Slide ${i + 1}`);
      dot.addEventListener('click', () => goTo(i));
      dotsContainer.appendChild(dot);
    }
  }

  function updateDots() {
    $$('.carousel-dot', dotsContainer).forEach((dot, i) =>
      dot.classList.toggle('active', i === current)
    );
  }

  function goTo(index) {
    const max = getMaxIndex();
    current = Math.max(0, Math.min(index, max));
    const cardW = cards[0].getBoundingClientRect().width;
    track.style.transform = `translateX(-${current * (cardW + GAP)}px)`;
    updateDots();
  }

  function next() {
    goTo(current >= getMaxIndex() ? 0 : current + 1);
  }

  function startAuto() {
    stopAuto();
    autoTimer = setInterval(next, 4200);
  }

  function stopAuto() {
    clearInterval(autoTimer);
  }

  /* Initial setup */
  setCardWidths();
  buildDots();
  startAuto();

  /* Pause on hover */
  track.addEventListener('mouseenter', stopAuto);
  track.addEventListener('mouseleave', startAuto);

  /* Touch / swipe support */
  let touchStartX = 0;
  track.addEventListener('touchstart', e => {
    touchStartX = e.changedTouches[0].clientX;
    stopAuto();
  }, { passive: true });

  track.addEventListener('touchend', e => {
    const dx = e.changedTouches[0].clientX - touchStartX;
    if (Math.abs(dx) > 50) {
      dx < 0 ? next() : goTo(current - 1);
    }
    startAuto();
  });

  /* Recalculate on resize */
  let resizeTimer;
  window.addEventListener('resize', () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => {
      setCardWidths();
      buildDots();
      goTo(0);
      startAuto();
    }, 200);
  });
}

/* =========================================
   8. PARALLAX HERO (mouse move)
   ========================================= */
function initParallax() {
  const hero = $('.hero');
  const heroImg = $('.hero-image img');
  if (!hero || !heroImg) return;

  hero.addEventListener('mousemove', e => {
    const rect = hero.getBoundingClientRect();
    const cx = (e.clientX - rect.left) / rect.width - 0.5;
    const cy = (e.clientY - rect.top) / rect.height - 0.5;
    heroImg.style.transform = `translate(${cx * 12}px, ${cy * 8}px) scale(1.02)`;
  });

  hero.addEventListener('mouseleave', () => {
    heroImg.style.transform = '';
  });
}

/* =========================================
   9. GALLERY LIGHTBOX
   — Full-screen viewer with Esc / arrow keys
   ========================================= */
function initLightbox() {
  const overlay = $('.lightbox-overlay');
  if (!overlay) return;

  const imgEl = $('img', overlay);
  const captionEl = $('.lightbox-caption', overlay);
  const closeBtn = $('.lightbox-close', overlay);
  const prevBtn = $('.lightbox-prev', overlay);
  const nextBtn = $('.lightbox-next', overlay);

  const cards = $$('.gallery-card');
  let images = [];
  let currentIdx = 0;

  cards.forEach((card, idx) => {
    const img = $('img', card);
    if (!img) return;
    images.push({ src: img.src, alt: img.alt });

    card.addEventListener('click', () => openLightbox(idx));
    card.setAttribute('tabindex', '0');
    card.addEventListener('keydown', e => {
      if (e.key === 'Enter') openLightbox(idx);
    });
  });

  if (!images.length) return;

  function openLightbox(idx) {
    currentIdx = idx;
    showImage();
    overlay.classList.add('open');
    document.body.style.overflow = 'hidden';
  }

  function closeLightbox() {
    overlay.classList.remove('open');
    document.body.style.overflow = '';
  }

  function showImage() {
    const { src, alt } = images[currentIdx];
    imgEl.src = src;
    imgEl.alt = alt;
    if (captionEl) captionEl.textContent = alt;
    prevBtn.style.display = images.length <= 1 ? 'none' : '';
    nextBtn.style.display = images.length <= 1 ? 'none' : '';
  }

  function prev() {
    currentIdx = (currentIdx - 1 + images.length) % images.length;
    showImage();
  }

  function next() {
    currentIdx = (currentIdx + 1) % images.length;
    showImage();
  }

  closeBtn.addEventListener('click', closeLightbox);
  prevBtn.addEventListener('click', prev);
  nextBtn.addEventListener('click', next);

  // Click outside to close
  overlay.addEventListener('click', e => {
    if (e.target === overlay) closeLightbox();
  });

  // Keyboard navigation
  document.addEventListener('keydown', e => {
    if (!overlay.classList.contains('open')) return;
    if (e.key === 'Escape') closeLightbox();
    if (e.key === 'ArrowLeft') prev();
    if (e.key === 'ArrowRight') next();
  });
}

/* =========================================
   10. BACK TO TOP BUTTON
   ========================================= */
function initBackToTop() {
  const btn = $('.back-to-top');
  if (!btn) return;

  window.addEventListener('scroll', () => {
    btn.classList.toggle('visible', window.scrollY > 400);
  }, { passive: true });

  btn.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });
}

/* =========================================
   11. TOAST NOTIFICATIONS
   ========================================= */
function showToast(title, message, icon = '🎉', duration = 4500) {
  let container = $('.toast-container');
  if (!container) {
    container = document.createElement('div');
    container.className = 'toast-container';
    document.body.appendChild(container);
  }

  const toast = document.createElement('div');
  toast.className = 'toast';
  toast.innerHTML = `
    <div class="toast-icon">${icon}</div>
    <div class="toast-body">
      <span class="toast-title">${title}</span>
      <span class="toast-msg">${message}</span>
    </div>
    <button class="toast-close" aria-label="Close">&times;</button>
  `;

  container.appendChild(toast);

  function dismiss() {
    toast.classList.add('exit');
    toast.addEventListener('animationend', () => toast.remove(), { once: true });
  }

  toast.querySelector('.toast-close').addEventListener('click', dismiss);
  setTimeout(dismiss, duration);
}

/* =========================================
   12. CONTACT FORM — VALIDATION + WHATSAPP
   ========================================= */
function initContactForm() {
  const form = $('#booking-form');
  if (!form) return;

  const fields = {
    'full-name': { label: 'Full name', minLen: 2 },
    'phone-number': { label: 'Phone number', pattern: /^[\d\s\+\-\(\)]{7,15}$/ },
    'course-select': { label: 'Course', required: true },
  };

  function validateField(id) {
    const input = $(`#${id}`);
    const errorEl = $(`#${id}-error`);
    if (!input) return true;

    let valid = true;
    let msg = '';
    const val = input.value.trim();
    const rules = fields[id] || {};

    if (!val) {
      valid = false;
      msg = `${rules.label || 'This field'} is required.`;
    } else if (rules.minLen && val.length < rules.minLen) {
      valid = false;
      msg = `${rules.label} must be at least ${rules.minLen} characters.`;
    } else if (rules.pattern && !rules.pattern.test(val)) {
      valid = false;
      msg = `Please enter a valid ${rules.label.toLowerCase()}.`;
    }

    input.classList.toggle('error', !valid);
    input.classList.toggle('success', valid && !!val);

    if (errorEl) {
      errorEl.textContent = msg;
      errorEl.classList.toggle('visible', !valid);
    }

    return valid;
  }

  // Live validation
  Object.keys(fields).forEach(id => {
    const input = $(`#${id}`);
    if (input) {
      input.addEventListener('blur', () => validateField(id));
      input.addEventListener('input', () => {
        if (input.classList.contains('error')) validateField(id);
      });
    }
  });

  // Submit — build WhatsApp message
  form.addEventListener('submit', e => {
    e.preventDefault();

    const allValid = Object.keys(fields).every(id => validateField(id));
    if (!allValid) {
      showToast('Oops!', 'Please fix the highlighted fields.', '⚠️', 3500);
      return;
    }

    const name = $('#full-name').value.trim();
    const phone = $('#phone-number').value.trim();
    const course = $('#course-select').value;
    const message = $('#message-box') ? $('#message-box').value.trim() : '';

    const courseLabels = {
      beginner: 'Beginner Course',
      standard: 'Standard Comprehensive Course',
      refresher: 'Refresher Course',
      'general-inquiry': 'General Inquiry',
    };

    const waText = encodeURIComponent(
      `Hello Golden Springs Driving School! 🚗\n\n` +
      `I'd like to book a lesson.\n\n` +
      `👤 Name: ${name}\n` +
      `📞 Phone: ${phone}\n` +
      `📚 Course: ${courseLabels[course] || course}\n` +
      (message ? `💬 Notes: ${message}\n` : '') +
      `\nPlease confirm my booking. Thank you!`
    );

    const waNumber = '256744131492';
    const waURL = `https://wa.me/${waNumber}?text=${waText}`;

    showToast(
      'Booking sent! 🎉',
      `Redirecting you to WhatsApp, ${name.split(' ')[0]}...`,
      '📱'
    );

    setTimeout(() => window.open(waURL, '_blank'), 1200);
    form.reset();
    $$('.success', form).forEach(el => el.classList.remove('success'));
  });
}

/* =========================================
   13. PRICING CARD HOVER TILT (Courses Page)
   ========================================= */
function initCardTilt() {
  const cards = $$('.pricing-card');
  cards.forEach(card => {
    card.addEventListener('mousemove', e => {
      const rect = card.getBoundingClientRect();
      const x = (e.clientX - rect.left) / rect.width - 0.5;
      const y = (e.clientY - rect.top) / rect.height - 0.5;
      card.style.transform = `
        perspective(800px)
        rotateX(${-y * 8}deg)
        rotateY(${x * 8}deg)
        translateY(-6px)
      `;
    });

    card.addEventListener('mouseleave', () => {
      card.style.transform = '';
    });
  });
}

/* =========================================
   14. SMOOTH SECTION SCROLL FOR NAV LINKS
   ========================================= */
function initSmoothScroll() {
  $$('a[href^="#"]').forEach(link => {
    link.addEventListener('click', e => {
      const target = $(link.getAttribute('href'));
      if (target) {
        e.preventDefault();
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    });
  });
}

/* =========================================
   BOOT — Run everything on DOM ready
   ========================================= */
function boot() {
  initActiveNav();
  initStickyHeader();
  initHamburger();
  initScrollReveal();
  initCounters();
  initTypingEffect();
  initCarousel();
  initParallax();
  initLightbox();
  initBackToTop();
  initContactForm();
  initCardTilt();
  initSmoothScroll();
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', boot);
} else {
  boot();
}
