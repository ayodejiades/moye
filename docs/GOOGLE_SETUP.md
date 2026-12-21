# Turning on Google sign in for grown ups

It is off. Nothing in Moye needs it. It has never been run against the real Google or Supabase services, only against the stand in used by `tests/adult-google.test.mjs`. Turn it on for named adult testers first.

1. Create a Supabase project on the free plan. Do not add a payment card.
2. In Google Cloud, create an OAuth client of type Web application. Under authorised JavaScript origins add your site and `http://localhost:3000`. Under authorised redirect URIs add the callback Supabase shows you, `https://YOUR-PROJECT.supabase.co/auth/v1/callback`.
3. In Supabase, open Authentication, Providers, Google. Paste the client id and the secret there. The secret goes nowhere else.
4. In Supabase, open Authentication, URL configuration. Set the site URL. Add `https://YOUR-SITE/account-return` and `http://localhost:3000/account-return` to the redirect list. Do not use a wildcard.
5. Copy `.env.example` to `.env.local` and fill in the three `NEXT_PUBLIC_` lines. The key must start with `sb_publishable_`. If any value is missing or wrong, sign in stays off.
6. Run `pnpm dev`, open `/signin`, open For grown ups and try it.
7. Before anyone outside your team uses it: replace the text button with Google's own button image, finish Google's consent screen checks, and have the privacy page read by someone who knows children's data rules.

Signing in shows "No learner is linked to this account". Linking a child to an adult is not built.
