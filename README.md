# 🫙 Money Jars

**Budgeting for couples who hate budgeting.**

Simple envelope budgeting with beautiful shared jars. Drop money into jars, spend from jars, share with your partner. No spreadsheets, no rules.

![Money Jars](https://via.placeholder.com/800x400?text=Money+Jars+Screenshot)

## Features

- 🫙 **Visual Jars** — Create colorful jars for rent, groceries, date night, savings
- 👫 **Shared Jars** — Budget together with real-time sync
- 🎯 **Goals** — Set targets and celebrate when you hit them
- 📱 **Mobile-First** — Designed for your phone, works on desktop
- 💳 **Simple Pricing** — Free tier (3 jars) or Pro ($4.99/mo)

## Tech Stack

- **Frontend:** Next.js 14, TypeScript, Tailwind CSS, Framer Motion
- **Backend:** Supabase (Auth, Database, Realtime)
- **Payments:** Stripe
- **Hosting:** Vercel

## Getting Started

### 1. Clone & Install

```bash
git clone https://github.com/yourusername/moneyjars.git
cd moneyjars
npm install
```

### 2. Set Up Supabase

1. Create a project at [supabase.com](https://supabase.com)
2. Go to SQL Editor and run `supabase-schema.sql`
3. Copy your credentials from Settings > API

### 3. Set Up Stripe

1. Create account at [stripe.com](https://stripe.com)
2. Create a product with $4.99/month price
3. Copy the price ID and API keys

### 4. Configure Environment

```bash
cp .env.example .env.local
```

Fill in your credentials:

```env
NEXT_PUBLIC_SUPABASE_URL=https://xxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJ...
SUPABASE_SERVICE_ROLE_KEY=eyJ...

STRIPE_SECRET_KEY=sk_test_xxx
STRIPE_WEBHOOK_SECRET=whsec_xxx
NEXT_PUBLIC_STRIPE_PRICE_ID=price_xxx
```

### 5. Run Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

## Deployment

### Vercel (Recommended)

1. Push to GitHub
2. Import to Vercel
3. Add environment variables
4. Deploy!

### Stripe Webhook

After deploying, set up the Stripe webhook:

1. Go to Stripe Dashboard > Webhooks
2. Add endpoint: `https://your-domain.vercel.app/api/stripe/webhook`
3. Select events:
   - `checkout.session.completed`
   - `customer.subscription.updated`
   - `customer.subscription.deleted`
4. Copy webhook secret to `STRIPE_WEBHOOK_SECRET`

## Project Structure

```
moneyjars/
├── src/
│   ├── app/
│   │   ├── (auth)/          # Login, Signup
│   │   ├── api/             # API routes
│   │   ├── dashboard/       # Main app
│   │   ├── demo/            # Demo page
│   │   ├── invite/          # Jar invites
│   │   └── jar/             # Jar detail
│   ├── components/          # Reusable components
│   └── lib/                 # Utilities
├── supabase-schema.sql      # Database schema
└── SPEC.md                  # Product spec
```

## Pricing

| Feature | Free | Pro ($4.99/mo) |
|---------|------|----------------|
| Jars | 3 | Unlimited |
| Transactions | ∞ | ∞ |
| Goals | ✓ | ✓ |
| Shared Jars | — | ✓ |
| Partner Invites | — | ✓ |
| Analytics | — | ✓ |

## License

MIT

---

Built with ❤️ for couples who want to budget together without the stress.
