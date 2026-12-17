# OjaDesk

OjaDesk is a Next.js App Router application using TypeScript, Tailwind CSS, Framer Motion and Supabase.

## Local development

1. Install dependencies with `npm install`.
2. Create `.env.local` with:

   ```env
   NEXT_PUBLIC_SUPABASE_URL=https://YOUR_PROJECT_REF.supabase.co
   NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=sb_publishable_...
   ```

3. Run `npm run dev` and open http://localhost:3000.
4. Run `npm run typecheck` and `npm run build` before deployment.

## Launch release scope

- Supabase Auth sign-up, email verification, sign-in, password recovery and sign-out.
- Required business onboarding; a user without a business profile is redirected to onboarding.
- Business profile and initial website settings saved to `public.businesses`.
- Product and service CRUD saved to `public.products`.
- Customer CRUD and profile notes/follow-ups saved to `public.customers`.
- Dashboard overview shows the signed-in business's product and customer records, not demo metrics.
- Single launch subscription: OjaDesk at ₦3,000/month. The database plan constraint is restricted to `starter` for this release.

## Not included in this release

Social inbox, connected social channels, chat and message persistence are intentionally disabled and reserved for a later release. Paystack subscription collection, live website hosting/subdomains and real website traffic analytics are also not enabled yet. The UI must not represent these as active services.

## Security

All browser database calls use the Supabase publishable key with the signed-in user's access token. Row Level Security policies scope businesses to `owner_id = auth.uid()` and scope products/customers through the owning business. Never add a Supabase service-role key to browser environment variables.
