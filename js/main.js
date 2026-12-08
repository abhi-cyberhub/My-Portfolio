// Wait for DOM to fully load
document.addEventListener('DOMContentLoaded', () => {
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    // ---------------------------------------------------------------
    // Navigation (mobile menu)
    // ---------------------------------------------------------------
    const burger = document.querySelector('.burger');
    const nav = document.querySelector('.nav-links');
    const navLinks = document.querySelectorAll('.nav-links li');

    function closeMobileMenu() {
        if (!nav || !nav.classList.contains('active')) return;
        nav.classList.remove('active');
        if (burger) {
            burger.classList.remove('toggle');
            burger.setAttribute('aria-expanded', 'false');
        }
        navLinks.forEach((link) => { link.style.animation = ''; });
    }

    if (burger && nav) {
        burger.addEventListener('click', () => {
            const opening = !nav.classList.contains('active');
            nav.classList.toggle('active');

            // Animate links
            navLinks.forEach((link, index) => {
                link.style.animation = opening
                    ? `navLinkFade 0.5s ease forwards ${index / 7 + 0.3}s`
                    : '';
            });

            burger.classList.toggle('toggle');
            burger.setAttribute('aria-expanded', String(opening));
        });
    }

    // ---------------------------------------------------------------
    // Smooth scrolling for in-page anchor links
    // ---------------------------------------------------------------
    document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
        anchor.addEventListener('click', function (e) {
            const targetId = this.getAttribute('href');

            // Placeholder links ("#") should do nothing instead of throwing
            if (!targetId || targetId.length < 2) {
                e.preventDefault();
                return;
            }

            const targetElement = document.querySelector(targetId);
            if (!targetElement) return;

            e.preventDefault();
            closeMobileMenu();
            targetElement.scrollIntoView({
                behavior: prefersReducedMotion ? 'auto' : 'smooth',
                block: 'start'
            });
        });
    });

    // ---------------------------------------------------------------
    // Theme toggle (light / dark), remembered between visits
    // ---------------------------------------------------------------
    const themeToggle = document.getElementById('themeToggle');
    const root = document.documentElement;

    function applyTheme(theme) {
        if (theme === 'dark') {
            root.setAttribute('data-theme', 'dark');
        } else {
            root.removeAttribute('data-theme');
        }
        if (themeToggle) {
            const isDark = theme === 'dark';
            themeToggle.setAttribute('aria-label', isDark ? 'Switch to light theme' : 'Switch to dark theme');
            themeToggle.innerHTML = `<i class="fas ${isDark ? 'fa-sun' : 'fa-moon'}"></i>`;
        }
    }

    applyTheme(root.getAttribute('data-theme') === 'dark' ? 'dark' : 'light');

    if (themeToggle) {
        themeToggle.addEventListener('click', () => {
            const next = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
            applyTheme(next);
            try { localStorage.setItem('theme', next); } catch (e) { /* storage unavailable */ }
        });
    }

    // ---------------------------------------------------------------
    // Contact form: validate, then open the visitor's email app.
    // (There is no backend, so we do not pretend a message was sent.)
    // ---------------------------------------------------------------
    const contactForm = document.getElementById('contactForm');
    const formStatus = document.getElementById('formStatus');
    const CONTACT_EMAIL = 'abhishekneupane2059@gmail.com';

    function setStatus(message, type) {
        if (!formStatus) return;
        formStatus.textContent = message;
        formStatus.className = 'form-status' + (type ? ' ' + type : '');
    }

    if (contactForm) {
        const fields = contactForm.querySelectorAll('input, textarea');
        fields.forEach((field) => {
            field.addEventListener('input', () => field.classList.remove('invalid'));
        });

        contactForm.addEventListener('submit', function (e) {
            e.preventDefault();

            const name = document.getElementById('name').value.trim();
            const email = document.getElementById('email').value.trim();
            const subject = document.getElementById('subject').value.trim();
            const message = document.getElementById('message').value.trim();

            fields.forEach((field) => {
                field.classList.toggle('invalid', !field.value.trim());
            });

            if (!name || !email || !subject || !message) {
                setStatus('Please fill in all fields.', 'error');
                return;
            }

            const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
            if (!emailRegex.test(email)) {
                document.getElementById('email').classList.add('invalid');
                setStatus('Please enter a valid email address.', 'error');
                return;
            }

            const body = `${message}\n\n-- ${name} (${email})`;
            const mailto = `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;

            setStatus('Opening your email app to send the message...', 'success');
            window.location.href = mailto;
            contactForm.reset();
        });
    }

    // ---------------------------------------------------------------
    // Skill bars: animate to their target width when scrolled into view
    // ---------------------------------------------------------------
    const skillBars = document.querySelectorAll('.progress');

    const skillObserver = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
            if (entry.isIntersecting) {
                entry.target.style.width = entry.target.dataset.width;
                skillObserver.unobserve(entry.target);
            }
        });
    }, { threshold: 0.5 });

    skillBars.forEach((bar) => {
        // Remember the target width (set inline in the HTML), then start at 0
        bar.dataset.width = bar.style.width;
        bar.style.width = '0';
        skillObserver.observe(bar);
    });

    // ---------------------------------------------------------------
    // Scroll reveal for cards and blocks
    // ---------------------------------------------------------------
    const revealTargets = document.querySelectorAll(
        '.about-image, .about-text, .skill-category, .project-card, .contact-info, .contact-form'
    );

    if (!prefersReducedMotion) {
        const revealObserver = new IntersectionObserver((entries) => {
            entries.forEach((entry) => {
                if (!entry.isIntersecting) return;
                const el = entry.target;
                el.classList.add('visible');
                revealObserver.unobserve(el);
                // Drop the helper classes once finished so hover effects work normally
                setTimeout(() => el.classList.remove('reveal', 'visible'), 800);
            });
        }, { threshold: 0.12 });

        revealTargets.forEach((el, index) => {
            el.classList.add('reveal');
            el.style.transitionDelay = `${(index % 3) * 0.1}s`;
            revealObserver.observe(el);
        });
    }

    // ---------------------------------------------------------------
    // Typing effect in the hero
    // ---------------------------------------------------------------
    const typedEl = document.getElementById('typedText');

    if (typedEl && !prefersReducedMotion) {
        let words = [];
        try { words = JSON.parse(typedEl.dataset.words || '[]'); } catch (e) { words = []; }

        if (words.length) {
            let wordIndex = 0;
            let charIndex = 0;
            let deleting = false;

            const tick = () => {
                const word = words[wordIndex];
                charIndex += deleting ? -1 : 1;
                typedEl.textContent = word.slice(0, charIndex);

                let delay = deleting ? 40 : 90;

                if (!deleting && charIndex === word.length) {
                    deleting = true;
                    delay = 1600;
                } else if (deleting && charIndex === 0) {
                    deleting = false;
                    wordIndex = (wordIndex + 1) % words.length;
                    delay = 400;
                }
                setTimeout(tick, delay);
            };

            typedEl.textContent = '';
            setTimeout(tick, 600);
        }
    }

    // ---------------------------------------------------------------
    // Project filters
    // ---------------------------------------------------------------
    const filterButtons = document.querySelectorAll('.filter-btn');
    const projectCards = document.querySelectorAll('.project-card');

    filterButtons.forEach((button) => {
        button.addEventListener('click', () => {
            const filter = button.dataset.filter;

            filterButtons.forEach((b) => {
                b.classList.toggle('active', b === button);
                b.setAttribute('aria-pressed', String(b === button));
            });

            projectCards.forEach((card) => {
                const tags = (card.dataset.tags || '').split(' ');
                card.classList.toggle('hidden', filter !== 'all' && !tags.includes(filter));
            });
        });
    });

    // ---------------------------------------------------------------
    // Scroll-driven UI: header background, progress bar, back-to-top,
    // and the active navigation link
    // ---------------------------------------------------------------
    const header = document.querySelector('header');
    const progressBar = document.getElementById('scrollProgress');
    const backToTop = document.getElementById('backToTop');
    const sections = document.querySelectorAll('section[id]');
    const navItems = document.querySelectorAll('.nav-links a');

    if (backToTop) {
        backToTop.addEventListener('click', () => {
            window.scrollTo({ top: 0, behavior: prefersReducedMotion ? 'auto' : 'smooth' });
        });
    }

    let ticking = false;

    function onScroll() {
        const scrollTop = window.scrollY;
        const docHeight = document.documentElement.scrollHeight - window.innerHeight;

        if (header) header.classList.toggle('scrolled', scrollTop > 40);
        if (progressBar) progressBar.style.width = docHeight > 0 ? `${(scrollTop / docHeight) * 100}%` : '0';
        if (backToTop) backToTop.classList.toggle('visible', scrollTop > 400);

        let current = '';
        sections.forEach((section) => {
            if (scrollTop >= section.offsetTop - section.clientHeight / 3) {
                current = section.getAttribute('id');
            }
        });

        navItems.forEach((navItem) => {
            navItem.classList.toggle('active', navItem.getAttribute('href') === `#${current}`);
        });

        ticking = false;
    }

    window.addEventListener('scroll', () => {
        if (!ticking) {
            window.requestAnimationFrame(onScroll);
            ticking = true;
        }
    }, { passive: true });

    onScroll();

    // ---------------------------------------------------------------
    // Styles for the mobile menu animation and active link
    // ---------------------------------------------------------------
    const style = document.createElement('style');
    style.textContent = `
        .nav-links a.active {
            color: var(--primary-color);
        }
        .nav-links a.active::after {
            width: 100%;
        }
        @keyframes navLinkFade {
            from {
                opacity: 0;
                transform: translateX(50px);
            }
            to {
                opacity: 1;
                transform: translateX(0);
            }
        }
        .burger.toggle .line1 {
            transform: rotate(-45deg) translate(-5px, 6px);
        }
        .burger.toggle .line2 {
            opacity: 0;
        }
        .burger.toggle .line3 {
            transform: rotate(45deg) translate(-5px, -6px);
        }
    `;
    document.head.appendChild(style);
});
