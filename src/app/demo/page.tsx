'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { Plus, Minus, ArrowLeftRight, ArrowLeft, Users, Target } from 'lucide-react';
import Link from 'next/link';

interface DemoJar {
  id: string;
  name: string;
  emoji: string;
  color: string;
  balance: number;
  target_amount: number | null;
  is_shared: boolean;
}

const initialJars: DemoJar[] = [
  { id: '1', name: 'Rent', emoji: '🏠', color: '#FF6B6B', balance: 1200, target_amount: 1500, is_shared: true },
  { id: '2', name: 'Groceries', emoji: '🛒', color: '#4ECDC4', balance: 350, target_amount: 600, is_shared: true },
  { id: '3', name: 'Date Night', emoji: '🍕', color: '#FFE66D', balance: 120, target_amount: 200, is_shared: false },
  { id: '4', name: 'Vacation Fund', emoji: '✈️', color: '#A78BFA', balance: 2400, target_amount: 5000, is_shared: true },
];

export default function DemoPage() {
  const [jars, setJars] = useState<DemoJar[]>(initialJars);
  const [showToast, setShowToast] = useState('');

  const handleAction = (action: 'fill' | 'spend', jarId: string, amount: number) => {
    setJars(prev => prev.map(jar => {
      if (jar.id === jarId) {
        const newBalance = action === 'fill' 
          ? jar.balance + amount 
          : Math.max(0, jar.balance - amount);
        return { ...jar, balance: newBalance };
      }
      return jar;
    }));

    const jar = jars.find(j => j.id === jarId);
    setShowToast(`${action === 'fill' ? 'Added' : 'Spent'} $${amount} ${action === 'fill' ? 'to' : 'from'} ${jar?.name}`);
    setTimeout(() => setShowToast(''), 2000);
  };

  const totalBalance = jars.reduce((sum, jar) => sum + jar.balance, 0);

  const formatMoney = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
    }).format(amount);
  };

  return (
    <div className="min-h-screen pb-20">
      {/* Header */}
      <header className="bg-gradient-to-br from-[#FF6B6B] to-[#FF8E8E] text-white px-4 pt-6 pb-8">
        <div className="max-w-2xl mx-auto">
          <div className="flex items-center justify-between mb-6">
            <Link 
              href="/"
              className="w-10 h-10 rounded-full bg-white/20 flex items-center justify-center"
            >
              <ArrowLeft className="w-5 h-5" />
            </Link>
            <span className="bg-white/20 px-3 py-1 rounded-full text-sm font-medium">
              Demo Mode
            </span>
          </div>

          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center"
          >
            <p className="text-white/80 text-sm mb-1">Total in Jars</p>
            <p className="text-4xl font-bold">{formatMoney(totalBalance)}</p>
          </motion.div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-2xl mx-auto px-4 -mt-4">
        <div className="bg-white rounded-3xl shadow-lg p-4">
          {/* Quick Actions */}
          <div className="flex gap-3 mb-6">
            <button className="flex-1 flex items-center justify-center gap-2 py-3 px-4 rounded-2xl font-medium bg-green-50 text-green-600">
              <Plus className="w-5 h-5" />
              <span className="hidden sm:inline">Add Money</span>
            </button>
            <button className="flex-1 flex items-center justify-center gap-2 py-3 px-4 rounded-2xl font-medium bg-red-50 text-red-600">
              <Minus className="w-5 h-5" />
              <span className="hidden sm:inline">Log Spending</span>
            </button>
            <button className="flex-1 flex items-center justify-center gap-2 py-3 px-4 rounded-2xl font-medium bg-blue-50 text-blue-600">
              <ArrowLeftRight className="w-5 h-5" />
              <span className="hidden sm:inline">Transfer</span>
            </button>
          </div>

          {/* Jars Grid */}
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-bold text-lg">Your Jars</h2>
          </div>

          <div className="grid grid-cols-2 gap-4">
            {jars.map((jar, index) => {
              const progress = jar.target_amount 
                ? Math.min((jar.balance / jar.target_amount) * 100, 100) 
                : null;

              return (
                <motion.div
                  key={jar.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.05 }}
                  className="bg-white rounded-3xl p-5 shadow-sm border border-gray-100 relative overflow-hidden group cursor-pointer"
                  onClick={() => handleAction(Math.random() > 0.5 ? 'fill' : 'spend', jar.id, Math.floor(Math.random() * 50) + 10)}
                >
                  {/* Background fill */}
                  {progress !== null && (
                    <div 
                      className="absolute bottom-0 left-0 right-0 opacity-20 transition-all duration-500"
                      style={{ 
                        height: `${progress}%`,
                        backgroundColor: jar.color,
                      }}
                    />
                  )}

                  <div className="relative z-10">
                    <div className="flex items-start justify-between mb-3">
                      <div 
                        className="w-12 h-12 rounded-2xl flex items-center justify-center text-2xl"
                        style={{ backgroundColor: `${jar.color}20` }}
                      >
                        {jar.emoji}
                      </div>
                      {jar.is_shared && (
                        <div className="w-7 h-7 rounded-full bg-purple-100 flex items-center justify-center">
                          <Users className="w-4 h-4 text-purple-600" />
                        </div>
                      )}
                    </div>

                    <h3 className="font-semibold text-gray-900 mb-1">{jar.name}</h3>
                    <p className="text-2xl font-bold" style={{ color: jar.color }}>
                      {formatMoney(jar.balance)}
                    </p>

                    {jar.target_amount && (
                      <div className="mt-3">
                        <div className="flex items-center justify-between text-sm mb-1">
                          <span className="text-gray-500 flex items-center gap-1">
                            <Target className="w-3 h-3" />
                            Goal
                          </span>
                          <span className="font-medium">{formatMoney(jar.target_amount)}</span>
                        </div>
                        <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                          <motion.div
                            initial={{ width: 0 }}
                            animate={{ width: `${progress}%` }}
                            transition={{ duration: 0.5 }}
                            className="h-full rounded-full"
                            style={{ backgroundColor: jar.color }}
                          />
                        </div>
                      </div>
                    )}
                  </div>
                </motion.div>
              );
            })}
          </div>

          {/* Try It CTA */}
          <div className="mt-6 text-center">
            <p className="text-gray-500 text-sm mb-3">
              Click on a jar to simulate transactions
            </p>
            <Link
              href="/signup"
              className="inline-block bg-[#FF6B6B] text-white px-8 py-3 rounded-xl font-semibold hover:bg-[#e85555] transition"
            >
              Create Your Own Jars — Free
            </Link>
          </div>
        </div>
      </main>

      {/* Toast */}
      {showToast && (
        <motion.div
          initial={{ opacity: 0, y: 50 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 50 }}
          className="fixed bottom-6 left-1/2 -translate-x-1/2 bg-gray-900 text-white px-6 py-3 rounded-full shadow-lg"
        >
          {showToast}
        </motion.div>
      )}
    </div>
  );
}
