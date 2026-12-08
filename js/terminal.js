/* Command-line portfolio. Output is built from the page's own content, so the
   terminal can never claim anything the rest of the site doesn't say. */
(function () {
    'use strict';
    var body = document.getElementById('termBody');
    var form = document.getElementById('termForm');
    var input = document.getElementById('termInput');
    var hints = document.getElementById('termHints');
    if (!body || !form || !input) return;

    var history = [], hIndex = 0;
    var EMAIL = 'abhishekneupane2059@gmail.com';
    var LINKS = { github: 'https://github.com/abhi-cyberhub', linkedin: 'https://www.linkedin.com/in/abhishek-neupane-40848b256' };
    var SECTIONS = ['home', 'about', 'expertise', 'projects', 'lab', 'journey', 'terminal', 'contact'];

    function text(sel) { var n = document.querySelector(sel); return n ? n.textContent.replace(/\s+/g, ' ').trim() : ''; }
    function all(sel) { return Array.prototype.slice.call(document.querySelectorAll(sel)); }

    function line(content, cls) {
        var d = document.createElement('div'); d.className = 'term-line' + (cls ? ' ' + cls : '');
        if (typeof content === 'string') d.textContent = content; else if (content) d.appendChild(content);
        body.appendChild(d); body.scrollTop = body.scrollHeight; return d;
    }
    function span(cls, t) { var s = document.createElement('span'); s.className = cls; s.textContent = t; return s; }
    function row(key, value) { var f = document.createDocumentFragment(); f.appendChild(span('k', key.padEnd(14))); f.appendChild(document.createTextNode(value)); return f; }
    function link(href, label) { var a = document.createElement('a'); a.href = href; a.textContent = label || href; a.target = '_blank'; a.rel = 'noopener noreferrer'; return a; }
    function blank() { line(' '); }

    var commands = {
        help: function () {
            line('Available commands:', 'm');
            [['about', 'who I am'], ['skills', 'my four skill areas'], ['projects', 'what I have built'], ['education', 'where I study'], ['contact', 'how to reach me'],
             ['links', 'GitHub and LinkedIn'], ['cv', 'open my CV page'], ['open <name>', 'jump to a section (e.g. open projects)'], ['theme <dark|light>', 'change the colour theme'],
             ['whoami', 'who is visiting?'], ['clear', 'clear the screen']].forEach(function (c) { line(row(c[0], c[1])); });
        },
        about: function () {
            all('.about-copy p').forEach(function (p) { line(p.textContent.replace(/\s+/g, ' ').trim()); blank(); });
        },
        skills: function () {
            all('.tabpanel').forEach(function (p) {
                var chips = Array.prototype.map.call(p.querySelectorAll('.chip'), function (c) { return c.textContent.trim(); });
                line(row(p.getAttribute('data-skill-group') || '', chips.join(', ')));
            });
        },
        projects: function () {
            all('.project').forEach(function (p, i) {
                var tags = Array.prototype.map.call(p.querySelectorAll('.tag'), function (t) { return t.textContent; }).join(', ');
                line((i + 1) + '. ' + (p.querySelector('h3') ? p.querySelector('h3').textContent : ''));
                line('   ' + tags, 'm');
                var repo = p.getAttribute('data-repo');
                if (repo) { var f = document.createDocumentFragment(); f.appendChild(document.createTextNode('   ')); f.appendChild(link(repo)); line(f); }
            });
        },
        education: function () {
            all('.t-item').forEach(function (t) {
                var h = t.querySelector('h3'), w = t.querySelector('.t-where'), m = t.querySelector('.t-meta');
                line(row((m ? m.textContent : ''), (h ? h.textContent : '') + ' — ' + (w ? w.textContent : '')));
            });
        },
        contact: function () {
            line(row('email', EMAIL)); line(row('phone', text('a[href^="tel:"] .val')));
            line(row('location', 'Sydney, Australia'));
            var f = document.createDocumentFragment(); f.appendChild(span('k', 'linkedin'.padEnd(14))); f.appendChild(link(LINKS.linkedin)); line(f);
            f = document.createDocumentFragment(); f.appendChild(span('k', 'github'.padEnd(14))); f.appendChild(link(LINKS.github)); line(f);
        },
        links: function () {
            Object.keys(LINKS).forEach(function (k) { var f = document.createDocumentFragment(); f.appendChild(span('k', k.padEnd(14))); f.appendChild(link(LINKS[k])); line(f); });
        },
        cv: function () { line('Opening cv.html ...', 'm'); setTimeout(function () { window.location.href = 'cv.html'; }, 400); },
        whoami: function () { line('visitor — welcome! Type "help" to look around.'); },
        clear: function () { body.textContent = ''; },
        open: function (args) {
            var t = (args[0] || '').toLowerCase();
            if (SECTIONS.indexOf(t) === -1) { line('Usage: open <' + SECTIONS.join('|') + '>', 'e'); return; }
            line('Scrolling to ' + t + ' ...', 'm');
            var target = document.getElementById(t);
            if (target) target.scrollIntoView({ behavior: window.Portfolio && window.Portfolio.reduceMotion ? 'auto' : 'smooth' });
        },
        theme: function (args) {
            var t = (args[0] || '').toLowerCase();
            if (t !== 'dark' && t !== 'light') { line('Usage: theme <dark|light>', 'e'); return; }
            if (window.Portfolio) window.Portfolio.setTheme(t); line('Theme set to ' + t + '.', 'm');
        },
        sudo: function (args) {
            if (args.join(' ').toLowerCase() === 'hire abhishek') {
                line('[sudo] verifying recruiter credentials ... ok', 'm');
                line('Great choice! Email ' + EMAIL + ' or use the contact form below.');
            } else line('Nice try. This portfolio is read-only.', 'e');
        }
    };
    commands.ls = commands.help;

    function run(raw) {
        var cmd = raw.trim(); if (!cmd) return;
        var f = document.createDocumentFragment(); f.appendChild(span('p', 'visitor@abhishek:~$ ')); f.appendChild(document.createTextNode(cmd)); line(f, 'cmd');
        history.push(cmd); hIndex = history.length;
        var parts = cmd.split(/\s+/), name = parts[0].toLowerCase();
        if (Object.prototype.hasOwnProperty.call(commands, name)) commands[name](parts.slice(1));
        else line('command not found: ' + name + '. Type "help" for a list.', 'e');
        body.scrollTop = body.scrollHeight;
    }

    form.addEventListener('submit', function (e) { e.preventDefault(); run(input.value); input.value = ''; });
    input.addEventListener('keydown', function (e) {
        if (e.key === 'ArrowUp' && history.length) { e.preventDefault(); hIndex = Math.max(0, hIndex - 1); input.value = history[hIndex] || ''; }
        else if (e.key === 'ArrowDown' && history.length) { e.preventDefault(); hIndex = Math.min(history.length, hIndex + 1); input.value = history[hIndex] || ''; }
    });
    if (hints) hints.addEventListener('click', function (e) {
        var b = e.target.closest ? e.target.closest('button[data-cmd]') : null;
        if (b) run(b.getAttribute('data-cmd'));
    });

    line('Welcome to Abhishek\'s portfolio terminal.', 'm');
    line('Type "help" to see the commands, or tap one below.', 'm');
})();
