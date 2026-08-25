/* ==========================================================================
   Dr. Palash Sarkar - Portfolio Interactive JavaScript Engine
   Dynamic Link Collision Detection (Converts to Hamburger as soon as 1 link overflows)
   Dynamic Forward Sliding Nav Indicator & Enlarged Floating Math Canvas Engine
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
  initResponsiveNavCollision();
  initMathCanvas();
  initHeroVisualizer();
  initPublicationsFilter();
  initSmoothScroll();
  initMathSandbox();
  initModals();
  initScrollTop();
  initSlidingNav();
  initMobileMenu();
});

/* --------------------------------------------------------------------------
   0. Dynamic Link Collision & Responsive Navigation Bar Engine
   Converts navbar into Mathematical Hamburger Menu as soon as ANY nav link overflows
   -------------------------------------------------------------------------- */
function initResponsiveNavCollision() {
  const navContainer = document.querySelector('nav');
  const desktopNavWrapper = document.querySelector('.nav-links-wrapper');
  const hamburgerBtn = document.getElementById('mathHamburgerBtn');
  const desktopCta = document.querySelector('header .desktop-cta-wrapper');

  if (!navContainer || !desktopNavWrapper || !hamburgerBtn) return;

  function checkOverflow() {
    // Measure natural width required by brand + links + CTA
    // On screen widths where links overflow wrapper or screen width drops below ~1240px
    const isOverflowing = (window.innerWidth < 1240) || 
                          (desktopNavWrapper.scrollWidth > desktopNavWrapper.clientWidth + 2);

    if (isOverflowing) {
      desktopNavWrapper.classList.add('force-hide-desktop-links');
      if (desktopCta) desktopCta.classList.add('force-hide-desktop-cta');
      hamburgerBtn.classList.add('force-show-hamburger');
    } else {
      desktopNavWrapper.classList.remove('force-hide-desktop-links');
      if (desktopCta) desktopCta.classList.remove('force-hide-desktop-cta');
      hamburgerBtn.classList.remove('force-show-hamburger');
      const dropdown = document.getElementById('mobileMathDropdown');
      if (dropdown) dropdown.classList.add('hidden');
    }
  }

  window.addEventListener('resize', checkOverflow);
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
   3. Dynamic Math Symbols Canvas (Enlarged & More Visible, Layered Behind Cards)
   -------------------------------------------------------------------------- */
function initMathCanvas() {
  const canvas = document.getElementById('mathCanvas');
  if (!canvas || window.innerWidth <= 768) return; // Exits on mobile to eliminate screen jitters
  const ctx = canvas.getContext('2d');

  let width = canvas.width = window.innerWidth;
  let height = canvas.height = window.innerHeight;

  window.addEventListener('resize', () => {
    width = canvas.width = window.innerWidth;
    height = canvas.height = window.innerHeight;
  });

  const mathSymbols = [
    '∫', '∑', '∏', 'π', '∞', '∇', '⊕', '∈', '∀', '∃', 
    'ℝ', 'ℤ', '𝔽_q', 'λ_max', 'H(x)', '⊕', '√x', 'θ', 'σ', 'Δ',
    '∫_0^1', 'e^{iπ}+1=0', 'ZCZ', 'PMEPR'
  ];

  const particles = [];
  const numParticles = Math.min(Math.floor(width / 30), 45);

  class MathParticle {
    constructor() {
      this.x = Math.random() * width;
      this.y = Math.random() * height;
      this.symbol = mathSymbols[Math.floor(Math.random() * mathSymbols.length)];
      this.fontSize = Math.floor(Math.random() * 30) + 26;
      this.vx = (Math.random() - 0.5) * 0.4;
      this.vy = (Math.random() - 0.5) * 0.4;
      this.alpha = Math.random() * 0.35 + 0.25;
      this.rot = Math.random() * Math.PI * 2;
      this.vRot = (Math.random() - 0.5) * 0.008;
      this.isPurple = Math.random() > 0.2;
    }

    update() {
      this.x += this.vx;
      this.y += this.vy;
      this.rot += this.vRot;

      if (this.x < -60) this.x = width + 60;
      if (this.x > width + 60) this.x = -60;
      if (this.y < -60) this.y = height + 60;
      if (this.y > height + 60) this.y = -60;
    }

    draw() {
      ctx.save();
      ctx.translate(this.x, this.y);
      ctx.rotate(this.rot);
      ctx.font = `700 ${this.fontSize}px 'Fira Code', monospace`;
      
      ctx.fillStyle = this.isPurple 
        ? `rgba(124, 58, 237, ${this.alpha})`
        : `rgba(99, 102, 241, ${this.alpha})`;   
        
      ctx.fillText(this.symbol, 0, 0);
      ctx.restore();
    }
  }

  for (let i = 0; i < numParticles; i++) {
    particles.push(new MathParticle());
  }

  function animate() {
    ctx.clearRect(0, 0, width, height);

    for (let a = 0; a < particles.length; a++) {
      for (let b = a + 1; b < particles.length; b++) {
        let dx = particles[a].x - particles[b].x;
        let dy = particles[a].y - particles[b].y;
        let dist = Math.sqrt(dx * dx + dy * dy);

        if (dist < 120) {
          let lineAlpha = (1 - dist / 120) * 0.18;
          ctx.strokeStyle = `rgba(124, 58, 237, ${lineAlpha})`;
          ctx.lineWidth = 1.0;
          ctx.beginPath();
          ctx.moveTo(particles[a].x, particles[a].y);
          ctx.lineTo(particles[b].x, particles[b].y);
          ctx.stroke();
        }
      }
    }

    particles.forEach(p => {
      p.update();
      p.draw();
    });

    requestAnimationFrame(animate);
  }

  animate();
}

/* --------------------------------------------------------------------------
   4. Hero Visualizer: Interactive Signal Waveform Canvas (Rich Purple)
   -------------------------------------------------------------------------- */
function initHeroVisualizer() {
  const canvas = document.getElementById('heroWaveformCanvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');

  let seqLength = 16;
  let seqType = 'zcp';

  const lengthSelector = document.getElementById('seqLengthSelect');
  const typeSelector = document.getElementById('seqTypeSelect');

  if (lengthSelector) {
    lengthSelector.addEventListener('change', (e) => {
      seqLength = parseInt(e.target.value);
      updateMetrics();
    });
  }

  if (typeSelector) {
    typeSelector.addEventListener('change', (e) => {
      seqType = e.target.value;
      updateMetrics();
    });
  }

  let time = 0;

  function generateSequence(len, type) {
    let seq = [];
    for (let i = 0; i < len; i++) {
      if (type === 'golay') {
        seq.push(Math.sin(i * 0.8) > 0 ? 1 : -1);
      } else if (type === 'bent') {
        let b = (i * i + 3 * i) % 2;
        seq.push(b === 0 ? 1 : -1);
      } else {
        let val = Math.cos(i * Math.PI / 4) >= 0 ? 1 : -1;
        seq.push(val);
      }
    }
    return seq;
  }

  function updateMetrics() {
    const pmeprElem = document.getElementById('metricPMEPR');
    const zczElem = document.getElementById('metricZCZ');
    const boundElem = document.getElementById('metricBound');

    if (seqType === 'zcp') {
      if (pmeprElem) pmeprElem.innerText = '1.41 (Low)';
      if (zczElem) zczElem.innerText = `${seqLength / 2} Samples`;
      if (boundElem) boundElem.innerText = 'Optimal Type-II ZCZ';
    } else if (seqType === 'golay') {
      if (pmeprElem) pmeprElem.innerText = '2.00 (Bounded)';
      if (zczElem) zczElem.innerText = 'Full Correlation';
      if (boundElem) boundElem.innerText = 'Golay Complementary';
    } else {
      if (pmeprElem) pmeprElem.innerText = '1.00 (Flat Spectrum)';
      if (zczElem) zczElem.innerText = 'Maximal Non-linearity';
      if (boundElem) boundElem.innerText = 'Bent Function Bound';
    }
  }

  function render() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    const w = canvas.width;
    const h = canvas.height;
    const seq = generateSequence(seqLength, seqType);
    const step = w / seqLength;

    ctx.strokeStyle = 'rgba(0, 0, 0, 0.12)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(0, h / 2);
    ctx.lineTo(w, h / 2);
    ctx.stroke();

    ctx.beginPath();
    ctx.strokeStyle = '#7c3aed';
    ctx.lineWidth = 2.5;

    for (let i = 0; i < seqLength; i++) {
      const x = i * step;
      const val = seq[i];
      const y = h / 2 - val * (h * 0.32) * Math.cos(time * 0.04 + i * 0.2);

      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();

    for (let i = 0; i < seqLength; i++) {
      const x = i * step + step / 4;
      const val = seq[i];
      const pulseH = (val * (h * 0.25));
      const barY = h / 2 - (val > 0 ? pulseH : 0);

      ctx.fillStyle = val > 0 ? 'rgba(124, 58, 237, 0.2)' : 'rgba(100, 116, 139, 0.15)';
      ctx.fillRect(x, barY, step / 2, Math.abs(pulseH));

      ctx.fillStyle = val > 0 ? '#7c3aed' : '#475569';
      ctx.font = '10px "Fira Code", monospace';
      ctx.fillText(val > 0 ? '+1' : '-1', x + 2, h / 2 + (val > 0 ? -8 : 14));
    }

    time++;
    requestAnimationFrame(render);
  }

  updateMetrics();
  render();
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
      filterTabs.forEach(t => t.classList.add('bg-slate-100', 'text-slate-800'));

      tab.classList.remove('bg-slate-100', 'text-slate-800');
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
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    });
  });

  window.addEventListener('scroll', () => {
    let current = '';
    sections.forEach(sec => {
      const top = sec.offsetTop - 120;
      const height = sec.offsetHeight;
      if (window.scrollY >= top && window.scrollY < top + height) {
        current = sec.getAttribute('id');
      }
    });

    navLinks.forEach(link => {
      link.classList.remove('active');
      if (link.getAttribute('href') === `#${current}`) {
        link.classList.add('active');
        if (window.updateNavSlidingBoxOnScroll) {
          window.updateNavSlidingBoxOnScroll(link);
        }
      }
    });
  });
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
  });

  btn.addEventListener('click', () => {
    window.scrollTo({
      top: 0,
      behavior: 'smooth'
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
            <p class="text-xs text-purple-600 font-bold mt-1">Status: Meets Sidelnikov & Welch Lower Bounds for ZCZ Sequence Design.</p>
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
            <p class="text-xs text-purple-600 font-bold mt-1">Application: 5G/6G Wireless NOMA CDMA Systems.</p>
          </div>
        `;
      } else {
        resultHtml = `
          <div class="space-y-2 text-sm font-mono text-slate-800">
            <p>✓ <strong>Golay Complementary Pair ($N=${Math.pow(2, numVariables)}$):</strong></p>
            <p>• Sequence Length $N = 2^{${numVariables}} = ${Math.pow(2, numVariables)}$</p>
            <p>• Out-of-phase Aperiodic Autocorrelation Sum = $0$</p>
            <p class="text-xs text-purple-600 font-bold mt-1">Constructed via Generalized Reed-Muller Codes $RM(1, ${numVariables})$.</p>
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
