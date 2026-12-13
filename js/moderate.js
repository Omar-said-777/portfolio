/**
 * Testimonial Moderation Confirmation Logic (moderate-testimonial.html)
 * Never performs state mutations on GET. Always verifies via POST and requires
 * explicit user confirmation before executing approval or rejection.
 */
(function (window, document) {
    'use strict';

    function showResult(type, message) {
        var resultEl = document.getElementById('mod-result');
        if (!resultEl) return;
        resultEl.className = 'form-status ' + type;
        resultEl.textContent = message;
        resultEl.hidden = false;
    }

    function initModerationPage() {
        if (window.PortfolioTheme) {
            window.PortfolioTheme.init();
        }

        var params = new URLSearchParams(window.location.search);
        var token = (params.get('token') || '').trim();
        var action = (params.get('action') || '').trim().toLowerCase();

        var loadingEl = document.getElementById('mod-loading');
        var previewEl = document.getElementById('mod-preview');
        var titleEl = document.getElementById('mod-title');
        var subtitleEl = document.getElementById('mod-subtitle');
        var confirmBtn = document.getElementById('mod-confirm-btn');
        var confirmLabel = document.getElementById('mod-confirm-label');
        var doneActions = document.getElementById('mod-done-actions');

        if (!token || (action !== 'approve' && action !== 'reject')) {
            if (loadingEl) loadingEl.hidden = true;
            if (titleEl) titleEl.textContent = 'Invalid Moderation Link';
            if (subtitleEl) subtitleEl.textContent = 'The link is missing a valid token or action.';
            showResult('error', 'Please open the exact approval or rejection link from your notification email.');
            if (doneActions) doneActions.hidden = false;
            return;
        }

        var config = window.PortfolioConfig;
        if (!config || !config.isSupabaseConfigured()) {
            if (loadingEl) loadingEl.hidden = true;
            if (titleEl) titleEl.textContent = 'Backend Not Configured';
            if (subtitleEl) subtitleEl.textContent = 'Supabase configuration is missing in js/config.js.';
            showResult('error', 'Configure supabaseUrl and supabaseAnonKey in js/config.js to verify tokens.');
            return;
        }

        var endpoint = config.getFunctionUrl('moderate-testimonial');

        // Step 1: Verify token on server without mutating status
        fetch(endpoint, {
            method: 'POST',
            headers: config.getAuthHeaders(true),
            body: JSON.stringify({
                token: token,
                action: action,
                mode: 'verify'
            })
        })
            .then(function (res) {
                return config.parseResponseSafely(res);
            })
            .then(function (result) {
                if (loadingEl) loadingEl.hidden = true;

                if (!result.ok || !result.data || !result.data.testimonial) {
                    if (titleEl) titleEl.textContent = 'Link Expired or Already Used';
                    if (subtitleEl) subtitleEl.textContent = 'This single-use moderation token is no longer valid.';
                    showResult('error', (result.data && result.data.error) || 'Token verification failed.');
                    if (doneActions) doneActions.hidden = false;
                    return;
                }

                var item = result.data.testimonial;
                var isApprove = action === 'approve';

                if (titleEl) {
                    titleEl.textContent = isApprove ? 'Approve Testimonial?' : 'Reject Testimonial?';
                }
                if (subtitleEl) {
                    subtitleEl.textContent = isApprove
                        ? 'Confirm below to publish this testimonial publicly on your portfolio.'
                        : 'Confirm below to reject this testimonial and keep it hidden from the public site.';
                }

                document.getElementById('mod-client-name').textContent = item.client_name || '';
                document.getElementById('mod-client-email').textContent = item.client_email || '';
                document.getElementById('mod-created-at').textContent = item.created_at
                    ? new Date(item.created_at).toLocaleString()
                    : '';
                document.getElementById('mod-message').textContent = item.message || '';

                if (confirmLabel) {
                    confirmLabel.textContent = isApprove ? 'Confirm Approval' : 'Confirm Rejection';
                }
                if (previewEl) previewEl.hidden = false;

                if (confirmBtn) {
                    confirmBtn.addEventListener('click', function () {
                        confirmBtn.disabled = true;
                        var spinner = confirmBtn.querySelector('.btn-spinner');
                        if (spinner) spinner.hidden = false;

                        fetch(endpoint, {
                            method: 'POST',
                            headers: config.getAuthHeaders(true),
                            body: JSON.stringify({
                                token: token,
                                action: action,
                                mode: 'confirm'
                            })
                        })
                            .then(function (res) {
                                return config.parseResponseSafely(res);
                            })
                            .then(function (confirmResult) {
                                if (!confirmResult.ok) {
                                    confirmBtn.disabled = false;
                                    if (spinner) spinner.hidden = true;
                                    showResult(
                                        'error',
                                        (confirmResult.data && confirmResult.data.error) || 'Action could not be completed.'
                                    );
                                    return;
                                }

                                if (previewEl) previewEl.hidden = true;
                                if (titleEl) {
                                    titleEl.textContent = isApprove ? 'Testimonial Approved' : 'Testimonial Rejected';
                                }
                                if (subtitleEl) {
                                    subtitleEl.textContent = isApprove
                                        ? 'It is now live on your portfolio website.'
                                        : 'It has been marked as rejected and will remain hidden.';
                                }
                                showResult(
                                    'success',
                                    isApprove
                                        ? 'Status updated to approved. Visitors can now see this review.'
                                        : 'Status updated to rejected. This submission remains private.'
                                );
                                if (doneActions) doneActions.hidden = false;
                            })
                            .catch(function () {
                                confirmBtn.disabled = false;
                                if (spinner) spinner.hidden = true;
                                showResult('error', 'Network error while contacting the server.');
                            });
                    });
                }
            })
            .catch(function () {
                if (loadingEl) loadingEl.hidden = true;
                if (titleEl) titleEl.textContent = 'Verification Error';
                if (subtitleEl) subtitleEl.textContent = 'Could not reach the moderation server.';
                showResult('error', 'Network error while verifying token.');
            });
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', initModerationPage);
    } else {
        initModerationPage();
    }
})(window, document);
