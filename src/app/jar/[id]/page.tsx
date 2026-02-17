'use client';

export const dynamic = 'force-dynamic';

import { useEffect, useState, useCallback } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { ArrowLeft, Target, Users, Edit2, Trash2, Plus, Minus, Share2 } from 'lucide-react';
import { createClient } from '@/lib/supabase';
import { Jar, Transaction } from '@/lib/types';

export default function JarDetailPage() {
  const params = useParams();
  const router = useRouter();
  const [jar, setJar] = useState<Jar | null>(null);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(true);
  const [showQuickAdd, setShowQuickAdd] = useState(false);
  const [quickAmount, setQuickAmount] = useState('');
  const [quickNote, setQuickNote] = useState('');
  const [quickType, setQuickType] = useState<'fill' | 'spend'>('fill');
  const supabase = createClient();

  const loadData = useCallback(async () => {
    try {
      // Get jar
      const { data: jarData } = await supabase
        .from('jars')
        .select('*')
        .eq('id', params.id)
        .single();

      if (jarData) {
        setJar(jarData);
      }

      // Get transactions
      const { data: txData } = await supabase
        .from('transactions')
        .select('*')
        .eq('jar_id', params.id)
        .order('date', { ascending: false })
        .limit(50);

      if (txData) {
        setTransactions(txData);
      }
    } catch (error) {
      console.error('Error loading jar:', error);
    } finally {
      setLoading(false);
    }
  }, [supabase, params.id]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleQuickAction = async () => {
    if (!jar || !quickAmount) return;

    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;

    const amount = parseFloat(quickAmount);

    await supabase.from('transactions').insert({
      jar_id: jar.id,
      user_id: user.id,
      type: quickType,
      amount,
      note: quickNote || null,
      date: new Date().toISOString(),
    });

    const newBalance = quickType === 'fill' 
      ? jar.balance + amount 
      : Math.max(0, jar.balance - amount);

    await supabase.from('jars').update({ balance: newBalance }).eq('id', jar.id);

    setQuickAmount('');
    setQuickNote('');
    setShowQuickAdd(false);
    loadData();
  };

  const handleDelete = async () => {
    if (!jar) return;
    if (!confirm('Are you sure you want to delete this jar? All transactions will be lost.')) return;

    await supabase.from('transactions').delete().eq('jar_id', jar.id);
    await supabase.from('jars').delete().eq('id', jar.id);
    router.push('/dashboard');
  };

  const formatMoney = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 2,
    }).format(amount);
  };

  const formatDate = (date: string) => {
    return new Date(date).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
    });
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin w-8 h-8 border-4 border-[#FF6B6B] border-t-transparent rounded-full" />
      </div>
    );
  }

  if (!jar) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p>Jar not found</p>
      </div>
    );
  }

  const progress = jar.target_amount 
    ? Math.min((jar.balance / jar.target_amount) * 100, 100) 
    : null;

  return (
    <div className="min-h-screen pb-20">
      {/* Header */}
      <header 
        className="px-4 pt-6 pb-8 text-white"
        style={{ backgroundColor: jar.color }}
      >
        <div className="max-w-2xl mx-auto">
          <div className="flex items-center justify-between mb-6">
            <button 
              onClick={() => router.back()}
              className="w-10 h-10 rounded-full bg-white/20 flex items-center justify-center"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
            <div className="flex items-center gap-2">
              {jar.is_shared && (
                <button className="w-10 h-10 rounded-full bg-white/20 flex items-center justify-center">
                  <Share2 className="w-5 h-5" />
                </button>
              )}
              <button className="w-10 h-10 rounded-full bg-white/20 flex items-center justify-center">
                <Edit2 className="w-5 h-5" />
              </button>
              <button 
                onClick={handleDelete}
                className="w-10 h-10 rounded-full bg-white/20 flex items-center justify-center"
              >
                <Trash2 className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* Jar Info */}
          <div className="text-center">
            <div className="text-5xl mb-3">{jar.emoji}</div>
            <h1 className="text-2xl font-bold mb-1">{jar.name}</h1>
            {jar.is_shared && (
              <div className="inline-flex items-center gap-1 bg-white/20 px-3 py-1 rounded-full text-sm">
                <Users className="w-4 h-4" />
                Shared Jar
              </div>
            )}
          </div>

          {/* Balance */}
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="text-center mt-6"
          >
            <p className="text-5xl font-bold">{formatMoney(jar.balance)}</p>
          </motion.div>

          {/* Goal Progress */}
          {jar.target_amount && (
            <div className="mt-6">
              <div className="flex items-center justify-between text-sm mb-2">
                <span className="flex items-center gap-1">
                  <Target className="w-4 h-4" />
                  Goal: {formatMoney(jar.target_amount)}
                </span>
                <span>{Math.round(progress || 0)}%</span>
              </div>
              <div className="h-3 bg-white/30 rounded-full overflow-hidden">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${progress}%` }}
                  transition={{ duration: 0.5 }}
                  className="h-full bg-white rounded-full"
                />
              </div>
              {progress && progress >= 100 && (
                <p className="text-center mt-2 font-medium">🎉 Goal reached!</p>
              )}
            </div>
          )}
        </div>
      </header>

      {/* Quick Actions */}
      <div className="max-w-2xl mx-auto px-4 -mt-4">
        <div className="bg-white rounded-2xl shadow-lg p-4 flex gap-3">
          <button
            onClick={() => { setQuickType('fill'); setShowQuickAdd(true); }}
            className="flex-1 flex items-center justify-center gap-2 py-3 bg-green-50 text-green-600 rounded-xl font-medium"
          >
            <Plus className="w-5 h-5" />
            Add Money
          </button>
          <button
            onClick={() => { setQuickType('spend'); setShowQuickAdd(true); }}
            className="flex-1 flex items-center justify-center gap-2 py-3 bg-red-50 text-red-600 rounded-xl font-medium"
          >
            <Minus className="w-5 h-5" />
            Log Spending
          </button>
        </div>
      </div>

      {/* Quick Add Modal */}
      {showQuickAdd && (
        <div className="fixed inset-0 bg-black/50 flex items-end sm:items-center justify-center z-50 p-4">
          <motion.div
            initial={{ y: 100 }}
            animate={{ y: 0 }}
            className="bg-white rounded-3xl p-6 w-full max-w-md"
          >
            <h2 className="text-xl font-bold mb-4">
              {quickType === 'fill' ? 'Add Money' : 'Log Spending'}
            </h2>
            <div className="space-y-4">
              <div className="relative">
                <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 text-lg">$</span>
                <input
                  type="number"
                  value={quickAmount}
                  onChange={(e) => setQuickAmount(e.target.value)}
                  placeholder="0"
                  className="w-full pl-8 pr-4 py-3 rounded-xl border border-gray-200 text-2xl font-bold"
                  autoFocus
                />
              </div>
              <input
                type="text"
                value={quickNote}
                onChange={(e) => setQuickNote(e.target.value)}
                placeholder="Add a note..."
                className="w-full px-4 py-3 rounded-xl border border-gray-200"
              />
              <div className="flex gap-3">
                <button
                  onClick={() => setShowQuickAdd(false)}
                  className="flex-1 py-3 rounded-xl border border-gray-200 font-medium"
                >
                  Cancel
                </button>
                <button
                  onClick={handleQuickAction}
                  disabled={!quickAmount}
                  className="flex-1 py-3 rounded-xl text-white font-medium disabled:opacity-50"
                  style={{ backgroundColor: quickType === 'fill' ? '#34D399' : '#FF6B6B' }}
                >
                  {quickType === 'fill' ? 'Add' : 'Spend'}
                </button>
              </div>
            </div>
          </motion.div>
        </div>
      )}

      {/* Transaction History */}
      <div className="max-w-2xl mx-auto px-4 mt-6">
        <h2 className="font-bold text-lg mb-4">History</h2>
        
        {transactions.length === 0 ? (
          <p className="text-center text-gray-500 py-8">No transactions yet</p>
        ) : (
          <div className="space-y-2">
            {transactions.map((tx) => (
              <motion.div
                key={tx.id}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                className="bg-white rounded-xl p-4 flex items-center justify-between"
              >
                <div className="flex items-center gap-3">
                  <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
                    tx.type === 'fill' || tx.type === 'transfer_in' 
                      ? 'bg-green-100 text-green-600' 
                      : 'bg-red-100 text-red-600'
                  }`}>
                    {tx.type === 'fill' || tx.type === 'transfer_in' ? (
                      <Plus className="w-5 h-5" />
                    ) : (
                      <Minus className="w-5 h-5" />
                    )}
                  </div>
                  <div>
                    <p className="font-medium">{tx.note || getTransactionLabel(tx.type)}</p>
                    <p className="text-sm text-gray-500">{formatDate(tx.date)}</p>
                  </div>
                </div>
                <p className={`font-bold ${
                  tx.type === 'fill' || tx.type === 'transfer_in' 
                    ? 'text-green-600' 
                    : 'text-red-600'
                }`}>
                  {tx.type === 'fill' || tx.type === 'transfer_in' ? '+' : '-'}
                  {formatMoney(tx.amount)}
                </p>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function getTransactionLabel(type: string) {
  switch (type) {
    case 'fill': return 'Added money';
    case 'spend': return 'Spent';
    case 'transfer_in': return 'Transfer in';
    case 'transfer_out': return 'Transfer out';
    default: return 'Transaction';
  }
}
