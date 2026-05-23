/**
 * Bizmax — Main Script
 * Handles: page loader, AOS, navbar scroll, portfolio slider,
 *          testimonial nav, counter animation, smooth scroll,
 *          scroll-to-top, contact form
 */

'use strict';

/* ============================================================
   PAGE LOADER
   ============================================================ */
window.addEventListener('load', () => {
  const loader = document.getElementById('page-loader');
  if (!loader) return;
  // Give the fill animation time to complete (1.4s), then hide
  setTimeout(() => {
    loader.classList.add('hidden');
    // Remove from DOM after transition
    loader.addEventListener('transitionend', () => loader.remove(), { once: true });
  }, 1600);
});

/* ============================================================
   AOS INIT
   ============================================================ */
document.addEventListener('DOMContentLoaded', () => {
  if (typeof AOS !== 'undefined') {
    AOS.init({
      duration: 700,
      easing: 'ease-out-quad',
      once: true,
      offset: 20,
      delay: 0,
      mirror: false,
      anchorPlacement: 'top-bottom',
    });
  }

  // Re-trigger AOS after page fully loads
  window.addEventListener('load', () => {
    if (typeof AOS !== 'undefined') AOS.refresh();
  });

  /* ============================================================
     BADGE COUNTER ANIMATION — 0 to 40 on scroll into view
     ============================================================ */
  const badgeEl = document.getElementById('badgeCounter');
  if (badgeEl) {
    const target = parseInt(badgeEl.getAttribute('data-target'), 10);
    let started = false;

    const runCounter = () => {
      if (started) return;
      started = true;
      const duration = 1800; // ms — speed
      const startTime = performance.now();

      const step = (now) => {
        const elapsed = Math.min(now - startTime, duration);
        // easeOutQuart — fast start, slow finish
        const progress = 1 - Math.pow(1 - elapsed / duration, 4);
        const current = Math.floor(progress * target);
        badgeEl.textContent = current;
        if (elapsed < duration) {
          requestAnimationFrame(step);
        } else {
          badgeEl.textContent = target;
        }
      };
      requestAnimationFrame(step);
    };

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            runCounter();
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.5 }
    );
    observer.observe(badgeEl);
  }

  /* ============================================================
     NAVBAR — always dark, no scroll toggle needed
     ============================================================ */

  /* ============================================================
     ACTIVE NAV LINK on scroll (IntersectionObserver)
     ============================================================ */
  const sections = document.querySelectorAll('section[id], div[id="home"]');
  const navLinks = document.querySelectorAll('.bizmax-navbar .nav-link');

  const sectionObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          navLinks.forEach((link) => {
            link.classList.remove('active');
            const href = link.getAttribute('href');
            if (href && href === `#${entry.target.id}`) {
              link.classList.add('active');
            }
          });
        }
      });
    },
    { threshold: 0.35 }
  );

  sections.forEach((sec) => sectionObserver.observe(sec));

  /* ============================================================
     SCROLL TO TOP BUTTON
     ============================================================ */
  const scrollTopBtn = document.getElementById('scrollTop');

  window.addEventListener('scroll', () => {
    if (!scrollTopBtn) return;
    if (window.scrollY > 400) {
      scrollTopBtn.classList.add('visible');
    } else {
      scrollTopBtn.classList.remove('visible');
    }
  }, { passive: true });

  if (scrollTopBtn) {
    scrollTopBtn.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  /* ============================================================
     PORTFOLIO SLIDER (drag + button nav)
     ============================================================ */
  const track = document.getElementById('portfolioTrack');
  const strip = document.getElementById('portfolioStrip');
  const prevBtn = document.getElementById('portPrev');
  const nextBtn = document.getElementById('portNext');

  if (track && strip) {
    let currentIndex = 0;
    const getItemWidth = () => {
      const item = track.querySelector('.portfolio-item');
      return item ? item.offsetWidth : 0;
    };
    const getMaxIndex = () => {
      const items = track.querySelectorAll('.portfolio-item');
      const visible = Math.floor(strip.offsetWidth / getItemWidth());
      return Math.max(0, items.length - visible);
    };

    const slideTo = (index) => {
      const items = track.querySelectorAll('.portfolio-item');
      const maxIdx = getMaxIndex();
      currentIndex = Math.max(0, Math.min(index, maxIdx));
      const offset = currentIndex * getItemWidth();
      track.style.transform = `translateX(-${offset}px)`;
    };

    if (prevBtn) prevBtn.addEventListener('click', () => slideTo(currentIndex - 1));
    if (nextBtn) nextBtn.addEventListener('click', () => slideTo(currentIndex + 1));

    // Drag support
    let isDragging = false;
    let startX = 0;
    let startTranslate = 0;

    strip.addEventListener('mousedown', (e) => {
      isDragging = true;
      startX = e.clientX;
      startTranslate = currentIndex * getItemWidth();
      strip.style.userSelect = 'none';
    });

    window.addEventListener('mousemove', (e) => {
      if (!isDragging) return;
      const diff = startX - e.clientX;
      track.style.transform = `translateX(-${startTranslate + diff}px)`;
    });

    window.addEventListener('mouseup', (e) => {
      if (!isDragging) return;
      isDragging = false;
      strip.style.userSelect = '';
      const diff = startX - e.clientX;
      const threshold = getItemWidth() * 0.3;
      if (diff > threshold) slideTo(currentIndex + 1);
      else if (diff < -threshold) slideTo(currentIndex - 1);
      else slideTo(currentIndex);
    });

    // Touch support
    strip.addEventListener('touchstart', (e) => {
      startX = e.touches[0].clientX;
      startTranslate = currentIndex * getItemWidth();
    }, { passive: true });

    strip.addEventListener('touchend', (e) => {
      const diff = startX - e.changedTouches[0].clientX;
      const threshold = getItemWidth() * 0.3;
      if (diff > threshold) slideTo(currentIndex + 1);
      else if (diff < -threshold) slideTo(currentIndex - 1);
    }, { passive: true });
  }

  /* ============================================================
     TESTIMONIAL NAV (simple show/hide cycling)
     ============================================================ */
  const testiPrev = document.getElementById('testiPrev');
  const testiNext = document.getElementById('testiNext');
  const testiCards = document.getElementById('testiCards');

  if (testiCards && (testiPrev || testiNext)) {
    // On mobile, cycle through cards one at a time
    const cards = testiCards.querySelectorAll('.col-md-4');
    let testiIndex = 0;

    const updateTesti = () => {
      // Only apply cycling on small screens
      if (window.innerWidth >= 992) return;
      cards.forEach((card, i) => {
        card.style.display = i === testiIndex ? 'block' : 'none';
      });
    };

    if (testiPrev) {
      testiPrev.addEventListener('click', () => {
        testiIndex = (testiIndex - 1 + cards.length) % cards.length;
        updateTesti();
      });
    }
    if (testiNext) {
      testiNext.addEventListener('click', () => {
        testiIndex = (testiIndex + 1) % cards.length;
        updateTesti();
      });
    }

    window.addEventListener('resize', updateTesti, { passive: true });
  }

  /* ============================================================
     PROGRESS BAR ANIMATION (trigger on scroll into view)
     ============================================================ */
  const progressBars = document.querySelectorAll('.bizmax-progress .progress-bar');

  if (progressBars.length) {
    const progressObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const bar = entry.target;
            const target = bar.getAttribute('aria-valuenow') || '0';
            bar.style.width = '0%';
            // Animate after a short delay
            setTimeout(() => {
              bar.style.transition = 'width 1.2s ease';
              bar.style.width = `${target}%`;
            }, 200);
            progressObserver.unobserve(bar);
          }
        });
      },
      { threshold: 0.5 }
    );
    progressBars.forEach((bar) => progressObserver.observe(bar));
  }

  /* ============================================================
     SMOOTH SCROLL for anchor links
     ============================================================ */
  document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
    anchor.addEventListener('click', (e) => {
      const target = document.querySelector(anchor.getAttribute('href'));
      if (!target) return;
      e.preventDefault();
      const navH = navbar ? navbar.offsetHeight : 0;
      const top = target.getBoundingClientRect().top + window.scrollY - navH - 10;
      window.scrollTo({ top, behavior: 'smooth' });

      // Close mobile menu if open
      const navCollapse = document.getElementById('navbarMain');
      if (navCollapse && navCollapse.classList.contains('show')) {
        const toggler = document.querySelector('.navbar-toggler');
        if (toggler) toggler.click();
      }
    });
  });

  /* ============================================================
     CONTACT FORM — basic validation & submit feedback
     ============================================================ */
  const contactForm = document.getElementById('contactForm');
  if (contactForm) {
    contactForm.addEventListener('submit', (e) => {
      e.preventDefault();
      if (!contactForm.checkValidity()) {
        contactForm.classList.add('was-validated');
        return;
      }
      const btn = contactForm.querySelector('button[type="submit"]');
      const original = btn.textContent;
      btn.textContent = 'Sending…';
      btn.disabled = true;
      // Simulate async send
      setTimeout(() => {
        btn.textContent = 'Message Sent!';
        btn.style.background = '#28a745';
        contactForm.reset();
        contactForm.classList.remove('was-validated');
        setTimeout(() => {
          btn.textContent = original;
          btn.style.background = '';
          btn.disabled = false;
        }, 3000);
      }, 1200);
    });
  }

  /* ============================================================
     TICKER — duplicate spans inside track for seamless loop
     The CSS animates translateX(-50%), so we need the content
     duplicated inside the same element.
     ============================================================ */
  const tickerTrack = document.querySelector('.ticker-track');
  if (tickerTrack) {
    // Grab original spans and append clones so total width = 2x
    const originalSpans = Array.from(tickerTrack.querySelectorAll('span'));
    originalSpans.forEach((span) => {
      tickerTrack.appendChild(span.cloneNode(true));
    });
  }

  /* ============================================================
     NAVBAR TOGGLER — close on outside click
     ============================================================ */
  document.addEventListener('click', (e) => {
    const navCollapse = document.getElementById('navbarMain');
    const toggler = document.querySelector('.navbar-toggler');
    if (
      navCollapse &&
      navCollapse.classList.contains('show') &&
      !navCollapse.contains(e.target) &&
      toggler &&
      !toggler.contains(e.target)
    ) {
      toggler.click();
    }
  });
});
