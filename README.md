# SiteForensic UI clone

A Next.js App Router project in TypeScript that reproduces the public SiteForensic interface at [siteforensic.tech](https://siteforensic.tech/). It includes the home page, pricing, x402 documentation, PQC index, contact form, report workspace, and legal page layouts.

## Run locally

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). Check the production build with `npm run build`, types with `npm run typecheck`, and lint with `npm run lint`.

## Data and service boundaries

- `data/pqc-index.json` is the public CC0 PQC snapshot downloaded from the reference site on December 13, 2026. Its 116 entries drive the index table, filters, sorting, pagination, and downloads.
- The email-code tab sends the signup request through `/api/auth/email-code`, then submits the emailed six-digit code through `/api/auth/verify-code`. The server binds verification to the email from the send step, forwards Supabase's `type: "signup"` payload, and stores returned session tokens in HttpOnly cookies. A server-only publishable/anon key is configured in `.env.local`; use `.env.example` when setting up another environment. The password tab remains a placeholder.
- Website reports are visual previews. The original forensic scan and x402 payment gateway are not part of this project.
- The contact form validates locally and does not send messages. Privacy and terms pages use clearly labeled condensed placeholder text.

The UI is intended for local development and review; configure your own services before using it as a production product.
