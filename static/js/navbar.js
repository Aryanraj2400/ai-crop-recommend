/**
 * CropAI — Global Component Controller
 * Handles Navigation, Theme Toggling, and Scroll Animations.
 */

// ── 1. Theme Toggling ──────────────────────────────────────────────────────
function toggleTheme() {
    const root = document.documentElement;
    const isDark = root.dataset.theme === 'dark';
    root.dataset.theme = isDark ? 'light' : 'dark';
    localStorage.setItem('theme', root.dataset.theme);
}

// Persist / Initialize Theme
(function () {
    const saved = localStorage.getItem('theme');
    if (saved) {
        document.documentElement.dataset.theme = saved;
    } else {
        // Default to light if not set
        document.documentElement.dataset.theme = 'light';
    }
})();

// ── 2. Scroll Reveal Observer ──────────────────────────────────────────────
const observerOptions = {
    root: null,
    threshold: 0.15,
    rootMargin: '0px 0px -50px 0px'
};

const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.classList.add('visible');
            // Once visible, we can stop observing this specific element
            observer.unobserve(entry.target);
        }
    });
}, observerOptions);

// Expose observer globally for dynamic content (like AJAX results)
window.cropaiObserver = observer;

// ── 3. Navbar & Page Initialization ────────────────────────────────────────
document.addEventListener('DOMContentLoaded', () => {
    // a) Initialize existing reveal elements
    document.querySelectorAll('.reveal').forEach(el => observer.observe(el));

    // b) Navbar Mobile Toggle
    const navToggle = document.querySelector('.g-nav-toggle');
    const navLinks = document.querySelector('.g-nav-links');
    const links = document.querySelectorAll('.g-nav-links a');

    if (navToggle && navLinks) {
        navToggle.addEventListener('click', () => {
            navToggle.classList.toggle('open');
            navLinks.classList.toggle('open');

            if (navLinks.classList.contains('open')) {
                document.body.style.overflow = 'hidden';
            } else {
                document.body.style.overflow = '';
            }
        });

        // Close menu on link click or outside click
        links.forEach(link => {
            link.addEventListener('click', () => {
                navToggle.classList.remove('open');
                navLinks.classList.remove('open');
                document.body.style.overflow = '';
            });
        });

        document.addEventListener('click', (e) => {
            if (!navLinks.contains(e.target) && !navToggle.contains(e.target) && navLinks.classList.contains('open')) {
                navToggle.classList.remove('open');
                navLinks.classList.remove('open');
                document.body.style.overflow = '';
            }
        });
    }

    // c) Mark Current Page in Nav
    const currentPath = window.location.pathname;
    links.forEach(link => {
        if (link.getAttribute('href') === currentPath ||
            (currentPath === '/' && link.getAttribute('href') === '/')) {
            link.classList.add('active');
        }
    });
});
