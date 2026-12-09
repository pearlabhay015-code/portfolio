/* ==========================================================================
   Dr. Palash Sarkar - Portfolio Interactive JavaScript Engine
   Dynamic Link Collision Detection (Converts to Hamburger as soon as 1 link overflows)
   Dynamic Forward Sliding Nav Indicator & Enlarged Floating Math Canvas Engine
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
  initResponsiveNavCollision();
  initAchievementOrbit();
  initPublicationsFilter();
  initSmoothScroll();
  initMathSandbox();
  initModals();
  initScrollTop();
  initSlidingNav();
  initMobileMenu();
  initScrollResponses();
  initContactForm();
});

function isMobileViewport() {
  return window.innerWidth <= 768;
}

/* --------------------------------------------------------------------------
   0. Dynamic Link Collision & Responsive Navigation Bar Engine
   Converts navbar into Mathematical Hamburger Menu as soon as ANY nav link overflows
   -------------------------------------------------------------------------- */
function initResponsiveNavCollision() {
  const navContainer = document.querySelector('nav');
  const desktopNavWrapper = document.querySelector('.nav-links-wrapper');
  const hamburgerBtn = document.getElementById('mathHamburgerBtn');

  if (!navContainer || !desktopNavWrapper || !hamburgerBtn) return;

  function checkOverflow() {
    const isOverflowing = (window.innerWidth < 1240) || 
                          (desktopNavWrapper.scrollWidth > desktopNavWrapper.clientWidth + 2);

    if (isOverflowing) {
      desktopNavWrapper.classList.add('force-hide-desktop-links');
      hamburgerBtn.classList.add('force-show-hamburger');
    } else {
      desktopNavWrapper.classList.remove('force-hide-desktop-links');
      hamburgerBtn.classList.remove('force-show-hamburger');
      const dropdown = document.getElementById('mobileMathDropdown');
      if (dropdown) dropdown.classList.add('hidden');
    }
  }

  window.addEventListener('resize', checkOverflow, { passive: true });
  checkOverflow();
}

/* --------------------------------------------------------------------------
   1. Mathematical Mobile Hamburger Menu (Toggle & Tap-Outside-to-Close)
   -------------------------------------------------------------------------- */
function initMobileMenu() {
  const btn = document.getElementById('mathHamburgerBtn');
  const dropdown = document.getElementById('mobileMathDropdown');
  if (!btn || !dropdown) return;

  function toggleMenu(e) {
    if (e) e.stopPropagation();
    dropdown.classList.toggle('hidden');
  }

  function closeMenu() {
    dropdown.classList.add('hidden');
  }

  btn.addEventListener('click', toggleMenu);

  // Close menu when tapping any link inside
  const mobileLinks = dropdown.querySelectorAll('.mobile-nav-link');
  mobileLinks.forEach(link => {
    link.addEventListener('click', closeMenu);
  });

  // Close menu when tapping ANYWHERE on the screen
  document.addEventListener('click', (e) => {
    if (!dropdown.contains(e.target) && !btn.contains(e.target)) {
      closeMenu();
    }
  });
}

/* --------------------------------------------------------------------------
   2. Dynamic Forward Sliding Box Indicator Across Nav Links (High Contrast Fix)
   -------------------------------------------------------------------------- */
function initSlidingNav() {
  const wrapper = document.querySelector('.nav-links-wrapper');
  const navLinks = document.querySelectorAll('.nav-link');
  if (!wrapper || !navLinks.length) return;

  // Create floating sliding box element
  let slidingBox = document.getElementById('navSlidingBox');
  if (!slidingBox) {
    slidingBox = document.createElement('div');
    slidingBox.id = 'navSlidingBox';
    wrapper.insertBefore(slidingBox, wrapper.firstChild);
  }

  let isHoveringNav = false;

  function moveBoxTo(link) {
    if (!link) {
      slidingBox.style.opacity = '0';
      navLinks.forEach(l => l.classList.remove('covered'));
      return;
    }
    const wrapperRect = wrapper.getBoundingClientRect();
    const linkRect = link.getBoundingClientRect();

    const leftOffset = linkRect.left - wrapperRect.left;
    const width = linkRect.width;

    slidingBox.style.transform = `translateX(${leftOffset}px)`;
    slidingBox.style.width = `${width}px`;
    slidingBox.style.opacity = '1';

    // ONLY the link currently under the sliding box turns dark slate (.covered)
    navLinks.forEach(l => l.classList.remove('covered'));
    link.classList.add('covered');
  }

  navLinks.forEach(link => {
    link.addEventListener('mouseenter', () => {
      isHoveringNav = true;
      moveBoxTo(link);
    });

    link.addEventListener('click', () => {
      navLinks.forEach(l => l.classList.remove('active'));
      link.classList.add('active');
      moveBoxTo(link);
    });
  });

  wrapper.addEventListener('mouseleave', () => {
    isHoveringNav = false;
    const activeLink = document.querySelector('.nav-link.active');
    if (activeLink) {
      moveBoxTo(activeLink);
    } else {
      slidingBox.style.opacity = '0';
      navLinks.forEach(l => l.classList.remove('covered'));
    }
  });

  // Position on initial active link
  const initialActive = document.querySelector('.nav-link.active') || navLinks[0];
  if (initialActive) {
    initialActive.classList.add('active');
    setTimeout(() => moveBoxTo(initialActive), 100);
  }

  // Expose helper function for scroll observer
  window.updateNavSlidingBoxOnScroll = function(activeLink) {
    if (!isHoveringNav && activeLink) {
      moveBoxTo(activeLink);
    }
  };
}

/* --------------------------------------------------------------------------
   4. Hero Scroll-Responsive Circular Achievement Orbit
   Time-delta-normalized GPU interpolation for silky 60/120Hz mobile & desktop
   -------------------------------------------------------------------------- */
function initAchievementOrbit() {
  const orbitStage = document.getElementById('heroOrbitStage');
  if (!orbitStage) return;

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (prefersReducedMotion || isMobileViewport()) {
    orbitStage.style.setProperty('--orbit-angle', '0deg');
    return;
  }

  let currentAngle = (window.scrollY || 0) * 0.55;
  let targetAngle = currentAngle;
  let rafId = null;
  let lastTs = 0;

  orbitStage.style.setProperty('--orbit-angle', `${currentAngle.toFixed(3)}deg`);

  function stepOrbit(ts) {
    const dt = lastTs ? Math.min((ts - lastTs) / 1000, 0.05) : 0.016;
    lastTs = ts;

    const diff = targetAngle - currentAngle;
    if (Math.abs(diff) < 0.02) {
      currentAngle = targetAngle;
      orbitStage.style.setProperty('--orbit-angle', `${currentAngle.toFixed(3)}deg`);
      rafId = null;
      lastTs = 0;
      return;
    }

    const alpha = 1 - Math.exp(-14 * dt);
    currentAngle += diff * alpha;
    orbitStage.style.setProperty('--orbit-angle', `${currentAngle.toFixed(3)}deg`);
    rafId = window.requestAnimationFrame(stepOrbit);
  }

  function onScroll() {
    targetAngle = (window.scrollY || 0) * 0.55;
    if (rafId === null) {
      lastTs = 0;
      rafId = window.requestAnimationFrame(stepOrbit);
    }
  }

  window.addEventListener('scroll', onScroll, { passive: true });
}

/* --------------------------------------------------------------------------
   5. Creative Publications Filter & Category Switcher
   -------------------------------------------------------------------------- */
function initPublicationsFilter() {
  const searchInput = document.getElementById('pubSearchInput');
  const filterTabs = document.querySelectorAll('.pub-tab');
  const pubCards = document.querySelectorAll('.pub-card');

  let activeCategory = 'all';
  let searchQuery = '';

  function filterItems() {
    pubCards.forEach(card => {
      const category = card.getAttribute('data-category');
      const text = card.innerText.toLowerCase();

      const matchesCat = activeCategory === 'all' || category === activeCategory;
      const matchesSearch = text.includes(searchQuery);

      if (matchesCat && matchesSearch) {
        card.style.display = 'block';
      } else {
        card.style.display = 'none';
      }
    });
  }

  if (searchInput) {
    searchInput.addEventListener('input', (e) => {
      searchQuery = e.target.value.toLowerCase();
      filterItems();
    });
  }

  filterTabs.forEach(tab => {
    tab.addEventListener('click', () => {
      filterTabs.forEach(t => t.classList.remove('active', 'btn-vibrant-green'));
      filterTabs.forEach(t => t.classList.add('bg-[#09221B]', 'text-[#D6ECE6]', 'border', 'border-[#2EE6B8]/20'));

      tab.classList.remove('bg-[#09221B]', 'text-[#D6ECE6]', 'border', 'border-[#2EE6B8]/20');
      tab.classList.add('active', 'btn-vibrant-green');

      activeCategory = tab.getAttribute('data-filter');
      filterItems();
    });
  });
}

/* --------------------------------------------------------------------------
   6. Smooth Scroll & Active Nav Tracking
   -------------------------------------------------------------------------- */
function initSmoothScroll() {
  const links = document.querySelectorAll('a[href^="#"]');
  const sections = document.querySelectorAll('section[id]');
  const navLinks = document.querySelectorAll('.nav-link');

  links.forEach(link => {
    link.addEventListener('click', function (e) {
      const targetId = this.getAttribute('href');
      if (targetId === '#') return;
      const target = document.querySelector(targetId);
      if (target) {
        e.preventDefault();
        target.scrollIntoView({ behavior: isMobileViewport() ? 'auto' : 'smooth', block: 'start' });
      }
    });
  });

  let scrollTicking = false;
  window.addEventListener('scroll', () => {
    if (isMobileViewport() || scrollTicking) return;
    scrollTicking = true;
    window.requestAnimationFrame(() => {
      let current = '';
      const y = window.scrollY;
      sections.forEach(sec => {
        const top = sec.offsetTop - 120;
        if (y >= top && y < top + sec.offsetHeight) {
          current = sec.getAttribute('id');
        }
      });

      const navWrapper = document.querySelector('.nav-links-wrapper');
      const isDesktopNavVisible = navWrapper && !navWrapper.classList.contains('force-hide-desktop-links');

      navLinks.forEach(link => {
        link.classList.remove('active');
        if (link.getAttribute('href') === `#${current}`) {
          link.classList.add('active');
          if (isDesktopNavVisible && window.updateNavSlidingBoxOnScroll) {
            window.updateNavSlidingBoxOnScroll(link);
          }
        }
      });
      scrollTicking = false;
    });
  }, { passive: true });
}

/* --------------------------------------------------------------------------
   7. Floating Scroll-to-Top Button Controller
   -------------------------------------------------------------------------- */
function initScrollTop() {
  const btn = document.getElementById('scrollTopBtn');
  if (!btn) return;

  window.addEventListener('scroll', () => {
    if (window.scrollY > 300) {
      btn.classList.add('visible');
    } else {
      btn.classList.remove('visible');
    }
  }, { passive: true });

  btn.addEventListener('click', () => {
    window.scrollTo({
      top: 0,
      behavior: isMobileViewport() ? 'auto' : 'smooth'
    });
  });
}

/* --------------------------------------------------------------------------
   8. Interactive Math Sandbox
   -------------------------------------------------------------------------- */
function initMathSandbox() {
  const calcBtn = document.getElementById('btnCalcBound');
  const outputElem = document.getElementById('sandboxOutput');

  if (calcBtn && outputElem) {
    calcBtn.addEventListener('click', () => {
      const numVariables = parseInt(document.getElementById('sandboxVariables').value);
      const codeType = document.getElementById('sandboxCodeType').value;

      let resultHtml = '';
      if (codeType === 'bent') {
        const numFunctions = Math.pow(2, numVariables);
        const maxNonlinearity = Math.pow(2, numVariables - 1) - Math.pow(2, numVariables / 2 - 1);
        resultHtml = `
          <div class="space-y-2 text-sm font-mono text-slate-800">
            <p>✓ <strong>Bent Function Order ($n=${numVariables}$):</strong></p>
            <p>• Total Boolean Functions: $2^{2^{${numVariables}}} = 2^{${numFunctions}}$</p>
            <p>• Maximal Walsh-Hadamard Bound: $2^{n/2} = 2^{${numVariables/2}} = ${Math.pow(2, numVariables/2)}$</p>
            <p>• Optimal Non-linearity $N_f = 2^{n-1} - 2^{n/2 - 1} = ${maxNonlinearity}$</p>
            <p class="text-xs text-[#2EE6B8] font-bold mt-1">Status: Meets Sidelnikov & Welch Lower Bounds for ZCZ Sequence Design.</p>
          </div>
        `;
      } else if (codeType === 'czc') {
        const zczLength = numVariables * 4;
        const setSize = Math.pow(2, Math.floor(numVariables / 2));
        resultHtml = `
          <div class="space-y-2 text-sm font-mono text-slate-800">
            <p>✓ <strong>Z-Complementary Code Set ($ZCZ=${zczLength}$):</strong></p>
            <p>• Maximum Codebook Set Size ($M$): ${setSize} sequences</p>
            <p>• Peak-to-Mean Power Ratio (PMEPR): $\\le 2.0$</p>
            <p>• ZCZ Ratio: $\\eta = 75\\%$</p>
            <p class="text-xs text-[#2EE6B8] font-bold mt-1">Application: 5G/6G Wireless NOMA CDMA Systems.</p>
          </div>
        `;
      } else {
        resultHtml = `
          <div class="space-y-2 text-sm font-mono text-slate-800">
            <p>✓ <strong>Golay Complementary Pair ($N=${Math.pow(2, numVariables)}$):</strong></p>
            <p>• Sequence Length $N = 2^{${numVariables}} = ${Math.pow(2, numVariables)}$</p>
            <p>• Out-of-phase Aperiodic Autocorrelation Sum = $0$</p>
            <p class="text-xs text-[#2EE6B8] font-bold mt-1">Constructed via Generalized Reed-Muller Codes $RM(1, ${numVariables})$.</p>
          </div>
        `;
      }

      outputElem.innerHTML = resultHtml;
      if (window.renderMathInElement) {
        window.renderMathInElement(outputElem, {
          delimiters: [
            {left: '$', right: '$', display: false},
            {left: '$$', right: '$$', display: true}
          ]
        });
      }
    });
  }
}

/* --------------------------------------------------------------------------
   9. Modals
   -------------------------------------------------------------------------- */
function initModals() {
  const abstractBtns = document.querySelectorAll('.btn-view-abstract');
  const modal = document.getElementById('abstractModal');
  const modalTitle = document.getElementById('modalTitle');
  const modalBody = document.getElementById('modalBody');
  const closeModalBtn = document.getElementById('closeModalBtn');

  abstractBtns.forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      const title = btn.getAttribute('data-title') || 'Publication Abstract';
      const abstract = btn.getAttribute('data-abstract') || 'Abstract details available in IEEE/Springer repository.';

      if (modalTitle) modalTitle.innerText = title;
      if (modalBody) modalBody.innerText = abstract;
      if (modal) modal.classList.remove('hidden');
    });
  });

  if (closeModalBtn && modal) {
    closeModalBtn.addEventListener('click', () => {
      modal.classList.add('hidden');
    });
    modal.addEventListener('click', (e) => {
      if (e.target === modal) modal.classList.add('hidden');
    });
  }
}

/* --------------------------------------------------------------------------
   10. Bidirectional Scroll-Responsive UI Engine (Scroll Up & Scroll Down)
   -------------------------------------------------------------------------- */
function initScrollResponses() {
  const header = document.querySelector('header');
  const progressBar = document.getElementById('scrollProgressBar');
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  let lastScrollY = window.scrollY || 0;
  let scrollTicking = false;

  function updateScrollState() {
    const currentY = window.scrollY || 0;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const progress = docHeight > 0 ? Math.min(Math.max(currentY / docHeight, 0), 1) : 0;

    if (progressBar) {
      progressBar.style.setProperty('--scroll-progress', progress.toFixed(4));
    }

    if (header && !isMobileViewport()) {
      if (currentY > 36) {
        header.classList.add('is-scrolled');
      } else {
        header.classList.remove('is-scrolled', 'scroll-dir-down', 'scroll-dir-up');
      }

      if (currentY > 36) {
        if (currentY > lastScrollY + 4) {
          header.classList.add('scroll-dir-down');
          header.classList.remove('scroll-dir-up');
        } else if (currentY < lastScrollY - 4) {
          header.classList.add('scroll-dir-up');
          header.classList.remove('scroll-dir-down');
        }
      }
    }

    lastScrollY = currentY;
    scrollTicking = false;
  }

  window.addEventListener('scroll', () => {
    if (!scrollTicking) {
      window.requestAnimationFrame(updateScrollState);
      scrollTicking = true;
    }
  }, { passive: true });
  updateScrollState();

  // Bidirectional Scroll Reveal (Desktop > 768px & Reduced Motion Respected)
  if (prefersReducedMotion || !('IntersectionObserver' in window)) return;

  const revealTargets = Array.from(
    document.querySelectorAll('main section h2, section h2, section .soft-card, section .pub-card')
  ).filter(el => !el.closest('header') && !el.closest('#abstractModal'));

  if (!revealTargets.length) return;

  // Assign subtle stagger within grid/flex sibling groups
  revealTargets.forEach((el, idx) => {
    el.classList.add('sr-item');
    const delayMs = (idx % 4) * 45;
    el.style.setProperty('--sr-delay', `${delayMs}ms`);
  });

  const observer = new IntersectionObserver((entries) => {
    if (window.innerWidth <= 768) return;

    entries.forEach(entry => {
      const target = entry.target;
      if (entry.isIntersecting) {
        target.classList.add('sr-visible');
        target.classList.remove('sr-above');
      } else {
        target.classList.remove('sr-visible');
        if (entry.boundingClientRect.top < 0) {
          // Element is above the viewport: scrolling UP will glide it downward into view
          target.classList.add('sr-above');
        } else {
          // Element is below the viewport: scrolling DOWN will glide it upward into view
          target.classList.remove('sr-above');
        }
      }
    });
  }, {
    threshold: [0, 0.08],
    rootMargin: '0px 0px -32px 0px'
  });

  function syncRevealMode() {
    if (window.innerWidth > 768) {
      document.documentElement.classList.add('sr-ready');
    } else {
      document.documentElement.classList.remove('sr-ready');
    }
  }

  syncRevealMode();
  window.addEventListener('resize', syncRevealMode);
  revealTargets.forEach(el => observer.observe(el));
}

/* --------------------------------------------------------------------------
   11. Direct Email Contact Form (FormSubmit AJAX + mailto fallback)
   -------------------------------------------------------------------------- */
function initContactForm() {
  const form = document.getElementById('contactForm');
  const statusEl = document.getElementById('contactFormStatus');
  const submitBtn = document.getElementById('contactSubmitBtn');
  if (!form || !statusEl || !submitBtn) return;

  const RECIPIENT_EMAIL = 'Palash1991official@gmail.com';
  const FORMSUBMIT_ENDPOINT = `https://formsubmit.co/ajax/${RECIPIENT_EMAIL}`;

  function showStatus(message, isError = false) {
    statusEl.textContent = message;
    statusEl.classList.remove(
      'hidden',
      'bg-[#0B261F]',
      'border',
      'border-[#2EE6B8]/40',
      'text-[#7FE0C7]',
      'bg-red-950/60',
      'border-red-400/40',
      'text-red-200'
    );
    if (isError) {
      statusEl.classList.add('bg-red-950/60', 'border', 'border-red-400/40', 'text-red-200');
    } else {
      statusEl.classList.add('bg-[#0B261F]', 'border', 'border-[#2EE6B8]/40', 'text-[#7FE0C7]');
    }
  }

  function openMailtoFallback(name, email, subject, message) {
    const body = `Name: ${name}\nEmail: ${email}\n\n${message}`;
    const mailtoUrl = `mailto:${RECIPIENT_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    window.location.href = mailtoUrl;
  }

  form.addEventListener('submit', async (e) => {
    e.preventDefault();

    const name = document.getElementById('contactName').value.trim();
    const email = document.getElementById('contactEmail').value.trim();
    const subject = document.getElementById('contactSubject').value.trim();
    const message = document.getElementById('contactMessage').value.trim();

    if (!name || !email || !subject || !message) {
      showStatus('Please fill in all fields before sending.', true);
      return;
    }

    if (window.location.protocol === 'file:') {
      openMailtoFallback(name, email, subject, message);
      showStatus(`Opening your email app to send directly to ${RECIPIENT_EMAIL}.`);
      return;
    }

    const originalBtnText = submitBtn.textContent;
    submitBtn.disabled = true;
    submitBtn.textContent = 'Sending...';
    submitBtn.classList.add('opacity-70', 'cursor-not-allowed');

    try {
      const response = await fetch(FORMSUBMIT_ENDPOINT, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json'
        },
        body: JSON.stringify({
          name,
          email,
          subject,
          message,
          _subject: `[Portfolio Contact] ${subject}`,
          _replyto: email,
          _template: 'table'
        })
      });

      const data = await response.json().catch(() => ({}));
      if (!response.ok || data.success === 'false' || data.success === false) {
        throw new Error(data.message || 'Unable to send message right now.');
      }

      form.reset();
      showStatus(`Thank you, ${name}! Your message has been sent directly to Dr. Palash Sarkar (${RECIPIENT_EMAIL}).`);
    } catch (err) {
      openMailtoFallback(name, email, subject, message);
      showStatus(`Direct web delivery failed (${err.message}). Opening your email client to send to ${RECIPIENT_EMAIL}.`, true);
    } finally {
      submitBtn.disabled = false;
      submitBtn.textContent = originalBtnText;
      submitBtn.classList.remove('opacity-70', 'cursor-not-allowed');
    }
  });
}
