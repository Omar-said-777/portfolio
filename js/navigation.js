/**
 * Navigation, Active Section Highlighting, Mobile Drawer & Back-to-Top
 */
(function (window, document) {
    'use strict';

    function initNavigation() {
        var header = document.getElementById('site-header');
        var menuToggle = document.getElementById('menu-toggle');
        var menuClose = document.getElementById('menu-close');
        var drawer = document.getElementById('mobile-drawer');
        var backdrop = document.getElementById('mobile-drawer-backdrop');
        var backToTopBtn = document.getElementById('back-to-top-btn');
        var desktopLinks = Array.prototype.slice.call(document.querySelectorAll('.nav-link'));
        var mobileLinks = Array.prototype.slice.call(document.querySelectorAll('.mobile-nav-link'));
        var sections = Array.prototype.slice.call(document.querySelectorAll('main > section[id]'));
        var drawerTimer = null;

        function setActiveSection(sectionId) {
            desktopLinks.forEach(function (link) {
                link.classList.toggle('active', link.getAttribute('data-section') === sectionId);
            });
            mobileLinks.forEach(function (link) {
                link.classList.toggle('active', link.getAttribute('data-section') === sectionId);
            });
        }

        function handleScroll() {
            var y = window.scrollY || window.pageYOffset || 0;
            if (header) {
                header.classList.toggle('scrolled', y > 24);
            }
            if (backToTopBtn) {
                var shouldShow = y > 520;
                if (shouldShow) {
                    backToTopBtn.hidden = false;
                    window.requestAnimationFrame(function () {
                        backToTopBtn.classList.add('visible');
                    });
                } else {
                    backToTopBtn.classList.remove('visible');
                    backToTopBtn.hidden = true;
                }
            }
        }

        function openDrawer() {
            if (!drawer || !backdrop || !menuToggle) return;
            window.clearTimeout(drawerTimer);
            drawer.hidden = false;
            backdrop.hidden = false;
            drawer.setAttribute('aria-hidden', 'false');
            menuToggle.setAttribute('aria-expanded', 'true');
            document.body.style.overflow = 'hidden';

            window.requestAnimationFrame(function () {
                drawer.classList.add('open');
                backdrop.classList.add('open');
            });

            if (menuClose) {
                menuClose.focus();
            }
        }

        function closeDrawer(restoreFocus) {
            if (!drawer || !backdrop || !menuToggle) return;
            drawer.classList.remove('open');
            backdrop.classList.remove('open');
            drawer.setAttribute('aria-hidden', 'true');
            menuToggle.setAttribute('aria-expanded', 'false');
            document.body.style.overflow = '';

            drawerTimer = window.setTimeout(function () {
                drawer.hidden = true;
                backdrop.hidden = true;
            }, 340);

            if (restoreFocus) {
                menuToggle.focus();
            }
        }

        if (menuToggle) {
            menuToggle.addEventListener('click', openDrawer);
        }

        if (menuClose) {
            menuClose.addEventListener('click', function () {
                closeDrawer(true);
            });
        }

        if (backdrop) {
            backdrop.addEventListener('click', function () {
                closeDrawer(true);
            });
        }

        document.addEventListener('keydown', function (event) {
            if (event.key === 'Escape' && drawer && drawer.classList.contains('open')) {
                closeDrawer(true);
            }
        });

        // Close drawer when clicking any anchor inside it
        if (drawer) {
            drawer.querySelectorAll('a[href^="#"]').forEach(function (anchor) {
                anchor.addEventListener('click', function () {
                    closeDrawer(false);
                });
            });
        }

        // Back-to-top button
        if (backToTopBtn) {
            backToTopBtn.addEventListener('click', function () {
                window.scrollTo({ top: 0, behavior: 'smooth' });
            });
        }

        // Active-section tracking via IntersectionObserver
        if ('IntersectionObserver' in window && sections.length > 0) {
            var observer = new IntersectionObserver(
                function (entries) {
                    entries.forEach(function (entry) {
                        if (entry.isIntersecting) {
                            setActiveSection(entry.target.id);
                        }
                    });
                },
                {
                    rootMargin: '-35% 0px -50% 0px',
                    threshold: 0.01
                }
            );

            sections.forEach(function (section) {
                observer.observe(section);
            });
        }

        window.addEventListener('scroll', handleScroll, { passive: true });
        handleScroll();
    }

    window.PortfolioNavigation = {
        init: initNavigation
    };
})(window, document);
