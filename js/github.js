/* Live GitHub repositories. The page already contains a static fallback list,
   so if the API is unreachable (offline, rate limited) nothing breaks. */
(function () {
    'use strict';
    var USER = 'abhi-cyberhub';
    var grid = document.getElementById('repoGrid');
    var status = document.getElementById('repoStatus');
    if (!grid || !window.fetch) return;

    var CACHE_KEY = 'gh-repos-v1';
    var SVG = 'http://www.w3.org/2000/svg';
    // Used only when a repository has no description on GitHub (wording taken from the repos themselves)
    var FALLBACK_DESC = {
        'Network-security-Project': 'Secure network topology using three virtual machines in a simulated enterprise environment.',
        'My-Portfolio': 'This portfolio website, built with plain HTML, CSS and JavaScript.'
    };

    function icon(id) {
        var s = document.createElementNS(SVG, 'svg'); s.setAttribute('class', 'icon'); s.setAttribute('aria-hidden', 'true');
        var u = document.createElementNS(SVG, 'use'); u.setAttribute('href', '#' + id); s.appendChild(u); return s;
    }
    function el(tag, cls, text) { var n = document.createElement(tag); if (cls) n.className = cls; if (text) n.textContent = text; return n; }

    function render(repos) {
        var list = repos.filter(function (r) { return !r.fork && !r.archived; })
            .sort(function (a, b) { return new Date(b.pushed_at) - new Date(a.pushed_at); }).slice(0, 6);
        if (!list.length) return false;
        grid.textContent = '';
        list.forEach(function (r) {
            var a = el('a', 'repo glass'); a.href = r.html_url; a.target = '_blank'; a.rel = 'noopener noreferrer';
            var name = el('span', 'repo-name'); name.appendChild(icon('i-branch')); name.appendChild(document.createTextNode(r.name));
            var desc = el('span', 'repo-desc', r.description || FALLBACK_DESC[r.name] || 'No description yet.');
            var meta = el('span', 'repo-meta');
            if (r.language) meta.appendChild(el('span', '', r.language));
            if (r.stargazers_count) meta.appendChild(el('span', '', '★ ' + r.stargazers_count));
            meta.appendChild(el('span', '', 'Updated ' + new Date(r.pushed_at).toLocaleDateString(undefined, { month: 'short', year: 'numeric' })));
            var sr = el('span', 'sr-only', ' (opens in a new tab)');
            a.appendChild(name); a.appendChild(desc); a.appendChild(meta); a.appendChild(sr);
            grid.appendChild(a);
        });
        if (status) status.textContent = 'Live from GitHub: my most recently updated public repositories.';
        return true;
    }

    var cached = null;
    try { cached = JSON.parse(sessionStorage.getItem(CACHE_KEY)); } catch (e) { cached = null; }
    if (cached && cached.length && render(cached)) return;

    var ctl = window.AbortController ? new AbortController() : null;
    var timer = setTimeout(function () { if (ctl) ctl.abort(); }, 6000);
    fetch('https://api.github.com/users/' + USER + '/repos?per_page=100&sort=updated', { headers: { Accept: 'application/vnd.github+json' }, signal: ctl ? ctl.signal : undefined })
        .then(function (res) { if (!res.ok) throw new Error('GitHub API ' + res.status); return res.json(); })
        .then(function (data) {
            if (!Array.isArray(data)) throw new Error('Unexpected response');
            var slim = data.map(function (r) { return { name: r.name, html_url: r.html_url, description: r.description, language: r.language, stargazers_count: r.stargazers_count, pushed_at: r.pushed_at, fork: r.fork, archived: r.archived }; });
            try { sessionStorage.setItem(CACHE_KEY, JSON.stringify(slim)); } catch (e) { /* ignore */ }
            render(slim);
        })
        .catch(function () { /* keep the static fallback already in the page */ })
        .then(function () { clearTimeout(timer); });
})();
