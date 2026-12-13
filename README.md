# Omar Said — Front-End Developer Portfolio

A modern, minimal, bilingual (**EN / AR** with full **RTL/LTR** support) personal portfolio website built with **HTML5**, **CSS3**, and **Vanilla JavaScript**, featuring **Dark Mode (`#010736`)** and **Light Mode (`#EBE2CC` / `#CFC6B1` / `#B7B09E`)**, dynamic Supabase-backed **Testimonials** with secure email-based moderation, and a functional **Contact** backend.

---

## Project Architecture

```text
portfolio/
├── index.html
├── moderate-testimonial.html
├── .env.example
├── README.md
├── css/
│   ├── style.css
│   ├── animations.css
│   └── responsive.css
├── js/
│   ├── config.js
│   ├── i18n.js
│   ├── theme.js
│   ├── navigation.js
│   ├── animations.js
│   ├── testimonials.js
│   ├── contact.js
│   ├── moderate.js
│   └── main.js
├── assets/
│   ├── images/
│   └── icons/
└── supabase/
    ├── config.toml
    ├── migrations/
    │   └── 001_init_testimonials_and_contact.sql
    └── functions/
        ├── _shared/
        │   ├── cors.ts
        │   ├── email.ts
        │   └── security.ts
        ├── submit-testimonial/
        │   └── index.ts
        ├── moderate-testimonial/
        │   └── index.ts
        └── submit-contact/
            └── index.ts
```

---

## Manual Configuration Required Before Going Live

The frontend UI, theme switching, bilingual EN/AR support, animations, and project links work out of the box. To enable live database persistence and email delivery for **Testimonials** and **Contact**, complete the steps below using your own accounts.

### 1. Create & Configure Supabase

1. Sign in to [Supabase](https://supabase.com/) and create a new project.
2. Open the **SQL Editor** in your Supabase dashboard and run the migration script in:
   - `supabase/migrations/001_init_testimonials_and_contact.sql`
   This creates:
   - `public.testimonials` (private table with RLS enabled; `anon` has zero direct access)
   - `public.public_approved_testimonials` (public view exposing only `id`, `client_name`, `message`, `created_at` where `status = 'approved'`)
   - `public.testimonial_moderation_tokens` (single-use, expiring hashed tokens, server-only)
   - `public.contact_messages` (server-only contact submissions)

### 2. Configure Email Delivery (Resend)

1. Create a free account at [Resend](https://resend.com/) and generate an API key.
2. For production sending to `os631496@gmail.com` or custom sender addresses, verify your domain in Resend (or use `onboarding@resend.dev` for initial testing to your Resend-verified account email).

### 3. Set Supabase Edge Function Secrets

Copy `.env.example` as a reference and set the secrets on your Supabase project using the [Supabase CLI](https://supabase.com/docs/guides/cli):

```bash
supabase login
supabase link --project-ref YOUR_PROJECT_REF

supabase secrets set \
  SITE_URL=https://omar-said-portfolio.vercel.app \
  OWNER_EMAIL=os631496@gmail.com \
  RESEND_API_KEY=re_your_actual_resend_api_key \
  EMAIL_FROM="Omar Said Portfolio <onboarding@resend.dev>" \
  TOKEN_PEPPER="replace-with-random-64-char-hex-string"
```

> **Security Note:** Never commit `.env` files or place `SUPABASE_SERVICE_ROLE_KEY`, `RESEND_API_KEY`, or `TOKEN_PEPPER` inside any frontend file.

### 4. Deploy the Supabase Edge Functions

Deploy all three functions with JWT verification disabled (they are public endpoints protected by input validation, honeypots, IP-hash rate limiting, and single-use cryptographic tokens):

```bash
supabase functions deploy submit-testimonial --no-verify-jwt
supabase functions deploy moderate-testimonial --no-verify-jwt
supabase functions deploy submit-contact --no-verify-jwt
```

### 5. Connect the Frontend (`js/config.js`)

Open `js/config.js` and add your **public** Supabase Project URL and **public** Publishable Key (`sb_publishable_...`) or legacy `anon` key (`eyJ...`):

- **Project URL**: Supabase Dashboard → **Project Settings** → **Data API** (or **API**) → **Project URL**
- **Publishable / Anon Key**: Supabase Dashboard → **Project Settings** → **API Keys** → copy the **Publishable key** (or legacy **anon / public** key)

```js
window.PortfolioConfig = {
    supabaseUrl: 'https://YOUR_PROJECT_REF.supabase.co',
    supabaseAnonKey: 'YOUR_PUBLISHABLE_OR_ANON_KEY',
    // ...
};
```

> **Security Note:** `js/config.js` automatically rejects `service_role` or `sb_secret_*` keys and handles header formatting for both `sb_publishable_*` keys and legacy JWT `anon` keys.

---

## Email Approval Workflow (How Testimonials Work)

1. A visitor submits their **Client Name**, **Email Address**, and **Message** in the **Testimonials** section.
2. `submit-testimonial` validates the payload, checks the honeypot and 15-minute IP-hash rate limit, inserts the row with `status = 'pending'`, and generates two unique 32-byte single-use tokens (`approve` and `reject`) stored as salted SHA-256 hashes with a 7-day expiration.
3. An email is sent to `os631496@gmail.com` containing the client details and two links:
   - **APPROVE TESTIMONIAL** → `moderate-testimonial.html?token=...&action=approve`
   - **REJECT TESTIMONIAL** → `moderate-testimonial.html?token=...&action=reject`
4. Clicking either link opens `moderate-testimonial.html`, which verifies the token via a `POST` request (`mode: "verify"`). **No database mutation occurs on `GET`.**
5. Once you click **Confirm Approval** or **Confirm Rejection**, a `POST` request (`mode: "confirm"`) atomically consumes both tokens for that testimonial and updates its status to `approved` or `rejected`.
6. Approved testimonials immediately appear on the website without redeploying.

---

## Local Preview & Deployment

### Local Preview

Serve the project directory with any static server:

```bash
npx serve .
```

### Deploy Frontend to Vercel

1. Push the repository to GitHub (`Omar-said-777`).
2. Import the repository in [Vercel](https://vercel.com/) as a static site (Framework Preset: **Other**, Build Command: none, Output Directory: `.`).
3. Ensure `SITE_URL` in your Supabase Edge Function secrets matches your live Vercel domain so email links and CORS headers align.
