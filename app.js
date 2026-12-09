/* ==========================================================================
   Dr. Palash Sarkar - Portfolio Interactive JavaScript Engine
   Dynamic Link Collision Detection (Converts to Hamburger as soon as 1 link overflows)
   Dynamic Forward Sliding Nav Indicator & Enlarged Floating Math Canvas Engine
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
  initThemeSwitcher();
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
  const cachedNavMetrics = new Map();

  function cacheNavMetrics() {
    if (isMobileViewport()) return;
    const wrapperRect = wrapper.getBoundingClientRect();
    navLinks.forEach(link => {
      const linkRect = link.getBoundingClientRect();
      cachedNavMetrics.set(link, {
        left: linkRect.left - wrapperRect.left,
        width: linkRect.width
      });
    });
  }

  window.addEventListener('resize', cacheNavMetrics, { passive: true });
  cacheNavMetrics();

  function moveBoxTo(link) {
    if (!link) {
      slidingBox.style.opacity = '0';
      navLinks.forEach(l => l.classList.remove('covered'));
      return;
    }
    let metrics = cachedNavMetrics.get(link);
    if (!metrics || metrics.width === 0) {
      cacheNavMetrics();
      metrics = cachedNavMetrics.get(link);
    }
    if (!metrics) return;

    slidingBox.style.transform = `translateX(${metrics.left}px)`;
    slidingBox.style.width = `${metrics.width}px`;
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
  const grid = document.getElementById('publicationsGrid');
  const viewBtns = document.querySelectorAll('.pub-view-btn');

  let activeCategory = 'all';
  let searchQuery = '';

  function filterItems() {
    pubCards.forEach(card => {
      const category = card.getAttribute('data-category');
      const text = card.innerText.toLowerCase();

      const matchesCat = activeCategory === 'all' || category === activeCategory;
      const matchesSearch = text.includes(searchQuery);

      if (matchesCat && matchesSearch) {
        card.style.display = '';
      } else {
        card.style.display = 'none';
      }
    });
  }

  function setPubView(view) {
    if (!grid) return;
    if (view === 'list') {
      grid.classList.remove('pub-grid-bento', 'grid', 'grid-cols-1', 'md:grid-cols-2', 'gap-7');
      grid.classList.add('pub-grid-list');
    } else {
      grid.classList.remove('pub-grid-list');
      grid.classList.add('pub-grid-bento', 'grid', 'grid-cols-1', 'md:grid-cols-2', 'gap-7');
    }
    viewBtns.forEach(btn => {
      const isMatch = btn.getAttribute('data-view') === view;
      btn.classList.toggle('active', isMatch);
      btn.setAttribute('aria-pressed', String(isMatch));
    });
    try {
      localStorage.setItem('portfolio-pub-view', view);
    } catch (_) {}
  }

  let savedView = 'bento';
  try {
    savedView = localStorage.getItem('portfolio-pub-view') || 'bento';
  } catch (_) {}
  setPubView(savedView);

  viewBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      setPubView(btn.getAttribute('data-view'));
    });
  });

  if (searchInput) {
    searchInput.addEventListener('input', (e) => {
      searchQuery = e.target.value.toLowerCase();
      filterItems();
    });
  }

  filterTabs.forEach(tab => {
    tab.addEventListener('click', () => {
      filterTabs.forEach(t => t.classList.remove('active', 'btn-vibrant-green'));
      filterTabs.forEach(t => t.classList.add('bg-theme-elevated', 'text-theme-body', 'border', 'border-theme-accent/20'));

      tab.classList.remove('bg-theme-elevated', 'text-theme-body', 'border', 'border-theme-accent/20');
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
  const sections = Array.from(document.querySelectorAll('section[id]'));
  const navLinks = document.querySelectorAll('.nav-link');
  const navWrapper = document.querySelector('.nav-links-wrapper');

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

  let sectionBounds = [];
  function cacheSectionBounds() {
    sectionBounds = sections.map(sec => ({
      id: sec.getAttribute('id'),
      top: sec.offsetTop - 120,
      bottom: sec.offsetTop - 120 + sec.offsetHeight
    }));
  }
  cacheSectionBounds();
  window.addEventListener('resize', cacheSectionBounds, { passive: true });
  window.addEventListener('load', cacheSectionBounds, { passive: true });

  let lastActiveId = null;
  let scrollTicking = false;
  window.addEventListener('scroll', () => {
    if (isMobileViewport() || scrollTicking) return;
    scrollTicking = true;
    window.requestAnimationFrame(() => {
      const y = window.scrollY;
      let current = '';
      for (let i = 0; i < sectionBounds.length; i++) {
        const s = sectionBounds[i];
        if (y >= s.top && y < s.bottom) {
          current = s.id;
          break;
        }
      }

      if (current !== lastActiveId) {
        lastActiveId = current;
        const isDesktopNavVisible = navWrapper && !navWrapper.classList.contains('force-hide-desktop-links');
        navLinks.forEach(link => {
          const isMatch = link.getAttribute('href') === `#${current}`;
          link.classList.toggle('active', isMatch);
          if (isMatch && isDesktopNavVisible && window.updateNavSlidingBoxOnScroll) {
            window.updateNavSlidingBoxOnScroll(link);
          }
        });
      }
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

  let isVisible = false;
  let scrollTicking = false;

  window.addEventListener('scroll', () => {
    if (scrollTicking) return;
    scrollTicking = true;
    window.requestAnimationFrame(() => {
      const shouldShow = window.scrollY > 300;
      if (shouldShow !== isVisible) {
        isVisible = shouldShow;
        btn.classList.toggle('visible', isVisible);
      }
      scrollTicking = false;
    });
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
            <p class="text-xs text-theme-accent font-medium mt-1">Status: Meets Sidelnikov & Welch Lower Bounds for ZCZ Sequence Design.</p>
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
            <p class="text-xs text-theme-accent font-medium mt-1">Application: 5G/6G Wireless NOMA CDMA Systems.</p>
          </div>
        `;
      } else {
        resultHtml = `
          <div class="space-y-2 text-sm font-mono text-slate-800">
            <p>✓ <strong>Golay Complementary Pair ($N=${Math.pow(2, numVariables)}$):</strong></p>
            <p>• Sequence Length $N = 2^{${numVariables}} = ${Math.pow(2, numVariables)}$</p>
            <p>• Out-of-phase Aperiodic Autocorrelation Sum = $0$</p>
            <p class="text-xs text-theme-accent font-medium mt-1">Constructed via Generalized Reed-Muller Codes $RM(1, ${numVariables})$.</p>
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
  let cachedDocHeight = document.documentElement.scrollHeight - window.innerHeight;

  function updateDocHeight() {
    cachedDocHeight = document.documentElement.scrollHeight - window.innerHeight;
  }
  window.addEventListener('resize', updateDocHeight, { passive: true });
  window.addEventListener('load', updateDocHeight, { passive: true });

  function updateScrollState() {
    const currentY = window.scrollY || 0;
    const progress = cachedDocHeight > 0 ? Math.min(Math.max(currentY / cachedDocHeight, 0), 1) : 0;

    if (progressBar) {
      progressBar.style.setProperty('--scroll-progress', progress.toFixed(4));
    }

    if (header && !isMobileViewport()) {
      if (currentY > 36) {
        header.classList.add('is-scrolled');
        if (currentY > lastScrollY + 4) {
          header.classList.add('scroll-dir-down');
          header.classList.remove('scroll-dir-up');
        } else if (currentY < lastScrollY - 4) {
          header.classList.add('scroll-dir-up');
          header.classList.remove('scroll-dir-down');
        }
      } else {
        header.classList.remove('is-scrolled', 'scroll-dir-down', 'scroll-dir-up');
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

  // Bidirectional Scroll Reveal (Desktop > 768px & Reduced Motion Respected; completely disabled on mobile)
  if (prefersReducedMotion || isMobileViewport() || !('IntersectionObserver' in window)) return;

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
      'bg-theme-hover',
      'border',
      'border-theme-accent/40',
      'text-theme-mint',
      'bg-red-950/60',
      'border-red-400/40',
      'text-red-200'
    );
    if (isError) {
      statusEl.classList.add('bg-red-950/60', 'border', 'border-red-400/40', 'text-red-200');
    } else {
      statusEl.classList.add('bg-theme-hover', 'border', 'border-theme-accent/40', 'text-theme-mint');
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

/* --------------------------------------------------------------------------
   12. Portfolio Color Theme Switcher (16 Curated Dark-Glass Variations)
   -------------------------------------------------------------------------- */
const PORTFOLIO_THEMES = [
  {
    id: 'emerald',
    name: 'Emerald',
    swatch: '#2EE6B8',
    vars: {
      '--rgb-bg-primary': '3 9 7',
      '--rgb-bg-secondary': '10 51 42',
      '--rgb-surface-dark': '6 24 19',
      '--rgb-surface-elevated': '9 34 27',
      '--rgb-surface-mid': '15 61 54',
      '--rgb-card-hover': '11 38 31',
      '--rgb-text-main': '239 252 248',
      '--rgb-text-body': '207 230 223',
      '--rgb-text-muted': '156 199 188',
      '--rgb-accent': '46 230 184',
      '--rgb-jade': '28 168 138',
      '--rgb-mint': '127 224 199',
      '--rgb-mid': '15 107 91',
      '--rgb-on-accent': '4 18 14',
      '--rgb-aurora-top': '167 255 228',
      '--rgb-aurora-glow': '52 245 168'
    }
  },
  {
    id: 'forest-mint',
    name: 'Forest Mint',
    swatch: '#34D399',
    vars: {
      '--rgb-bg-primary': '3 10 6',
      '--rgb-bg-secondary': '6 54 32',
      '--rgb-surface-dark': '5 24 15',
      '--rgb-surface-elevated': '8 36 22',
      '--rgb-surface-mid': '14 66 42',
      '--rgb-card-hover': '10 42 26',
      '--rgb-text-main': '236 253 245',
      '--rgb-text-body': '204 235 218',
      '--rgb-text-muted': '148 204 176',
      '--rgb-accent': '52 211 153',
      '--rgb-jade': '16 185 129',
      '--rgb-mint': '110 231 183',
      '--rgb-mid': '5 120 82',
      '--rgb-on-accent': '3 18 10',
      '--rgb-aurora-top': '167 243 208',
      '--rgb-aurora-glow': '52 211 153'
    }
  },
  {
    id: 'teal-cyan',
    name: 'Teal Aqua',
    swatch: '#2DD4BF',
    vars: {
      '--rgb-bg-primary': '3 10 11',
      '--rgb-bg-secondary': '12 50 52',
      '--rgb-surface-dark': '6 24 26',
      '--rgb-surface-elevated': '10 36 38',
      '--rgb-surface-mid': '17 64 66',
      '--rgb-card-hover': '12 42 44',
      '--rgb-text-main': '240 253 252',
      '--rgb-text-body': '204 235 234',
      '--rgb-text-muted': '150 202 200',
      '--rgb-accent': '45 212 191',
      '--rgb-jade': '20 184 166',
      '--rgb-mint': '153 246 228',
      '--rgb-mid': '13 118 110',
      '--rgb-on-accent': '4 18 20',
      '--rgb-aurora-top': '153 246 228',
      '--rgb-aurora-glow': '45 212 191'
    }
  },
  {
    id: 'electric-cyan',
    name: 'Electric Cyan',
    swatch: '#22D3EE',
    vars: {
      '--rgb-bg-primary': '3 9 13',
      '--rgb-bg-secondary': '10 46 62',
      '--rgb-surface-dark': '6 21 30',
      '--rgb-surface-elevated': '9 32 44',
      '--rgb-surface-mid': '16 58 78',
      '--rgb-card-hover': '12 38 52',
      '--rgb-text-main': '236 254 255',
      '--rgb-text-body': '202 234 242',
      '--rgb-text-muted': '146 198 214',
      '--rgb-accent': '34 211 238',
      '--rgb-jade': '6 182 212',
      '--rgb-mint': '165 243 252',
      '--rgb-mid': '14 116 144',
      '--rgb-on-accent': '4 16 24',
      '--rgb-aurora-top': '165 243 252',
      '--rgb-aurora-glow': '34 211 238'
    }
  },
  {
    id: 'ocean-azure',
    name: 'Ocean Sky',
    swatch: '#38BDF8',
    vars: {
      '--rgb-bg-primary': '3 8 14',
      '--rgb-bg-secondary': '12 44 72',
      '--rgb-surface-dark': '7 19 34',
      '--rgb-surface-elevated': '11 29 50',
      '--rgb-surface-mid': '18 54 88',
      '--rgb-card-hover': '14 36 60',
      '--rgb-text-main': '240 249 255',
      '--rgb-text-body': '204 228 246',
      '--rgb-text-muted': '148 190 222',
      '--rgb-accent': '56 189 248',
      '--rgb-jade': '14 165 233',
      '--rgb-mint': '186 230 253',
      '--rgb-mid': '3 105 161',
      '--rgb-on-accent': '4 14 26',
      '--rgb-aurora-top': '186 230 253',
      '--rgb-aurora-glow': '56 189 248'
    }
  },
  {
    id: 'sapphire-blue',
    name: 'Sapphire',
    swatch: '#60A5FA',
    vars: {
      '--rgb-bg-primary': '4 7 16',
      '--rgb-bg-secondary': '16 36 82',
      '--rgb-surface-dark': '8 16 38',
      '--rgb-surface-elevated': '12 24 56',
      '--rgb-surface-mid': '24 48 104',
      '--rgb-card-hover': '16 32 68',
      '--rgb-text-main': '239 246 255',
      '--rgb-text-body': '206 222 248',
      '--rgb-text-muted': '152 182 228',
      '--rgb-accent': '96 165 250',
      '--rgb-jade': '59 130 246',
      '--rgb-mint': '191 219 254',
      '--rgb-mid': '29 78 216',
      '--rgb-on-accent': '6 12 30',
      '--rgb-aurora-top': '191 219 254',
      '--rgb-aurora-glow': '96 165 250'
    }
  },
  {
    id: 'cobalt-indigo',
    name: 'Indigo',
    swatch: '#818CF8',
    vars: {
      '--rgb-bg-primary': '5 6 16',
      '--rgb-bg-secondary': '26 28 84',
      '--rgb-surface-dark': '11 13 38',
      '--rgb-surface-elevated': '17 20 56',
      '--rgb-surface-mid': '34 38 104',
      '--rgb-card-hover': '22 26 68',
      '--rgb-text-main': '238 242 255',
      '--rgb-text-body': '210 216 248',
      '--rgb-text-muted': '162 170 226',
      '--rgb-accent': '129 140 248',
      '--rgb-jade': '99 102 241',
      '--rgb-mint': '199 210 254',
      '--rgb-mid': '67 56 202',
      '--rgb-on-accent': '10 10 34',
      '--rgb-aurora-top': '199 210 254',
      '--rgb-aurora-glow': '129 140 248'
    }
  },
  {
    id: 'royal-violet',
    name: 'Royal Violet',
    swatch: '#A78BFA',
    vars: {
      '--rgb-bg-primary': '7 5 16',
      '--rgb-bg-secondary': '40 24 84',
      '--rgb-surface-dark': '16 11 38',
      '--rgb-surface-elevated': '24 16 56',
      '--rgb-surface-mid': '48 32 104',
      '--rgb-card-hover': '32 22 68',
      '--rgb-text-main': '245 243 255',
      '--rgb-text-body': '220 214 248',
      '--rgb-text-muted': '178 166 226',
      '--rgb-accent': '167 139 250',
      '--rgb-jade': '139 92 246',
      '--rgb-mint': '221 214 254',
      '--rgb-mid': '109 40 217',
      '--rgb-on-accent': '16 8 36',
      '--rgb-aurora-top': '221 214 254',
      '--rgb-aurora-glow': '167 139 250'
    }
  },
  {
    id: 'amethyst-orchid',
    name: 'Orchid',
    swatch: '#C084FC',
    vars: {
      '--rgb-bg-primary': '9 4 16',
      '--rgb-bg-secondary': '54 18 82',
      '--rgb-surface-dark': '22 10 38',
      '--rgb-surface-elevated': '34 15 56',
      '--rgb-surface-mid': '64 28 102',
      '--rgb-card-hover': '42 20 68',
      '--rgb-text-main': '250 245 255',
      '--rgb-text-body': '232 214 248',
      '--rgb-text-muted': '196 168 228',
      '--rgb-accent': '192 132 252',
      '--rgb-jade': '168 85 247',
      '--rgb-mint': '233 213 255',
      '--rgb-mid': '126 34 206',
      '--rgb-on-accent': '22 6 38',
      '--rgb-aurora-top': '233 213 255',
      '--rgb-aurora-glow': '192 132 252'
    }
  },
  {
    id: 'magenta-rose',
    name: 'Magenta Rose',
    swatch: '#F472B6',
    vars: {
      '--rgb-bg-primary': '13 4 9',
      '--rgb-bg-secondary': '72 16 48',
      '--rgb-surface-dark': '30 9 22',
      '--rgb-surface-elevated': '46 14 34',
      '--rgb-surface-mid': '84 24 60',
      '--rgb-card-hover': '56 18 42',
      '--rgb-text-main': '253 242 248',
      '--rgb-text-body': '246 212 232',
      '--rgb-text-muted': '218 164 196',
      '--rgb-accent': '244 114 182',
      '--rgb-jade': '236 72 153',
      '--rgb-mint': '251 207 232',
      '--rgb-mid': '190 24 93',
      '--rgb-on-accent': '32 6 20',
      '--rgb-aurora-top': '251 207 232',
      '--rgb-aurora-glow': '244 114 182'
    }
  },
  {
    id: 'crimson-ruby',
    name: 'Crimson Ruby',
    swatch: '#FB7185',
    vars: {
      '--rgb-bg-primary': '14 4 6',
      '--rgb-bg-secondary': '76 14 28',
      '--rgb-surface-dark': '32 8 14',
      '--rgb-surface-elevated': '48 12 22',
      '--rgb-surface-mid': '88 22 40',
      '--rgb-card-hover': '58 16 28',
      '--rgb-text-main': '255 241 242',
      '--rgb-text-body': '248 214 220',
      '--rgb-text-muted': '222 164 176',
      '--rgb-accent': '251 113 133',
      '--rgb-jade': '244 63 94',
      '--rgb-mint': '254 205 211',
      '--rgb-mid': '190 18 60',
      '--rgb-on-accent': '34 6 12',
      '--rgb-aurora-top': '254 205 211',
      '--rgb-aurora-glow': '251 113 133'
    }
  },
  {
    id: 'coral-sunset',
    name: 'Coral Sunset',
    swatch: '#FB923C',
    vars: {
      '--rgb-bg-primary': '13 6 3',
      '--rgb-bg-secondary': '72 28 10',
      '--rgb-surface-dark': '30 14 6',
      '--rgb-surface-elevated': '46 22 10',
      '--rgb-surface-mid': '84 40 18',
      '--rgb-card-hover': '56 26 12',
      '--rgb-text-main': '255 247 237',
      '--rgb-text-body': '246 224 204',
      '--rgb-text-muted': '218 180 148',
      '--rgb-accent': '251 146 60',
      '--rgb-jade': '249 115 22',
      '--rgb-mint': '254 215 170',
      '--rgb-mid': '194 65 12',
      '--rgb-on-accent': '30 12 2',
      '--rgb-aurora-top': '254 215 170',
      '--rgb-aurora-glow': '251 146 60'
    }
  },
  {
    id: 'amber-gold',
    name: 'Amber Gold',
    swatch: '#FBBF24',
    vars: {
      '--rgb-bg-primary': '11 8 2',
      '--rgb-bg-secondary': '64 42 8',
      '--rgb-surface-dark': '26 18 5',
      '--rgb-surface-elevated': '40 28 8',
      '--rgb-surface-mid': '74 52 14',
      '--rgb-card-hover': '50 35 10',
      '--rgb-text-main': '255 251 235',
      '--rgb-text-body': '244 230 198',
      '--rgb-text-muted': '214 190 142',
      '--rgb-accent': '251 191 36',
      '--rgb-jade': '245 158 11',
      '--rgb-mint': '253 230 138',
      '--rgb-mid': '180 83 9',
      '--rgb-on-accent': '26 16 2',
      '--rgb-aurora-top': '253 230 138',
      '--rgb-aurora-glow': '251 191 36'
    }
  },
  {
    id: 'polar-silver',
    name: 'Polar Silver',
    swatch: '#CBD5E1',
    vars: {
      '--rgb-bg-primary': '7 9 12',
      '--rgb-bg-secondary': '30 41 59',
      '--rgb-surface-dark': '15 20 28',
      '--rgb-surface-elevated': '22 30 42',
      '--rgb-surface-mid': '45 58 78',
      '--rgb-card-hover': '28 38 52',
      '--rgb-text-main': '248 250 252',
      '--rgb-text-body': '216 224 234',
      '--rgb-text-muted': '156 172 192',
      '--rgb-accent': '203 213 225',
      '--rgb-jade': '148 163 184',
      '--rgb-mint': '241 245 249',
      '--rgb-mid': '71 85 105',
      '--rgb-on-accent': '10 14 20',
      '--rgb-aurora-top': '241 245 249',
      '--rgb-aurora-glow': '148 163 184'
    }
  },
  {
    id: 'jade-pine',
    name: 'Jade Pine',
    swatch: '#10B981',
    vars: {
      '--rgb-bg-primary': '2 11 8',
      '--rgb-bg-secondary': '8 58 42',
      '--rgb-surface-dark': '4 24 18',
      '--rgb-surface-elevated': '7 36 27',
      '--rgb-surface-mid': '13 68 50',
      '--rgb-card-hover': '9 44 33',
      '--rgb-text-main': '236 253 245',
      '--rgb-text-body': '202 234 222',
      '--rgb-text-muted': '144 198 178',
      '--rgb-accent': '16 185 129',
      '--rgb-jade': '5 150 105',
      '--rgb-mint': '167 243 208',
      '--rgb-mid': '4 120 87',
      '--rgb-on-accent': '2 18 12',
      '--rgb-aurora-top': '167 243 208',
      '--rgb-aurora-glow': '16 185 129'
    }
  },
  {
    id: 'turquoise',
    name: 'Turquoise',
    swatch: '#14B8A6',
    vars: {
      '--rgb-bg-primary': '3 10 10',
      '--rgb-bg-secondary': '10 54 52',
      '--rgb-surface-dark': '5 24 23',
      '--rgb-surface-elevated': '8 36 35',
      '--rgb-surface-mid': '15 66 64',
      '--rgb-card-hover': '11 42 40',
      '--rgb-text-main': '240 253 250',
      '--rgb-text-body': '204 235 230',
      '--rgb-text-muted': '146 198 192',
      '--rgb-accent': '20 184 166',
      '--rgb-jade': '15 118 110',
      '--rgb-mint': '153 246 228',
      '--rgb-mid': '17 94 89',
      '--rgb-on-accent': '3 18 16',
      '--rgb-aurora-top': '153 246 228',
      '--rgb-aurora-glow': '20 184 166'
    }
  },
  {
    id: 'arctic-ice',
    name: 'Arctic Ice',
    swatch: '#7DD3FC',
    vars: {
      '--rgb-bg-primary': '4 9 15',
      '--rgb-bg-secondary': '14 48 76',
      '--rgb-surface-dark': '7 20 34',
      '--rgb-surface-elevated': '11 30 50',
      '--rgb-surface-mid': '20 56 90',
      '--rgb-card-hover': '15 38 62',
      '--rgb-text-main': '240 249 255',
      '--rgb-text-body': '210 232 248',
      '--rgb-text-muted': '158 198 226',
      '--rgb-accent': '125 211 252',
      '--rgb-jade': '14 165 233',
      '--rgb-mint': '224 242 254',
      '--rgb-mid': '2 132 199',
      '--rgb-on-accent': '4 16 28',
      '--rgb-aurora-top': '224 242 254',
      '--rgb-aurora-glow': '125 211 252'
    }
  },
  {
    id: 'midnight-cobalt',
    name: 'Midnight Cobalt',
    swatch: '#3B82F6',
    vars: {
      '--rgb-bg-primary': '3 6 17',
      '--rgb-bg-secondary': '15 34 86',
      '--rgb-surface-dark': '7 14 40',
      '--rgb-surface-elevated': '11 22 58',
      '--rgb-surface-mid': '22 44 106',
      '--rgb-card-hover': '15 30 72',
      '--rgb-text-main': '239 246 255',
      '--rgb-text-body': '204 220 248',
      '--rgb-text-muted': '148 178 226',
      '--rgb-accent': '59 130 246',
      '--rgb-jade': '37 99 235',
      '--rgb-mint': '147 197 253',
      '--rgb-mid': '29 78 216',
      '--rgb-on-accent': '4 10 28',
      '--rgb-aurora-top': '147 197 253',
      '--rgb-aurora-glow': '59 130 246'
    }
  },
  {
    id: 'velvet-plum',
    name: 'Velvet Plum',
    swatch: '#D946EF',
    vars: {
      '--rgb-bg-primary': '12 3 15',
      '--rgb-bg-secondary': '68 14 78',
      '--rgb-surface-dark': '28 8 34',
      '--rgb-surface-elevated': '42 12 52',
      '--rgb-surface-mid': '78 22 92',
      '--rgb-card-hover': '52 16 62',
      '--rgb-text-main': '253 244 255',
      '--rgb-text-body': '240 212 246',
      '--rgb-text-muted': '208 164 220',
      '--rgb-accent': '217 70 239',
      '--rgb-jade': '162 28 175',
      '--rgb-mint': '245 208 254',
      '--rgb-mid': '134 25 143',
      '--rgb-on-accent': '26 4 32',
      '--rgb-aurora-top': '245 208 254',
      '--rgb-aurora-glow': '217 70 239'
    }
  },
  {
    id: 'rose-gold',
    name: 'Rose Gold',
    swatch: '#F4A29E',
    vars: {
      '--rgb-bg-primary': '16 7 7',
      '--rgb-bg-secondary': '76 32 30',
      '--rgb-surface-dark': '34 14 14',
      '--rgb-surface-elevated': '50 22 21',
      '--rgb-surface-mid': '88 38 36',
      '--rgb-card-hover': '60 26 24',
      '--rgb-text-main': '255 245 244',
      '--rgb-text-body': '246 222 220',
      '--rgb-text-muted': '216 174 172',
      '--rgb-accent': '244 162 158',
      '--rgb-jade': '217 119 112',
      '--rgb-mint': '253 226 223',
      '--rgb-mid': '168 78 72',
      '--rgb-on-accent': '32 10 10',
      '--rgb-aurora-top': '253 226 223',
      '--rgb-aurora-glow': '244 162 158'
    }
  },
  {
    id: 'burgundy-wine',
    name: 'Burgundy',
    swatch: '#E11D48',
    vars: {
      '--rgb-bg-primary': '16 3 6',
      '--rgb-bg-secondary': '80 12 30',
      '--rgb-surface-dark': '34 7 14',
      '--rgb-surface-elevated': '52 10 22',
      '--rgb-surface-mid': '92 18 40',
      '--rgb-card-hover': '62 14 28',
      '--rgb-text-main': '255 241 243',
      '--rgb-text-body': '246 214 220',
      '--rgb-text-muted': '216 164 176',
      '--rgb-accent': '225 29 72',
      '--rgb-jade': '159 18 57',
      '--rgb-mint': '253 164 175',
      '--rgb-mid': '136 19 55',
      '--rgb-on-accent': '255 245 247',
      '--rgb-aurora-top': '253 164 175',
      '--rgb-aurora-glow': '225 29 72'
    }
  },
  {
    id: 'copper-bronze',
    name: 'Copper',
    swatch: '#EA8C55',
    vars: {
      '--rgb-bg-primary': '16 7 3',
      '--rgb-bg-secondary': '78 34 14',
      '--rgb-surface-dark': '34 15 7',
      '--rgb-surface-elevated': '50 22 10',
      '--rgb-surface-mid': '88 40 18',
      '--rgb-card-hover': '60 28 12',
      '--rgb-text-main': '255 247 240',
      '--rgb-text-body': '246 224 206',
      '--rgb-text-muted': '216 178 150',
      '--rgb-accent': '234 140 85',
      '--rgb-jade': '194 89 43',
      '--rgb-mint': '254 215 170',
      '--rgb-mid': '154 52 18',
      '--rgb-on-accent': '32 12 4',
      '--rgb-aurora-top': '254 215 170',
      '--rgb-aurora-glow': '234 140 85'
    }
  },
  {
    id: 'warm-bronze',
    name: 'Antique Bronze',
    swatch: '#D4A373',
    vars: {
      '--rgb-bg-primary': '13 9 4',
      '--rgb-bg-secondary': '68 46 22',
      '--rgb-surface-dark': '28 20 10',
      '--rgb-surface-elevated': '42 30 16',
      '--rgb-surface-mid': '78 56 28',
      '--rgb-card-hover': '52 38 20',
      '--rgb-text-main': '254 250 240',
      '--rgb-text-body': '242 230 208',
      '--rgb-text-muted': '208 186 154',
      '--rgb-accent': '212 163 115',
      '--rgb-jade': '166 124 82',
      '--rgb-mint': '250 237 205',
      '--rgb-mid': '138 98 58',
      '--rgb-on-accent': '26 16 6',
      '--rgb-aurora-top': '250 237 205',
      '--rgb-aurora-glow': '212 163 115'
    }
  },
  {
    id: 'obsidian-pearl',
    name: 'Obsidian Pearl',
    swatch: '#E2DFD7',
    vars: {
      '--rgb-bg-primary': '9 9 8',
      '--rgb-bg-secondary': '44 42 38',
      '--rgb-surface-dark': '18 18 16',
      '--rgb-surface-elevated': '28 27 25',
      '--rgb-surface-mid': '58 56 52',
      '--rgb-card-hover': '36 35 32',
      '--rgb-text-main': '250 248 245',
      '--rgb-text-body': '224 220 212',
      '--rgb-text-muted': '168 162 154',
      '--rgb-accent': '226 223 215',
      '--rgb-jade': '168 162 158',
      '--rgb-mint': '250 248 245',
      '--rgb-mid': '102 98 92',
      '--rgb-on-accent': '16 15 14',
      '--rgb-aurora-top': '250 248 245',
      '--rgb-aurora-glow': '188 182 172'
    }
  },
  // --- Light Theme Combinations ---
  {
    id: 'light-emerald',
    name: 'Light Emerald',
    mode: 'light',
    swatch: '#059669',
    vars: {
      '--rgb-bg-primary': '243 251 248',
      '--rgb-bg-secondary': '214 245 234',
      '--rgb-surface-dark': '247 253 250',
      '--rgb-surface-elevated': '232 247 241',
      '--rgb-surface-mid': '182 230 212',
      '--rgb-card-hover': '222 244 236',
      '--rgb-text-main': '10 38 30',
      '--rgb-text-body': '32 68 56',
      '--rgb-text-muted': '74 114 100',
      '--rgb-accent': '5 150 105',
      '--rgb-jade': '16 185 129',
      '--rgb-mint': '110 231 183',
      '--rgb-mid': '4 120 87',
      '--rgb-on-accent': '255 255 255',
      '--rgb-aurora-top': '167 243 208',
      '--rgb-aurora-glow': '52 211 153'
    }
  },
  {
    id: 'light-teal',
    name: 'Light Teal',
    mode: 'light',
    swatch: '#0D9488',
    vars: {
      '--rgb-bg-primary': '242 251 250',
      '--rgb-bg-secondary': '204 243 239',
      '--rgb-surface-dark': '246 253 252',
      '--rgb-surface-elevated': '226 246 244',
      '--rgb-surface-mid': '168 228 222',
      '--rgb-card-hover': '216 244 240',
      '--rgb-text-main': '11 41 40',
      '--rgb-text-body': '32 70 68',
      '--rgb-text-muted': '72 116 114',
      '--rgb-accent': '13 148 136',
      '--rgb-jade': '20 184 166',
      '--rgb-mint': '153 246 228',
      '--rgb-mid': '15 118 110',
      '--rgb-on-accent': '255 255 255',
      '--rgb-aurora-top': '153 246 228',
      '--rgb-aurora-glow': '45 212 191'
    }
  },
  {
    id: 'light-ocean',
    name: 'Light Ocean',
    mode: 'light',
    swatch: '#0284C7',
    vars: {
      '--rgb-bg-primary': '243 248 253',
      '--rgb-bg-secondary': '214 235 252',
      '--rgb-surface-dark': '247 251 255',
      '--rgb-surface-elevated': '228 242 253',
      '--rgb-surface-mid': '176 218 248',
      '--rgb-card-hover': '218 238 252',
      '--rgb-text-main': '12 35 64',
      '--rgb-text-body': '34 64 98',
      '--rgb-text-muted': '76 110 148',
      '--rgb-accent': '2 132 199',
      '--rgb-jade': '14 165 233',
      '--rgb-mint': '186 230 253',
      '--rgb-mid': '3 105 161',
      '--rgb-on-accent': '255 255 255',
      '--rgb-aurora-top': '186 230 253',
      '--rgb-aurora-glow': '56 189 248'
    }
  },
  {
    id: 'light-sapphire',
    name: 'Light Sapphire',
    mode: 'light',
    swatch: '#2563EB',
    vars: {
      '--rgb-bg-primary': '244 247 254',
      '--rgb-bg-secondary': '219 230 253',
      '--rgb-surface-dark': '248 250 255',
      '--rgb-surface-elevated': '232 239 254',
      '--rgb-surface-mid': '186 208 250',
      '--rgb-card-hover': '222 233 253',
      '--rgb-text-main': '17 29 61',
      '--rgb-text-body': '38 56 102',
      '--rgb-text-muted': '82 102 152',
      '--rgb-accent': '37 99 235',
      '--rgb-jade': '59 130 246',
      '--rgb-mint': '191 219 254',
      '--rgb-mid': '29 78 216',
      '--rgb-on-accent': '255 255 255',
      '--rgb-aurora-top': '191 219 254',
      '--rgb-aurora-glow': '96 165 250'
    }
  },
  {
    id: 'light-violet',
    name: 'Light Violet',
    mode: 'light',
    swatch: '#7C3AED',
    vars: {
      '--rgb-bg-primary': '247 245 254',
      '--rgb-bg-secondary': '230 222 253',
      '--rgb-surface-dark': '250 248 255',
      '--rgb-surface-elevated': '239 233 254',
      '--rgb-surface-mid': '206 192 250',
      '--rgb-card-hover': '232 224 253',
      '--rgb-text-main': '30 18 59',
      '--rgb-text-body': '58 40 96',
      '--rgb-text-muted': '102 84 146',
      '--rgb-accent': '124 58 237',
      '--rgb-jade': '139 92 246',
      '--rgb-mint': '221 214 254',
      '--rgb-mid': '109 40 217',
      '--rgb-on-accent': '255 255 255',
      '--rgb-aurora-top': '221 214 254',
      '--rgb-aurora-glow': '167 139 250'
    }
  },
  {
    id: 'light-rose',
    name: 'Light Rose Gold',
    mode: 'light',
    swatch: '#C85A56',
    vars: {
      '--rgb-bg-primary': '253 246 246',
      '--rgb-bg-secondary': '249 228 226',
      '--rgb-surface-dark': '255 250 249',
      '--rgb-surface-elevated': '250 236 234',
      '--rgb-surface-mid': '238 202 198',
      '--rgb-card-hover': '248 230 228',
      '--rgb-text-main': '51 20 20',
      '--rgb-text-body': '86 44 44',
      '--rgb-text-muted': '136 86 84',
      '--rgb-accent': '200 90 86',
      '--rgb-jade': '218 118 112',
      '--rgb-mint': '253 226 223',
      '--rgb-mid': '168 68 64',
      '--rgb-on-accent': '255 255 255',
      '--rgb-aurora-top': '253 226 223',
      '--rgb-aurora-glow': '244 162 158'
    }
  },
  {
    id: 'light-burgundy',
    name: 'Light Burgundy',
    mode: 'light',
    swatch: '#BE123C',
    vars: {
      '--rgb-bg-primary': '252 244 246',
      '--rgb-bg-secondary': '249 220 228',
      '--rgb-surface-dark': '255 249 250',
      '--rgb-surface-elevated': '250 232 236',
      '--rgb-surface-mid': '240 192 206',
      '--rgb-card-hover': '248 224 230',
      '--rgb-text-main': '48 11 22',
      '--rgb-text-body': '84 30 46',
      '--rgb-text-muted': '136 74 92',
      '--rgb-accent': '190 18 60',
      '--rgb-jade': '225 29 72',
      '--rgb-mint': '253 205 211',
      '--rgb-mid': '159 18 57',
      '--rgb-on-accent': '255 255 255',
      '--rgb-aurora-top': '254 205 211',
      '--rgb-aurora-glow': '251 113 133'
    }
  },
  {
    id: 'light-bronze',
    name: 'Light Amber',
    mode: 'light',
    swatch: '#B45309',
    vars: {
      '--rgb-bg-primary': '252 249 243',
      '--rgb-bg-secondary': '248 234 206',
      '--rgb-surface-dark': '255 252 247',
      '--rgb-surface-elevated': '250 241 222',
      '--rgb-surface-mid': '236 212 168',
      '--rgb-card-hover': '248 236 210',
      '--rgb-text-main': '43 27 10',
      '--rgb-text-body': '80 54 24',
      '--rgb-text-muted': '132 98 58',
      '--rgb-accent': '180 83 9',
      '--rgb-jade': '217 119 6',
      '--rgb-mint': '253 230 138',
      '--rgb-mid': '146 64 14',
      '--rgb-on-accent': '255 255 255',
      '--rgb-aurora-top': '253 230 138',
      '--rgb-aurora-glow': '251 191 36'
    }
  }
];

function applyPortfolioTheme(themeId) {
  const defaultTheme = PORTFOLIO_THEMES.find(t => t.id === 'copper-bronze') || PORTFOLIO_THEMES[0];
  const theme = PORTFOLIO_THEMES.find(t => t.id === themeId) || defaultTheme;
  const rootStyle = document.documentElement.style;
  Object.entries(theme.vars).forEach(([prop, val]) => {
    rootStyle.setProperty(prop, val);
  });
  document.documentElement.setAttribute('data-theme', theme.id);
  document.documentElement.setAttribute('data-theme-mode', theme.mode || 'dark');
  try {
    localStorage.setItem('portfolio-theme', theme.id);
  } catch (_) {}
  return theme;
}

function initThemeSwitcher() {
  const panel = document.getElementById('themePickerPanel');
  const grid = document.getElementById('themePickerGrid');
  const desktopBtn = document.getElementById('themeSwitcherBtn');
  const mobileBtn = document.getElementById('mobileThemeSwitcherBtn');
  const closeBtn = document.getElementById('closeThemePickerBtn');

  let savedThemeId = 'copper-bronze';
  try {
    savedThemeId = localStorage.getItem('portfolio-theme') || 'copper-bronze';
  } catch (_) {}

  let activeTheme = applyPortfolioTheme(savedThemeId);

  if (!panel || !grid) return;

  function renderSwatchButton(theme) {
    const isActive = theme.id === activeTheme.id;
    const bgRgb = theme.vars['--rgb-surface-elevated'];
    return `
      <button
        type="button"
        data-theme-id="${theme.id}"
        class="group flex flex-col items-center gap-1.5 p-2 rounded-xl border text-center transition-colors ${
          isActive
            ? 'border-theme-accent bg-theme-accent/15'
            : 'border-theme-accent/20 bg-theme-surface/70 hover:border-theme-accent/60'
        }"
        aria-pressed="${isActive}"
      >
        <span
          class="w-9 h-9 rounded-full border-2 flex items-center justify-center shadow-sm"
          style="background: linear-gradient(135deg, rgb(${bgRgb}) 0%, ${theme.swatch} 100%); border-color: ${theme.swatch};"
        >
          ${isActive ? '<span class="text-xs font-semibold" style="color: rgb(' + theme.vars['--rgb-on-accent'] + ');">✓</span>' : ''}
        </span>
        <span class="text-[11px] font-medium leading-tight text-theme-main">${theme.name}</span>
      </button>
    `;
  }

  function renderSwatches() {
    const darkThemes = PORTFOLIO_THEMES.filter(t => t.mode !== 'light');
    const lightThemes = PORTFOLIO_THEMES.filter(t => t.mode === 'light');
    grid.innerHTML = `
      <div class="col-span-full text-[10px] font-semibold uppercase tracking-wider text-theme-muted pb-0.5">Dark Themes (${darkThemes.length})</div>
      ${darkThemes.map(renderSwatchButton).join('')}
      <div class="col-span-full text-[10px] font-semibold uppercase tracking-wider text-theme-muted pt-2 pb-0.5 border-t border-theme-accent/15 mt-1">Light Themes (${lightThemes.length})</div>
      ${lightThemes.map(renderSwatchButton).join('')}
    `;
  }

  renderSwatches();

  function setExpanded(expanded) {
    if (desktopBtn) desktopBtn.setAttribute('aria-expanded', String(expanded));
    if (mobileBtn) mobileBtn.setAttribute('aria-expanded', String(expanded));
  }

  function togglePanel(e) {
    if (e) e.stopPropagation();
    const isHidden = panel.classList.contains('hidden');
    if (isHidden) {
      const mobileDropdown = document.getElementById('mobileMathDropdown');
      if (mobileDropdown) mobileDropdown.classList.add('hidden');
      panel.classList.remove('hidden');
      setExpanded(true);
    } else {
      panel.classList.add('hidden');
      setExpanded(false);
    }
  }

  function closePanel() {
    if (!panel.classList.contains('hidden')) {
      panel.classList.add('hidden');
      setExpanded(false);
    }
  }

  if (desktopBtn) desktopBtn.addEventListener('click', togglePanel);
  if (mobileBtn) mobileBtn.addEventListener('click', togglePanel);
  if (closeBtn) closeBtn.addEventListener('click', closePanel);

  grid.addEventListener('click', (e) => {
    const btn = e.target.closest('button[data-theme-id]');
    if (!btn) return;
    const themeId = btn.getAttribute('data-theme-id');
    activeTheme = applyPortfolioTheme(themeId);
    renderSwatches();
  });

  document.addEventListener('click', (e) => {
    const clickedTrigger =
      (desktopBtn && desktopBtn.contains(e.target)) ||
      (mobileBtn && mobileBtn.contains(e.target));
    if (!panel.contains(e.target) && !clickedTrigger) {
      closePanel();
    }
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closePanel();
  });
}
