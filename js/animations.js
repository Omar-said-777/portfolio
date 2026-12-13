/**
 * Animations & Interactions Module
 * - IntersectionObserver scroll reveals
 * - Lightweight ambient particle background
 * - Desktop-only subtle magnetic buttons & project card tilt
 * - Respects prefers-reduced-motion and disables pointer effects on touch devices
 */
(function (window, document) {
    'use strict';

    function prefersReducedMotion() {
        return Boolean(
            window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches
        );
    }

    function isFinePointer() {
        return Boolean(
            window.matchMedia && window.matchMedia('(hover: hover) and (pointer: fine)').matches
        );
    }

    function initScrollReveals() {
        var revealItems = Array.prototype.slice.call(document.querySelectorAll('.reveal-item'));
        if (revealItems.length === 0) return;

        if (prefersReducedMotion() || !('IntersectionObserver' in window)) {
            revealItems.forEach(function (el) {
                el.classList.add('is-visible');
            });
            return;
        }

        var observer = new IntersectionObserver(
            function (entries, obs) {
                entries.forEach(function (entry) {
                    if (!entry.isIntersecting) return;
                    var delay = parseInt(entry.target.getAttribute('data-delay') || '0', 10);
                    if (delay > 0) {
                        entry.target.style.transitionDelay = delay + 'ms';
                    }
                    entry.target.classList.add('is-visible');
                    obs.unobserve(entry.target);
                });
            },
            {
                threshold: 0.12,
                rootMargin: '0px 0px -40px 0px'
            }
        );

        revealItems.forEach(function (el) {
            observer.observe(el);
        });
    }

    function initAmbientParticles() {
        var canvas = document.getElementById('ambient-canvas');
        if (!canvas || prefersReducedMotion()) return;

        var ctx = canvas.getContext('2d');
        if (!ctx) return;

        var particles = [];
        var animFrameId = null;
        var width = 0;
        var height = 0;

        function getParticleColor() {
            var isLight = document.documentElement.getAttribute('data-theme') === 'light';
            return isLight ? 'rgba(1, 7, 54, ' : 'rgba(235, 226, 204, ';
        }

        function resizeCanvas() {
            var dpr = Math.min(window.devicePixelRatio || 1, 2);
            width = window.innerWidth;
            height = window.innerHeight;
            canvas.width = width * dpr;
            canvas.height = height * dpr;
            ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

            var targetCount = width < 768 ? 12 : 24;
            particles = [];
            for (var i = 0; i < targetCount; i++) {
                particles.push({
                    x: Math.random() * width,
                    y: Math.random() * height,
                    r: 1 + Math.random() * 1.6,
                    vx: (Math.random() - 0.5) * 0.22,
                    vy: (Math.random() - 0.5) * 0.22,
                    alpha: 0.14 + Math.random() * 0.24
                });
            }
        }

        function drawFrame() {
            ctx.clearRect(0, 0, width, height);
            var baseColor = getParticleColor();

            for (var i = 0; i < particles.length; i++) {
                var p = particles[i];
                p.x += p.vx;
                p.y += p.vy;

                if (p.x < -10) p.x = width + 10;
                if (p.x > width + 10) p.x = -10;
                if (p.y < -10) p.y = height + 10;
                if (p.y > height + 10) p.y = -10;

                ctx.beginPath();
                ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
                ctx.fillStyle = baseColor + p.alpha + ')';
                ctx.fill();
            }

            animFrameId = window.requestAnimationFrame(drawFrame);
        }

        function start() {
            if (animFrameId === null && !document.hidden && !prefersReducedMotion()) {
                animFrameId = window.requestAnimationFrame(drawFrame);
            }
        }

        function stop() {
            if (animFrameId !== null) {
                window.cancelAnimationFrame(animFrameId);
                animFrameId = null;
            }
        }

        resizeCanvas();
        start();

        var resizeTimeout = null;
        window.addEventListener('resize', function () {
            window.clearTimeout(resizeTimeout);
            resizeTimeout = window.setTimeout(resizeCanvas, 200);
        });

        document.addEventListener('visibilitychange', function () {
            if (document.hidden) {
                stop();
            } else {
                start();
            }
        });
    }

    function initDesktopPointerEffects() {
        if (prefersReducedMotion() || !isFinePointer()) return;

        // Subtle magnetic interaction on primary hero CTA
        document.querySelectorAll('.magnetic-btn').forEach(function (btn) {
            btn.addEventListener('mousemove', function (e) {
                var rect = btn.getBoundingClientRect();
                var offsetX = (e.clientX - rect.left - rect.width / 2) * 0.14;
                var offsetY = (e.clientY - rect.top - rect.height / 2) * 0.18;
                btn.style.transform = 'translate3d(' + offsetX.toFixed(1) + 'px, ' + offsetY.toFixed(1) + 'px, 0)';
            });

            btn.addEventListener('mouseleave', function () {
                btn.style.transform = '';
            });
        });

        // Gentle subtle tilt on project cards (no interference with clicks or text selection)
        document.querySelectorAll('.tilt-card').forEach(function (card) {
            card.addEventListener('mousemove', function (e) {
                var rect = card.getBoundingClientRect();
                var x = (e.clientX - rect.left) / rect.width - 0.5;
                var y = (e.clientY - rect.top) / rect.height - 0.5;
                var rotateX = (-y * 3.5).toFixed(2);
                var rotateY = (x * 3.5).toFixed(2);
                card.style.transform =
                    'perspective(900px) rotateX(' + rotateX + 'deg) rotateY(' + rotateY + 'deg) translateY(-4px)';
            });

            card.addEventListener('mouseleave', function () {
                card.style.transform = '';
            });
        });
    }

    function initAnimations() {
        initScrollReveals();
        initAmbientParticles();
        initDesktopPointerEffects();
    }

    window.PortfolioAnimations = {
        init: initAnimations
    };
})(window, document);
