'use client';

export const dynamic = 'force-dynamic';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { ArrowLeft, Check, Crown, Sparkles } from 'lucide-react';
import { createClient } from '@/lib/supabase';
import { User } from '@/lib/types';

export default function BillingPage() {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [checkoutLoading, setCheckoutLoading] = useState(false);
  const router = useRouter();
  const supabase = createClient();

  useEffect(() => {
    async function loadUser() {
      const { data: { user: authUser } } = await supabase.auth.getUser();
      if (!authUser) {
        router.push('/login');
        return;
      }

      const { data } = await supabase
        .from('users')
        .select('*')
        .eq('id', authUser.id)
        .single();

      if (data) setUser(data);
      setLoading(false);
    }
    loadUser();
  }, [supabase, router]);

  const handleUpgrade = async () => {
    setCheckoutLoading(true);
    try {
      const res = await fetch('/api/stripe/checkout', { method: 'POST' });
      const data = await res.json();
      if (data.url) {
        window.location.href = data.url;
      }
    } catch (error) {
      console.error('Checkout error:', error);
    } finally {
      setCheckoutLoading(false);
    }
  };

  const handleManage = async () => {
    try {
      const res = await fetch('/api/stripe/portal', { method: 'POST' });
      const data = await res.json();
      if (data.url) {
        window.location.href = data.url;
      }
    } catch (error) {
      console.error('Portal error:', error);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin w-8 h-8 border-4 border-[#FF6B6B] border-t-transparent rounded-full" />
      </div>
    );
  }

  return (
    <div className="min-h-screen pb-20">
      {/* Header */}
      <header className="bg-white border-b px-4 py-4">
        <div className="max-w-2xl mx-auto flex items-center gap-4">
          <button 
            onClick={() => router.back()}
            className="w-10 h-10 rounded-full hover:bg-gray-100 flex items-center justify-center"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <h1 className="text-xl font-bold">Billing</h1>
        </div>
      </header>

      <main className="max-w-2xl mx-auto px-4 py-8">
        {/* Current Plan */}
        <div className="bg-white rounded-2xl p-6 mb-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-bold text-lg">Current Plan</h2>
            {user?.is_pro ? (
              <span className="inline-flex items-center gap-1 bg-gradient-to-r from-purple-500 to-purple-600 text-white px-3 py-1 rounded-full text-sm font-medium">
                <Crown className="w-4 h-4" />
                Pro
              </span>
            ) : (
              <span className="bg-gray-100 text-gray-600 px-3 py-1 rounded-full text-sm font-medium">
                Free
              </span>
            )}
          </div>

          {user?.is_pro ? (
            <div>
              <p className="text-gray-600 mb-4">
                You&apos;re on the Pro plan with unlimited jars and shared budgeting.
              </p>
              <button
                onClick={handleManage}
                className="text-[#FF6B6B] font-medium hover:underline"
              >
                Manage subscription →
              </button>
            </div>
          ) : (
            <p className="text-gray-600">
              You&apos;re on the free plan with up to 3 jars.
            </p>
          )}
        </div>

        {/* Upgrade Card (if not Pro) */}
        {!user?.is_pro && (
          <div className="bg-gradient-to-br from-[#FF6B6B] to-[#FF8E8E] rounded-2xl p-6 text-white">
            <div className="flex items-center gap-2 mb-4">
              <Sparkles className="w-6 h-6" />
              <h2 className="font-bold text-xl">Upgrade to Pro</h2>
            </div>

            <div className="mb-6">
              <span className="text-4xl font-bold">$4.99</span>
              <span className="text-white/80">/month</span>
            </div>

            <ul className="space-y-3 mb-6">
              <li className="flex items-center gap-2">
                <Check className="w-5 h-5" />
                Unlimited jars
              </li>
              <li className="flex items-center gap-2">
                <Check className="w-5 h-5" />
                Shared jars with your partner
              </li>
              <li className="flex items-center gap-2">
                <Check className="w-5 h-5" />
                Goals with celebrations
              </li>
              <li className="flex items-center gap-2">
                <Check className="w-5 h-5" />
                Analytics & insights
              </li>
              <li className="flex items-center gap-2">
                <Check className="w-5 h-5" />
                Priority support
              </li>
            </ul>

            <button
              onClick={handleUpgrade}
              disabled={checkoutLoading}
              className="w-full bg-white text-[#FF6B6B] py-4 rounded-xl font-bold hover:bg-gray-100 transition disabled:opacity-50"
            >
              {checkoutLoading ? 'Loading...' : 'Start 7-Day Free Trial'}
            </button>

            <p className="text-center text-white/70 text-sm mt-3">
              Cancel anytime. No questions asked.
            </p>
          </div>
        )}

        {/* Compare Plans */}
        <div className="mt-8">
          <h2 className="font-bold text-lg mb-4">Compare Plans</h2>
          <div className="bg-white rounded-2xl overflow-hidden">
            <table className="w-full">
              <thead>
                <tr className="border-b">
                  <th className="text-left p-4 font-medium text-gray-500">Feature</th>
                  <th className="p-4 font-medium text-gray-500">Free</th>
                  <th className="p-4 font-medium text-purple-600">Pro</th>
                </tr>
              </thead>
              <tbody>
                <CompareRow feature="Jars" free="3" pro="Unlimited" />
                <CompareRow feature="Transactions" free="Unlimited" pro="Unlimited" />
                <CompareRow feature="Goals" free="✓" pro="✓" />
                <CompareRow feature="Shared jars" free="—" pro="✓" />
                <CompareRow feature="Partner invites" free="—" pro="✓" />
                <CompareRow feature="Analytics" free="—" pro="✓" />
              </tbody>
            </table>
          </div>
        </div>
      </main>
    </div>
  );
}

function CompareRow({ feature, free, pro }: { feature: string; free: string; pro: string }) {
  return (
    <tr className="border-b last:border-0">
      <td className="p-4 font-medium">{feature}</td>
      <td className="p-4 text-center text-gray-600">{free}</td>
      <td className="p-4 text-center text-purple-600 font-medium">{pro}</td>
    </tr>
  );
}
