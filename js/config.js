/**
 * Public Frontend Configuration
 * ---------------------------------------------------------------------------
 * IMPORTANT SECURITY NOTE:
 * Only put your public Supabase Project URL and public Publishable Key
 * (sb_publishable_...) or legacy public Anon Key (eyJ...) here.
 * NEVER place SUPABASE_SERVICE_ROLE_KEY, sb_secret_*, or RESEND_API_KEY
 * in frontend code. Private secrets belong strictly in Supabase Edge Function secrets.
 */
(function (window) {
    'use strict';

    function decodeJwtRole(token) {
        try {
            var parts = token.split('.');
            if (parts.length !== 3) return '';
            var payload = parts[1].replace(/-/g, '+').replace(/_/g, '/');
            var json = JSON.parse(window.atob(payload));
            return (json && json.role) || '';
        } catch (e) {
            return '';
        }
    }

    window.PortfolioConfig = {
        // Supabase Dashboard -> Project Settings -> Data API -> Project URL
        supabaseUrl: 'https://zfpbhqcxemzmwqpkkhgu.supabase.co',
        // Supabase Dashboard -> Project Settings -> API Keys -> Publishable key (sb_publishable_...) or legacy anon key
        supabaseAnonKey: 'sb_publishable_dIUoAnw2iiVhQhRXXOp4Hw_qU1I1tFs',

        hasForbiddenSecretKey: function () {
            var key = String(this.supabaseAnonKey || '').trim();
            if (!key) return false;
            if (key.indexOf('sb_secret_') === 0) return true;
            return decodeJwtRole(key) === 'service_role';
        },

        isSupabaseConfigured: function () {
            var url = String(this.supabaseUrl || '').trim();
            var key = String(this.supabaseAnonKey || '').trim();
            if (!url || !key) return false;
            if (url.indexOf('https://') !== 0) return false;
            if (url.indexOf('your-project-ref') !== -1 || key.indexOf('YOUR_') !== -1) return false;

            if (this.hasForbiddenSecretKey()) {
                console.error(
                    '[Security] Secret / service_role key detected in js/config.js. Replace it with your public Publishable or Anon key.'
                );
                return false;
            }

            return true;
        },

        getBaseUrl: function () {
            return String(this.supabaseUrl || '').trim().replace(/\/+$/, '');
        },

        getRestUrl: function (path) {
            return this.getBaseUrl() + '/rest/v1/' + String(path || '').replace(/^\/+/, '');
        },

        getFunctionUrl: function (name) {
            return this.getBaseUrl() + '/functions/v1/' + String(name || '').replace(/^\/+/, '');
        },

        getAuthHeaders: function (includeJsonContentType) {
            var key = String(this.supabaseAnonKey || '').trim();
            var headers = {
                apikey: key,
                Accept: 'application/json'
            };

            if (includeJsonContentType) {
                headers['Content-Type'] = 'application/json';
            }

            // Legacy anon keys are 3-part JWTs and require Authorization: Bearer.
            // New sb_publishable_* keys are not JWTs and must ONLY be sent in apikey
            // (sending them in Bearer causes PostgREST PGRST301 JWT errors).
            if (key.split('.').length === 3) {
                headers.Authorization = 'Bearer ' + key;
            }

            return headers;
        },

        parseResponseSafely: function (res) {
            return res.text().then(function (raw) {
                var data = null;
                if (raw) {
                    try {
                        data = JSON.parse(raw);
                    } catch (e) {
                        data = { error: raw.slice(0, 200) };
                    }
                }
                return { ok: res.ok, status: res.status, data: data };
            });
        }
    };
})(window);
