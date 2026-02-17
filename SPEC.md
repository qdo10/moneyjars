# Money Jars - Product Spec

## Vision
"The budgeting app for couples who hate budgeting"

Simple envelope budgeting with beautiful shared jars. TikTok-ready aesthetic, zero learning curve.

## Target Customer
- Young couples (22-35) managing money together
- First-time budgeters who bounced off YNAB
- Gen Z / millennials who want visual, emotional apps
- People who respond to TikTok ads

## Pricing
- **Free:** 3 jars, single user
- **Pro:** $4.99/mo - unlimited jars, shared jars, goals, analytics

## Core Concept
Instead of complex categories and rules, you have **Jars** (digital envelopes).
- Put money in jars
- Spend from jars
- Watch progress visually
- Share jars with partner

---

## MVP Features (v1.0)

### 1. Authentication
- Email/password signup & login
- OAuth (Google) - nice to have
- User profile (name, avatar)

### 2. Jars (Core)
- Create jar with:
  - Name (e.g., "Groceries", "Date Night", "Emergency Fund")
  - Icon/emoji
  - Color (customizable)
  - Target amount (optional goal)
  - Jar type: Personal or Shared
- Edit/delete jars
- Reorder jars (drag & drop)
- Visual progress bar toward goal

### 3. Transactions
- Add money to jar ("fill")
- Remove money from jar ("spend")
- Transfer between jars
- Transaction history per jar
- Notes on transactions
- Date picker for backdating

### 4. Shared Jars (Pro - Key Differentiator)
- Invite partner via email/link
- Both see same jar balance
- Both can add/spend
- Real-time sync
- Activity feed: "Alex added $50 to Groceries"
- Push notifications for partner activity (optional)
- Permission levels: View only / Can spend / Full access

### 5. Dashboard
- Total balance across all jars
- Quick view of all jars with balances
- Recent activity feed
- Monthly summary: added vs spent

### 6. Goals & Celebrations
- Set target amount per jar
- Progress percentage
- Celebration animation when goal reached (confetti!)
- Streak tracking: "5 weeks of saving"

### 7. Billing (Stripe)
- Free tier: 3 jars, personal only
- Pro tier: $4.99/mo
  - Unlimited jars
  - Shared jars
  - Goal tracking
  - Analytics
  - Priority support
- Billing management portal

---

## UI/UX Guidelines

### Aesthetic
- **Playful but trustworthy** - handling money, but not boring
- **Colorful jars** - each jar has distinct color
- **Smooth animations** - fills, progress, celebrations
- **Mobile-first** - designed for phone, works on desktop
- **TikTok-ready** - shareable, screenshot-worthy moments

### Color Palette
- Background: Soft cream/white (#FFFBF5)
- Primary: Warm coral (#FF6B6B)
- Secondary: Soft teal (#4ECDC4)
- Accent: Golden yellow (#FFE66D)
- Success: Fresh green (#95E881)
- Jar colors: Rainbow palette for customization

### Typography
- Headers: Rounded, friendly (e.g., Nunito, Quicksand)
- Body: Clean, readable

### Key Interactions
- Tap jar to open details
- Swipe to quick-add/spend
- Long press for actions menu
- Pull to refresh
- Haptic feedback on actions

---

## Technical Stack

### Frontend
- Next.js 14 (App Router)
- TypeScript
- Tailwind CSS
- Framer Motion (animations)
- PWA support (installable)

### Backend
- Supabase
  - Auth (email + OAuth)
  - PostgreSQL database
  - Realtime subscriptions (for shared jars)
  - Row Level Security

### Payments
- Stripe
  - Checkout for subscriptions
  - Customer portal
  - Webhooks

### Hosting
- Vercel

---

## Database Schema

### users
- id (uuid, PK)
- email
- name
- avatar_url
- is_pro (boolean)
- stripe_customer_id
- created_at

### jars
- id (uuid, PK)
- owner_id (FK users)
- name
- emoji
- color
- target_amount (nullable)
- is_shared (boolean)
- created_at
- position (for ordering)

### jar_members
- id (uuid, PK)
- jar_id (FK jars)
- user_id (FK users)
- role (owner | editor | viewer)
- invited_at
- accepted_at

### transactions
- id (uuid, PK)
- jar_id (FK jars)
- user_id (FK users - who did it)
- type (fill | spend | transfer_in | transfer_out)
- amount
- note
- date
- created_at

### invites
- id (uuid, PK)
- jar_id (FK jars)
- email
- token (unique)
- role
- created_at
- expires_at
- accepted_at

---

## Pages

### Public
- `/` - Landing page with pricing
- `/login` - Sign in
- `/signup` - Create account
- `/invite/[token]` - Accept jar invitation

### App (authenticated)
- `/dashboard` - Main view with all jars
- `/jar/[id]` - Jar detail with transactions
- `/jar/new` - Create new jar
- `/settings` - Profile & preferences
- `/billing` - Subscription management
- `/shared` - Manage shared jars & invitations

---

## Milestones

### Week 1: Core
- [x] Project setup (Next.js, Tailwind, Supabase)
- [ ] Landing page
- [ ] Auth (signup/login)
- [ ] Dashboard with jars
- [ ] Create/edit/delete jars
- [ ] Add transactions (fill/spend)

### Week 2: Polish & Sharing
- [ ] Jar detail page with history
- [ ] Goals & progress bars
- [ ] Shared jars with invites
- [ ] Real-time sync
- [ ] Activity notifications

### Week 3: Billing & Launch
- [ ] Stripe integration
- [ ] Free tier limits
- [ ] PWA setup
- [ ] Animations & celebrations
- [ ] Deploy & test

---

## Success Metrics
- Signups in first week
- Free → Pro conversion rate (target: 5%)
- Shared jars created (validates couples use case)
- Daily active users
- TikTok ad CTR

---

## Inspiration
- **Timo Bank (Vietnam)** - Money Pot feature, shared pots
- **Honeydue** - Couples focus, social features
- **Goodbudget** - Envelope methodology
- **Copilot** - Beautiful design, modern UI

## Differentiators
1. **Shared jars for couples** - core feature, not afterthought
2. **Visual & fun** - TikTok aesthetic, not spreadsheet
3. **Zero learning curve** - no "4 rules", just jars
4. **Affordable** - $4.99 vs $15 (YNAB)
5. **Mobile-first** - designed for phones
