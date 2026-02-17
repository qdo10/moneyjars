'use client';

export const dynamic = 'force-dynamic';

import { useEffect, useState, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { Plus, Settings, TrendingUp, TrendingDown, LogOut } from 'lucide-react';
import { createClient } from '@/lib/supabase';
import { Jar, User } from '@/lib/types';
import { JarCard } from '@/components/JarCard';
import { QuickActions } from '@/components/QuickActions';
import { CreateJarModal } from '@/components/CreateJarModal';

export default function DashboardPage() {
  const [user, setUser] = useState<User | null>(null);
  const [jars, setJars] = useState<Jar[]>([]);
  const [loading, setLoading] = useState(true);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const router = useRouter();
  const supabase = createClient();

  const loadData = useCallback(async () => {
    try {
      // Get auth user
      const { data: { user: authUser } } = await supabase.auth.getUser();
      if (!authUser) {
        router.push('/login');
        return;
      }

      // Get user profile
      const { data: userData } = await supabase
        .from('users')
        .select('*')
        .eq('id', authUser.id)
        .single();

      if (userData) {
        setUser(userData);
      }

      // Get jars (owned or member of)
      const { data: jarsData } = await supabase
        .from('jars')
        .select('*')
        .or(`owner_id.eq.${authUser.id}`)
        .order('position', { ascending: true });

      if (jarsData) {
        setJars(jarsData);
      }
    } catch (error) {
      console.error('Error loading data:', error);
    } finally {
      setLoading(false);
    }
  }, [supabase, router]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleCreateJar = async (data: { name: string; emoji: string; color: string; target_amount: number | null }) => {
    const { data: { user: authUser } } = await supabase.auth.getUser();
    if (!authUser) return;

    const { error } = await supabase
      .from('jars')
      .insert({
        owner_id: authUser.id,
        name: data.name,
        emoji: data.emoji,
        color: data.color,
        target_amount: data.target_amount,
        balance: 0,
        is_shared: false,
        position: jars.length,
      });

    if (!error) {
      loadData();
    }
  };

  const handleTransaction = async (
    type: 'fill' | 'spend' | 'transfer',
    jarId: string,
    amount: number,
    note?: string,
    toJarId?: string
  ) => {
    const { data: { user: authUser } } = await supabase.auth.getUser();
    if (!authUser) return;

    const jar = jars.find(j => j.id === jarId);
    if (!jar) return;

    if (type === 'fill') {
      // Add money
      await supabase.from('transactions').insert({
        jar_id: jarId,
        user_id: authUser.id,
        type: 'fill',
        amount,
        note,
        date: new Date().toISOString(),
      });
      await supabase.from('jars').update({ balance: jar.balance + amount }).eq('id', jarId);
    } else if (type === 'spend') {
      // Spend money
      await supabase.from('transactions').insert({
        jar_id: jarId,
        user_id: authUser.id,
        type: 'spend',
        amount,
        note,
        date: new Date().toISOString(),
      });
      await supabase.from('jars').update({ balance: Math.max(0, jar.balance - amount) }).eq('id', jarId);
    } else if (type === 'transfer' && toJarId) {
      // Transfer between jars
      const toJar = jars.find(j => j.id === toJarId);
      if (!toJar) return;

      // Record both transactions
      await supabase.from('transactions').insert([
        {
          jar_id: jarId,
          user_id: authUser.id,
          type: 'transfer_out',
          amount,
          note: `Transfer to ${toJar.name}`,
          date: new Date().toISOString(),
        },
        {
          jar_id: toJarId,
          user_id: authUser.id,
          type: 'transfer_in',
          amount,
          note: `Transfer from ${jar.name}`,
          date: new Date().toISOString(),
        }
      ]);

      // Update balances
      await supabase.from('jars').update({ balance: Math.max(0, jar.balance - amount) }).eq('id', jarId);
      await supabase.from('jars').update({ balance: toJar.balance + amount }).eq('id', toJarId);
    }

    loadData();
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
    router.push('/');
  };

  // Calculate totals
  const totalBalance = jars.reduce((sum, jar) => sum + jar.balance, 0);
  const totalGoals = jars.filter(j => j.target_amount).reduce((sum, jar) => sum + (jar.target_amount || 0), 0);
  const totalSaved = jars.filter(j => j.target_amount).reduce((sum, jar) => sum + jar.balance, 0);

  const formatMoney = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount);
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
      <header className="bg-gradient-to-br from-[#FF6B6B] to-[#FF8E8E] text-white px-4 pt-6 pb-8">
        <div className="max-w-2xl mx-auto">
          <div className="flex items-center justify-between mb-6">
            <div>
              <p className="text-white/80 text-sm">Good {getGreeting()},</p>
              <h1 className="text-xl font-bold">{user?.name || 'Friend'}</h1>
            </div>
            <div className="flex items-center gap-2">
              <button 
                onClick={() => router.push('/dashboard/settings')}
                className="w-10 h-10 rounded-full bg-white/20 flex items-center justify-center hover:bg-white/30 transition"
              >
                <Settings className="w-5 h-5" />
              </button>
              <button 
                onClick={handleLogout}
                className="w-10 h-10 rounded-full bg-white/20 flex items-center justify-center hover:bg-white/30 transition"
              >
                <LogOut className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* Total Balance */}
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center"
          >
            <p className="text-white/80 text-sm mb-1">Total in Jars</p>
            <p className="text-4xl font-bold">{formatMoney(totalBalance)}</p>
          </motion.div>

          {/* Stats */}
          {totalGoals > 0 && (
            <div className="flex justify-center gap-8 mt-4">
              <div className="text-center">
                <div className="flex items-center justify-center gap-1 text-white/80 text-sm">
                  <TrendingUp className="w-4 h-4" />
                  <span>Saved</span>
                </div>
                <p className="font-semibold">{formatMoney(totalSaved)}</p>
              </div>
              <div className="text-center">
                <div className="flex items-center justify-center gap-1 text-white/80 text-sm">
                  <TrendingDown className="w-4 h-4" />
                  <span>To Goals</span>
                </div>
                <p className="font-semibold">{formatMoney(totalGoals - totalSaved)}</p>
              </div>
            </div>
          )}
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-2xl mx-auto px-4 -mt-4">
        <div className="bg-white rounded-3xl shadow-lg p-4">
          {/* Quick Actions */}
          <QuickActions jars={jars} onAction={handleTransaction} />

          {/* Jars Grid */}
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-bold text-lg">Your Jars</h2>
            <button
              onClick={() => setShowCreateModal(true)}
              className="flex items-center gap-1 text-[#FF6B6B] font-medium text-sm hover:underline"
            >
              <Plus className="w-4 h-4" />
              New Jar
            </button>
          </div>

          {jars.length === 0 ? (
            <div className="text-center py-12">
              <div className="text-5xl mb-4">🫙</div>
              <h3 className="font-bold text-lg mb-2">No jars yet</h3>
              <p className="text-gray-600 mb-6">Create your first jar to start budgeting!</p>
              <button
                onClick={() => setShowCreateModal(true)}
                className="bg-[#FF6B6B] text-white px-6 py-3 rounded-xl font-semibold"
              >
                Create First Jar
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-4">
              {jars.map((jar, index) => (
                <JarCard key={jar.id} jar={jar} index={index} />
              ))}
            </div>
          )}
        </div>

        {/* Pro Upsell */}
        {!user?.is_pro && jars.length >= 2 && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 }}
            className="mt-6 bg-gradient-to-r from-purple-500 to-purple-600 rounded-2xl p-5 text-white"
          >
            <h3 className="font-bold mb-1">Upgrade to Pro</h3>
            <p className="text-white/80 text-sm mb-3">
              Unlimited jars, shared budgeting with your partner, and more!
            </p>
            <button
              onClick={() => router.push('/dashboard/billing')}
              className="bg-white text-purple-600 px-4 py-2 rounded-xl font-semibold text-sm"
            >
              $4.99/mo — Start Trial
            </button>
          </motion.div>
        )}
      </main>

      {/* Create Modal */}
      <CreateJarModal
        isOpen={showCreateModal}
        onClose={() => setShowCreateModal(false)}
        onCreate={handleCreateJar}
        isPro={user?.is_pro || false}
        jarCount={jars.length}
      />
    </div>
  );
}

function getGreeting() {
  const hour = new Date().getHours();
  if (hour < 12) return 'morning';
  if (hour < 17) return 'afternoon';
  return 'evening';
}
