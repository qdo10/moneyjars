'use client';

import Link from 'next/link';
import { motion } from 'framer-motion';
import { Heart, Users, TrendingUp, Sparkles, Check, ArrowRight } from 'lucide-react';

const jars = [
  { emoji: '🏠', name: 'Rent', color: '#FF6B6B', fill: 85 },
  { emoji: '🍕', name: 'Food', color: '#4ECDC4', fill: 60 },
  { emoji: '✈️', name: 'Vacation', color: '#FFE66D', fill: 35 },
  { emoji: '💰', name: 'Emergency', color: '#A78BFA', fill: 100 },
];

function JarIcon({ emoji, color, fill, delay }: { emoji: string; color: string; fill: number; delay: number }) {
  return (
    <motion.div
      initial={{ scale: 0, rotate: -10 }}
      animate={{ scale: 1, rotate: 0 }}
      transition={{ delay, type: 'spring', stiffness: 200 }}
      className="relative w-20 h-28 mx-2"
    >
      {/* Jar body */}
      <div className="absolute inset-0 rounded-2xl border-4 border-gray-200 bg-white overflow-hidden">
        {/* Fill level */}
        <motion.div
          initial={{ height: 0 }}
          animate={{ height: `${fill}%` }}
          transition={{ delay: delay + 0.3, duration: 0.8, ease: 'easeOut' }}
          className="absolute bottom-0 left-0 right-0 rounded-b-xl"
          style={{ backgroundColor: color, opacity: 0.7 }}
        />
      </div>
      {/* Jar lid */}
      <div 
        className="absolute -top-2 left-1/2 transform -translate-x-1/2 w-14 h-4 rounded-t-lg"
        style={{ backgroundColor: color }}
      />
      {/* Emoji */}
      <div className="absolute inset-0 flex items-center justify-center text-2xl">
        {emoji}
      </div>
    </motion.div>
  );
}

export default function Home() {
  return (
    <div className="min-h-screen">
      {/* Nav */}
      <nav className="fixed top-0 left-0 right-0 z-50 glass">
        <div className="max-w-6xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="text-2xl">🫙</span>
            <span className="font-bold text-xl">Money Jars</span>
          </div>
          <div className="flex items-center gap-4">
            <Link href="/login" className="text-gray-600 hover:text-gray-900 font-medium">
              Log in
            </Link>
            <Link 
              href="/signup" 
              className="bg-[#FF6B6B] text-white px-5 py-2.5 rounded-full font-semibold hover:bg-[#e85555] transition btn-press"
            >
              Start Free
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero */}
      <section className="pt-32 pb-20 px-4">
        <div className="max-w-4xl mx-auto text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="inline-flex items-center gap-2 bg-pink-100 text-pink-700 px-4 py-2 rounded-full text-sm font-medium mb-6"
          >
            <Heart className="w-4 h-4" />
            Made for couples who budget together
          </motion.div>
          
          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="text-5xl md:text-6xl font-bold mb-6 leading-tight"
          >
            Budgeting that&apos;s{' '}
            <span className="text-[#FF6B6B]">actually fun</span>
            <br />
            to do together
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="text-xl text-gray-600 mb-10 max-w-2xl mx-auto"
          >
            Drop money into jars, spend from jars, share jars with your partner. 
            No spreadsheets, no rules to learn. Just jars.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="flex flex-col sm:flex-row gap-4 justify-center mb-16"
          >
            <Link
              href="/signup"
              className="inline-flex items-center justify-center gap-2 bg-[#FF6B6B] text-white px-8 py-4 rounded-full font-semibold text-lg hover:bg-[#e85555] transition btn-press shadow-lg shadow-red-200"
            >
              Start Free <ArrowRight className="w-5 h-5" />
            </Link>
            <Link
              href="/demo"
              className="inline-flex items-center justify-center gap-2 bg-white text-gray-700 px-8 py-4 rounded-full font-semibold text-lg hover:bg-gray-50 transition btn-press border border-gray-200"
            >
              See Demo
            </Link>
          </motion.div>

          {/* Animated Jars */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.5 }}
            className="flex justify-center items-end"
          >
            {jars.map((jar, i) => (
              <JarIcon key={jar.name} {...jar} delay={0.6 + i * 0.1} />
            ))}
          </motion.div>
        </div>
      </section>

      {/* Features */}
      <section className="py-20 px-4 bg-white">
        <div className="max-w-5xl mx-auto">
          <h2 className="text-3xl md:text-4xl font-bold text-center mb-4">
            Why couples love Money Jars
          </h2>
          <p className="text-gray-600 text-center mb-16 max-w-2xl mx-auto">
            We built this for ourselves first. Now we&apos;re sharing it with you.
          </p>

          <div className="grid md:grid-cols-3 gap-8">
            <FeatureCard
              icon={<Users className="w-8 h-8 text-[#4ECDC4]" />}
              title="Shared Jars"
              description="Both partners see the same balance, both can add or spend. Real-time sync means no surprises."
            />
            <FeatureCard
              icon={<Sparkles className="w-8 h-8 text-[#FFE66D]" />}
              title="Zero Learning Curve"
              description="No '4 rules', no YouTube tutorials needed. Put money in jars, spend from jars. Done."
            />
            <FeatureCard
              icon={<TrendingUp className="w-8 h-8 text-[#34D399]" />}
              title="Goal Progress"
              description="Watch your vacation fund grow. Celebrate when you hit targets. Saving feels rewarding."
            />
          </div>
        </div>
      </section>

      {/* How it Works */}
      <section className="py-20 px-4">
        <div className="max-w-5xl mx-auto">
          <h2 className="text-3xl md:text-4xl font-bold text-center mb-16">
            Simple as 1-2-3
          </h2>

          <div className="grid md:grid-cols-3 gap-12">
            <Step number={1} title="Create Jars" description="Name your jars for rent, food, fun, savings—whatever you need." />
            <Step number={2} title="Fill & Spend" description="Add money when you get paid. Log spending as it happens." />
            <Step number={3} title="Share & Celebrate" description="Invite your partner. Celebrate goals together." />
          </div>
        </div>
      </section>

      {/* Pricing */}
      <section className="py-20 px-4 bg-white" id="pricing">
        <div className="max-w-4xl mx-auto text-center">
          <h2 className="text-3xl md:text-4xl font-bold mb-4">
            Simple pricing, no gotchas
          </h2>
          <p className="text-gray-600 mb-12">
            Start free, upgrade when you need more.
          </p>

          <div className="grid md:grid-cols-2 gap-8 max-w-3xl mx-auto">
            {/* Free */}
            <div className="bg-gray-50 rounded-3xl p-8 text-left">
              <h3 className="text-xl font-bold mb-2">Free</h3>
              <div className="text-4xl font-bold mb-6">$0<span className="text-lg font-normal text-gray-500">/forever</span></div>
              <ul className="space-y-3 mb-8">
                <PricingItem>3 personal jars</PricingItem>
                <PricingItem>Unlimited transactions</PricingItem>
                <PricingItem>Basic goals</PricingItem>
              </ul>
              <Link
                href="/signup"
                className="block w-full text-center bg-gray-200 text-gray-800 px-6 py-3 rounded-full font-semibold hover:bg-gray-300 transition"
              >
                Get Started
              </Link>
            </div>

            {/* Pro */}
            <div className="bg-gradient-to-br from-[#FF6B6B] to-[#FF8E8E] rounded-3xl p-8 text-left text-white relative overflow-hidden">
              <div className="absolute top-4 right-4 bg-white/20 px-3 py-1 rounded-full text-sm font-medium">
                Popular
              </div>
              <h3 className="text-xl font-bold mb-2">Pro</h3>
              <div className="text-4xl font-bold mb-6">$4.99<span className="text-lg font-normal opacity-80">/month</span></div>
              <ul className="space-y-3 mb-8">
                <PricingItem light>Unlimited jars</PricingItem>
                <PricingItem light>Shared jars with partner</PricingItem>
                <PricingItem light>Goals & celebrations</PricingItem>
                <PricingItem light>Analytics & insights</PricingItem>
                <PricingItem light>Priority support</PricingItem>
              </ul>
              <Link
                href="/signup?plan=pro"
                className="block w-full text-center bg-white text-[#FF6B6B] px-6 py-3 rounded-full font-semibold hover:bg-gray-100 transition"
              >
                Start 7-Day Trial
              </Link>
            </div>
          </div>

          <p className="text-gray-500 mt-8 text-sm">
            70% cheaper than YNAB. Cancel anytime.
          </p>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20 px-4">
        <div className="max-w-3xl mx-auto text-center">
          <h2 className="text-3xl md:text-4xl font-bold mb-6">
            Ready to budget together?
          </h2>
          <p className="text-gray-600 mb-8">
            Join thousands of couples who finally enjoy managing money.
          </p>
          <Link
            href="/signup"
            className="inline-flex items-center gap-2 bg-[#FF6B6B] text-white px-8 py-4 rounded-full font-semibold text-lg hover:bg-[#e85555] transition btn-press shadow-lg shadow-red-200"
          >
            Start Free Today <ArrowRight className="w-5 h-5" />
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-12 px-4 border-t">
        <div className="max-w-5xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <span className="text-2xl">🫙</span>
            <span className="font-bold">Money Jars</span>
          </div>
          <div className="flex items-center gap-6 text-sm text-gray-500">
            <Link href="/privacy" className="hover:text-gray-700">Privacy</Link>
            <Link href="/terms" className="hover:text-gray-700">Terms</Link>
            <Link href="mailto:hello@moneyjars.app" className="hover:text-gray-700">Contact</Link>
          </div>
          <p className="text-sm text-gray-500">
            © 2026 Money Jars. Made with ❤️
          </p>
        </div>
      </footer>
    </div>
  );
}

function FeatureCard({ icon, title, description }: { icon: React.ReactNode; title: string; description: string }) {
  return (
    <div className="text-center p-6">
      <div className="inline-flex items-center justify-center w-16 h-16 bg-gray-50 rounded-2xl mb-4">
        {icon}
      </div>
      <h3 className="text-xl font-bold mb-2">{title}</h3>
      <p className="text-gray-600">{description}</p>
    </div>
  );
}

function Step({ number, title, description }: { number: number; title: string; description: string }) {
  return (
    <div className="text-center">
      <div className="inline-flex items-center justify-center w-12 h-12 bg-[#FF6B6B] text-white rounded-full text-xl font-bold mb-4">
        {number}
      </div>
      <h3 className="text-xl font-bold mb-2">{title}</h3>
      <p className="text-gray-600">{description}</p>
    </div>
  );
}

function PricingItem({ children, light }: { children: React.ReactNode; light?: boolean }) {
  return (
    <li className="flex items-center gap-2">
      <Check className={`w-5 h-5 ${light ? 'text-white' : 'text-[#34D399]'}`} />
      <span>{children}</span>
    </li>
  );
}
