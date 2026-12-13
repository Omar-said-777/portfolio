/**
 * Dynamic Testimonials Module
 * - Fetches ONLY approved testimonials from Supabase public view (never emails)
 * - Renders loading, empty, error, and dynamic testimonial states cleanly (XSS-safe)
 * - Validates and submits new testimonials to the submit-testimonial Edge Function
 */
(function (window, document) {
    'use strict';

    var COOLDOWN_KEY = 'portfolio-testimonial-last-submit';
    var COOLDOWN_MS = 60 * 1000;
    var EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

    var currentFeedState = {
        mode: 'loading', // 'loading' | 'empty' | 'error' | 'list'
        items: []
    };

    function t(key) {
        return window.PortfolioI18n ? window.PortfolioI18n.t(key) : key;
    }

    function renderFeed() {
        var container = document.getElementById('testimonials-list');
        if (!container) return;

        container.innerHTML = '';

        if (currentFeedState.mode === 'loading') {
            var loadingBox = document.createElement('div');
            loadingBox.className = 'state-box state-loading';
            var spinner = document.createElement('span');
            spinner.className = 'spinner';
            spinner.setAttribute('aria-hidden', 'true');
            var label = document.createElement('span');
            label.textContent = t('testimonials.loading');
            loadingBox.appendChild(spinner);
            loadingBox.appendChild(label);
            container.appendChild(loadingBox);
            return;
        }

        if (currentFeedState.mode === 'error') {
            var errorBox = document.createElement('div');
            errorBox.className = 'state-box';
            var errorMsg = document.createElement('p');
            errorMsg.textContent = t('testimonials.loadError');
            errorBox.appendChild(errorMsg);
            container.appendChild(errorBox);
            return;
        }

        if (currentFeedState.mode === 'empty' || currentFeedState.items.length === 0) {
            var emptyBox = document.createElement('div');
            emptyBox.className = 'state-box';
            var emptyTitle = document.createElement('p');
            emptyTitle.className = 'state-box-title';
            emptyTitle.textContent = t('testimonials.emptyTitle');
            var emptyDesc = document.createElement('p');
            emptyDesc.textContent = t('testimonials.emptyDesc');
            emptyBox.appendChild(emptyTitle);
            emptyBox.appendChild(emptyDesc);
            container.appendChild(emptyBox);
            return;
        }

        currentFeedState.items.forEach(function (item) {
            var card = document.createElement('article');
            card.className = 'testimonial-entry';

            var quoteMark = document.createElement('div');
            quoteMark.className = 'testimonial-quote-mark';
            quoteMark.setAttribute('aria-hidden', 'true');
            quoteMark.textContent = '“';

            var msg = document.createElement('blockquote');
            msg.className = 'testimonial-message';
            msg.textContent = item.message || '';

            var author = document.createElement('p');
            author.className = 'testimonial-author';
            author.textContent = item.client_name || '';

            card.appendChild(quoteMark);
            card.appendChild(msg);
            card.appendChild(author);
            container.appendChild(card);
        });
    }

    function loadApprovedTestimonials() {
        var config = window.PortfolioConfig;
        if (!config || !config.isSupabaseConfigured()) {
            currentFeedState.mode = 'empty';
            currentFeedState.items = [];
            renderFeed();
            return;
        }

        currentFeedState.mode = 'loading';
        renderFeed();

        var endpoint = config.getRestUrl(
            'public_approved_testimonials?select=id,client_name,message&order=created_at.desc'
        );

        fetch(endpoint, {
            method: 'GET',
            headers: config.getAuthHeaders(false)
        })
            .then(function (res) {
                return config.parseResponseSafely(res);
            })
            .then(function (result) {
                if (!result.ok) {
                    throw new Error(
                        'HTTP ' + result.status + (result.data && result.data.message ? ': ' + result.data.message : '')
                    );
                }
                var rows = result.data;
                if (!Array.isArray(rows) || rows.length === 0) {
                    currentFeedState.mode = 'empty';
                    currentFeedState.items = [];
                } else {
                    currentFeedState.mode = 'list';
                    currentFeedState.items = rows;
                }
                renderFeed();
            })
            .catch(function (err) {
                console.error('Failed to load testimonials:', err);
                currentFeedState.mode = 'error';
                currentFeedState.items = [];
                renderFeed();
            });
    }

    function setFieldError(inputId, errorId, message) {
        var input = document.getElementById(inputId);
        var errorEl = document.getElementById(errorId);
        if (input) {
            input.classList.toggle('invalid', Boolean(message));
        }
        if (errorEl) {
            errorEl.textContent = message || '';
        }
    }

    function setFormStatus(type, message) {
        var statusEl = document.getElementById('testimonial-form-status');
        if (!statusEl) return;
        statusEl.className = 'form-status ' + type;
        statusEl.textContent = message;
        statusEl.hidden = false;
    }

    function clearFormStatus() {
        var statusEl = document.getElementById('testimonial-form-status');
        if (!statusEl) return;
        statusEl.hidden = true;
        statusEl.textContent = '';
    }

    function setSubmitting(isSubmitting) {
        var submitBtn = document.getElementById('testimonial-submit');
        if (!submitBtn) return;
        submitBtn.disabled = isSubmitting;
        var label = submitBtn.querySelector('.btn-label');
        var spinner = submitBtn.querySelector('.btn-spinner');
        if (label) {
            label.textContent = isSubmitting ? t('testimonials.submitting') : t('testimonials.submit');
        }
        if (spinner) {
            spinner.hidden = !isSubmitting;
        }
    }

    function initTestimonialForm() {
        var form = document.getElementById('testimonial-form');
        if (!form) return;

        form.addEventListener('submit', function (event) {
            event.preventDefault();
            clearFormStatus();

            var nameInput = document.getElementById('testimonial-name');
            var emailInput = document.getElementById('testimonial-email');
            var messageInput = document.getElementById('testimonial-message');
            var honeypotInput = document.getElementById('testimonial-website');

            var clientName = nameInput ? nameInput.value.trim() : '';
            var clientEmail = emailInput ? emailInput.value.trim() : '';
            var message = messageInput ? messageInput.value.trim() : '';
            var website = honeypotInput ? honeypotInput.value.trim() : '';

            var hasError = false;
            if (clientName.length < 2) {
                setFieldError('testimonial-name', 'testimonial-name-error', t('validation.nameRequired'));
                hasError = true;
            } else {
                setFieldError('testimonial-name', 'testimonial-name-error', '');
            }

            if (!EMAIL_REGEX.test(clientEmail)) {
                setFieldError('testimonial-email', 'testimonial-email-error', t('validation.emailRequired'));
                hasError = true;
            } else {
                setFieldError('testimonial-email', 'testimonial-email-error', '');
            }

            if (message.length < 10) {
                setFieldError('testimonial-message', 'testimonial-message-error', t('validation.messageShort'));
                hasError = true;
            } else {
                setFieldError('testimonial-message', 'testimonial-message-error', '');
            }

            if (hasError) return;

            // Client-side rate limit check
            try {
                var lastSubmit = parseInt(localStorage.getItem(COOLDOWN_KEY) || '0', 10);
                if (Date.now() - lastSubmit < COOLDOWN_MS) {
                    setFormStatus('error', t('testimonials.submitRateLimit'));
                    return;
                }
            } catch (e) {
                // Ignore storage errors
            }

            var config = window.PortfolioConfig;
            if (!config || !config.isSupabaseConfigured()) {
                setFormStatus('error', t('testimonials.submitNotConfigured'));
                return;
            }

            setSubmitting(true);

            var endpoint = config.getFunctionUrl('submit-testimonial');

            fetch(endpoint, {
                method: 'POST',
                headers: config.getAuthHeaders(true),
                body: JSON.stringify({
                    client_name: clientName,
                    client_email: clientEmail,
                    message: message,
                    website: website
                })
            })
                .then(function (res) {
                    return config.parseResponseSafely(res);
                })
                .then(function (result) {
                    if (!result.ok || !result.data || result.data.success !== true) {
                        if (result.status === 429) {
                            setFormStatus('error', t('testimonials.submitRateLimit'));
                        } else {
                            var serverMessage =
                                (result.data && (result.data.error || result.data.message)) ||
                                ('HTTP ' + result.status);
                            console.error('Testimonial submission rejected:', result.status, serverMessage);
                            setFormStatus('error', (result.data && result.data.error) || t('testimonials.submitError'));
                        }
                        return;
                    }

                    try {
                        localStorage.setItem(COOLDOWN_KEY, String(Date.now()));
                    } catch (e) {
                        // Ignore
                    }
                    form.reset();
                    setFormStatus('success', t('testimonials.submitSuccess'));
                })
                .catch(function (err) {
                    console.error('Testimonial submission error:', err);
                    setFormStatus('error', t('testimonials.submitError'));
                })
                .finally(function () {
                    setSubmitting(false);
                });
        });
    }

    function initTestimonials() {
        loadApprovedTestimonials();
        initTestimonialForm();

        window.addEventListener('portfolio:languagechange', function () {
            renderFeed();
        });
    }

    window.PortfolioTestimonials = {
        init: initTestimonials,
        reload: loadApprovedTestimonials
    };
})(window, document);
