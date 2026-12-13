/**
 * Theme Switcher Module
 * Dark Mode (#010736) is default. Light Mode (#EBE2CC / #CFC6B1 / #B7B09E).
 * Persists preference in localStorage under 'portfolio-theme'.
 */
(function (window, document) {
    'use strict';

    var STORAGE_KEY = 'portfolio-theme';

    function getTheme() {
        return document.documentElement.getAttribute('data-theme') === 'light' ? 'light' : 'dark';
    }

    function updateThemeAriaLabel(theme) {
        var toggleBtn = document.getElementById('theme-toggle');
        if (!toggleBtn) return;

        var i18n = window.PortfolioI18n;
        var key = theme === 'dark' ? 'a11y.toggleThemeLight' : 'a11y.toggleThemeDark';
        if (i18n && typeof i18n.t === 'function') {
            toggleBtn.setAttribute('aria-label', i18n.t(key));
        } else {
            toggleBtn.setAttribute(
                'aria-label',
                theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'
            );
        }
    }

    function applyTheme(theme, persist) {
        var normalized = theme === 'light' ? 'light' : 'dark';
        document.documentElement.setAttribute('data-theme', normalized);

        var metaTheme = document.getElementById('meta-theme-color');
        if (metaTheme) {
            metaTheme.setAttribute('content', normalized === 'light' ? '#EBE2CC' : '#010736');
        }

        updateThemeAriaLabel(normalized);

        if (persist !== false) {
            try {
                localStorage.setItem(STORAGE_KEY, normalized);
            } catch (e) {
                // Ignore storage errors
            }
        }

        window.dispatchEvent(
            new CustomEvent('portfolio:themechange', {
                detail: { theme: normalized }
            })
        );
    }

    function initTheme() {
        var initialTheme = 'dark';
        try {
            if (localStorage.getItem(STORAGE_KEY) === 'light') {
                initialTheme = 'light';
            }
        } catch (e) {
            initialTheme = 'dark';
        }

        applyTheme(initialTheme, false);

        var toggleBtn = document.getElementById('theme-toggle');
        if (toggleBtn) {
            toggleBtn.addEventListener('click', function () {
                var nextTheme = getTheme() === 'dark' ? 'light' : 'dark';
                applyTheme(nextTheme, true);
            });
        }

        window.addEventListener('portfolio:languagechange', function () {
            updateThemeAriaLabel(getTheme());
        });
    }

    window.PortfolioTheme = {
        init: initTheme,
        getTheme: getTheme,
        setTheme: applyTheme
    };
})(window, document);
