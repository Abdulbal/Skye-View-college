(() => {
  'use strict';

  const header = document.getElementById('siteHeader');
  const navToggle = document.getElementById('navToggle');
  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // 1. Navbar shrink on scroll & mobile toggle
  const onScrollHeader = () => {
    if (!header) return;
    header.classList.toggle('is-shrunk', window.scrollY > 40);
  };
  onScrollHeader();
  window.addEventListener('scroll', onScrollHeader, { passive: true });

  if (header && navToggle) {
    navToggle.addEventListener('click', () => {
      const open = header.classList.toggle('nav-open');
      navToggle.setAttribute('aria-expanded', String(open));
    });

    header.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => {
        header.classList.remove('nav-open');
        navToggle.setAttribute('aria-expanded', 'false');
      });
    });
  }

  // 2. Gallery Lightbox
  const lightbox = document.getElementById('lightbox');
  const lightboxImg = document.getElementById('lightboxImg');
  const lightboxCaption = document.getElementById('lightboxCaption');

  const closeLightbox = () => {
    if (!lightbox) return;
    lightbox.hidden = true;
    document.body.style.overflow = '';
  };

  if (lightbox && lightboxImg && lightboxCaption) {
    document.querySelectorAll('[data-lightbox-src]').forEach((btn) => {
      btn.addEventListener('click', () => {
        lightboxImg.src = btn.getAttribute('data-lightbox-src') || '';
        lightboxImg.alt = btn.getAttribute('data-lightbox-caption') || '';
        lightboxCaption.textContent = btn.getAttribute('data-lightbox-caption') || '';
        lightbox.hidden = false;
        document.body.style.overflow = 'hidden';
      });
    });

    lightbox.querySelectorAll('[data-lightbox-close]').forEach((el) => {
      el.addEventListener('click', closeLightbox);
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && !lightbox.hidden) closeLightbox();
    });
  }

  // 3. FAQ Accordion
  const faqRoot = document.getElementById('faqAccordion');
  if (faqRoot) {
    const rows = faqRoot.querySelectorAll('.faq-row');
    rows.forEach((row) => {
      const trigger = row.querySelector('.faq-trigger');
      const panel = row.querySelector('.faq-panel');
      if (!trigger || !panel) return;

      trigger.addEventListener('click', () => {
        const isOpen = row.classList.contains('is-open');
        rows.forEach((other) => {
          other.classList.remove('is-open');
          const otherBtn = other.querySelector('.faq-trigger');
          const otherPanel = other.querySelector('.faq-panel');
          if (otherBtn) otherBtn.setAttribute('aria-expanded', 'false');
          if (otherPanel) otherPanel.hidden = true;
        });

        if (!isOpen) {
          row.classList.add('is-open');
          trigger.setAttribute('aria-expanded', 'true');
          panel.hidden = false;
        }
      });
    });
  }

  // 4. GSAP + ScrollTrigger Animations (respecting reduced motion)
  if (prefersReduced || typeof gsap === 'undefined' || typeof ScrollTrigger === 'undefined') {
    return;
  }

  gsap.registerPlugin(ScrollTrigger);

  // Split headline words & rise in on load
  const splitHeading = document.querySelector('[data-split-words]');
  if (splitHeading) {
    const words = splitHeading.textContent.trim().split(/\s+/);
    splitHeading.innerHTML = words
      .map((w) => `<span class="word-mask"><span class="word-inner">${w}</span></span>`)
      .join(' ');

    gsap.from('.word-inner', {
      yPercent: 110,
      opacity: 0,
      duration: 0.85,
      stagger: 0.06,
      ease: 'power3.out',
      clearProps: 'transform'
    });
  }

  gsap.from('.hero-right', {
    y: 24,
    opacity: 0,
    duration: 0.8,
    delay: 0.25,
    ease: 'power3.out',
    clearProps: 'transform'
  });

  // Gentle parallax on photos
  const heroImg = document.querySelector('[data-parallax="hero"]');
  if (heroImg) {
    gsap.to(heroImg, {
      yPercent: 14,
      ease: 'none',
      scrollTrigger: {
        trigger: '.hero',
        start: 'top top',
        end: 'bottom top',
        scrub: true
      }
    });
  }

  document.querySelectorAll('[data-parallax="soft"]').forEach((img) => {
    gsap.to(img, {
      yPercent: -8,
      ease: 'none',
      scrollTrigger: {
        trigger: img.closest('section') || img,
        start: 'top bottom',
        end: 'bottom top',
        scrub: true
      }
    });
  });

  // Soft mask reveal on images
  document.querySelectorAll('[data-mask-reveal]').forEach((box) => {
    gsap.fromTo(
      box,
      { clipPath: 'inset(12% 0% 0% 0%)', opacity: 0.3 },
      {
        clipPath: 'inset(0% 0% 0% 0%)',
        opacity: 1,
        duration: 0.9,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: box,
          start: 'top 85%',
          once: true
        }
      }
    );
  });

  // Staggered card entrances
  ScrollTrigger.batch('[data-stagger]', {
    start: 'top 88%',
    once: true,
    onEnter: (batch) => {
      gsap.from(batch, {
        y: 28,
        opacity: 0,
        duration: 0.7,
        stagger: 0.08,
        ease: 'power2.out',
        clearProps: 'transform'
      });
    }
  });

  // Self-drawing SVG doodles
  document.querySelectorAll('[data-draw]').forEach((svg) => {
    const paths = svg.querySelectorAll('path');
    paths.forEach((p) => {
      const len = p.getTotalLength();
      p.style.strokeDasharray = String(len);
      p.style.strokeDashoffset = String(len);
    });

    gsap.to(paths, {
      strokeDashoffset: 0,
      duration: 1.1,
      stagger: 0.12,
      ease: 'power2.out',
      scrollTrigger: {
        trigger: svg,
        start: 'top 85%',
        once: true
      }
    });
  });
})();

// 5. Generic Bio Modals (for Board of Directors page)
(() => {
  const closeAllModals = () => {
    document.querySelectorAll('.bio-modal').forEach((m) => {
      m.hidden = true;
    });
    document.body.style.overflow = '';
  };

  document.querySelectorAll('[data-modal-open]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = btn.getAttribute('data-modal-open');
      const modal = id ? document.getElementById(id) : null;
      if (!modal) return;
      modal.hidden = false;
      document.body.style.overflow = 'hidden';
    });
  });

  document.querySelectorAll('[data-modal-close]').forEach((el) => {
    el.addEventListener('click', closeAllModals);
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeAllModals();
  });
})();
