/**
 * Homepage project limit and shared project-list page loader
 */
(function (window, document) {
    'use strict';

    var HOMEPAGE_PROJECT_LIMIT = 6;

    function getProjectCards(grid) {
        return Array.prototype.filter.call(grid.children, function (child) {
            return child.classList.contains('project-card');
        });
    }

    function limitHomepageProjects() {
        var grid = document.querySelector('#projects .projects-grid');
        if (!grid) return;

        var cards = getProjectCards(grid);
        cards.forEach(function (card, index) {
            card.hidden = index >= HOMEPAGE_PROJECT_LIMIT;
        });

        var viewAllContainer = document.getElementById('view-all-projects-container');
        if (viewAllContainer) {
            viewAllContainer.hidden = cards.length <= HOMEPAGE_PROJECT_LIMIT;
        }
    }

    function showLoadError() {
        var errorMessage = document.getElementById('project-load-error');
        if (!errorMessage) return;

        errorMessage.hidden = false;
        if (window.PortfolioI18n) {
            window.PortfolioI18n.setLanguage(window.PortfolioI18n.getCurrentLang(), false);
        }
    }

    function loadAllProjects(grid) {
        window.fetch('index.html')
            .then(function (response) {
                if (!response.ok) {
                    throw new Error('Project source request failed with status ' + response.status);
                }
                return response.text();
            })
            .then(function (markup) {
                var sourceDocument = new DOMParser().parseFromString(markup, 'text/html');
                var sourceGrid = sourceDocument.querySelector('#projects .projects-grid');
                if (!sourceGrid) {
                    throw new Error('The project source grid was not found in index.html.');
                }

                var cards = getProjectCards(sourceGrid);
                if (cards.length === 0) {
                    throw new Error('No project cards were found in index.html.');
                }

                var projectCards = document.createDocumentFragment();
                cards.forEach(function (card) {
                    projectCards.appendChild(document.importNode(card, true));
                });
                grid.appendChild(projectCards);
                grid.setAttribute('aria-busy', 'false');

                if (window.PortfolioI18n) {
                    window.PortfolioI18n.setLanguage(window.PortfolioI18n.getCurrentLang(), false);
                }
                if (window.PortfolioAnimations) {
                    window.PortfolioAnimations.init();
                }
            })
            .catch(function (error) {
                console.error('Unable to load the project list.', error);
                grid.setAttribute('aria-busy', 'false');
                showLoadError();
            });
    }

    function initializeProjects() {
        var allProjectsGrid = document.getElementById('all-projects-grid');
        if (allProjectsGrid) {
            loadAllProjects(allProjectsGrid);
            return;
        }

        limitHomepageProjects();
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', initializeProjects);
    } else {
        initializeProjects();
    }
})(window, document);
