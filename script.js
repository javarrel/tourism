/* ===== WANDERLUX TRAVEL WEBSITE — JAVASCRIPT ===== */

// ---- NAVBAR SCROLL ----
const navbar = document.getElementById('navbar');
window.addEventListener('scroll', () => {
  navbar.classList.toggle('scrolled', window.scrollY > 50);
});

// ---- HAMBURGER MENU ----
const hamburger = document.getElementById('hamburger');
const navLinks = document.getElementById('navLinks');
hamburger.addEventListener('click', () => {
  hamburger.classList.toggle('active');
  navLinks.classList.toggle('open');
});
// Close on link click
document.querySelectorAll('.nav-link').forEach(link => {
  link.addEventListener('click', () => {
    hamburger.classList.remove('active');
    navLinks.classList.remove('open');
  });
});

// ---- DARK / LIGHT MODE ----
const html = document.documentElement;
const themeToggle = document.getElementById('themeToggle');
const themeIcon = themeToggle.querySelector('.theme-icon');

function applyTheme(theme) {
  html.setAttribute('data-theme', theme);
  themeIcon.textContent = theme === 'dark' ? '☀' : '◐';
  localStorage.setItem('wl-theme', theme);
}
const savedTheme = localStorage.getItem('wl-theme') || 'light';
applyTheme(savedTheme);

themeToggle.addEventListener('click', () => {
  const current = html.getAttribute('data-theme');
  applyTheme(current === 'dark' ? 'light' : 'dark');
});

// ---- HERO PARTICLES ----
const particlesContainer = document.getElementById('particles');
function createParticle() {
  const p = document.createElement('div');
  p.className = 'particle';
  const size = Math.random() * 6 + 2;
  const left = Math.random() * 100;
  const duration = Math.random() * 15 + 10;
  const delay = Math.random() * 10;
  p.style.cssText = `
    width: ${size}px; height: ${size}px;
    left: ${left}%;
    animation-duration: ${duration}s;
    animation-delay: ${delay}s;
    opacity: ${Math.random() * 0.6 + 0.2};
  `;
  particlesContainer.appendChild(p);
}
for (let i = 0; i < 20; i++) createParticle();

// ---- HERO REVEAL ON LOAD ----
window.addEventListener('load', () => {
  document.querySelectorAll('.hero .reveal').forEach(el => {
    el.classList.add('visible');
  });
  // Reveal headline lines
  document.querySelectorAll('.hero-headline .line').forEach(line => {
    line.classList.add('visible');
  });
});

// ---- SCROLL REVEAL ----
const revealObserver = new IntersectionObserver((entries) => {
  entries.forEach((entry, i) => {
    if (entry.isIntersecting) {
      entry.target.classList.add('visible');
      revealObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.1, rootMargin: '0px 0px -60px 0px' });

// Stagger card reveals
function setupStaggeredCards() {
  document.querySelectorAll('.reveal-card').forEach((card, i) => {
    const siblings = card.parentElement.querySelectorAll('.reveal-card');
    let delay = 0;
    siblings.forEach((s, idx) => {
      if (s === card) delay = idx * 0.1;
    });
    card.style.setProperty('--delay', `${delay}s`);
    revealObserver.observe(card);
  });
}
document.querySelectorAll('.reveal').forEach(el => revealObserver.observe(el));
setupStaggeredCards();

// ---- COUNTER ANIMATION ----
const counterObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      const el = entry.target;
      const target = parseInt(el.dataset.target);
      animateCounter(el, target);
      counterObserver.unobserve(el);
    }
  });
}, { threshold: 0.5 });

document.querySelectorAll('.stat-num').forEach(el => counterObserver.observe(el));

function animateCounter(el, target) {
  const duration = 2000;
  const start = performance.now();
  const ease = (t) => t < 0.5 ? 2 * t * t : -1 + (4 - 2 * t) * t;

  function update(now) {
    const elapsed = now - start;
    const progress = Math.min(elapsed / duration, 1);
    const value = Math.round(ease(progress) * target);
    el.textContent = value.toLocaleString();
    if (progress < 1) requestAnimationFrame(update);
  }
  requestAnimationFrame(update);
}

// ---- TESTIMONIAL SLIDER ----
let currentSlide = 0;
const track = document.getElementById('testiTrack');
const cards = track ? track.querySelectorAll('.testi-card') : [];
const totalSlides = cards.length;
let slideWidth = 0;
let visibleCount = 3;
let maxSlide = 0;

function calcSlider() {
  if (window.innerWidth <= 768) visibleCount = 1;
  else if (window.innerWidth <= 900) visibleCount = 2;
  else visibleCount = 3;
  slideWidth = track.parentElement.offsetWidth / visibleCount;
  cards.forEach(c => c.style.minWidth = `${slideWidth}px`);
  maxSlide = totalSlides - visibleCount;
  if (currentSlide > maxSlide) currentSlide = maxSlide;
  goToSlide(currentSlide, false);
  buildDots();
}

function buildDots() {
  const dotsEl = document.getElementById('testiDots');
  if (!dotsEl) return;
  dotsEl.innerHTML = '';
  for (let i = 0; i <= maxSlide; i++) {
    const dot = document.createElement('button');
    dot.className = 'testi-dot' + (i === currentSlide ? ' active' : '');
    dot.setAttribute('aria-label', `Slide ${i + 1}`);
    dot.addEventListener('click', () => goToSlide(i));
    dotsEl.appendChild(dot);
  }
}

function goToSlide(idx, animate = true) {
  currentSlide = Math.max(0, Math.min(idx, maxSlide));
  if (!animate) track.style.transition = 'none';
  track.style.transform = `translateX(-${currentSlide * slideWidth}px)`;
  if (!animate) setTimeout(() => track.style.transition = '', 50);
  document.querySelectorAll('.testi-dot').forEach((d, i) => d.classList.toggle('active', i === currentSlide));
}

function slideTestimonial(dir) {
  goToSlide(currentSlide + dir);
}

// Auto-play testimonials
let autoPlay = setInterval(() => goToSlide(currentSlide + 1 > maxSlide ? 0 : currentSlide + 1), 5000);
track?.parentElement?.addEventListener('mouseenter', () => clearInterval(autoPlay));
track?.parentElement?.addEventListener('mouseleave', () => {
  autoPlay = setInterval(() => goToSlide(currentSlide + 1 > maxSlide ? 0 : currentSlide + 1), 5000);
});

window.addEventListener('resize', calcSlider);
if (track) calcSlider();

// ---- DESTINATION SEARCH ----
function searchDestinations() {
  const query = document.getElementById('searchInput').value.trim().toLowerCase();
  if (!query) return;

  const cards = document.querySelectorAll('.dest-card');
  let found = false;

  // Scroll to destinations section
  document.getElementById('destinations').scrollIntoView({ behavior: 'smooth' });

  setTimeout(() => {
    cards.forEach(card => {
      const name = card.dataset.name.toLowerCase();
      const matches = name.includes(query) || query.includes(name.split(',')[0].toLowerCase());
      card.style.transition = 'all 0.4s';
      if (matches) {
        card.style.opacity = '1';
        card.style.transform = 'scale(1.03)';
        card.style.boxShadow = '0 0 0 3px var(--terracotta), var(--shadow-lg)';
        found = true;
        setTimeout(() => {
          card.style.transform = '';
          card.style.boxShadow = '';
        }, 2000);
      } else {
        card.style.opacity = query ? '0.35' : '1';
        card.style.boxShadow = '';
      }
    });

    if (!found) {
      showToast(`No exact match for "${query}" — showing all destinations 🌍`);
      cards.forEach(c => { c.style.opacity = '1'; c.style.boxShadow = ''; });
    } else {
      showToast(`Found destinations matching "${query}" ✦`);
    }
  }, 600);
}

document.getElementById('searchInput')?.addEventListener('keydown', e => {
  if (e.key === 'Enter') searchDestinations();
});

// ---- DESTINATION MODAL ----
function openModal(title, desc, price, duration, imgUrl) {
  document.getElementById('modalTitle').textContent = title;
  document.getElementById('modalDesc').textContent = desc;
  document.getElementById('modalPrice').textContent = price;
  document.getElementById('modalDur').textContent = duration;
  document.getElementById('modalImg').style.backgroundImage = `url('${imgUrl}')`;
  document.getElementById('destModal').classList.add('open');
  document.body.style.overflow = 'hidden';
}
function closeModal() {
  document.getElementById('destModal').classList.remove('open');
  document.body.style.overflow = '';
}

// ---- BOOKING MODAL ----
function openBooking(name, price) {
  document.getElementById('bookingTitle').textContent = `${name} — ${price}`;
  document.getElementById('bookModal').classList.add('open');
  document.body.style.overflow = 'hidden';
}
function closeBooking() {
  document.getElementById('bookModal').classList.remove('open');
  document.body.style.overflow = '';
}
function confirmBooking(e) {
  e.preventDefault();
  closeBooking();
  showToast('🎉 Booking confirmed! We\'ll contact you shortly.');
}

// ---- CLOSE MODALS ON OVERLAY CLICK ----
document.getElementById('destModal').addEventListener('click', function(e) {
  if (e.target === this) closeModal();
});
document.getElementById('bookModal').addEventListener('click', function(e) {
  if (e.target === this) closeBooking();
});
// Close on Escape key
document.addEventListener('keydown', e => {
  if (e.key === 'Escape') { closeModal(); closeBooking(); }
});

// ---- CONTACT FORM ----
function handleForm(e) {
  e.preventDefault();
  showToast('✉️ Message sent! We\'ll get back to you within 24 hours.');
  e.target.reset();
}

// ---- TOAST NOTIFICATION ----
function showToast(message) {
  const toast = document.getElementById('toast');
  toast.textContent = message;
  toast.classList.add('show');
  setTimeout(() => toast.classList.remove('show'), 3500);
}

// ---- SMOOTH ACTIVE NAV LINK ----
const sections = document.querySelectorAll('section[id]');
const navObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      const id = entry.target.getAttribute('id');
      document.querySelectorAll('.nav-link').forEach(link => {
        link.classList.toggle('active', link.getAttribute('href') === `#${id}`);
      });
    }
  });
}, { rootMargin: '-40% 0px -55% 0px' });

sections.forEach(s => navObserver.observe(s));

// ---- GALLERY LIGHTBOX (simple zoom) ----
document.querySelectorAll('.gallery-item').forEach(item => {
  item.addEventListener('click', () => {
    const img = item.querySelector('img');
    const label = item.querySelector('.gallery-overlay span')?.textContent || '';
    const overlay = document.createElement('div');
    overlay.style.cssText = `
      position: fixed; inset: 0; z-index: 5000;
      background: rgba(0,0,0,0.92); display: flex;
      flex-direction: column; align-items: center; justify-content: center;
      cursor: zoom-out; animation: fadeIn 0.3s ease;
      padding: 2rem;
    `;
    const imgEl = document.createElement('img');
    imgEl.src = img.src;
    imgEl.style.cssText = 'max-width: 90vw; max-height: 80vh; border-radius: 12px; object-fit: contain;';
    const caption = document.createElement('p');
    caption.textContent = label;
    caption.style.cssText = 'color: rgba(255,255,255,0.8); margin-top: 1rem; font-family: "Playfair Display", serif; font-style: italic; font-size: 1.1rem;';
    overlay.appendChild(imgEl);
    overlay.appendChild(caption);
    document.body.appendChild(overlay);
    document.body.style.overflow = 'hidden';
    overlay.addEventListener('click', () => {
      overlay.remove();
      document.body.style.overflow = '';
    });
  });
});

// Inject fadeIn keyframe
const style = document.createElement('style');
style.textContent = '@keyframes fadeIn { from { opacity: 0; } to { opacity: 1; } }';
document.head.appendChild(style);

// ---- PARALLAX SUBTLE HERO ----
window.addEventListener('scroll', () => {
  const hero = document.querySelector('.hero-bg');
  if (!hero) return;
  const offset = window.scrollY;
  hero.style.transform = `translateY(${offset * 0.3}px)`;
});

// Expose globals for inline HTML handlers
window.openModal = openModal;
window.closeModal = closeModal;
window.openBooking = openBooking;
window.closeBooking = closeBooking;
window.confirmBooking = confirmBooking;
window.slideTestimonial = slideTestimonial;
window.searchDestinations = searchDestinations;
window.handleForm = handleForm;
