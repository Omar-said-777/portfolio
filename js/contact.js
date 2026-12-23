/**
 * Contact Form Module
 * Validates user input and submits securely via Supabase Edge Function (submit-contact).
 */
(function (window, document) {
    'use strict';

    var COOLDOWN_KEY = 'portfolio-contact-last-submit';
    var COOLDOWN_MS = 60 * 1000;
    var EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

    function t(key) {
        return window.PortfolioI18n ? window.PortfolioI18n.t(key) : key;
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
        var statusEl = document.getElementById('contact-form-status');
        if (!statusEl) return;
        statusEl.className = 'form-status ' + type;
        statusEl.textContent = message;
        statusEl.hidden = false;
    }

    function clearFormStatus() {
        var statusEl = document.getElementById('contact-form-status');
        if (!statusEl) return;
        statusEl.hidden = true;
        statusEl.textContent = '';
    }

    function setSubmitting(isSubmitting) {
        var submitBtn = document.getElementById('contact-submit');
        if (!submitBtn) return;
        submitBtn.disabled = isSubmitting;
        var label = submitBtn.querySelector('.btn-label');
        var spinner = submitBtn.querySelector('.btn-spinner');
        if (label) {
            label.textContent = isSubmitting ? t('contact.submitting') : t('contact.submit');
        }
        if (spinner) {
            spinner.hidden = !isSubmitting;
        }
    }

    function initContact() {
        var form = document.getElementById('contact-form');
        if (!form) return;

        document.querySelectorAll('.pricing-cta[data-package]').forEach(function (button) {
            button.addEventListener('click', function () {
                var subjectInput = document.getElementById('contact-subject');
                var contactSection = document.getElementById('contact');
                if (!subjectInput || !contactSection) return;

                subjectInput.value = button.getAttribute('data-package');
                setFieldError('contact-subject', 'contact-subject-error', '');
                if (window.location.hash === '#contact') {
                    contactSection.scrollIntoView({ behavior: 'smooth' });
                } else {
                    window.location.hash = 'contact';
                }
            });
        });

        form.addEventListener('submit', function (event) {
            event.preventDefault();
            clearFormStatus();

            var nameInput = document.getElementById('contact-name');
            var emailInput = document.getElementById('contact-email');
            var subjectInput = document.getElementById('contact-subject');
            var messageInput = document.getElementById('contact-message');
            var honeypotInput = document.getElementById('contact-company');

            var name = nameInput ? nameInput.value.trim() : '';
            var email = emailInput ? emailInput.value.trim() : '';
            var subject = subjectInput ? subjectInput.value.trim() : '';
            var message = messageInput ? messageInput.value.trim() : '';
            var company = honeypotInput ? honeypotInput.value.trim() : '';

            var hasError = false;
            if (name.length < 2) {
                setFieldError('contact-name', 'contact-name-error', t('validation.nameRequired'));
                hasError = true;
            } else {
                setFieldError('contact-name', 'contact-name-error', '');
            }

            if (!EMAIL_REGEX.test(email)) {
                setFieldError('contact-email', 'contact-email-error', t('validation.emailRequired'));
                hasError = true;
            } else {
                setFieldError('contact-email', 'contact-email-error', '');
            }

            if (subject.length < 3) {
                setFieldError('contact-subject', 'contact-subject-error', t('validation.subjectRequired'));
                hasError = true;
            } else {
                setFieldError('contact-subject', 'contact-subject-error', '');
            }

            if (message.length < 10) {
                setFieldError('contact-message', 'contact-message-error', t('validation.messageShort'));
                hasError = true;
            } else {
                setFieldError('contact-message', 'contact-message-error', '');
            }

            if (hasError) return;

            try {
                var lastSubmit = parseInt(localStorage.getItem(COOLDOWN_KEY) || '0', 10);
                if (Date.now() - lastSubmit < COOLDOWN_MS) {
                    setFormStatus('error', t('contact.submitRateLimit'));
                    return;
                }
            } catch (e) {
                // Ignore storage errors
            }

            var config = window.PortfolioConfig;
            if (!config || !config.isSupabaseConfigured()) {
                setFormStatus('error', t('contact.submitNotConfigured'));
                return;
            }

            setSubmitting(true);

            var endpoint = config.getFunctionUrl('submit-contact');

            fetch(endpoint, {
                method: 'POST',
                headers: config.getAuthHeaders(true),
                body: JSON.stringify({
                    name: name,
                    email: email,
                    subject: subject,
                    message: message,
                    company: company
                })
            })
                .then(function (res) {
                    return config.parseResponseSafely(res);
                })
                .then(function (result) {
                    if (!result.ok || !result.data || result.data.success !== true) {
                        if (result.status === 429) {
                            setFormStatus('error', t('contact.submitRateLimit'));
                        } else {
                            setFormStatus('error', (result.data && result.data.error) || t('contact.submitError'));
                        }
                        return;
                    }

                    try {
                        localStorage.setItem(COOLDOWN_KEY, String(Date.now()));
                    } catch (e) {
                        // Ignore
                    }
                    form.reset();
                    setFormStatus('success', t('contact.submitSuccess'));
                })
                .catch(function (err) {
                    console.error('Contact submission error:', err);
                    setFormStatus('error', t('contact.submitError'));
                })
                .finally(function () {
                    setSubmitting(false);
                });
        });
    }

    window.PortfolioContact = {
        init: initContact
    };
})(window, document);
