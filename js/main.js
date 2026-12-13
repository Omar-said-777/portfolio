/**
 * Main Application Entry Point
 */
(function (window, document) {
    'use strict';

    function bootstrap() {
        if (window.PortfolioI18n) {
            window.PortfolioI18n.init();
        }
        if (window.PortfolioTheme) {
            window.PortfolioTheme.init();
        }
        if (window.PortfolioNavigation) {
            window.PortfolioNavigation.init();
        }
        if (window.PortfolioAnimations) {
            window.PortfolioAnimations.init();
        }
        if (window.PortfolioTestimonials) {
            window.PortfolioTestimonials.init();
        }
        if (window.PortfolioContact) {
            window.PortfolioContact.init();
        }
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', bootstrap);
    } else {
        bootstrap();
    }
})(window, document);
