/* Interactive network background: drifting nodes joined by faint lines,
   which gently react to the pointer. Pauses when the tab is hidden and is
   skipped entirely for visitors who prefer reduced motion. */
(function () {
    'use strict';
    var canvas = document.getElementById('bg-canvas');
    if (!canvas || !canvas.getContext) return;
    if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) { canvas.style.display = 'none'; return; }

    var ctx = canvas.getContext('2d');
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    var w = 0, h = 0, nodes = [], raf = 0, running = false;
    var pointer = { x: -9999, y: -9999 };
    var color = { dot: '34,211,238', line: '34,211,238', alpha: 0.5 };

    function readTheme() {
        var light = document.documentElement.getAttribute('data-theme') === 'light';
        color = light ? { dot: '14,116,144', line: '79,70,229', alpha: 0.28 } : { dot: '34,211,238', line: '129,140,248', alpha: 0.5 };
    }

    function resize() {
        w = window.innerWidth; h = window.innerHeight;
        canvas.width = Math.floor(w * dpr); canvas.height = Math.floor(h * dpr);
        canvas.style.width = w + 'px'; canvas.style.height = h + 'px';
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        var count = Math.max(24, Math.min(70, Math.round((w * h) / 24000)));
        nodes = [];
        for (var i = 0; i < count; i++) {
            nodes.push({ x: Math.random() * w, y: Math.random() * h, vx: (Math.random() - 0.5) * 0.28, vy: (Math.random() - 0.5) * 0.28, r: Math.random() * 1.4 + 0.8 });
        }
    }

    function frame() {
        ctx.clearRect(0, 0, w, h);
        var maxD = 140, i, j, a, b, dx, dy, d, p;
        for (i = 0; i < nodes.length; i++) {
            a = nodes[i];
            a.x += a.vx; a.y += a.vy;
            if (a.x < -10) a.x = w + 10; else if (a.x > w + 10) a.x = -10;
            if (a.y < -10) a.y = h + 10; else if (a.y > h + 10) a.y = -10;
            dx = a.x - pointer.x; dy = a.y - pointer.y; d = dx * dx + dy * dy;
            if (d < 14400 && d > 1) { p = (1 - Math.sqrt(d) / 120) * 0.6; a.x += (dx / Math.sqrt(d)) * p; a.y += (dy / Math.sqrt(d)) * p; }
            ctx.beginPath(); ctx.arc(a.x, a.y, a.r, 0, 6.2832);
            ctx.fillStyle = 'rgba(' + color.dot + ',' + color.alpha + ')'; ctx.fill();
            for (j = i + 1; j < nodes.length; j++) {
                b = nodes[j]; dx = a.x - b.x; dy = a.y - b.y; d = Math.sqrt(dx * dx + dy * dy);
                if (d < maxD) {
                    ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y);
                    ctx.strokeStyle = 'rgba(' + color.line + ',' + ((1 - d / maxD) * color.alpha * 0.55).toFixed(3) + ')';
                    ctx.lineWidth = 1; ctx.stroke();
                }
            }
        }
        raf = window.requestAnimationFrame(frame);
    }

    function start() { if (!running) { running = true; raf = window.requestAnimationFrame(frame); } }
    function stop() { running = false; window.cancelAnimationFrame(raf); }

    readTheme(); resize(); start();
    var t;
    window.addEventListener('resize', function () { clearTimeout(t); t = setTimeout(resize, 200); });
    window.addEventListener('mousemove', function (e) { pointer.x = e.clientX; pointer.y = e.clientY; }, { passive: true });
    window.addEventListener('mouseout', function () { pointer.x = pointer.y = -9999; });
    window.addEventListener('themechange', readTheme);
    document.addEventListener('visibilitychange', function () { if (document.hidden) stop(); else start(); });
})();
