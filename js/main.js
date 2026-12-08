/* Abhishek Neupane - Portfolio
   Core UI behaviour. Everything here is progressive enhancement:
   the page content is plain HTML and works without this file. */
(function () {
    'use strict';

    var $ = function (sel, ctx) { return (ctx || document).querySelector(sel); };
    var $$ = function (sel, ctx) { return Array.prototype.slice.call((ctx || document).querySelectorAll(sel)); };
    var root = document.documentElement;
    var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    function safeGet(key) { try { return localStorage.getItem(key); } catch (e) { return null; } }
    function safeSet(key, val) { try { localStorage.setItem(key, val); } catch (e) { /* storage unavailable */ } }

    /* ------------------------------------------------------------------
       Loader (markup lives in the HTML; CSS hides it automatically
       after a few seconds even if this script never runs)
       ------------------------------------------------------------------ */
    (function loader() {
        var el = $('#loader');
        if (!el) return;
        var done = false;
        var started = Date.now();
        function finish() {
            if (done) return;
            done = true;
            var wait = Math.max(0, 700 - (Date.now() - started));
            setTimeout(function () {
                el.classList.add('is-done');
                try { sessionStorage.setItem('loaded', '1'); } catch (e) { /* ignore */ }
                setTimeout(function () { if (el.parentNode) el.parentNode.removeChild(el); }, 700);
            }, wait);
        }
        if (document.readyState === 'complete') finish();
        else window.addEventListener('load', finish);
        setTimeout(finish, 3500);
    })();

    /* ------------------------------------------------------------------
       Theme toggle
       ------------------------------------------------------------------ */
    var themeBtn = $('.theme-toggle');
    var themeMeta = $('meta[name="theme-color"]');

    function currentTheme() { return root.getAttribute('data-theme') === 'light' ? 'light' : 'dark'; }

    function syncThemeUI() {
        var t = currentTheme();
        if (themeBtn) themeBtn.setAttribute('aria-label', t === 'dark' ? 'Switch to light theme' : 'Switch to dark theme');
        if (themeMeta) themeMeta.setAttribute('content', t === 'dark' ? '#070b14' : '#f4f7fc');
    }

    function setTheme(t, persist) {
        root.setAttribute('data-theme', t === 'light' ? 'light' : 'dark');
        if (persist !== false) safeSet('theme', currentTheme());
        syncThemeUI();
        window.dispatchEvent(new CustomEvent('themechange', { detail: currentTheme() }));
    }

    syncThemeUI();
    if (themeBtn) themeBtn.addEventListener('click', function () { setTheme(currentTheme() === 'dark' ? 'light' : 'dark'); });

    if (window.matchMedia) {
        var mq = window.matchMedia('(prefers-color-scheme: light)');
        var onSystemChange = function (e) { if (!safeGet('theme')) setTheme(e.matches ? 'light' : 'dark', false); };
        if (mq.addEventListener) mq.addEventListener('change', onSystemChange);
    }

    window.Portfolio = { setTheme: setTheme, getTheme: currentTheme, reduceMotion: reduceMotion };

    /* ------------------------------------------------------------------
       Mobile navigation
       ------------------------------------------------------------------ */
    var nav = $('#primaryNav');
    var navToggle = $('.nav-toggle');
    var backdrop = $('.nav-backdrop');

    function setNav(open) {
        if (!nav || !navToggle) return;
        nav.classList.toggle('is-open', open);
        if (backdrop) backdrop.classList.toggle('is-open', open);
        navToggle.setAttribute('aria-expanded', String(open));
        navToggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
        var use = $('use', navToggle);
        if (use) use.setAttribute('href', open ? '#i-close' : '#i-menu');
        document.body.style.overflow = open ? 'hidden' : '';
    }

    if (navToggle) navToggle.addEventListener('click', function () { setNav(!nav.classList.contains('is-open')); });
    if (backdrop) backdrop.addEventListener('click', function () { setNav(false); });
    $$('a', nav).forEach(function (a) { a.addEventListener('click', function () { setNav(false); }); });
    document.addEventListener('keydown', function (e) {
        if (e.key === 'Escape' && nav && nav.classList.contains('is-open')) { setNav(false); if (navToggle) navToggle.focus(); }
    });
    window.addEventListener('resize', function () { if (window.innerWidth > 860) setNav(false); });

    /* ------------------------------------------------------------------
       Scroll-driven UI: progress bar, header, back-to-top
       ------------------------------------------------------------------ */
    var header = $('.site-header');
    var progress = $('.scroll-progress');
    var toTop = $('.to-top');
    var ticking = false;

    function onScroll() {
        var y = window.pageYOffset || root.scrollTop;
        var max = root.scrollHeight - window.innerHeight;
        if (progress) progress.style.transform = 'scaleX(' + (max > 0 ? Math.min(1, y / max) : 0) + ')';
        if (header) header.classList.toggle('is-scrolled', y > 24);
        if (toTop) toTop.classList.toggle('is-visible', y > 600);
        ticking = false;
    }
    window.addEventListener('scroll', function () {
        if (!ticking) { ticking = true; window.requestAnimationFrame(onScroll); }
    }, { passive: true });
    onScroll();

    if (toTop) toTop.addEventListener('click', function () {
        window.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' });
    });

    /* Active nav link (scrollspy) */
    var navLinks = $$('.nav-links a');
    if ('IntersectionObserver' in window && navLinks.length) {
        var spy = new IntersectionObserver(function (entries) {
            entries.forEach(function (entry) {
                if (!entry.isIntersecting) return;
                var id = entry.target.id;
                navLinks.forEach(function (a) {
                    var active = a.getAttribute('href') === '#' + id;
                    a.classList.toggle('is-active', active);
                    if (active) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current');
                });
            });
        }, { rootMargin: '-45% 0px -50% 0px' });
        $$('main section[id]').forEach(function (s) { spy.observe(s); });
    }

    /* ------------------------------------------------------------------
       Reveal on scroll
       ------------------------------------------------------------------ */
    var revealEls = $$('.reveal');
    if (reduceMotion || !('IntersectionObserver' in window)) {
        revealEls.forEach(function (el) { el.classList.add('is-visible'); });
    } else {
        var revealIO = new IntersectionObserver(function (entries) {
            entries.forEach(function (entry) {
                if (entry.isIntersecting) { entry.target.classList.add('is-visible'); revealIO.unobserve(entry.target); }
            });
        }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
        revealEls.forEach(function (el) { revealIO.observe(el); });
    }

    /* ------------------------------------------------------------------
       Typing effect in the hero
       ------------------------------------------------------------------ */
    (function typing() {
        var el = $('.typed');
        if (!el) return;
        var roles;
        try { roles = JSON.parse(el.getAttribute('data-roles')); } catch (e) { roles = null; }
        if (!roles || !roles.length || reduceMotion) return;
        var r = 0, c = 0, deleting = false;
        function tick() {
            var word = roles[r];
            c += deleting ? -1 : 1;
            el.textContent = word.slice(0, c);
            var delay = deleting ? 35 : 80;
            if (!deleting && c === word.length) { deleting = true; delay = 1700; }
            else if (deleting && c === 0) { deleting = false; r = (r + 1) % roles.length; delay = 350; }
            setTimeout(tick, delay);
        }
        el.textContent = '';
        setTimeout(tick, 900);
    })();

    /* ------------------------------------------------------------------
       Counters in the profile card (derived from the page content)
       ------------------------------------------------------------------ */
    (function counters() {
        var targets = {
            projects: $$('.project').length,
            areas: $$('.tab').length,
            skills: $$('.chip').length
        };
        $$('[data-count]').forEach(function (el) {
            var end = targets[el.getAttribute('data-count')];
            if (!end) return;
            if (reduceMotion) { el.textContent = end; return; }
            var start = null;
            function step(ts) {
                if (start === null) start = ts;
                var p = Math.min(1, (ts - start) / 1100);
                el.textContent = Math.round(end * (1 - Math.pow(1 - p, 3)));
                if (p < 1) window.requestAnimationFrame(step);
            }
            el.textContent = '0';
            setTimeout(function () { window.requestAnimationFrame(step); }, 900);
        });
    })();

    /* ------------------------------------------------------------------
       Expertise tabs (WAI-ARIA tabs pattern)
       ------------------------------------------------------------------ */
    (function tabs() {
        var tabEls = $$('.tab');
        var panels = $$('.tabpanel');
        if (!tabEls.length) return;

        panels.forEach(function (p) {
            $$('.chip', p).forEach(function (chip, i) { chip.style.setProperty('--i', i); });
        });

        function select(tab, focus) {
            tabEls.forEach(function (t) {
                var on = t === tab;
                t.setAttribute('aria-selected', String(on));
                t.tabIndex = on ? 0 : -1;
                var panel = document.getElementById(t.getAttribute('aria-controls'));
                if (panel) panel.hidden = !on;
            });
            if (focus) tab.focus();
        }

        select(tabEls[0], false);
        tabEls.forEach(function (tab, i) {
            tab.addEventListener('click', function () { select(tab, false); });
            tab.addEventListener('keydown', function (e) {
                var next = null;
                if (e.key === 'ArrowDown' || e.key === 'ArrowRight') next = tabEls[(i + 1) % tabEls.length];
                else if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') next = tabEls[(i - 1 + tabEls.length) % tabEls.length];
                else if (e.key === 'Home') next = tabEls[0];
                else if (e.key === 'End') next = tabEls[tabEls.length - 1];
                if (next) { e.preventDefault(); select(next, true); }
            });
        });
    })();

    /* ------------------------------------------------------------------
       Project filters
       ------------------------------------------------------------------ */
    (function filters() {
        var buttons = $$('.filter');
        var cards = $$('.project');
        var count = $('#filterCount');
        if (!buttons.length) return;
        buttons.forEach(function (btn) {
            btn.addEventListener('click', function () {
                var f = btn.getAttribute('data-filter');
                buttons.forEach(function (b) { b.setAttribute('aria-pressed', String(b === btn)); });
                var shown = 0;
                cards.forEach(function (card) {
                    var match = f === 'all' || (card.getAttribute('data-cats') || '').split(' ').indexOf(f) !== -1;
                    card.hidden = !match;
                    if (match) shown++;
                });
                if (count) count.textContent = 'Showing ' + shown + ' of ' + cards.length + ' project' + (cards.length === 1 ? '' : 's');
            });
        });
    })();

    /* ------------------------------------------------------------------
       Lab topology: click or press Enter on a node for details
       ------------------------------------------------------------------ */
    (function lab() {
        var info = $('#nodeInfo');
        var nodes = $$('.topology .node');
        if (!info || !nodes.length) return;
        var text = {
            vm1: '<strong>Virtual machine 1 of 3.</strong> One of the three virtual machines in the lab, connected to the rest of the simulated enterprise environment.',
            vm2: '<strong>Virtual machine 2 of 3.</strong> One of the three virtual machines in the lab, connected to the rest of the simulated enterprise environment.',
            vm3: '<strong>Virtual machine 3 of 3.</strong> One of the three virtual machines in the lab, connected to the rest of the simulated enterprise environment.',
            net: '<strong>Virtual network.</strong> The simulated enterprise network that links the three virtual machines together.'
        };
        function pick(node) {
            nodes.forEach(function (n) { n.classList.toggle('is-selected', n === node); });
            info.innerHTML = text[node.getAttribute('data-node')] || '';
        }
        nodes.forEach(function (node) {
            node.addEventListener('click', function () { pick(node); });
            node.addEventListener('keydown', function (e) {
                if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pick(node); }
            });
        });
    })();

    /* ------------------------------------------------------------------
       Contact form: validation + mailto hand-off (there is no backend)
       ------------------------------------------------------------------ */
    (function contact() {
        var form = $('#contactForm');
        if (!form) return;
        var status = $('#formStatus');
        var EMAIL = 'abhishekneupane2059@gmail.com';
        var msg = $('#message');
        var counter = $('#char-count');

        var rules = {
            name: function (v) { return v.length < 2 ? 'Please enter your name.' : ''; },
            email: function (v) {
                if (!v) return 'Please enter your email address.';
                return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v) ? '' : 'That email address doesn’t look right.';
            },
            subject: function (v) { return v.length < 3 ? 'Please add a short subject.' : ''; },
            message: function (v) { return v.length < 10 ? 'Please write at least a sentence or two (10+ characters).' : ''; }
        };

        function setStatus(text, kind) {
            if (!status) return;
            status.textContent = text;
            status.className = 'form-status' + (kind ? ' ' + kind : '');
        }

        function check(name) {
            var input = form.elements[name];
            var wrap = $('[data-field="' + name + '"]', form);
            var err = $('#err-' + name);
            var problem = rules[name](input.value.trim());
            if (wrap) wrap.classList.toggle('has-error', !!problem);
            if (err) err.textContent = problem;
            if (problem) input.setAttribute('aria-invalid', 'true'); else input.removeAttribute('aria-invalid');
            return !problem;
        }

        Object.keys(rules).forEach(function (name) {
            var input = form.elements[name];
            input.addEventListener('blur', function () { if (input.value.trim() || input.getAttribute('aria-invalid')) check(name); });
            input.addEventListener('input', function () { if (input.getAttribute('aria-invalid')) check(name); });
        });

        if (msg && counter) {
            var max = msg.getAttribute('maxlength') || 1000;
            var update = function () { counter.textContent = msg.value.length + ' / ' + max; };
            msg.addEventListener('input', update);
            update();
        }

        form.addEventListener('submit', function (e) {
            e.preventDefault();
            var firstBad = null;
            Object.keys(rules).forEach(function (name) {
                if (!check(name) && !firstBad) firstBad = form.elements[name];
            });
            if (firstBad) {
                setStatus('Please fix the highlighted fields.', 'err');
                firstBad.focus();
                return;
            }
            // Honeypot: real visitors never fill this in
            if (form.elements.website && form.elements.website.value) { setStatus('Thanks!', 'ok'); form.reset(); return; }

            var name = form.elements.name.value.trim();
            var email = form.elements.email.value.trim();
            var subject = form.elements.subject.value.trim();
            var body = form.elements.message.value.trim() + '\r\n\r\n-- ' + name + ' (' + email + ')';
            var href = 'mailto:' + EMAIL + '?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(body);

            setStatus('Opening your email app… if nothing opens, email me at ' + EMAIL + '.', 'ok');
            window.location.href = href;
            form.reset();
            if (counter && msg) counter.textContent = '0 / ' + (msg.getAttribute('maxlength') || 1000);
        });

        /* Copy email */
        var copyBtn = $('#copyEmail');
        if (copyBtn) copyBtn.addEventListener('click', function () {
            function done(ok) {
                var use = $('use', copyBtn);
                copyBtn.setAttribute('aria-label', ok ? 'Email address copied' : 'Copy failed, select the address manually');
                if (use && ok) use.setAttribute('href', '#i-check');
                setTimeout(function () {
                    copyBtn.setAttribute('aria-label', 'Copy email address');
                    if (use) use.setAttribute('href', '#i-copy');
                }, 2000);
            }
            if (navigator.clipboard && navigator.clipboard.writeText) {
                navigator.clipboard.writeText(EMAIL).then(function () { done(true); }, function () { done(false); });
            } else {
                var ta = document.createElement('textarea');
                ta.value = EMAIL; ta.setAttribute('readonly', ''); ta.style.position = 'fixed'; ta.style.opacity = '0';
                document.body.appendChild(ta); ta.select();
                var ok = false;
                try { ok = document.execCommand('copy'); } catch (err) { ok = false; }
                document.body.removeChild(ta);
                done(ok);
            }
        });
    })();

    /* ------------------------------------------------------------------
       Subtle cursor glow (fine pointers only)
       ------------------------------------------------------------------ */
    (function glow() {
        var el = $('.cursor-glow');
        if (!el || reduceMotion || !window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;
        var x = 0, y = 0, queued = false;
        window.addEventListener('mousemove', function (e) {
            x = e.clientX; y = e.clientY;
            el.classList.add('is-active');
            if (!queued) {
                queued = true;
                window.requestAnimationFrame(function () {
                    el.style.transform = 'translate3d(' + x + 'px,' + y + 'px,0)';
                    queued = false;
                });
            }
        }, { passive: true });
        document.addEventListener('mouseleave', function () { el.classList.remove('is-active'); });
    })();

    /* Footer year */
    var year = $('#year');
    if (year) year.textContent = new Date().getFullYear();
})();
